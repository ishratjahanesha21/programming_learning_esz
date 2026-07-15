from datetime import datetime
from typing import Optional, List
from uuid import UUID
from pydantic import BaseModel, EmailStr


# ── Auth ──────────────────────────────────────────────────

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: UUID
    name: str
    email: str
    role: str
    image: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


# ── Course ────────────────────────────────────────────────

class CourseBase(BaseModel):
    slug: str
    title: str
    description: str
    language: str
    devicon: str
    level: str = "Beginner"
    banner_from: str = "#dbeafe"
    banner_to: str = "#bfdbfe"
    tag_color: str = "#1d4ed8"
    tag_bg: str = "#dbeafe"
    badge: str = "FREE"
    badge_bg: str = "#FBBF24"
    badge_color: str = "#1E293B"
    instructor: Optional[str] = None


class CourseCreate(CourseBase):
    pass


class CourseResponse(CourseBase):
    id: UUID
    is_published: bool
    total_lessons: int
    total_hours: float
    rating: float
    created_at: datetime

    class Config:
        from_attributes = True


class CourseDetailResponse(CourseResponse):
    chapters: List["ChapterResponse"] = []


# ── Chapter ───────────────────────────────────────────────

class ChapterResponse(BaseModel):
    id: UUID
    title: str
    position: int
    lessons: List["LessonResponse"] = []

    class Config:
        from_attributes = True


# ── Lesson ────────────────────────────────────────────────

class LessonResponse(BaseModel):
    id: UUID
    title: str
    content: str
    code_example: Optional[str] = None
    code_language: Optional[str] = None
    duration_mins: int
    position: int
    is_free_preview: bool

    class Config:
        from_attributes = True


class LessonDetailResponse(LessonResponse):
    quiz: Optional["QuizResponse"] = None


# ── Quiz ──────────────────────────────────────────────────

class QuizResponse(BaseModel):
    id: UUID
    title: str
    pass_score: int
    questions: List["QuestionResponse"] = []

    class Config:
        from_attributes = True


class QuestionResponse(BaseModel):
    id: UUID
    question: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str
    position: int

    class Config:
        from_attributes = True


class QuizSubmit(BaseModel):
    answers: dict  # {question_id: "a"|"b"|"c"|"d"}


class QuizResult(BaseModel):
    score: int
    passed: bool
    total_questions: int
    correct_count: int
    review: List[dict]


# ── Progress ──────────────────────────────────────────────

class EnrollmentResponse(BaseModel):
    id: UUID
    course: CourseResponse
    enrolled_at: datetime

    class Config:
        from_attributes = True


class ProgressResponse(BaseModel):
    course_id: UUID
    total_lessons: int
    completed_lessons: int
    progress_percent: float


class MarkCompleteRequest(BaseModel):
    lesson_id: UUID


# ── Profile ───────────────────────────────────────────────

class ProfileResponse(BaseModel):
    user: UserResponse
    enrolled_courses: int
    completed_lessons: int
    certificates: int
    quizzes_passed: int
    total_quizzes: int


class CertificateResponse(BaseModel):
    id: UUID
    course_title: str
    course_language: str
    course_devicon: str
    issued_at: datetime
