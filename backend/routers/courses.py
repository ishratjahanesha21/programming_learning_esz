from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from database import get_db
from models import (
    Course, Chapter, Lesson, Quiz, QuizQuestion,
    Enrollment, LessonCompletion, Certificate, User,
)
from auth import get_current_user

router = APIRouter(prefix="/api/courses", tags=["courses"])


def serialize_lesson(lesson: Lesson) -> dict:
    return {
        "id": lesson.id,
        "title": lesson.title,
        "content": lesson.content,
        "code_example": lesson.code_example,
        "code_language": lesson.code_language,
        "duration_mins": lesson.duration_mins,
        "position": lesson.position,
        "is_free_preview": lesson.is_free_preview,
    }


def serialize_chapter(chapter: Chapter) -> dict:
    return {
        "id": chapter.id,
        "title": chapter.title,
        "position": chapter.position,
        "lessons": [serialize_lesson(l) for l in chapter.lessons],
    }


def serialize_course(course: Course, include_chapters=False) -> dict:
    d = {
        "id": course.id,
        "slug": course.slug,
        "title": course.title,
        "description": course.description,
        "language": course.language,
        "devicon": course.devicon,
        "level": course.level,
        "banner_from": course.banner_from,
        "banner_to": course.banner_to,
        "tag_color": course.tag_color,
        "tag_bg": course.tag_bg,
        "badge": course.badge,
        "badge_bg": course.badge_bg,
        "badge_color": course.badge_color,
        "is_published": course.is_published,
        "total_lessons": course.total_lessons,
        "total_hours": course.total_hours,
        "rating": course.rating,
        "instructor": course.instructor,
        "created_at": course.created_at.isoformat() if course.created_at else "",
    }
    if include_chapters:
        d["chapters"] = [serialize_chapter(ch) for ch in course.chapters]
    return d


@router.get("/")
def list_courses(db: Session = Depends(get_db)):
    courses = db.query(Course).filter(Course.is_published == True).all()
    return [serialize_course(c) for c in courses]


@router.get("/{slug}")
def get_course(slug: str, db: Session = Depends(get_db)):
    course = (
        db.query(Course)
        .options(joinedload(Course.chapters).joinedload(Chapter.lessons))
        .filter(Course.slug == slug)
        .first()
    )
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return serialize_course(course, include_chapters=True)


@router.post("/{slug}/enroll")
def enroll_course(
    slug: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    course = db.query(Course).filter(Course.slug == slug).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    existing = (
        db.query(Enrollment)
        .filter(Enrollment.user_id == user.id, Enrollment.course_id == course.id)
        .first()
    )
    if existing:
        return {"message": "Already enrolled"}

    enrollment = Enrollment(user_id=user.id, course_id=course.id)
    db.add(enrollment)
    db.commit()
    return {"message": "Enrolled successfully"}


@router.get("/{slug}/progress")
def get_progress(
    slug: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    course = db.query(Course).filter(Course.slug == slug).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    # Get all lesson IDs for this course
    lesson_ids = [
        l.id
        for ch in course.chapters
        for l in ch.lessons
    ]
    total = len(lesson_ids)

    completed = 0
    if total > 0:
        completed = (
            db.query(LessonCompletion)
            .filter(
                LessonCompletion.user_id == user.id,
                LessonCompletion.lesson_id.in_(lesson_ids),
            )
            .count()
        )

    return {
        "course_id": course.id,
        "total_lessons": total,
        "completed_lessons": completed,
        "progress_percent": round((completed / total * 100) if total > 0 else 0),
    }


@router.post("/{slug}/complete-lesson")
def complete_lesson(
    slug: str,
    body: dict,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    lesson_id = body.get("lesson_id")
    if not lesson_id:
        raise HTTPException(status_code=400, detail="lesson_id required")

    course = db.query(Course).filter(Course.slug == slug).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    existing = (
        db.query(LessonCompletion)
        .filter(
            LessonCompletion.user_id == user.id,
            LessonCompletion.lesson_id == lesson_id,
        )
        .first()
    )
    if existing:
        return {"message": "Already completed"}

    completion = LessonCompletion(user_id=user.id, lesson_id=lesson_id)
    db.add(completion)
    db.commit()

    # Check if course is now complete — issue certificate
    all_lesson_ids = [
        l.id
        for ch in course.chapters
        for l in ch.lessons
    ]
    completed_count = (
        db.query(LessonCompletion)
        .filter(
            LessonCompletion.user_id == user.id,
            LessonCompletion.lesson_id.in_(all_lesson_ids),
        )
        .count()
    )
    if completed_count >= len(all_lesson_ids) and len(all_lesson_ids) > 0:
        existing_cert = (
            db.query(Certificate)
            .filter(
                Certificate.user_id == user.id,
                Certificate.course_id == course.id,
            )
            .first()
        )
        if not existing_cert:
            cert = Certificate(user_id=user.id, course_id=course.id)
            db.add(cert)
            db.commit()

    return {"message": "Lesson completed"}
