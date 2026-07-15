from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from database import get_db
from models import Lesson, Quiz, QuizQuestion, QuizResult, User
from auth import get_current_user

router = APIRouter(prefix="/api/lessons", tags=["lessons"])


@router.get("/{lesson_id}")
def get_lesson(
    lesson_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    lesson = (
        db.query(Lesson)
        .options(joinedload(Lesson.quiz).joinedload(Quiz.questions))
        .filter(Lesson.id == lesson_id)
        .first()
    )
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    result = {
        "id": lesson.id,
        "title": lesson.title,
        "content": lesson.content,
        "code_example": lesson.code_example,
        "code_language": lesson.code_language,
        "duration_mins": lesson.duration_mins,
        "position": lesson.position,
        "is_free_preview": lesson.is_free_preview,
        "quiz": None,
    }

    if lesson.quiz:
        quiz = lesson.quiz
        result["quiz"] = {
            "id": quiz.id,
            "title": quiz.title,
            "pass_score": quiz.pass_score,
            "questions": [
                {
                    "id": q.id,
                    "question": q.question,
                    "option_a": q.option_a,
                    "option_b": q.option_b,
                    "option_c": q.option_c,
                    "option_d": q.option_d,
                    "position": q.position,
                }
                for q in quiz.questions
            ],
        }

    return result


@router.post("/{lesson_id}/quiz/submit")
def submit_quiz(
    lesson_id: str,
    body: dict,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    lesson = (
        db.query(Lesson)
        .options(joinedload(Lesson.quiz).joinedload(Quiz.questions))
        .filter(Lesson.id == lesson_id)
        .first()
    )
    if not lesson or not lesson.quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")

    quiz = lesson.quiz
    answers = body.get("answers", {})

    correct_count = 0
    review = []
    for q in quiz.questions:
        user_answer = answers.get(q.id, "")
        is_correct = user_answer.lower() == q.correct_answer.lower()
        if is_correct:
            correct_count += 1
        review.append({
            "question_id": q.id,
            "question": q.question,
            "user_answer": user_answer,
            "correct_answer": q.correct_answer,
            "is_correct": is_correct,
            "explanation": q.explanation,
        })

    total = len(quiz.questions)
    score = round((correct_count / total * 100) if total > 0 else 0)
    passed = score >= quiz.pass_score

    # Save result
    result = QuizResult(
        user_id=user.id,
        quiz_id=quiz.id,
        score=score,
        passed=passed,
    )
    db.add(result)
    db.commit()

    return {
        "score": score,
        "passed": passed,
        "total_questions": total,
        "correct_count": correct_count,
        "review": review,
    }
