'use client'
import { useState, useRef, useCallback } from 'react'
import styles from './CompilerPage.module.css'

const LANGUAGES = [
  {
    id: 'python', label: 'Python', devicon: 'python', color: '#3776AB', ext: 'main.py',
    starter: `# Python — running live via Piston API ✦

def greet(name):
    return f"Hello, {name}! Welcome to Esz 🚀"

print(greet("World"))

# List comprehension
numbers = [1, 2, 3, 4, 5]
squares = [n ** 2 for n in numbers]
print(f"Squares: {squares}")
print(f"Sum: {sum(squares)}")
`,
  },
  {
    id: 'javascript', label: 'JavaScript', devicon: 'javascript', color: '#F7DF1E', ext: 'main.js',
    starter: `// JavaScript — running live via Piston API ✦

function greet(name) {
  return \`Hello, \${name}! Welcome to Esz 🚀\`;
}

console.log(greet("World"));

const numbers = [1, 2, 3, 4, 5];
const squares = numbers.map(n => n * n);
console.log("Squares:", squares);
console.log("Sum:", squares.reduce((a, b) => a + b, 0));
`,
  },
  {
    id: 'java', label: 'Java', devicon: 'java', color: '#E76F00', ext: 'Main.java',
    starter: `// Java — running live via Piston API ✦

public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World! Welcome to Esz 🚀");

        int[] numbers = {1, 2, 3, 4, 5};
        int sum = 0;
        for (int n : numbers) {
            sum += n * n;
        }
        System.out.println("Sum of squares: " + sum);
    }
}
`,
  },
  {
    id: 'c', label: 'C', devicon: 'c', color: '#5C6BC0', ext: 'main.c',
    starter: `// C — running live via Piston API ✦
#include <stdio.h>

int main() {
    printf("Hello, World! Welcome to Esz\\n");

    int numbers[] = {1, 2, 3, 4, 5};
    int sum = 0;
    for (int i = 0; i < 5; i++) {
        sum += numbers[i] * numbers[i];
    }
    printf("Sum of squares: %d\\n", sum);
    return 0;
}
`,
  },
  {
    id: 'cpp', label: 'C++', devicon: 'cplusplus', color: '#00599C', ext: 'main.cpp',
    starter: `// C++ — running live via Piston API ✦
#include <iostream>
#include <vector>
#include <numeric>
using namespace std;

int main() {
    cout << "Hello, World! Welcome to Esz" << endl;

    vector<int> numbers = {1, 2, 3, 4, 5};
    vector<int> squares;
    for (int n : numbers) squares.push_back(n * n);

    int total = accumulate(squares.begin(), squares.end(), 0);
    cout << "Sum of squares: " << total << endl;
    return 0;
}
`,
  },
  {
    id: 'sql', label: 'SQL', devicon: 'mysql', color: '#4479A1', ext: 'query.sql',
    starter: `-- SQL — running live via SQLite + Piston ✦
-- Sample tables pre-loaded: students, courses, enrollments

-- See all students
SELECT * FROM students;

-- Filter by grade
SELECT name, grade, city
FROM students
WHERE grade > 80
ORDER BY grade DESC;

-- Count per city
SELECT city, COUNT(*) AS total, AVG(grade) AS avg_grade
FROM students
GROUP BY city;
`,
  },
]

type Status = 'idle' | 'running' | 'success' | 'error'

export default function CompilerPage() {
  const [activeLang, setActiveLang] = useState(LANGUAGES[0])
  const [code,       setCode]       = useState(LANGUAGES[0].starter)
  const [stdin,      setStdin]      = useState('')
  const [showStdin,  setShowStdin]  = useState(false)
  const [output,     setOutput]     = useState('')
  const [stderr,     setStderr]     = useState('')
  const [exitCode,   setExitCode]   = useState<number | null>(null)
  const [status,     setStatus]     = useState<Status>('idle')
  const [execTime,   setExecTime]   = useState<number | null>(null)
  const textRef  = useRef<HTMLTextAreaElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  const switchLang = (lang: typeof LANGUAGES[0]) => {
    setActiveLang(lang)
    setCode(lang.starter)
    setOutput('')
    setStderr('')
    setExitCode(null)
    setStatus('idle')
    setExecTime(null)
  }

  const runCode = useCallback(async () => {
    if (!code.trim() || status === 'running') return
    abortRef.current?.abort()
    abortRef.current = new AbortController()

    setStatus('running')
    setOutput('')
    setStderr('')
    setExitCode(null)
    setExecTime(null)

    const t0 = Date.now()
    try {
      const res  = await fetch('/api/compile', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ language: activeLang.id, code, stdin }),
        signal:  abortRef.current.signal,
      })
      const elapsed = Date.now() - t0
      const data    = await res.json()

      if (!res.ok) {
        setStatus('error')
        setStderr(data.error ?? 'Unknown error')
        setExecTime(elapsed)
        return
      }

      setOutput(data.stdout   ?? '')
      setStderr(data.stderr   ?? '')
      setExitCode(data.exitCode ?? 0)
      setExecTime(elapsed)
      setStatus(data.exitCode === 0 ? 'success' : 'error')
    } catch (err: any) {
      if (err.name === 'AbortError') return
      setStatus('error')
      setStderr('Network error — check your connection and try again.')
    }
  }, [activeLang.id, code, stdin, status])

  const stopCode   = () => { abortRef.current?.abort(); setStatus('idle') }
  const copyCode   = () => navigator.clipboard.writeText(code)
  const copyOutput = () => navigator.clipboard.writeText(output || stderr)
  const resetCode  = () => { setCode(activeLang.starter); setOutput(''); setStderr(''); setStatus('idle') }
  const clearCode  = () => { setCode(''); setOutput(''); setStderr(''); setStatus('idle') }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const ta = textRef.current!
      const s  = ta.selectionStart
      const next = code.substring(0, s) + '    ' + code.substring(ta.selectionEnd)
      setCode(next)
      requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = s + 4 })
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runCode() }
  }

  return (
    <main className={styles.page}>

      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className="sec-label" style={{ marginBottom: 0 }}>▶ Online Compiler</div>
          <h1 className={styles.title}>Write. Run. Learn.</h1>
          <p className={styles.sub}>
            Real code execution — Python, JavaScript, Java, C, C++ and SQL, all live in your browser.
          </p>
        </div>
        <div className={styles.langRow}>
          {LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              className={`${styles.langBtn} ${activeLang.id === lang.id ? styles.langBtnActive : ''}`}
              onClick={() => switchLang(lang)}
              style={activeLang.id === lang.id
                ? { borderColor: lang.color, boxShadow: `4px 4px 0 ${lang.color}`, background: lang.color + '18' }
                : {}}
            >
              <i className={`devicon-${lang.devicon}-plain colored`} style={{ fontSize: '1.2rem' }} />
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      {/* Editor + Output */}
      <div className={styles.editorLayout}>

        {/* Editor */}
        <div className={styles.editorPanel}>
          <div className={styles.panelBar}>
            <div className={styles.barDots}>
              <span className={styles.dot} style={{ background: '#ff5f57' }} />
              <span className={styles.dot} style={{ background: '#ffbd2e' }} />
              <span className={styles.dot} style={{ background: '#28c840' }} />
            </div>
            <span className={styles.fileName}>
              <i className={`devicon-${activeLang.devicon}-plain colored`} style={{ fontSize: '0.88rem' }} />
              {activeLang.ext}
            </span>
            <span className={styles.lineCount}>{code.split('\n').length} lines</span>
            <div className={styles.barActions}>
              <button className={styles.barBtn} onClick={copyCode}>⎘ Copy</button>
              <button className={styles.barBtn} onClick={resetCode}>↺ Reset</button>
              <button className={styles.barBtn} onClick={clearCode}>⌫ Clear</button>
              <button
                className={`${styles.barBtn} ${showStdin ? styles.barBtnActive : ''}`}
                onClick={() => setShowStdin(v => !v)}
              >
                ⌨ Stdin
              </button>
            </div>
          </div>

          {showStdin && (
            <div className={styles.stdinWrap}>
              <div className={styles.stdinLabel}>Standard Input (stdin)</div>
              <textarea
                className={styles.stdinArea}
                value={stdin}
                onChange={e => setStdin(e.target.value)}
                placeholder="Input for input() / scanf() / Scanner calls…"
                rows={3}
              />
            </div>
          )}

          <div className={styles.editorWrap}>
            <div className={styles.lineNums} aria-hidden="true">
              {code.split('\n').map((_, i) => (
                <div key={i} className={styles.lineNum}>{i + 1}</div>
              ))}
            </div>
            <textarea
              ref={textRef}
              className={styles.textarea}
              value={code}
              onChange={e => setCode(e.target.value)}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              placeholder="Write your code here…"
            />
          </div>

          <div className={styles.editorFooter}>
            <span className={styles.hint}>
              <kbd className={styles.kbd}>⌘</kbd>+<kbd className={styles.kbd}>↵</kbd> run
              &nbsp;·&nbsp; Tab = 4 spaces
            </span>
            <div className={styles.footerBtns}>
              {status === 'running' && (
                <button className={styles.stopBtn} onClick={stopCode}>⏹ Stop</button>
              )}
              <button
                className={`${styles.runBtn} ${status === 'running' ? styles.runBtnBusy : ''}`}
                onClick={runCode}
                disabled={status === 'running' || !code.trim()}
              >
                {status === 'running'
                  ? <><span className={styles.spinner} /> Running…</>
                  : <>▶ Run Code</>
                }
              </button>
            </div>
          </div>
        </div>

        {/* Output */}
        <div className={styles.outputPanel}>
          <div className={styles.panelBar}>
            <div className={styles.barDots}>
              <span className={styles.dot} style={{ background: '#ff5f57' }} />
              <span className={styles.dot} style={{ background: '#ffbd2e' }} />
              <span className={styles.dot} style={{ background: '#28c840' }} />
            </div>
            <span className={styles.fileName}>Output</span>
            <div className={styles.barRight}>
              {execTime !== null && (
                <span className={styles.execTime}>⚡ {execTime}ms</span>
              )}
              {status === 'success' && (
                <span className={styles.badgeOk}>✓ Success</span>
              )}
              {status === 'error' && (
                <span className={styles.badgeErr}>✕ Error</span>
              )}
              {(output || stderr) && (
                <button className={styles.barBtn} onClick={copyOutput}>⎘ Copy</button>
              )}
            </div>
          </div>

          <div className={styles.outputBody}>
            {status === 'idle' && !output && !stderr && (
              <div className={styles.outputEmpty}>
                <span className={styles.emptyIcon}>▶</span>
                <p>Click <strong>Run Code</strong> to execute</p>
                <p className={styles.emptyHint}>Real output appears here in seconds</p>
              </div>
            )}

            {status === 'running' && (
              <div className={styles.outputEmpty}>
                <span className={styles.spinner2} />
                <p>Executing your code…</p>
                <p className={styles.emptyHint}>Usually takes 1–4 seconds</p>
              </div>
            )}

            {status !== 'running' && output && (
              <div className={styles.outSection}>
                <span className={styles.outLabel}>stdout</span>
                <pre className={styles.outPre}>{output}</pre>
              </div>
            )}

            {status !== 'running' && stderr && (
              <div className={styles.outSection}>
                <span className={styles.outLabelErr}>stderr</span>
                <pre className={styles.outPreErr}>{stderr}</pre>
              </div>
            )}

            {status !== 'running' && exitCode !== null && (
              <div className={styles.exitRow}>
                Exit code:&nbsp;
                <span className={exitCode === 0 ? styles.exitOk : styles.exitErr}>
                  {exitCode}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className={styles.tipsRow}>
        {[
          { icon: '⚡', tip: 'Real execution — actual Python, JS, Java, C, C++ and SQL' },
          { icon: '⌨',  tip: 'Press ⌘+Enter (Ctrl+Enter on Windows) to run'           },
          { icon: '📥', tip: 'Use Stdin toggle to pass input() / scanf() values'        },
          { icon: '📋', tip: 'Copy output anytime with the copy button'                 },
        ].map(t => (
          <div key={t.tip} className={styles.tip}>
            <span className={styles.tipIcon}>{t.icon}</span>
            <span className={styles.tipText}>{t.tip}</span>
          </div>
        ))}
      </div>

    </main>
  )
}
