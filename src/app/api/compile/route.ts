import { NextRequest, NextResponse } from 'next/server'

const PISTON_URL = 'https://emkc.org/api/v2/piston/execute'

const LANG_MAP: Record<string, { language: string; version: string }> = {
  python:     { language: 'python',     version: '3.10.0'  },
  javascript: { language: 'javascript', version: '18.15.0' },
  java:       { language: 'java',       version: '15.0.2'  },
  c:          { language: 'c',          version: '10.2.0'  },
  cpp:        { language: 'c++',        version: '10.2.0'  },
  sql:        { language: 'python',     version: '3.10.0'  },
}

export async function POST(req: NextRequest) {
  try {
    const { language, code, stdin = '' } = await req.json()

    if (!language || !code) {
      return NextResponse.json(
        { error: 'Missing language or code' },
        { status: 400 }
      )
    }

    const lang       = language.toLowerCase()
    const langConfig = LANG_MAP[lang]

    if (!langConfig) {
      return NextResponse.json(
        { error: `Language "${language}" is not supported` },
        { status: 400 }
      )
    }

    const finalCode = lang === 'sql' ? buildSQLScript(code) : code

    const payload = {
      language: langConfig.language,
      version:  langConfig.version,
      files:    [{ name: getFileName(lang), content: finalCode }],
      stdin:    lang === 'sql' ? '' : stdin,
      args:     [],
      compile_timeout: 10000,
      run_timeout:     10000,
    }

    const controller = new AbortController()
    const timeout    = setTimeout(() => controller.abort(), 20000)

    const response = await fetch(PISTON_URL, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
      signal:  controller.signal,
    })

    clearTimeout(timeout)

    if (!response.ok) {
      const text = await response.text()
      return NextResponse.json(
        { error: `Piston API error: ${text}` },
        { status: response.status }
      )
    }

    const data     = await response.json()
    const run      = data.run    ?? {}
    const stdout   = run.stdout  ?? ''
    const stderr   = run.stderr  ?? ''
    const exitCode = run.code    ?? 0

    return NextResponse.json({ stdout, stderr, exitCode })

  } catch (err: any) {
    console.error('[compile error]', err?.message)

    if (err?.name === 'AbortError') {
      return NextResponse.json(
        { error: 'Execution timed out (20s limit). Try a shorter program.' },
        { status: 408 }
      )
    }

    return NextResponse.json(
      { error: `Server error: ${err?.message ?? 'unknown error'}` },
      { status: 500 }
    )
  }
}

// ── Helpers ───────────────────────────────────────────────────

function getFileName(lang: string): string {
  const map: Record<string, string> = {
    python:     'main.py',
    javascript: 'main.js',
    java:       'Main.java',
    c:          'main.c',
    cpp:        'main.cpp',
    sql:        'main.py',
  }
  return map[lang] ?? 'main.txt'
}

function buildSQLScript(sql: string): string {
  const safe = sql
    .replace(/\\/g, '\\\\')
    .replace(/"""/g, '\\"\\"\\"')

  return `
import sqlite3, sys, re

conn = sqlite3.connect(':memory:')
conn.row_factory = sqlite3.Row
cur = conn.cursor()

cur.executescript("""
CREATE TABLE students (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  grade INTEGER,
  city TEXT
);
CREATE TABLE courses (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  language TEXT NOT NULL,
  level TEXT DEFAULT 'Beginner'
);
CREATE TABLE enrollments (
  id INTEGER PRIMARY KEY,
  student_id INTEGER,
  course_id INTEGER,
  enrolled_at TEXT DEFAULT '2025-01-01'
);
INSERT INTO students VALUES (1,'Ishrat','ishrat@gmail.com',85,'Dhaka');
INSERT INTO students VALUES (2,'Rahul','rahul@gmail.com',72,'Mumbai');
INSERT INTO students VALUES (3,'Sara','sara@gmail.com',91,'Dhaka');
INSERT INTO students VALUES (4,'Ahmed','ahmed@gmail.com',60,'Chittagong');
INSERT INTO students VALUES (5,'Priya','priya@gmail.com',88,'Mumbai');
INSERT INTO courses VALUES (1,'Python Fundamentals','Python','Beginner');
INSERT INTO courses VALUES (2,'SQL for Beginners','SQL','Beginner');
INSERT INTO courses VALUES (3,'JavaScript Essentials','JavaScript','Beginner');
INSERT INTO enrollments VALUES (1,1,1,'2025-01-10');
INSERT INTO enrollments VALUES (2,1,2,'2025-01-15');
INSERT INTO enrollments VALUES (3,2,1,'2025-01-12');
INSERT INTO enrollments VALUES (4,3,2,'2025-01-20');
INSERT INTO enrollments VALUES (5,4,3,'2025-02-01');
INSERT INTO enrollments VALUES (6,5,1,'2025-02-05');
""")

user_sql = """${safe}"""

stmts = [s.strip() for s in re.split(r';', user_sql) if s.strip()]

for stmt in stmts:
  try:
    cur.execute(stmt)
    rows = cur.fetchall()
    if rows:
      cols = [d[0] for d in cur.description]
      ws   = [max(len(str(c)), max(len(str(r[c])) for r in rows)) for c in cols]
      print(' | '.join(str(c).ljust(w) for c, w in zip(cols, ws)))
      print('-+-'.join('-' * w for w in ws))
      for r in rows:
        print(' | '.join(str(r[c]).ljust(w) for c, w in zip(cols, ws)))
      n = len(rows)
      print(f'\\n[{n} row{"s" if n != 1 else ""} returned]')
    else:
      print(f'OK — {max(cur.rowcount, 0)} row(s) affected')
  except Exception as e:
    print(f'ERROR: {e}', file=sys.stderr)

conn.close()
`
}
