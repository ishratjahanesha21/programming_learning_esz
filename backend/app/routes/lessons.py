from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import Lesson, Quiz, QuizQuestion, LessonProgress, User, Course
from ..schemas import LessonDetailResponse, QuizResponse, QuestionResponse, QuizSubmit, QuizResult
from ..auth import get_current_user, require_pro

router = APIRouter(prefix="/api/lessons", tags=["lessons"])


@router.get("/{lesson_id}", response_model=LessonDetailResponse)
def get_lesson(
    lesson_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    lesson = (
        db.query(Lesson)
        .options(joinedload(Lesson.quiz).joinedload(Quiz.questions))
        .filter(Lesson.id == lesson_id)
        .first()
    )
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    # Check access: free lesson or pro user
    if not lesson.is_free_preview and lesson.position != 1:
        user = db.query(User).filter(User.id == current_user.id).first()
        if user.role not in ("pro", "admin"):
            raise HTTPException(status_code=403, detail="Pro subscription required")

    return LessonDetailResponse.model_validate(lesson)


@router.post("/{lesson_id}/quiz/submit", response_model=QuizResult)
def submit_quiz(
    lesson_id: UUID,
    body: QuizSubmit,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    quiz = db.query(Quiz).filter(Quiz.lesson_id == lesson_id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="No quiz for this lesson")

    questions = db.query(QuizQuestion).filter(QuizQuestion.quiz_id == quiz.id).all()
    correct_count = 0
    review = []

    for q in questions:
        user_answer = body.answers.get(str(q.id), "")
        is_correct = user_answer == q.correct_option
        if is_correct:
            correct_count += 1
        review.append({
            "question_id": str(q.id),
            "question": q.question,
            "user_answer": user_answer,
            "correct_answer": q.correct_option,
            "is_correct": is_correct,
            "explanation": q.explanation,
        })

    total = len(questions)
    score = round((correct_count / total) * 100) if total > 0 else 0
    passed = score >= quiz.pass_score

    # Save attempt
    from ..models import QuizAttempt
    attempt = QuizAttempt(
        user_id=current_user.id,
        quiz_id=quiz.id,
        score=score,
        passed=passed,
        answers=body.answers,
    )
    db.add(attempt)
    db.commit()

    return QuizResult(
        score=score,
        passed=passed,
        total_questions=total,
        correct_count=correct_count,
        review=review,
    )
