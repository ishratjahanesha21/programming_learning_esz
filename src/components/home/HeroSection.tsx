'use client'
import { useEffect, useRef } from 'react'
import { useAuthModal } from '@/lib/auth-modal-context'
import styles from './HeroSection.module.css'

export default function HeroSection() {
  const { open } = useAuthModal()
  const heroRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const els = heroRef.current?.querySelectorAll('.reveal')
    const t = setTimeout(() => {
      els?.forEach((el, i) => {
        setTimeout(() => el.classList.add('visible'), i * 120)
      })
    }, 80)
    return () => clearTimeout(t)
  }, [])

  return (
    <section className={`${styles.hero} dot-bg`} ref={heroRef}>
      {/* Confetti shapes */}
      <svg className={`${styles.confetti} ${styles.c1}`} viewBox="0 0 52 52"><rect width="52" height="52" rx="12" fill="#F472B6" stroke="#1E293B" strokeWidth="2.5"/></svg>
      <svg className={`${styles.confetti} ${styles.c2}`} viewBox="0 0 38 38"><circle cx="19" cy="19" r="17" fill="#34D399" stroke="#1E293B" strokeWidth="2.5"/></svg>
      <svg className={`${styles.confetti} ${styles.c3}`} viewBox="0 0 30 30"><polygon points="15,2 28,28 2,28" fill="#FBBF24" stroke="#1E293B" strokeWidth="2"/></svg>
      <svg className={`${styles.confetti} ${styles.c4}`} viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="#8B5CF6" stroke="#1E293B" strokeWidth="2"/></svg>
      <svg className={`${styles.confetti} ${styles.c5}`} viewBox="0 0 44 44"><rect width="44" height="44" rx="10" fill="#FBBF24" stroke="#1E293B" strokeWidth="2"/></svg>

      {/* Big yellow circle bg */}
      <div className={styles.yellowCircle} />

      <div className={`${styles.text} reveal`}>
        <div className={styles.badge}>🎓 Learn & Grow· Signup now</div>
        <h1 className={styles.heading}>
          Learn to <span className={styles.emV}>code</span>,<br />
          <span className={styles.emP}>understand</span> it,<br />
          <span className={styles.emY}>own</span> it.
        </h1>
        <p className={styles.sub}>
          Esz is the most approachable programming platform on the internet.
          Tutorials, a live compiler, and structured courses — all at Once.
        </p>
        <div className={styles.cta}>
          <button className="btn-candy" onClick={() => open()}>
            Start Learning
            <span className={styles.arrowCircle}>→</span>
          </button>
          <a href="/?section=courses" className="btn-ghost">Browse courses</a>
        </div>
        {/* <div className={styles.stats}>
          {[
            { n: '10M+', l: 'Monthly learners' },
            { n: '500+', l: 'Free tutorials' },
            { n: '15+',  l: 'Languages' },
            { n: '4.9★', l: 'App rating' },
          ].map((s) => (
            <div key={s.l}>
              <div className={styles.statN}>{s.n}</div>
              <div className={styles.statL}>{s.l}</div>
            </div>
          ))}
        </div> */}
      </div>

      <div className={`${styles.visual} reveal`} style={{ transitionDelay: '0.15s' }}>
        <div className={styles.dotGridBg} />
        <div className={styles.codeCard}>
          <div className={styles.ccBar}>
            <span className={styles.dotR} /><span className={styles.dotY} /><span className={styles.dotG} />
            <span className={styles.fname}>hello.py · Esz Compiler</span>
          </div>
          <div className={styles.ccBody}>
            {[
              { ln: '1', content: <><span className={styles.cm}># Your first program ✦</span></> },
              { ln: '2', content: null },
              { ln: '3', content: <><span className={styles.kw}>def </span><span className={styles.fn}>greet</span><span className={styles.pn}>(</span><span className={styles.nm}>name</span><span className={styles.pn}>):</span></> },
              { ln: '4', content: <>&nbsp;&nbsp;&nbsp;&nbsp;<span className={styles.kw}>return </span><span className={styles.str}>{'f"Hello, {name}! 👋"'}</span></> },
              { ln: '5', content: null },
              { ln: '6', content: <><span className={styles.nm}>msg</span><span className={styles.pn}> = </span><span className={styles.fn}>greet</span><span className={styles.pn}>(</span><span className={styles.str}>&quot;World&quot;</span><span className={styles.pn}>)</span></> },
              { ln: '7', content: <><span className={styles.fn}>print</span><span className={styles.pn}>(</span><span className={styles.nm}>msg</span><span className={styles.pn}>)</span></> },
            ].map(({ ln, content }) => (
              <div key={ln} className={styles.cl}>
                <span className={styles.ln}>{ln}</span>
                {content}
              </div>
            ))}
          </div>
          <div className={styles.ccOut}>
            <div className={styles.outLbl}>▶ OUTPUT</div>
            Hello, World! 👋
          </div>
        </div>
      </div>
    </section>
  )
}
