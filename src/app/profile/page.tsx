import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { getUserCertificates, getSearchHistory } from '@/lib/db'
import ProfileClient from './ProfileClient'

export default async function ProfilePage() {
  const session = await auth()
  if (!session) redirect('/login?callbackUrl=/profile')

  const userId = session.user.id

  // ── Enrolled courses with course details ──────────────────
  const { data: enrollments } = await supabase
    .from('enrollments')
    .select(`
      enrolled_at,
      completed_at,
      courses (
        id, slug, title, language, devicon,
        banner_from, banner_to, tag_bg, tag_color,
        total_lessons, total_hours, rating, level
      )
    `)
    .eq('user_id', userId)
    .order('enrolled_at', { ascending: false })

  // ── Progress percent per course ───────────────────────────
  const { data: progressRows } = await supabase
    .from('user_course_progress')
    .select('course_id, completed_lessons, total_lessons, progress_percent')
    .eq('user_id', userId)

  const progressMap: Record<string, number> = {}
  progressRows?.forEach((p: any) => {
    progressMap[p.course_id] = Number(p.progress_percent ?? 0)
  })

  // ── Quiz summary ──────────────────────────────────────────
  const { data: quizAttempts } = await supabase
    .from('quiz_attempts')
    .select('passed, score, attempted_at')
    .eq('user_id', userId)

  const totalQuizzes  = quizAttempts?.length ?? 0
  const passedQuizzes = quizAttempts?.filter((q: any) => q.passed).length ?? 0

  // ── Completed lessons total ───────────────────────────────
  const { count: completedLessonsCount } = await supabase
    .from('lesson_progress')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_completed', true)

  // ── Certificates & search history ────────────────────────
  const certificates  = await getUserCertificates(userId)
  const searchHistory = await getSearchHistory(userId)

  const stats = {
    enrolledCourses:  enrollments?.length ?? 0,
    completedLessons: completedLessonsCount ?? 0,
    certificates:     certificates.length,
    quizzesPassed:    passedQuizzes,
    totalQuizzes,
  }

  return (
    <ProfileClient
      user={session.user}
      enrollments={enrollments ?? []}
      progressMap={progressMap}
      stats={stats}
      certificates={certificates}
      searchHistory={searchHistory}
    />
  )
}