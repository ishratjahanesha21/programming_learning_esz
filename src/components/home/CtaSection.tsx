'use client'
import { useEffect, useRef } from 'react'
import styles from './CtaSection.module.css'

export default function CtaSection() {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) } }),
      { threshold: 0.1 }
    )
    ref.current?.querySelectorAll('.reveal').forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  return (
    <section className={`${styles.section} dot-bg`} id="cta" ref={ref}>
      {/* Floating confetti */}
      <svg className={`${styles.shape} ${styles.s1}`} viewBox="0 0 46 46"><polygon points="23,2 44,44 2,44" fill="#FBBF24" stroke="#1E293B" strokeWidth="2"/></svg>
      <svg className={`${styles.shape} ${styles.s2}`} viewBox="0 0 34 34"><circle cx="17" cy="17" r="15" fill="#34D399" stroke="#1E293B" strokeWidth="2"/></svg>
      <svg className={`${styles.shape} ${styles.s3}`} viewBox="0 0 42 42"><rect width="42" height="42" rx="10" fill="#F472B6" stroke="#1E293B" strokeWidth="2"/></svg>

      <div className={`${styles.box} reveal`}>
        {/* dot pattern overlay */}
        <div className={styles.boxDots} />

        <div className={styles.icon}>✦</div>
        <h2 className={styles.title}>Start coding<br />today. For free.</h2>
        <p className={styles.sub}>Join over 10 million learners. No credit card. No nonsense. Just you and your next language.</p>

        <div className={styles.chips}>
          {['Ad-free reading','Online compiler','160+ challenges','Certificates','Mobile app'].map((f) => (
            <span key={f} className={styles.chip}>{f}</span>
          ))}
        </div>

        <form
          className={styles.form}
          onSubmit={(e) => { e.preventDefault(); alert('Thanks! We\'ll be in touch.') }}
        >
          <input
            className={styles.input}
            type="email"
            placeholder="your@email.com"
            required
          />
          <button type="submit" className="btn-white-pop">
            Get started →
          </button>
        </form>
      </div>
    </section>
  )
}
