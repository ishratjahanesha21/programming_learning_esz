import { redirect, notFound } from 'next/navigation'
import { apiGetCourse } from '@/lib/api'
import CourseDetailClient from './CourseDetailClient'

interface Props {
  params: { id: string }
}

export default async function CourseDetailPage({ params }: Props) {
  let course
  try {
    course = await apiGetCourse(params.id)
  } catch {
    notFound()
  }

  if (!course) notFound()

  return <CourseDetailClient course={course} />
}
