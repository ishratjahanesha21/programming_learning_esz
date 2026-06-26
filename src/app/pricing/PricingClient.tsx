'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useAuthModal } from '@/lib/auth-modal-context'
import styles from './PricingClient.module.css'

const FREE_FEATURES = [
  { label: 'First lesson of every course',     included: true  },
  { label: 'Online Python & SQL compiler',      included: true  },
  { label: 'All language references',           included: true  },
  { label: 'Community access',                  included: true  },
  { label: 'Full course access (all lessons)',  included: false },
  { label: 'Completion certificates',           included: false },
  { label: 'Quiz & assessments',                included: false },
  { label: 'Progress tracking',                 included: false },
  { label: 'Priority support',                  included: false },
  { label: 'Ad-free experience',                included: false },
]

const PRO_FEATURES = [
  { label: 'First lesson of every course',     included: true },
  { label: 'Online Python & SQL compiler',     included: true },
  { label: 'All language references',          included: true },
  { label: 'Community access',                 included: true },
  { label: 'Full course access (all lessons)', included: true },
  { label: 'Completion certificates',          included: true },
  { label: 'Quiz & assessments',               included: true },
  { label: 'Progress tracking',                included: true },
  { label: 'Priority support',                 included: true },
  { label: 'Ad-free experience',               included: true },
]

const FAQS = [
  {
    q: 'Can I try before buying?',
    a: 'Yes! Every course has a free first lesson. You can explore the platform, use the compiler, and read all references for free — forever. Only lesson 2 onwards requires Pro.',
  },
  {
    q: 'What happens when I upgrade to Pro?',
    a: 'You instantly unlock every lesson in every current and future course, access certificates, quizzes, and progress tracking. Your account is upgraded immediately after payment.',
  },
  {
    q: 'Can I cancel anytime?',
    a: 'Yes. Cancel anytime from your profile — no questions asked. If you cancel, you keep Pro access until the end of your billing period.',
  },
  {
    q: 'Is my payment information secure?',
    a: 'Payments are processed by Stripe — the same system used by Amazon and Google. We never see or store your card details.',
  },
  {
    q: 'Do you offer student discounts?',
    a: 'Yes! Students get 50% off Pro. Email us at hello@esz.dev with your student ID and we will apply the discount to your account.',
  },
]

export default function PricingClient() {
  const [yearly,    setYearly]    = useState(false)
  const [openFaq,   setOpenFaq]   = useState<number | null>(null)
  const { data: session }         = useSession()
  const { open }                  = useAuthModal()

  const monthlyPrice = 9.99
  const yearlyPrice  = parseFloat((monthlyPrice * 12 * 0.7).toFixed(2))  // 30% off
  const perMonth     = parseFloat((yearlyPrice / 12).toFixed(2))

  const handleProClick = () => {
    if (!session) {
      open('/pricing')
    }
    // In production: redirect to Stripe checkout
    // For now shows an alert
    alert('Stripe integration coming soon! This is where checkout would open.')
  }

  return (
    <main className={styles.page}>

      {/* ── Hero ── */}
      <section className={`${styles.hero} dot-bg`}>
        {/* Confetti shapes */}
        <svg className={`${styles.shape} ${styles.s1}`} viewBox="0 0 46 46"><polygon points="23,2 44,44 2,44" fill="#FBBF24" stroke="#1E293B" strokeWidth="2"/></svg>
        <svg className={`${styles.shape} ${styles.s2}`} viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" fill="#34D399" stroke="#1E293B" strokeWidth="2"/></svg>
        <svg className={`${styles.shape} ${styles.s3}`} viewBox="0 0 40 40"><rect width="40" height="40" rx="9" fill="#F472B6" stroke="#1E293B" strokeWidth="2"/></svg>

        <div className="sec-label" style={{ display: 'inline-flex' }}>💎 Simple Pricing</div>
        <h1 className={styles.heroTitle}>
          Start free.<br />
          <span className={styles.heroAccent}>Go Pro</span> when you&apos;re ready.
        </h1>
        <p className={styles.heroSub}>
          The first lesson of every course is always free.
          Upgrade to Pro to unlock everything — all lessons, certificates, and more.
        </p>

        {/* Billing toggle */}
        <div className={styles.toggle}>
          <span className={`${styles.toggleLabel} ${!yearly ? styles.toggleLabelActive : ''}`}>
            Monthly
          </span>
          <button
            className={styles.toggleTrack}
            onClick={() => setYearly(!yearly)}
            role="switch"
            aria-checked={yearly}
          >
            <span className={`${styles.toggleThumb} ${yearly ? styles.toggleThumbOn : ''}`} />
          </button>
          <span className={`${styles.toggleLabel} ${yearly ? styles.toggleLabelActive : ''}`}>
            Yearly
            <span className={styles.savePill}>Save 30%</span>
          </span>
        </div>
      </section>

      {/* ── Plans ── */}
      <section className={styles.plansSection}>
        <div className={styles.plansGrid}>

          {/* Free plan */}
          <div className={styles.planCard}>
            <div className={styles.planTop}>
              <div className={styles.planIcon} style={{ background: '#E8EFE8' }}>🌱</div>
              <h2 className={styles.planName}>Free</h2>
              <p className={styles.planDesc}>Perfect to explore and try things out.</p>
              <div className={styles.planPrice}>
                <span className={styles.priceAmt}>$0</span>
                <span className={styles.pricePer}>/ forever</span>
              </div>
              <Link href="/#courses" className={`btn-ghost ${styles.planBtn}`}>
                Browse Free Lessons
              </Link>
            </div>

            <div className={styles.featureList}>
              {FREE_FEATURES.map((f) => (
                <div key={f.label} className={styles.featureItem}>
                  <span className={`${styles.featureIcon} ${f.included ? styles.featureYes : styles.featureNo}`}>
                    {f.included ? '✓' : '✕'}
                  </span>
                  <span className={`${styles.featureLabel} ${!f.included ? styles.featureLabelMuted : ''}`}>
                    {f.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Pro plan */}
          <div className={`${styles.planCard} ${styles.planCardPro}`}>
            {/* Most popular badge */}
            <div className={styles.popularBadge}>
              ⭐ Most Popular
            </div>

            <div className={styles.planTop}>
              <div className={styles.planIcon} style={{ background: '#8B5CF6' }}>
                <span style={{ fontSize: '1.4rem' }}>💎</span>
              </div>
              <h2 className={styles.planName} style={{ color: 'white' }}>Pro</h2>
              <p className={styles.planDesc} style={{ color: 'rgba(255,255,255,0.75)' }}>
                Full access to everything — unlock your potential.
              </p>

              <div className={styles.planPrice}>
                <span className={styles.priceAmt} style={{ color: 'white' }}>
                  ${yearly ? perMonth : monthlyPrice}
                </span>
                <span className={styles.pricePer} style={{ color: 'rgba(255,255,255,0.6)' }}>
                  / month
                </span>
              </div>

              {yearly && (
                <p className={styles.yearlyNote}>
                  Billed ${yearlyPrice} / year &nbsp;·&nbsp;
                  <span className={styles.savingText}>
                    You save ${(monthlyPrice * 12 - yearlyPrice).toFixed(2)}
                  </span>
                </p>
              )}

              <button className={`${styles.planBtn} ${styles.planBtnPro}`} onClick={handleProClick}>
                {session ? 'Upgrade to Pro →' : 'Get Started Free →'}
              </button>

              <p className={styles.planNote}>No credit card required to start</p>
            </div>

            <div className={styles.featureList}>
              {PRO_FEATURES.map((f) => (
                <div key={f.label} className={styles.featureItem}>
                  <span className={`${styles.featureIcon} ${styles.featureYesPro}`}>✓</span>
                  <span className={styles.featureLabel} style={{ color: 'rgba(255,255,255,0.9)' }}>
                    {f.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── How lesson access works ── */}
      <section className={styles.accessSection}>
        <div className={styles.accessInner}>
          <div className="sec-label">🔓 How Access Works</div>
          <h2 className={styles.accessTitle}>First lesson free, always.</h2>
          <p className={styles.accessSub}>
            Every course starts with a free lesson so you can try before you commit.
            Upgrade to Pro to unlock everything instantly.
          </p>

          <div className={styles.accessGrid}>
            <div className={styles.accessCard}>
              <div className={styles.accessIcon} style={{ background: '#d1fae5' }}>🟢</div>
              <h3 className={styles.accessCardTitle}>Free users</h3>
              <div className={styles.lessonMock}>
                <div className={`${styles.lessonRow} ${styles.lessonRowFree}`}>
                  <span className={styles.lessonNum}>01</span>
                  <span className={styles.lessonName}>What is Python?</span>
                  <span className={styles.lessonBadgeFree}>Free</span>
                </div>
                {['Installing Python & VS Code','Your First Program','Variables & Data Types','If, Else & Elif'].map((name, i) => (
                  <div key={name} className={`${styles.lessonRow} ${styles.lessonRowLocked}`}>
                    <span className={styles.lessonNum}>0{i + 2}</span>
                    <span className={styles.lessonName}>{name}</span>
                    <span className={styles.lessonBadgeLock}>🔒 Pro</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.accessCard} style={{ borderColor: '#8B5CF6', boxShadow: '6px 6px 0 #8B5CF6' }}>
              <div className={styles.accessIcon} style={{ background: '#ede9fe' }}>💎</div>
              <h3 className={styles.accessCardTitle}>Pro users</h3>
              <div className={styles.lessonMock}>
                {['What is Python?','Installing Python & VS Code','Your First Program','Variables & Data Types','If, Else & Elif'].map((name, i) => (
                  <div key={name} className={`${styles.lessonRow} ${styles.lessonRowUnlocked}`}>
                    <span className={styles.lessonNum}>0{i + 1}</span>
                    <span className={styles.lessonName}>{name}</span>
                    <span className={styles.lessonBadgeUnlocked}>✓ Unlocked</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Social proof ── */}
      <section className={styles.proofSection}>
        <div className={styles.proofInner}>
          <div className={styles.proofStats}>
            {[
              { n: '10M+',  l: 'Monthly learners' },
              { n: '500+',  l: 'Free tutorials'   },
              { n: '4.9★',  l: 'App store rating' },
              { n: '94%',   l: 'Pro user satisfaction' },
            ].map((s) => (
              <div key={s.l} className={styles.proofStat}>
                <div className={styles.proofN}>{s.n}</div>
                <div className={styles.proofL}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className={styles.faqSection}>
        <div className={styles.faqInner}>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <div className="sec-label" style={{ display: 'inline-flex' }}>❓ FAQ</div>
            <h2 className={styles.faqTitle}>Questions? Answered.</h2>
          </div>

          <div className={styles.faqList}>
            {FAQS.map((faq, i) => (
              <div
                key={i}
                className={`${styles.faqItem} ${openFaq === i ? styles.faqItemOpen : ''}`}
              >
                <button
                  className={styles.faqHead}
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span>{faq.q}</span>
                  <span className={`${styles.faqIco} ${openFaq === i ? styles.faqIcoOpen : ''}`}>
                    +
                  </span>
                </button>
                <div
                  className={styles.faqBody}
                  style={{ maxHeight: openFaq === i ? '200px' : '0' }}
                >
                  <p className={styles.faqAns}>{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Bottom CTA ── */}
      <section className={`${styles.bottomCta} dot-bg`}>
        <div className={styles.ctaBox}>
          <div className={styles.ctaBoxDots} />
          <div className={styles.ctaIcon}>✦</div>
          <h2 className={styles.ctaTitle}>Ready to unlock everything?</h2>
          <p className={styles.ctaSub}>
            Join thousands of learners who went Pro and never looked back.
          </p>
          <button className={`btn-white-pop ${styles.ctaBtn}`} onClick={handleProClick}>
            Get Pro — ${yearly ? perMonth : monthlyPrice}/mo →
          </button>
          <p className={styles.ctaNote}>Cancel anytime · No contracts</p>
        </div>
      </section>

    </main>
  )
}
