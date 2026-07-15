'use client'
import Link from 'next/link'
import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import type { ApiUser, ApiEnrollment, ApiCertificate } from '@/lib/api'
import styles from './ProfileClient.module.css'

interface Props {
  user:        ApiUser
  enrollments: ApiEnrollment[]
  certificates: ApiCertificate[]
  stats: {
    enrolledCourses:  number
    completedLessons: number
    certificates:     number
    quizzesPassed:    number
    totalQuizzes:     number
  }
}

type Tab = 'courses' | 'certificates'

export default function ProfileClient({
  user, enrollments, certificates, stats,
}: Props) {
  const { logout } = useAuth()
  const [tab, setTab] = useState<Tab>('courses')

  return (
    <main className={styles.page}>
      <div className={styles.layout}>

        {/* ── Left sidebar ── */}
        <aside className={styles.aside}>
          <div className={styles.avatarCard}>
            <div className={styles.avatarFallback}>
              {user.name[0].toUpperCase()}
            </div>
            <h2 className={styles.userName}>{user.name}</h2>
            <p className={styles.userEmail}>{user.email}</p>

            <div className={styles.statsStrip}>
              <div className={styles.stripItem}>
                <span className={styles.stripN}>{stats.enrolledCourses}</span>
                <span className={styles.stripL}>Courses</span>
              </div>
              <div className={styles.stripDivider} />
              <div className={styles.stripItem}>
                <span className={styles.stripN}>{stats.completedLessons}</span>
                <span className={styles.stripL}>Lessons</span>
              </div>
              <div className={styles.stripDivider} />
              <div className={styles.stripItem}>
                <span className={styles.stripN}>{stats.certificates}</span>
                <span className={styles.stripL}>Certs</span>
              </div>
            </div>

            <button
              className={`btn-ghost ${styles.signOutBtn}`}
              onClick={logout}
            >
              🚪 Sign Out
            </button>
          </div>

          <div className={styles.quizCard}>
            <h3 className={styles.quizCardTitle}>Quiz Performance</h3>
            {stats.totalQuizzes === 0 ? (
              <p className={styles.emptyText}>No quizzes taken yet.</p>
            ) : (
              <>
                <div className={styles.quizBig}>
                  <span className={styles.quizBigN}>{stats.quizzesPassed}</span>
                  <span className={styles.quizBigD}>/ {stats.totalQuizzes}</span>
                </div>
                <p className={styles.quizLabel}>Quizzes passed</p>
                <div className={styles.quizBar}>
                  <div
                    className={styles.quizFill}
                    style={{
                      width: `${Math.round((stats.quizzesPassed / stats.totalQuizzes) * 100)}%`
                    }}
                  />
                </div>
                <p className={styles.quizPct}>
                  {Math.round((stats.quizzesPassed / stats.totalQuizzes) * 100)}% pass rate
                </p>
              </>
            )}
          </div>

          <nav className={styles.navCard}>
            {([
              ['courses',      '📚 My Courses'],
              ['certificates', '🏆 Certificates'],
            ] as [Tab, string][]).map(([key, label]) => (
              <button
                key={key}
                className={`${styles.navItem} ${tab === key ? styles.navItemActive : ''}`}
                onClick={() => setTab(key)}
              >
                {label}
              </button>
            ))}
          </nav>
        </aside>

        {/* ── Main content ── */}
        <div className={styles.main}>

          {/* ── Tab: My Courses ── */}
          {tab === 'courses' && (
            <div>
              <div className={styles.sectionHead}>
                <div className="sec-label">📚 Enrolled</div>
                <h1 className={styles.title}>My Courses</h1>
              </div>

              {enrollments.length === 0 ? (
                <div className={styles.emptyState}>
                  <div className={styles.emptyIcon}>📚</div>
                  <h3 className={styles.emptyTitle}>No courses yet</h3>
                  <p className={styles.emptySub}>
                    Start learning by enrolling in a course below.
                  </p>
                  <Link href="/#courses" className="btn-candy">
                    Browse Courses →
                  </Link>
                </div>
              ) : (
                <div className={styles.coursesGrid}>
                  {enrollments.map((enrollment) => {
                    const course  = enrollment.course
                    const pct     = enrollment.progress_percent ?? 0
                    const isDone  = pct >= 100

                    return (
                      <Link
                        key={course.id}
                        href={`/courses/${course.slug}`}
                        className={styles.courseCard}
                      >
                        <div
                          className={styles.courseBanner}
                          style={{
                            background: `linear-gradient(135deg, ${course.banner_from}, ${course.banner_to})`
                          }}
                        >
                          <i
                            className={`devicon-${course.devicon}-plain colored`}
                            style={{ fontSize: '2.6rem' }}
                          />
                          {isDone && (
                            <span className={styles.completedBadge}>✓ Done</span>
                          )}
                        </div>

                        <div className={styles.courseBody}>
                          <span
                            className={styles.courseTag}
                            style={{ background: course.tag_bg, color: course.tag_color }}
                          >
                            {course.language}
                          </span>
                          <p className={styles.courseTitle}>{course.title}</p>

                          <div className={styles.progressRow}>
                            <div className={styles.progressBar}>
                              <div
                                className={styles.progressFill}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className={styles.progressPct}>{pct}%</span>
                          </div>

                          <div className={styles.courseMeta}>
                            <span>📚 {course.total_lessons} lessons</span>
                            <span>⏱ {course.total_hours} hrs</span>
                            <span>⭐ {course.rating}</span>
                          </div>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              )}
              <br />
              <div className={styles.exploreCard}>
                <div className={styles.exploreIcon}>🚀</div>
                <div>
                  <h3 className={styles.exploreTitle}>Explore more courses</h3>
                  <p className={styles.exploreSub}>
                    More courses are being added. Check back soon!
                  </p>
                </div>
                <Link href="/#courses" className="btn-candy">Browse all →</Link>
              </div>
            </div>
          )}

          {/* ── Tab: Certificates ── */}
          {tab === 'certificates' && (
            <div>
              <div className={styles.sectionHead}>
                <div className="sec-label">🏆 Earned</div>
                <h1 className={styles.title}>Certificates</h1>
              </div>

              {certificates.length === 0 ? (
                <div className={styles.emptyState}>
                  <div className={styles.emptyIcon}>🏆</div>
                  <h3 className={styles.emptyTitle}>No certificates yet</h3>
                  <p className={styles.emptySub}>
                    Complete a course to earn your first certificate.
                  </p>
                  <Link href="/#courses" className="btn-candy">
                    Start a Course →
                  </Link>
                </div>
              ) : (
                <div className={styles.certsGrid}>
                  {certificates.map((cert) => (
                    <div key={cert.id} className={styles.certCard}>
                      <div className={styles.certIcon}>🏆</div>
                      <div className={styles.certBody}>
                        <h3 className={styles.certTitle}>
                          {cert.course_title}
                        </h3>
                        <p className={styles.certLang}>
                          {cert.course_language}
                        </p>
                        <p className={styles.certDate}>
                          Issued{' '}
                          {new Date(cert.issued_at).toLocaleDateString('en-US', {
                            year: 'numeric', month: 'long', day: 'numeric'
                          })}
                        </p>
                      </div>
                      <div className={styles.certDevicon}>
                        <i
                          className={`devicon-${cert.course_devicon}-plain colored`}
                          style={{ fontSize: '2.8rem' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </main>
  )
}
