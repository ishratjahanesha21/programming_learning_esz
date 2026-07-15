import httpx
from fastapi import APIRouter

router = APIRouter(prefix="/api/compile", tags=["compile"])

PISTON_URL = "https://emkc.org/api/v2/piston/execute"

LANG_MAP = {
    "python":     {"language": "python",     "version": "3.10.0"},
    "javascript": {"language": "javascript", "version": "18.15.0"},
    "java":       {"language": "java",       "version": "15.0.2"},
    "c":          {"language": "c",          "version": "10.2.0"},
    "cpp":        {"language": "c++",        "version": "10.2.0"},
    "sql":        {"language": "python",     "version": "3.10.0"},
}


def get_filename(lang: str) -> str:
    return {
        "python": "main.py",
        "javascript": "main.js",
        "java": "Main.java",
        "c": "main.c",
        "cpp": "main.cpp",
        "sql": "main.py",
    }.get(lang, "main.txt")


def build_sql_script(sql: str) -> str:
    safe = sql.replace("\\", "\\\\").replace('"""', '\\"\\"\\"')
    return f'''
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

user_sql = """{safe}"""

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
      print(f'\\n[{{n}} row{{"s" if n != 1 else ""}} returned]')
    else:
      print(f'OK — {{max(cur.rowcount, 0)}} row(s) affected')
  except Exception as e:
    print(f'ERROR: {{e}}', file=sys.stderr)

conn.close()
'''


@router.post("/")
async def compile(body: dict):
    language = body.get("language", "").lower()
    code = body.get("code", "")
    stdin = body.get("stdin", "")

    if not language or not code:
        return {"stdout": "", "stderr": "Missing language or code", "exit_code": 1}

    lang_config = LANG_MAP.get(language)
    if not lang_config:
        return {"stdout": "", "stderr": f'Language "{language}" is not supported', "exit_code": 1}

    final_code = build_sql_script(code) if language == "sql" else code

    payload = {
        "language": lang_config["language"],
        "version": lang_config["version"],
        "files": [{"name": get_filename(language), "content": final_code}],
        "stdin": "" if language == "sql" else stdin,
        "args": [],
        "compile_timeout": 10000,
        "run_timeout": 10000,
    }

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.post(PISTON_URL, json=payload)
            if response.status_code != 200:
                return {"stdout": "", "stderr": f"Piston API error: {response.text}", "exit_code": 1}
            data = response.json()
            run = data.get("run", {})
            return {
                "stdout": run.get("stdout", ""),
                "stderr": run.get("stderr", ""),
                "exit_code": run.get("code", 0),
            }
    except Exception as e:
        return {"stdout": "", "stderr": f"Server error: {str(e)}", "exit_code": 1}
