'use client'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { useAuthModal } from '@/lib/auth-modal-context'
import type { ApiCourse } from '@/lib/api'
import styles from './CourseCard.module.css'

interface Props { course: ApiCourse }

export default function CourseCard({ course }: Props) {
  const { user } = useAuth()
  const router = useRouter()
  const { open } = useAuthModal()

  const handleClick = () => {
    if (user) {
      router.push(`/courses/${course.slug}`)
    } else {
      open(`/courses/${course.slug}`)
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
        style={{ background: `linear-gradient(135deg, ${course.banner_from}, ${course.banner_to})` }}
      >
        <i className={`devicon-${course.devicon}-plain colored ${styles.devicon}`} aria-hidden="true" />
        <div
          className={styles.badge}
          style={{ background: course.badge_bg, color: course.badge_color }}
        >
          {course.badge}
        </div>

        {!user && (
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
          style={{ background: course.tag_bg, color: course.tag_color }}
        >
          {course.language}
        </span>
        <h3 className={styles.title}>{course.title}</h3>
        <p className={styles.desc}>{course.description}</p>
        <div className={styles.meta}>
          <span>📚 {course.total_lessons} lessons</span>
          <span>⏱ {course.total_hours} hrs</span>
          <span>⭐ {course.rating}</span>
        </div>
        <div className={styles.level}>
          <span className={styles.levelBadge} data-level={course.level}>
            {course.level}
          </span>
          {course.instructor && (
            <span className={styles.instructor}>by {course.instructor}</span>
          )}
        </div>
      </div>
    </div>
  )
}
