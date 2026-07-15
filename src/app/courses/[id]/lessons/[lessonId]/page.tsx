import { notFound } from 'next/navigation'
import { apiGetCourse } from '@/lib/api'
import LessonClient from './LessonClient'

interface Props {
  params: { id: string; lessonId: string }
}

export default async function LessonPage({ params }: Props) {
  let course
  try {
    course = await apiGetCourse(params.id)
  } catch {
    notFound()
  }

  if (!course) notFound()

  // Flatten all lessons in order
  const allLessons = course.chapters
    ?.sort((a, b) => a.position - b.position)
    .flatMap((ch) =>
      (ch.lessons ?? []).sort((a, b) => a.position - b.position)
    ) ?? []

  const lesson = allLessons.find((l) => l.id === params.lessonId)
  if (!lesson) notFound()

  const currentIndex = allLessons.findIndex((l) => l.id === params.lessonId)
  const prevLesson = allLessons[currentIndex - 1] ?? null
  const nextLesson = allLessons[currentIndex + 1] ?? null

  return (
    <LessonClient
      lesson={lesson}
      course={course}
      allLessons={allLessons}
      prevLesson={prevLesson}
      nextLesson={nextLesson}
      courseSlug={params.id}
    />
  )
}
