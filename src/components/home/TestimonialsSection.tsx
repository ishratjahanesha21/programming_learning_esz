'use client'
import { useEffect, useRef } from 'react'
import { TESTIMONIALS } from '@/lib/data'
import styles from './TestimonialsSection.module.css'

export default function TestimonialsSection() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) } }),
      { threshold: 0.1 }
    )
    ref.current?.querySelectorAll('.reveal').forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  return (
    <section className={styles.section} ref={ref}>
      <div className={`${styles.header} reveal`}>
        <div className="sec-label">💬 Community</div>
        <h2 className={styles.title}>Real learners.<br />Real wins.</h2>
      </div>
      <div className={`${styles.grid} reveal`} style={{ transitionDelay: '0.1s' }}>
        {TESTIMONIALS.map((t, i) => (
          <div key={t.name} className={`${styles.card} ${i % 2 === 0 ? styles.rotPos : styles.rotNeg}`}>
            <div className={styles.icon} style={{ background: t.color }}>
              {t.initials[0]}
            </div>
            <div className={styles.stars}>{'★'.repeat(t.stars)}</div>
            <p className={styles.text}>{t.text}</p>
            <div className={styles.author}>
              <div className={styles.av} style={{ background: t.color }}>{t.initials}</div>
              <div>
                <div className={styles.name}>{t.name}</div>
                <div className={styles.role}>{t.role}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
