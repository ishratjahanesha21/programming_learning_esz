import { auth } from '@/auth'
import { redirect, notFound } from 'next/navigation'
import {
  getLessonById,
  getCourseBySlug,
  getQuizByLesson,
  getCompletedLessons,
} from '@/lib/db'
import { supabase } from '@/lib/supabase'
import LessonClient from './LessonClient'
import ProGate from './ProGate'

interface Props {
  params: { id: string; lessonId: string }
}

export default async function LessonPage({ params }: Props) {
  // Must be logged in
  const session = await auth()
  if (!session) {
    redirect(
      `/login?callbackUrl=/courses/${params.id}/lessons/${params.lessonId}`
    )
  }

  // Fetch lesson + course + quiz in parallel
  const [lesson, course, quiz] = await Promise.all([
    getLessonById(params.lessonId),
    getCourseBySlug(params.id),
    getQuizByLesson(params.lessonId),
  ])

  if (!lesson || !course) notFound()

  // ── Pro access check ──────────────────────────────────────
  // Check if user has Pro subscription in DB
  const { data: proRow } = await supabase
    .from('users')
    .select('role')
    .eq('id', session.user.id)
    .single()

  const isPro      = proRow?.role === 'pro' || proRow?.role === 'admin'
  const isFreeLesson = lesson.is_free_preview || lesson.position === 1

  // If not Pro and not a free lesson → show the upgrade gate
  if (!isPro && !isFreeLesson) {
    return (
      <ProGate
        lessonTitle={lesson.title}
        courseSlug={params.id}
      />
    )
  }

  // ── Full lesson access ────────────────────────────────────
  const completedLessons = await getCompletedLessons(
    session.user.id,
    course.id
  )

  // Flatten all lessons in order
  const allLessons =
    course.chapters
      ?.sort((a: any, b: any) => a.position - b.position)
      .flatMap((ch: any) =>
        (ch.lessons ?? []).sort(
          (a: any, b: any) => a.position - b.position
        )
      ) ?? []

  const currentIndex = allLessons.findIndex(
    (l: any) => l.id === params.lessonId
  )
  const prevLesson = allLessons[currentIndex - 1] ?? null
  const nextLesson = allLessons[currentIndex + 1] ?? null

  return (
    <LessonClient
      lesson={lesson}
      course={course}
      quiz={quiz}
      user={session.user}
      allLessons={allLessons}
      completedLessons={completedLessons}
      prevLesson={prevLesson}
      nextLesson={nextLesson}
      courseSlug={params.id}
      isPro={isPro}
    />
  )
}
