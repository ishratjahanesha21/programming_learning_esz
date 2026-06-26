import { supabase } from './supabase'

// ── Types ──────────────────────────────────────────────────

export interface DBCourse {
  id:           string
  slug:         string
  title:        string
  description:  string
  language:     string
  devicon:      string
  level:        string
  banner_from:  string
  banner_to:    string
  tag_color:    string
  tag_bg:       string
  badge:        string
  badge_bg:     string
  badge_color:  string
  is_published: boolean
  total_lessons:number
  total_hours:  number
  rating:       number
}

export interface DBChapter {
  id:        string
  course_id: string
  title:     string
  position:  number
  lessons:   DBLesson[]
}

export interface DBLesson {
  id:              string
  chapter_id:      string
  course_id:       string
  title:           string
  content:         string
  code_example:    string
  code_language:   string
  duration_mins:   number
  position:        number
  is_free_preview: boolean
}

export interface DBQuiz {
  id:         string
  lesson_id:  string
  title:      string
  pass_score: number
  quiz_questions: DBQuestion[]
}

export interface DBQuestion {
  id:             string
  question:       string
  option_a:       string
  option_b:       string
  option_c:       string
  option_d:       string
  correct_option: string
  explanation:    string
  position:       number
}

export interface DBProgress {
  user_id:          string
  course_id:        string
  course_title:     string
  total_lessons:    number
  completed_lessons:number
  progress_percent: number
}

// ── Course queries ─────────────────────────────────────────

export async function getAllCourses(): Promise<DBCourse[]> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('is_published', true)
    .order('created_at')

  if (error) { console.error('getAllCourses:', error); return [] }
  return data ?? []
}

export async function getCourseBySlug(slug: string) {
  const { data, error } = await supabase
    .from('courses')
    .select(`
      *,
      chapters (
        *,
        lessons (*)
      )
    `)
    .eq('slug', slug)
    .single()

  if (error) { console.error('getCourseBySlug:', error); return null }

  // Sort chapters and lessons by position
  if (data?.chapters) {
    data.chapters.sort((a: DBChapter, b: DBChapter) => a.position - b.position)
    data.chapters.forEach((ch: DBChapter) => {
      if (ch.lessons) {
        ch.lessons.sort((a: DBLesson, b: DBLesson) => a.position - b.position)
      }
    })
  }

  return data
}

// ── Lesson queries ─────────────────────────────────────────

export async function getLessonById(lessonId: string) {
  const { data, error } = await supabase
    .from('lessons')
    .select('*')
    .eq('id', lessonId)
    .single()

  if (error) { console.error('getLessonById:', error); return null }
  return data
}

// ── Quiz queries ───────────────────────────────────────────

export async function getQuizByLesson(lessonId: string): Promise<DBQuiz | null> {
  const { data, error } = await supabase
    .from('quizzes')
    .select(`*, quiz_questions (*)`)
    .eq('lesson_id', lessonId)
    .single()

  if (error) { return null }

  if (data?.quiz_questions) {
    data.quiz_questions.sort(
      (a: DBQuestion, b: DBQuestion) => a.position - b.position
    )
  }

  return data
}

// ── Progress queries ───────────────────────────────────────

export async function getUserProgress(
  userId: string,
  courseId: string
): Promise<DBProgress | null> {
  const { data, error } = await supabase
    .from('user_course_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .single()

  if (error) { return null }
  return data
}

export async function getCompletedLessons(
  userId: string,
  courseId: string
): Promise<string[]> {
  const { data, error } = await supabase
    .from('lesson_progress')
    .select('lesson_id')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .eq('is_completed', true)

  if (error) { return [] }
  return (data ?? []).map((r: { lesson_id: string }) => r.lesson_id)
}

export async function markLessonComplete(
  userId: string,
  lessonId: string,
  courseId: string
) {
  const { error } = await supabase
    .from('lesson_progress')
    .upsert({
      user_id:      userId,
      lesson_id:    lessonId,
      course_id:    courseId,
      is_completed: true,
      completed_at: new Date().toISOString(),
    })

  if (error) { console.error('markLessonComplete:', error) }
}

export async function enrollUser(userId: string, courseId: string) {
  await supabase
    .from('enrollments')
    .upsert({ user_id: userId, course_id: courseId })
}

// ── Quiz attempt ───────────────────────────────────────────

export async function saveQuizAttempt(
  userId:  string,
  quizId:  string,
  score:   number,
  passed:  boolean,
  answers: Record<string, string>
) {
  await supabase.from('quiz_attempts').insert({
    user_id:  userId,
    quiz_id:  quizId,
    score,
    passed,
    answers,
  })
}

// ── Comments ───────────────────────────────────────────────

export async function getComments(lessonId: string) {
  const { data, error } = await supabase
    .from('comments')
    .select(`
      *,
      users ( name, image )
    `)
    .eq('lesson_id', lessonId)
    .is('parent_id', null)
    .order('created_at', { ascending: false })

  if (error) { return [] }
  return data ?? []
}

export async function addComment(
  userId:   string,
  lessonId: string,
  content:  string,
  parentId?: string
) {
  const { data, error } = await supabase
    .from('comments')
    .insert({
      user_id:   userId,
      lesson_id: lessonId,
      content,
      parent_id: parentId ?? null,
    })
    .select(`*, users ( name, image )`)
    .single()

  if (error) { console.error('addComment:', error); return null }
  return data
}

// ── Search history ─────────────────────────────────────────

export async function saveSearchHistory(userId: string, query: string) {
  await supabase
    .from('search_history')
    .insert({ user_id: userId, query })
}

export async function getSearchHistory(userId: string) {
  const { data } = await supabase
    .from('search_history')
    .select('query, searched_at')
    .eq('user_id', userId)
    .order('searched_at', { ascending: false })
    .limit(10)

  return data ?? []
}

// ── Certificate ────────────────────────────────────────────

export async function issueCertificate(userId: string, courseId: string) {
  await supabase
    .from('certificates')
    .upsert({ user_id: userId, course_id: courseId })
}

export async function getUserCertificates(userId: string) {
  const { data } = await supabase
    .from('certificates')
    .select(`*, courses ( title, language, devicon )`)
    .eq('user_id', userId)
    .order('issued_at', { ascending: false })

  return data ?? []
}