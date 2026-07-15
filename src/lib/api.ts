const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface FetchOptions extends RequestInit {
  token?: string;
}

async function request<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const { token, ...fetchOpts } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...fetchOpts,
    headers,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(error.detail || `Request failed: ${res.status}`);
  }

  return res.json();
}

// ── Auth ──────────────────────────────────────────────────

export interface ApiUser {
  id: string;
  name: string;
  email: string;
  role: string;
  image: string | null;
  created_at: string;
}

export interface AuthToken {
  access_token: string;
  token_type: string;
  user: ApiUser;
}

export async function apiSignup(name: string, email: string, password: string) {
  return request<AuthToken>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export async function apiLogin(email: string, password: string) {
  return request<AuthToken>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function apiGetMe(token: string) {
  return request<ApiUser>("/api/auth/me", { token });
}

// ── OAuth ─────────────────────────────────────────────────

export function getGoogleAuthUrl() {
  return `${API_BASE}/api/auth/google`;
}

export function getGithubAuthUrl() {
  return `${API_BASE}/api/auth/github`;
}

// ── Courses ───────────────────────────────────────────────

export interface ApiCourse {
  id: string;
  slug: string;
  title: string;
  description: string;
  language: string;
  devicon: string;
  level: string;
  banner_from: string;
  banner_to: string;
  tag_color: string;
  tag_bg: string;
  badge: string;
  badge_bg: string;
  badge_color: string;
  is_published: boolean;
  total_lessons: number;
  total_hours: number;
  rating: number;
  instructor: string | null;
  created_at: string;
}

export interface ApiLesson {
  id: string;
  title: string;
  content: string;
  code_example: string | null;
  code_language: string | null;
  duration_mins: number;
  position: number;
  is_free_preview: boolean;
}

export interface ApiChapter {
  id: string;
  title: string;
  position: number;
  lessons: ApiLesson[];
}

export interface ApiCourseDetail extends ApiCourse {
  chapters: ApiChapter[];
}

export async function apiListCourses() {
  return request<ApiCourse[]>("/api/courses/");
}

export async function apiGetCourse(slug: string, token?: string) {
  return request<ApiCourseDetail>(`/api/courses/${slug}`, { token });
}

export async function apiEnrollCourse(slug: string, token: string) {
  return request<any>(`/api/courses/${slug}/enroll`, {
    method: "POST",
    token,
  });
}

export async function apiGetProgress(slug: string, token: string) {
  return request<{
    course_id: string;
    total_lessons: number;
    completed_lessons: number;
    progress_percent: number;
  }>(`/api/courses/${slug}/progress`, { token });
}

export async function apiCompleteLesson(slug: string, lessonId: string, token: string) {
  return request<any>(`/api/courses/${slug}/complete-lesson`, {
    method: "POST",
    token,
    body: JSON.stringify({ lesson_id: lessonId }),
  });
}

// ── Lessons ───────────────────────────────────────────────

export interface ApiQuizQuestion {
  id: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  position: number;
}

export interface ApiQuiz {
  id: string;
  title: string;
  pass_score: number;
  questions: ApiQuizQuestion[];
}

export interface ApiLessonDetail extends ApiLesson {
  quiz: ApiQuiz | null;
}

export async function apiGetLesson(lessonId: string, token: string) {
  return request<ApiLessonDetail>(`/api/lessons/${lessonId}`, { token });
}

export async function apiSubmitQuiz(lessonId: string, answers: Record<string, string>, token: string) {
  return request<{
    score: number;
    passed: boolean;
    total_questions: number;
    correct_count: number;
    review: Array<{
      question_id: string;
      question: string;
      user_answer: string;
      correct_answer: string;
      is_correct: boolean;
      explanation: string;
    }>;
  }>(`/api/lessons/${lessonId}/quiz/submit`, {
    method: "POST",
    token,
    body: JSON.stringify({ answers }),
  });
}

// ── Profile ───────────────────────────────────────────────

export interface ApiProfile {
  user: ApiUser;
  enrolled_courses: number;
  completed_lessons: number;
  certificates: number;
  quizzes_passed: number;
  total_quizzes: number;
}

export interface ApiEnrollment {
  enrollment_id: string;
  enrolled_at: string;
  progress_percent: number;
  course: {
    id: string;
    slug: string;
    title: string;
    language: string;
    devicon: string;
    level: string;
    banner_from: string;
    banner_to: string;
    tag_color: string;
    tag_bg: string;
    total_lessons: number;
    total_hours: number;
    rating: number;
  };
}

export interface ApiCertificate {
  id: string;
  course_title: string;
  course_language: string;
  course_devicon: string;
  issued_at: string;
}

export async function apiGetProfile(token: string) {
  return request<ApiProfile>("/api/profile/", { token });
}

export async function apiGetEnrollments(token: string) {
  return request<ApiEnrollment[]>("/api/profile/enrollments", { token });
}

export async function apiGetCertificates(token: string) {
  return request<ApiCertificate[]>("/api/profile/certificates", { token });
}

// ── Compiler ──────────────────────────────────────────────

export async function apiCompile(language: string, code: string, stdin?: string) {
  return request<{ stdout: string; stderr: string; exit_code: number }>("/api/compile/", {
    method: "POST",
    body: JSON.stringify({ language, code, stdin: stdin || "" }),
  });
}
