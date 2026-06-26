import { auth } from '@/auth'
import { redirect, notFound } from 'next/navigation'
import { getCourseBySlug } from '@/lib/db'
import CourseDetailClient from './CourseDetailClient'

interface Props {
  params: { id: string }
}

export default async function CourseDetailPage({ params }: Props) {
  // Auth guard — must be logged in
  const session = await auth()
  if (!session) {
    redirect(`/login?callbackUrl=/courses/${params.id}`)
  }

  // Fetch course from Supabase using the slug
  const course = await getCourseBySlug(params.id)
  if (!course) notFound()

  return (
    <CourseDetailClient
      course={course}
      user={session.user}
    />
  )
}