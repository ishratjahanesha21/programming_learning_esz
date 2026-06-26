'use client'
import { useEffect, useRef } from 'react'
import styles from './ScenariosSection.module.css'

const SCENARIOS = [
  { time: '8:12 AM',  text: 'Quick Python loop before your morning coffee cools down',     accent: 'var(--accent)' },
  { time: '12:34 PM', text: 'Solved a JavaScript promise chain over lunch',                accent: 'var(--pink)'   },
  { time: '3:05 PM',  text: 'Read the SQL joins tutorial between back-to-back meetings',   accent: 'var(--yellow)' },
  { time: '6:50 PM',  text: 'Finally understood recursion on the commute home',            accent: 'var(--mint)'   },
  { time: '9:22 PM',  text: 'Ran the compiler before bed — one more bug squashed',         accent: 'var(--accent)' },
  { time: 'Weekend',  text: 'Built a mini project with the DSA course. Feels good.',       accent: 'var(--pink)'   },
]

export default function ScenariosSection() {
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
    <div className={styles.wrap} ref={ref}>
      <div className={styles.inner}>
        <div className={`${styles.header} reveal`}>
          <div className="sec-label" style={{ background: 'var(--pink)' }}>⚡ Real moments</div>
          <h2 className={styles.title}>Learning fits<br />your day.</h2>
          <p className={styles.sub}>No pressure. No timers. Just coding when the moment&apos;s right.</p>
        </div>

        <div className={`${styles.grid} reveal`} style={{ transitionDelay: '0.1s' }}>
          {SCENARIOS.map((s) => (
            <div key={s.time} className={styles.card} style={{ '--sc-accent': s.accent } as React.CSSProperties}>
              <div className={styles.time}>
                <span className={styles.dot} />
                {s.time}
              </div>
              <p className={styles.text}>{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
