from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import Course, Chapter, Lesson, Enrollment, LessonProgress, User
from ..schemas import (
    CourseResponse, CourseDetailResponse,
    ChapterResponse, LessonResponse, LessonDetailResponse,
    EnrollmentResponse, ProgressResponse, MarkCompleteRequest,
)
from ..auth import get_current_user, require_pro

router = APIRouter(prefix="/api/courses", tags=["courses"])


@router.get("/", response_model=list[CourseResponse])
def list_courses(db: Session = Depends(get_db)):
    courses = db.query(Course).filter(Course.is_published == True).order_by(Course.created_at).all()
    return [CourseResponse.model_validate(c) for c in courses]


@router.get("/{slug}", response_model=CourseDetailResponse)
def get_course(slug: str, db: Session = Depends(get_db)):
    course = (
        db.query(Course)
        .options(
            joinedload(Course.chapters).joinedload(Chapter.lessons)
        )
        .filter(Course.slug == slug)
        .first()
    )
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return CourseDetailResponse.model_validate(course)


@router.post("/{slug}/enroll", response_model=EnrollmentResponse)
def enroll_course(
    slug: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    course = db.query(Course).filter(Course.slug == slug).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    existing = (
        db.query(Enrollment)
        .filter(Enrollment.user_id == current_user.id, Enrollment.course_id == course.id)
        .first()
    )
    if existing:
        raise HTTPException(status_code=400, detail="Already enrolled")

    enrollment = Enrollment(user_id=current_user.id, course_id=course.id)
    db.add(enrollment)
    db.commit()
    db.refresh(enrollment)

    return EnrollmentResponse(
        id=enrollment.id,
        course=CourseResponse.model_validate(course),
        enrolled_at=enrollment.enrolled_at,
    )


@router.get("/{slug}/progress", response_model=ProgressResponse)
def get_progress(
    slug: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    course = db.query(Course).filter(Course.slug == slug).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    completed = (
        db.query(LessonProgress)
        .filter(
            LessonProgress.user_id == current_user.id,
            LessonProgress.course_id == course.id,
            LessonProgress.is_completed == True,
        )
        .count()
    )

    total = course.total_lessons or 0
    pct = round((completed / total) * 100) if total > 0 else 0

    return ProgressResponse(
        course_id=course.id,
        total_lessons=total,
        completed_lessons=completed,
        progress_percent=pct,
    )


@router.post("/{slug}/complete-lesson")
def complete_lesson(
    slug: str,
    body: MarkCompleteRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    course = db.query(Course).filter(Course.slug == slug).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    lesson = db.query(Lesson).filter(
        Lesson.id == body.lesson_id, Lesson.course_id == course.id
    ).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    # Auto-enroll if not already
    existing_enrollment = (
        db.query(Enrollment)
        .filter(Enrollment.user_id == current_user.id, Enrollment.course_id == course.id)
        .first()
    )
    if not existing_enrollment:
        db.add(Enrollment(user_id=current_user.id, course_id=course.id))
        db.commit()

    # Upsert progress
    progress = (
        db.query(LessonProgress)
        .filter(
            LessonProgress.user_id == current_user.id,
            LessonProgress.lesson_id == body.lesson_id,
        )
        .first()
    )
    if progress:
        progress.is_completed = True
        from datetime import datetime, timezone
        progress.completed_at = datetime.now(timezone.utc)
    else:
        progress = LessonProgress(
            user_id=current_user.id,
            lesson_id=body.lesson_id,
            course_id=course.id,
            is_completed=True,
        )
        db.add(progress)

    db.commit()
    return {"message": "Lesson marked as complete"}
