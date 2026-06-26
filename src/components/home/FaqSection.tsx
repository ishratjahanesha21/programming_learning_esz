'use client'
import { useState, useEffect, useRef } from 'react'
import { FAQS } from '@/lib/data'
import styles from './FaqSection.module.css'

export default function FaqSection() {
  const [open, setOpen] = useState<number | null>(0)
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
    <section className={styles.section} id="faq" ref={ref}>
      <div className={`${styles.header} reveal`}>
        <div className="sec-label">❓ FAQ</div>
        <h2 className={styles.title}>Good questions.<br />Real answers.</h2>
      </div>

      <div className={`${styles.wrap} reveal`} style={{ transitionDelay: '0.1s' }}>
        {FAQS.map((faq, i) => (
          <div key={i} className={`${styles.item} ${open === i ? styles.itemOpen : ''}`}>
            <button
              className={styles.head}
              onClick={() => setOpen(open === i ? null : i)}
              aria-expanded={open === i}
            >
              <span>{faq.q}</span>
              <span className={`${styles.ico} ${open === i ? styles.icoOpen : ''}`}>+</span>
            </button>
            <div
              className={styles.body}
              style={{ maxHeight: open === i ? '300px' : '0' }}
            >
              <p className={styles.answer}>{faq.a}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
