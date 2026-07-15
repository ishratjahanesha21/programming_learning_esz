from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import User, Enrollment, LessonProgress, Certificate, QuizAttempt, Course
from ..schemas import UserResponse, ProfileResponse, CertificateResponse
from ..auth import get_current_user

router = APIRouter(prefix="/api/profile", tags=["profile"])


@router.get("/", response_model=ProfileResponse)
def get_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    enrolled = db.query(Enrollment).filter(Enrollment.user_id == current_user.id).count()
    completed = db.query(LessonProgress).filter(
        LessonProgress.user_id == current_user.id,
        LessonProgress.is_completed == True,
    ).count()
    certs = db.query(Certificate).filter(Certificate.user_id == current_user.id).count()
    quiz_total = db.query(QuizAttempt).filter(QuizAttempt.user_id == current_user.id).count()
    quiz_passed = db.query(QuizAttempt).filter(
        QuizAttempt.user_id == current_user.id,
        QuizAttempt.passed == True,
    ).count()

    return ProfileResponse(
        user=UserResponse.model_validate(current_user),
        enrolled_courses=enrolled,
        completed_lessons=completed,
        certificates=certs,
        quizzes_passed=quiz_passed,
        total_quizzes=quiz_total,
    )


@router.get("/certificates", response_model=list[CertificateResponse])
def get_certificates(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    certs = (
        db.query(Certificate)
        .join(Course, Certificate.course_id == Course.id)
        .filter(Certificate.user_id == current_user.id)
        .order_by(Certificate.issued_at.desc())
        .all()
    )
    return [
        CertificateResponse(
            id=c.id,
            course_title=c.course.title,
            course_language=c.course.language,
            course_devicon=c.course.devicon,
            issued_at=c.issued_at,
        )
        for c in certs
    ]


@router.get("/enrollments")
def get_enrollments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    enrollments = (
        db.query(Enrollment)
        .join(Course, Enrollment.course_id == Course.id)
        .filter(Enrollment.user_id == current_user.id)
        .all()
    )

    result = []
    for e in enrollments:
        total = e.course.total_lessons or 0
        completed = db.query(LessonProgress).filter(
            LessonProgress.user_id == current_user.id,
            LessonProgress.course_id == e.course_id,
            LessonProgress.is_completed == True,
        ).count()
        pct = round((completed / total) * 100) if total > 0 else 0

        result.append({
            "enrollment_id": str(e.id),
            "enrolled_at": e.enrolled_at.isoformat(),
            "course": {
                "id": str(e.course.id),
                "slug": e.course.slug,
                "title": e.course.title,
                "language": e.course.language,
                "devicon": e.course.devicon,
                "level": e.course.level,
                "banner_from": e.course.banner_from,
                "banner_to": e.course.banner_to,
                "tag_color": e.course.tag_color,
                "tag_bg": e.course.tag_bg,
                "total_lessons": total,
                "total_hours": e.course.total_hours,
                "rating": e.course.rating,
            },
            "progress_percent": pct,
        })

    return result
