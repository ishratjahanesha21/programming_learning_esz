'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import {
  apiGetProfile, apiGetEnrollments, apiGetCertificates,
  ApiProfile, ApiEnrollment, ApiCertificate,
} from '@/lib/api'
import ProfileClient from './ProfileClient'

export default function ProfilePage() {
  const { user, token, loading } = useAuth()
  const router = useRouter()
  const [profile, setProfile] = useState<ApiProfile | null>(null)
  const [enrollments, setEnrollments] = useState<ApiEnrollment[]>([])
  const [certificates, setCertificates] = useState<ApiCertificate[]>([])
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login?callbackUrl=/profile')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (!token) return
    Promise.all([
      apiGetProfile(token),
      apiGetEnrollments(token),
      apiGetCertificates(token),
    ]).then(([p, e, c]) => {
      setProfile(p)
      setEnrollments(e)
      setCertificates(c)
    }).catch(() => {}).finally(() => setLoadingData(false))
  }, [token])

  if (loading || loadingData || !profile) {
    return <main style={{ padding: '4rem', textAlign: 'center' }}>Loading...</main>
  }

  return (
    <ProfileClient
      user={profile.user}
      enrollments={enrollments}
      certificates={certificates}
      stats={{
        enrolledCourses: profile.enrolled_courses,
        completedLessons: profile.completed_lessons,
        certificates: profile.certificates,
        quizzesPassed: profile.quizzes_passed,
        totalQuizzes: profile.total_quizzes,
      }}
    />
  )
}
