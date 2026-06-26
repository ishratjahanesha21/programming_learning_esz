'use client'
import { useState, useEffect, useRef } from 'react'
import styles from './CompilerSection.module.css'

const LANG_SAMPLES: Record<string, { file: string; lines: { ln: string; tokens: { t: string; cls: string }[] }[]; output: string }> = {
  Python: {
    file: 'main.py',
    lines: [
      { ln:'1', tokens:[{t:'# gentle start',cls:'cm'}] },
      { ln:'2', tokens:[] },
      { ln:'3', tokens:[{t:'for ',cls:'kw'},{t:'i ',cls:'nm'},{t:'in ',cls:'kw'},{t:'range',cls:'fn'},{t:'(5):',cls:'pn'}] },
      { ln:'4', tokens:[{t:'    ',cls:''},{t:'print',cls:'fn'},{t:'(',cls:'pn'},{t:'f"Line {i+1} ✦"',cls:'str'},{t:')',cls:'pn'}] },
    ],
    output: 'Line 1 ✦\nLine 2 ✦\nLine 3 ✦',
  },
  JavaScript: {
    file: 'main.js',
    lines: [
      { ln:'1', tokens:[{t:'// async magic',cls:'cm'}] },
      { ln:'2', tokens:[] },
      { ln:'3', tokens:[{t:'const ',cls:'kw'},{t:'greet ',cls:'nm'},{t:'= async (',cls:'pn'},{t:'name',cls:'nm'},{t:') => {',cls:'pn'}] },
      { ln:'4', tokens:[{t:'  return ',cls:'kw'},{t:'`Hello, ${name}!`',cls:'str'}] },
      { ln:'5', tokens:[{t:'}',cls:'pn'}] },
    ],
    output: 'Hello, World!',
  },
  Java: {
    file: 'Main.java',
    lines: [
      { ln:'1', tokens:[{t:'public class ',cls:'kw'},{t:'Main ',cls:'fn'},{t:'{',cls:'pn'}] },
      { ln:'2', tokens:[{t:'  public static void ',cls:'kw'},{t:'main',cls:'fn'},{t:'(String[] args) {',cls:'pn'}] },
      { ln:'3', tokens:[{t:'    System.out.',cls:'nm'},{t:'println',cls:'fn'},{t:'(',cls:'pn'},{t:'"Hello!"',cls:'str'},{t:');',cls:'pn'}] },
      { ln:'4', tokens:[{t:'  }}',cls:'pn'}] },
    ],
    output: 'Hello!',
  },
  'C++': {
    file: 'main.cpp',
    lines: [
      { ln:'1', tokens:[{t:'#include ',cls:'kw'},{t:'<iostream>',cls:'str'}] },
      { ln:'2', tokens:[{t:'using namespace ',cls:'kw'},{t:'std;',cls:'nm'}] },
      { ln:'3', tokens:[{t:'int ',cls:'kw'},{t:'main',cls:'fn'},{t:'() {',cls:'pn'}] },
      { ln:'4', tokens:[{t:'  cout ',cls:'nm'},{t:'<< ',cls:'pn'},{t:'"Hello, Esz!";',cls:'str'}] },
    ],
    output: 'Hello, Esz!',
  },
  C: {
    file: 'main.c',
    lines: [
      { ln:'1', tokens:[{t:'#include ',cls:'kw'},{t:'<stdio.h>',cls:'str'}] },
      { ln:'2', tokens:[] },
      { ln:'3', tokens:[{t:'int ',cls:'kw'},{t:'main',cls:'fn'},{t:'() {',cls:'pn'}] },
      { ln:'4', tokens:[{t:'  printf',cls:'fn'},{t:'(',cls:'pn'},{t:'"Hello!\\n"',cls:'str'},{t:');',cls:'pn'}] },
    ],
    output: 'Hello!',
  },
  Go: {
    file: 'main.go',
    lines: [
      { ln:'1', tokens:[{t:'package ',cls:'kw'},{t:'main',cls:'nm'}] },
      { ln:'2', tokens:[{t:'import ',cls:'kw'},{t:'"fmt"',cls:'str'}] },
      { ln:'3', tokens:[] },
      { ln:'4', tokens:[{t:'func ',cls:'kw'},{t:'main',cls:'fn'},{t:'() {',cls:'pn'}] },
      { ln:'5', tokens:[{t:'  fmt.',cls:'nm'},{t:'Println',cls:'fn'},{t:'(',cls:'pn'},{t:'"Hello!"',cls:'str'},{t:')',cls:'pn'}] },
    ],
    output: 'Hello!',
  },
}

const LANGS = ['Python','JavaScript','Java','C++','C','Go']

export default function CompilerSection() {
  const [active, setActive] = useState('Python')
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) } }),
      { threshold: 0.1 }
    )
    ref.current?.querySelectorAll('.reveal').forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  const sample = LANG_SAMPLES[active]

  return (
    <section className={styles.wrap} id="compiler" ref={ref}>
      <svg className={styles.deco1} viewBox="0 0 80 80"><circle cx="40" cy="40" r="36" fill="none" stroke="#1E293B" strokeWidth="2" strokeDasharray="8 6"/></svg>
      <svg className={styles.deco2} viewBox="0 0 58 58"><polygon points="29,3 55,54 3,54" fill="none" stroke="#1E293B" strokeWidth="2"/></svg>

      <div className={styles.inner}>
        <div className={`${styles.text} reveal`}>
          <div className="sec-label" style={{ background: 'var(--fg)', color: 'white' }}>▶ Online Compiler</div>
          <h2 className={styles.title}>Write code.<br />See it run.<br />Get it.</h2>
          <p className={styles.sub}>No installs. No config. Just type and run right in your browser. Every major language, all free.</p>

          <div className={styles.chips}>
            {LANGS.map((lang) => (
              <button
                key={lang}
                className={`${styles.chip} ${active === lang ? styles.chipActive : ''}`}
                onClick={() => setActive(lang)}
              >
                {lang}
              </button>
            ))}
          </div>

          <a href="#" className="btn-candy">Open Full Compiler ↗</a>
        </div>

        <div className={`${styles.codeSide} reveal`} style={{ transitionDelay: '0.12s' }}>
          <div className={styles.window}>
            <div className={styles.bar}>
              <span className={styles.dr} /><span className={styles.dy} /><span className={styles.dg} />
              <span className={styles.fname}>{sample.file}</span>
            </div>
            <div className={styles.body}>
              {sample.lines.map((line) => (
                <div key={line.ln} className={styles.cl}>
                  <span className={styles.ln}>{line.ln}</span>
                  {line.tokens.map((tok, i) => (
                    <span key={i} className={tok.cls ? styles[tok.cls as keyof typeof styles] : ''}>{tok.t}</span>
                  ))}
                </div>
              ))}
            </div>
            <div className={styles.output}>
              <div className={styles.outLbl}>▶ OUTPUT</div>
              {sample.output.split('\n').map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
