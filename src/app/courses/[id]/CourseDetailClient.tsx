'use client'
import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import type { User } from 'next-auth'
import styles from './CourseDetailClient.module.css'

interface Props {
  course: any
  user?:  User
}

export default function CourseDetailClient({ course, user }: Props) {
  // All chapters open by default
  const [openChapters, setOpenChapters] = useState<Set<string>>(
    new Set(course.chapters?.map((ch: any) => ch.id) ?? [])
  )

  const toggleChapter = (id: string) => {
    setOpenChapters((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const totalLessons = course.chapters?.reduce(
    (acc: number, ch: any) => acc + (ch.lessons?.length ?? 0), 0
  ) ?? 0

  // Find first lesson for "Start Learning" button
  const firstLesson = course.chapters?.[0]?.lessons?.[0]

  return (
    <main className={styles.page}>

      {/* Breadcrumb */}
      <div className={styles.breadcrumb}>
        <Link href="/" className={styles.bcLink}>Home</Link>
        <span className={styles.bcSep}>›</span>
        <Link href="/#courses" className={styles.bcLink}>Courses</Link>
        <span className={styles.bcSep}>›</span>
        <span className={styles.bcCurrent}>{course.title}</span>
      </div>

      <div className={styles.layout}>

        {/* ── Main ── */}
        <div className={styles.main}>

          {/* Hero banner */}
          <div className={styles.heroCard}>
            <div
              className={styles.heroBanner}
              style={{ background: `linear-gradient(135deg, ${course.banner_from}, ${course.banner_to})` }}
            >
              <i
                className={`devicon-${course.devicon}-plain colored`}
                style={{ fontSize: '5rem' }}
                aria-hidden="true"
              />
              <div
                className={styles.heroBadge}
                style={{ background: course.badge_bg, color: course.badge_color }}
              >
                {course.badge}
              </div>
            </div>

            <div className={styles.heroBody}>
              <div className={styles.tagRow}>
                <span
                  className={styles.tag}
                  style={{ background: course.tag_bg, color: course.tag_color }}
                >
                  {course.language}
                </span>
                <span className={styles.levelBadge} data-level={course.level}>
                  {course.level}
                </span>
              </div>
              <h1 className={styles.courseTitle}>{course.title}</h1>
              <p className={styles.courseDesc}>{course.description}</p>
              <div className={styles.metaRow}>
                <div className={styles.metaItem}>📚 {totalLessons} lessons</div>
                <div className={styles.metaItem}>⏱ {course.total_hours} hours</div>
                <div className={styles.metaItem}>⭐ {course.rating}</div>
                <div className={styles.metaItem}>📊 {course.level}</div>
              </div>
            </div>
          </div>

          {/* What you'll learn */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>What you&apos;ll learn</h2>
            <div className={styles.topicsGrid}>
              {course.chapters?.flatMap((ch: any) =>
                ch.lessons?.map((lesson: any) => (
                  <div key={lesson.id} className={styles.topicItem}>
                    <span className={styles.topicCheck}>✓</span>
                    <span>{lesson.title}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Course Curriculum */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Course Curriculum</h2>
            <p className={styles.cardSub}>
              {totalLessons} lessons · {course.total_hours} hours total
            </p>

            <div className={styles.curriculum}>
              {course.chapters?.map((chapter: any, chIdx: number) => {
                const isOpen    = openChapters.has(chapter.id)
                const lessons   = chapter.lessons ?? []

                return (
                  <div key={chapter.id} className={styles.chapter}>

                    {/* Chapter header */}
                    <button
                      className={styles.chapterBtn}
                      onClick={() => toggleChapter(chapter.id)}
                      aria-expanded={isOpen}
                    >
                      <div className={styles.chapterLeft}>
                        <div className={`${styles.chapterArrow} ${isOpen ? styles.chapterArrowOpen : ''}`}>
                          ▸
                        </div>
                        <div className={styles.chapterInfo}>
                          <span className={styles.chapterNum}>
                            Section {chIdx + 1}
                          </span>
                          <span className={styles.chapterTitle}>
                            {chapter.title}
                          </span>
                        </div>
                      </div>
                      <span className={styles.chapterMeta}>
                        {lessons.length} lesson{lessons.length !== 1 ? 's' : ''}
                      </span>
                    </button>

                    {/* Lessons */}
                    {isOpen && (
                      <div className={styles.lessonList}>
                        {lessons.map((lesson: any, idx: number) => {
                          const isFree = lesson.is_free_preview || lesson.position === 1
                          return (
                            <Link
                              key={lesson.id}
                              href={`/courses/${course.slug}/lessons/${lesson.id}`}
                              className={styles.lessonRow}
                            >
                              <div className={styles.lessonLeft}>
                                <div className={styles.lessonNumBadge}>
                                  {String(idx + 1).padStart(2, '0')}
                                </div>
                                <div className={styles.lessonInfo}>
                                  <span className={styles.lessonTitle}>
                                    {lesson.title}
                                  </span>
                                </div>
                              </div>

                              <div className={styles.lessonRight}>
                                <span className={styles.lessonDur}>
                                  {lesson.duration_mins} min
                                </span>
                                {isFree ? (
                                  <span className={styles.badgeFree}>
                                    Free
                                  </span>
                                ) : (
                                  <span className={styles.badgePro}>
                                    💎 Pro
                                  </span>
                                )}
                              </div>
                            </Link>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* ── Sidebar ── */}
        <div className={styles.sidebar}>

          {/* Welcome + Start */}
          <div className={styles.welcomeCard}>
            <div className={styles.welcomeTop}>
              {user?.image ? (
                <Image
                  src={user.image}
                  alt={user.name ?? ''}
                  width={48} height={48}
                  className={styles.userAvatar}
                />
              ) : (
                <div className={styles.userAvatarFallback}>
                  {(user?.name ?? 'U')[0].toUpperCase()}
                </div>
              )}
              <div>
                <p className={styles.welcomeLabel}>Welcome back,</p>
                <p className={styles.welcomeName}>
                  {user?.name?.split(' ')[0] ?? 'Learner'}!
                </p>
              </div>
            </div>

            {firstLesson ? (
              <Link
                href={`/courses/${course.slug}/lessons/${firstLesson.id}`}
                className={`btn-candy ${styles.startBtn}`}
              >
                ▶ Start Learning
                <span className={styles.arrowCircle}>→</span>
              </Link>
            ) : (
              <button className={`btn-candy ${styles.startBtn}`}>
                ▶ Start Learning
                <span className={styles.arrowCircle}>→</span>
              </button>
            )}
          </div>

          {/* Stats */}
          <div className={styles.statsCard}>
            {[
              { label: 'Level',    val: course.level                  },
              { label: 'Language', val: course.language               },
              { label: 'Lessons',  val: totalLessons                  },
              { label: 'Duration', val: `${course.total_hours} hours` },
              { label: 'Rating',   val: `⭐ ${course.rating}`         },
            ].map((s) => (
              <div key={s.label} className={styles.statRow}>
                <span className={styles.statLabel}>{s.label}</span>
                <span className={styles.statVal}>{s.val}</span>
              </div>
            ))}
            <div className={`${styles.statRow} ${styles.statLast}`}>
              <span className={styles.statLabel}>Access</span>
              <span className={styles.statValGreen}>✓ Enrolled</span>
            </div>
          </div>

          {/* Share */}
          <div className={styles.shareCard}>
            <p className={styles.shareLabel}>Share this course</p>
            <div className={styles.shareRow}>
              {['Twitter', 'LinkedIn', 'Copy link'].map((s) => (
                <button key={s} className={styles.shareBtn}>{s}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
