'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useAuthModal } from '@/lib/auth-modal-context'
import type { Course } from '@/lib/data'
import styles from './CourseCard.module.css'

interface Props { course: Course }

export default function CourseCard({ course }: Props) {
  const { data: session } = useSession()
  const router = useRouter()
  const { open } = useAuthModal()

  const handleClick = () => {
    if (session) {
      router.push(`/courses/${course.id}`)
    } else {
      // Open auth modal, and after login redirect to course page
      open(`/courses/${course.id}`)
    }
  }

  return (
    <div
      className={styles.card}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
      aria-label={`View ${course.title}`}
    >
      {/* Banner */}
      <div
        className={styles.banner}
        style={{ background: `linear-gradient(135deg, ${course.bannerFrom}, ${course.bannerTo})` }}
      >
        <i className={`devicon-${course.devicon}-plain colored ${styles.devicon}`} aria-hidden="true" />
        <div
          className={styles.badge}
          style={{ background: course.badgeBg, color: course.badgeColor }}
        >
          {course.badge}
        </div>

        {/* Lock overlay if not logged in */}
        {!session && (
          <div className={styles.lockOverlay}>
            <span className={styles.lockIcon}>🔒</span>
            <span className={styles.lockText}>Sign in to view</span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className={styles.body}>
        <span
          className={styles.tag}
          style={{ background: course.tagBg, color: course.tagColor }}
        >
          {course.tag}
        </span>
        <h3 className={styles.title}>{course.title}</h3>
        <p className={styles.desc}>{course.desc}</p>
        <div className={styles.meta}>
          <span>📚 {course.lessons} lessons</span>
          <span>⏱ {course.hours} hrs</span>
          <span>⭐ {course.rating}</span>
        </div>
        <div className={styles.level}>
          <span
            className={styles.levelBadge}
            data-level={course.level}
          >
            {course.level}
          </span>
          <span className={styles.instructor}>by {course.instructor}</span>
        </div>
      </div>
    </div>
  )
}
