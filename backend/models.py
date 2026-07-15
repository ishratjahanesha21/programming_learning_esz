import uuid
from datetime import datetime, timezone
from sqlalchemy import (
    Column, String, Integer, Float, Boolean, Text, ForeignKey, DateTime
)
from sqlalchemy.orm import relationship
from database import Base


def gen_id():
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=gen_id)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    password_hash = Column(String, nullable=True)
    role = Column(String, default="user")
    image = Column(String, nullable=True)
    oauth_provider = Column(String, nullable=True)
    oauth_id = Column(String, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    enrollments = relationship("Enrollment", back_populates="user")
    completions = relationship("LessonCompletion", back_populates="user")
    quiz_results = relationship("QuizResult", back_populates="user")


class Course(Base):
    __tablename__ = "courses"

    id = Column(String, primary_key=True, default=gen_id)
    slug = Column(String, unique=True, nullable=False, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, default="")
    language = Column(String, nullable=False)
    devicon = Column(String, default="")
    level = Column(String, default="Beginner")
    banner_from = Column(String, default="#dbeafe")
    banner_to = Column(String, default="#bfdbfe")
    tag_color = Column(String, default="#1d4ed8")
    tag_bg = Column(String, default="#dbeafe")
    badge = Column(String, default="")
    badge_bg = Column(String, default="#8B5CF6")
    badge_color = Column(String, default="#fff")
    is_published = Column(Boolean, default=True)
    total_lessons = Column(Integer, default=0)
    total_hours = Column(Float, default=0)
    rating = Column(Float, default=4.8)
    instructor = Column(String, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    chapters = relationship("Chapter", back_populates="course", order_by="Chapter.position")


class Chapter(Base):
    __tablename__ = "chapters"

    id = Column(String, primary_key=True, default=gen_id)
    course_id = Column(String, ForeignKey("courses.id"), nullable=False)
    title = Column(String, nullable=False)
    position = Column(Integer, default=0)

    course = relationship("Course", back_populates="chapters")
    lessons = relationship("Lesson", back_populates="chapter", order_by="Lesson.position")


class Lesson(Base):
    __tablename__ = "lessons"

    id = Column(String, primary_key=True, default=gen_id)
    chapter_id = Column(String, ForeignKey("chapters.id"), nullable=False)
    title = Column(String, nullable=False)
    content = Column(Text, default="")
    code_example = Column(Text, nullable=True)
    code_language = Column(String, nullable=True)
    duration_mins = Column(Integer, default=5)
    position = Column(Integer, default=0)
    is_free_preview = Column(Boolean, default=False)

    chapter = relationship("Chapter", back_populates="lessons")
    quiz = relationship("Quiz", back_populates="lesson", uselist=False)


class Quiz(Base):
    __tablename__ = "quizzes"

    id = Column(String, primary_key=True, default=gen_id)
    lesson_id = Column(String, ForeignKey("lessons.id"), unique=True, nullable=False)
    title = Column(String, default="Quiz")
    pass_score = Column(Integer, default=70)

    lesson = relationship("Lesson", back_populates="quiz")
    questions = relationship("QuizQuestion", back_populates="quiz", order_by="QuizQuestion.position")


class QuizQuestion(Base):
    __tablename__ = "quiz_questions"

    id = Column(String, primary_key=True, default=gen_id)
    quiz_id = Column(String, ForeignKey("quizzes.id"), nullable=False)
    question = Column(Text, nullable=False)
    option_a = Column(String, nullable=False)
    option_b = Column(String, nullable=False)
    option_c = Column(String, nullable=False)
    option_d = Column(String, nullable=False)
    correct_answer = Column(String, nullable=False)
    explanation = Column(Text, default="")
    position = Column(Integer, default=0)

    quiz = relationship("Quiz", back_populates="questions")


class Enrollment(Base):
    __tablename__ = "enrollments"

    id = Column(String, primary_key=True, default=gen_id)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    course_id = Column(String, ForeignKey("courses.id"), nullable=False)
    enrolled_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="enrollments")
    course = relationship("Course")


class LessonCompletion(Base):
    __tablename__ = "lesson_completions"

    id = Column(String, primary_key=True, default=gen_id)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    lesson_id = Column(String, ForeignKey("lessons.id"), nullable=False)
    completed_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="completions")
    lesson = relationship("Lesson")


class QuizResult(Base):
    __tablename__ = "quiz_results"

    id = Column(String, primary_key=True, default=gen_id)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    quiz_id = Column(String, ForeignKey("quizzes.id"), nullable=False)
    score = Column(Float, default=0)
    passed = Column(Boolean, default=False)
    taken_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="quiz_results")
    quiz = relationship("Quiz")


class Certificate(Base):
    __tablename__ = "certificates"

    id = Column(String, primary_key=True, default=gen_id)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    course_id = Column(String, ForeignKey("courses.id"), nullable=False)
    issued_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    course = relationship("Course")
