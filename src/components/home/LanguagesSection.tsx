'use client'
import { useEffect, useRef } from 'react'
import { LANGUAGES } from '@/lib/data'
import styles from './LanguagesSection.module.css'

export default function LanguagesSection() {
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
    <section className={styles.section} id="langs" ref={ref}>
      <div className={`${styles.header} reveal`}>
        <div>
          <div className="sec-label">🌐 All Languages</div>
          <h2 className={styles.title}>Pick your<br />language.</h2>
        </div>
        <p className={styles.sub}>Every tutorial is written for humans — no jargon, just clarity and working examples.</p>
      </div>

      <div className={`${styles.grid} reveal`} style={{ transitionDelay: '0.1s' }}>
        {LANGUAGES.map((lang) => (
          <div key={lang.id} className={styles.card}>
            <div className={styles.iconWrap} style={{ background: `${lang.color}18` }}>
              <i
                className={`devicon-${lang.devicon}-plain colored`}
                style={{ fontSize: '2.2rem' }}
                aria-hidden="true"
              />
            </div>
            <div className={styles.name}>{lang.name}</div>
            <div className={styles.desc}>{lang.desc}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
