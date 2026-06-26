'use client'
import Link from 'next/link'
import styles from './ProGate.module.css'

interface Props {
  lessonTitle: string
  courseSlug:  string
}

export default function ProGate({ lessonTitle, courseSlug }: Props) {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.lockIcon}>🔒</div>
        <div className={styles.proBadge}>💎 Pro Required</div>

        <h1 className={styles.title}>This lesson is for Pro members</h1>
        <p className={styles.sub}>
          <strong>&ldquo;{lessonTitle}&rdquo;</strong> is locked on the Free plan.
          Upgrade to Pro to unlock every lesson in every course instantly.
        </p>

        <div className={styles.featureGrid}>
          {[
            { icon: '📚', text: 'All lessons in all courses' },
            { icon: '🏆', text: 'Completion certificates'   },
            { icon: '🧩', text: 'Quizzes & assessments'     },
            { icon: '📊', text: 'Progress tracking'         },
            { icon: '🚫', text: 'Ad-free experience'        },
            { icon: '⚡', text: 'Priority support'          },
          ].map((f) => (
            <div key={f.text} className={styles.feature}>
              <span className={styles.featureIcon}>{f.icon}</span>
              <span className={styles.featureText}>{f.text}</span>
            </div>
          ))}
        </div>

        <div className={styles.priceBox}>
          <div className={styles.priceLeft}>
            <span className={styles.priceAmt}>$9.99</span>
            <span className={styles.pricePer}>/ month</span>
          </div>
          <div className={styles.priceRight}>
            <span className={styles.priceSave}>or $6.99/mo billed yearly</span>
            <span className={styles.priceSavePill}>Save 30%</span>
          </div>
        </div>

        <div className={styles.actions}>
          <Link href="/pricing" className={`btn-candy ${styles.upgradeBtn}`}>
            💎 Upgrade to Pro →
          </Link>
          <Link href={`/courses/${courseSlug}`} className="btn-ghost">
            ← Back to course
          </Link>
        </div>

        <p className={styles.note}>Cancel anytime · No contracts · Instant access</p>
      </div>
    </div>
  )
}
