from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload
from database import get_db
from models import (
    User, Course, Chapter, Lesson,
    Enrollment, LessonCompletion, QuizResult, Certificate,
)
from auth import get_current_user

router = APIRouter(prefix="/api/profile", tags=["profile"])


@router.get("/")
def get_profile(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    enrolled_count = db.query(Enrollment).filter(Enrollment.user_id == user.id).count()

    # Get all completed lesson IDs for this user
    completed_ids = [
        c.lesson_id
        for c in db.query(LessonCompletion).filter(LessonCompletion.user_id == user.id).all()
    ]
    completed_count = len(completed_ids)

    cert_count = db.query(Certificate).filter(Certificate.user_id == user.id).count()

    quiz_results = (
        db.query(QuizResult).filter(QuizResult.user_id == user.id).all()
    )
    quizzes_passed = sum(1 for r in quiz_results if r.passed)
    total_quizzes = len(quiz_results)

    return {
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "image": user.image,
            "created_at": user.created_at.isoformat() if user.created_at else "",
        },
        "enrolled_courses": enrolled_count,
        "completed_lessons": completed_count,
        "certificates": cert_count,
        "quizzes_passed": quizzes_passed,
        "total_quizzes": total_quizzes,
    }


@router.get("/enrollments")
def get_enrollments(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    enrollments = (
        db.query(Enrollment)
        .options(joinedload(Enrollment.course))
        .filter(Enrollment.user_id == user.id)
        .all()
    )

    result = []
    for e in enrollments:
        course = e.course
        if not course:
            continue

        # Calculate progress
        all_lesson_ids = [
            l.id
            for ch in course.chapters
            for l in ch.lessons
        ]
        total = len(all_lesson_ids)
        completed = 0
        if total > 0:
            completed = (
                db.query(LessonCompletion)
                .filter(
                    LessonCompletion.user_id == user.id,
                    LessonCompletion.lesson_id.in_(all_lesson_ids),
                )
                .count()
            )

        pct = round((completed / total * 100) if total > 0 else 0)

        result.append({
            "enrollment_id": e.id,
            "enrolled_at": e.enrolled_at.isoformat() if e.enrolled_at else "",
            "progress_percent": pct,
            "course": {
                "id": course.id,
                "slug": course.slug,
                "title": course.title,
                "language": course.language,
                "devicon": course.devicon,
                "level": course.level,
                "banner_from": course.banner_from,
                "banner_to": course.banner_to,
                "tag_color": course.tag_color,
                "tag_bg": course.tag_bg,
                "total_lessons": course.total_lessons,
                "total_hours": course.total_hours,
                "rating": course.rating,
            },
        })

    return result


@router.get("/certificates")
def get_certificates(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    certs = (
        db.query(Certificate)
        .options(joinedload(Certificate.course))
        .filter(Certificate.user_id == user.id)
        .all()
    )

    return [
        {
            "id": c.id,
            "course_title": c.course.title if c.course else "",
            "course_language": c.course.language if c.course else "",
            "course_devicon": c.course.devicon if c.course else "",
            "issued_at": c.issued_at.isoformat() if c.issued_at else "",
        }
        for c in certs
    ]
