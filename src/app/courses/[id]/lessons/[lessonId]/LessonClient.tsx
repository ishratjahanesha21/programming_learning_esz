'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { markLessonComplete, enrollUser, saveQuizAttempt } from '@/lib/db'
import type { User } from 'next-auth'
import type { DBLesson, DBQuiz, DBQuestion } from '@/lib/db'
import styles from './LessonClient.module.css'

interface Props {
  lesson:           DBLesson
  course:           any
  quiz:             DBQuiz | null
  user?:            User
  allLessons:       DBLesson[]
  completedLessons: string[]
  prevLesson:       DBLesson | null
  nextLesson:       DBLesson | null
  courseSlug:       string
  isPro:            boolean;
}

export default function LessonClient({
  lesson, course, quiz, user,
  allLessons, completedLessons,
  prevLesson, nextLesson, courseSlug,isPro
}: Props) {
  const router  = useRouter()
  const [done,  setDone]  = useState(completedLessons.includes(lesson.id))
  const [showQuiz, setShowQuiz] = useState(false)

  // ── Mark complete ──────────────────────────────────────
  const handleMarkComplete = async () => {
    if (!user?.id) return
    await enrollUser(user.id, course.id)
    await markLessonComplete(user.id, lesson.id, course.id)
    setDone(true)
    if (nextLesson) {
      router.push(`/courses/${courseSlug}/lessons/${nextLesson.id}`)
    }
  }

  // ── Progress percent ───────────────────────────────────
  const progressPct = Math.round(
    (completedLessons.length / (allLessons.length || 1)) * 100
  )

  return (
    <div className={styles.layout}>
      {/* ── Sidebar: lesson list ── */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHead}>
          <Link href={`/courses/${courseSlug}`} className={styles.backLink}>
            ← {course.title}
          </Link>
          <div className={styles.progressWrap}>
            <div className={styles.progressBar}>
              <div
                className={styles.progressFill}
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className={styles.progressPct}>{progressPct}%</span>
          </div>
        </div>

        <div className={styles.lessonList}>
          {allLessons.map((l: DBLesson, i: number) => (
            <Link
              key={l.id}
              href={`/courses/${courseSlug}/lessons/${l.id}`}
              className={`${styles.sideLesson} ${l.id === lesson.id ? styles.sideLessonActive : ''}`}
            >
              <span className={styles.sideNum}>{String(i + 1).padStart(2, '0')}</span>
              <span className={styles.sideTitle}>{l.title}</span>
              {completedLessons.includes(l.id) && (
                <span className={styles.sideCheck}>✓</span>
              )}
            </Link>
          ))}
        </div>
      </aside>

      {/* ── Main: lesson content ── */}
      <main className={styles.main}>
        {/* Header */}
        <div className={styles.lessonHeader}>
          <div className={styles.lessonMeta}>
            <span className={styles.lessonTag}
              style={{ background: course.tag_bg, color: course.tag_color }}>
              {course.language}
            </span>
            <span className={styles.lessonDur}>⏱ {lesson.duration_mins} min</span>
          </div>
          <h1 className={styles.lessonTitle}>{lesson.title}</h1>
        </div>

        {/* Content */}
        <div className={styles.contentCard}>
          <div className={styles.lessonContent}>
            {lesson.content?.split('\n').map((para: string, i: number) =>
              para.trim() ? <p key={i}>{para}</p> : <br key={i} />
            )}
          </div>

          {/* Code example */}
          {lesson.code_example && (
            <div className={styles.codeWrap}>
              <div className={styles.codeBar}>
                <span className={styles.codeDot} style={{ background: '#ff5f57' }} />
                <span className={styles.codeDot} style={{ background: '#ffbd2e' }} />
                <span className={styles.codeDot} style={{ background: '#28c840' }} />
                <span className={styles.codeLabel}>
                  {lesson.code_language ?? 'code'}
                </span>
              </div>
              <pre className={styles.codeBlock}>
                <code>{lesson.code_example}</code>
              </pre>
            </div>
          )}
        </div>

        {/* Quiz section */}
        {quiz && !showQuiz && (
          <div className={styles.quizTeaser}>
            <div className={styles.quizTeaserIcon}>🧩</div>
            <div>
              <h3 className={styles.quizTeaserTitle}>{quiz.title}</h3>
              <p className={styles.quizTeaserSub}>
                {quiz.quiz_questions?.length} questions · Pass score: {quiz.pass_score}%
              </p>
            </div>
            <button
              className="btn-candy"
              onClick={() => setShowQuiz(true)}
            >
              Take Quiz →
            </button>
          </div>
        )}

        {/* Quiz component */}
        {quiz && showQuiz && (
          <QuizSection
            quiz={quiz}
            userId={user?.id ?? ''}
            onDone={() => setShowQuiz(false)}
          />
        )}

        {/* Navigation */}
        <div className={styles.navRow}>
          {prevLesson ? (
            <Link
              href={`/courses/${courseSlug}/lessons/${prevLesson.id}`}
              className="btn-ghost"
            >
              ← Previous
            </Link>
          ) : <div />}

          <button
            className={`btn-candy ${done ? styles.btnDone : ''}`}
            onClick={handleMarkComplete}
            disabled={done}
          >
            {done ? '✓ Completed' : nextLesson ? 'Mark Complete & Continue →' : 'Mark as Complete ✓'}
          </button>

          {nextLesson && (
            <Link
              href={`/courses/${courseSlug}/lessons/${nextLesson.id}`}
              className="btn-ghost"
            >
              Next →
            </Link>
          )}
        </div>
      </main>
    </div>
  )
}

// ── Quiz Component ─────────────────────────────────────────
function QuizSection({
  quiz, userId, onDone,
}: {
  quiz: DBQuiz; userId: string; onDone: () => void
}) {
  const [answers,   setAnswers]   = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)
  const [score,     setScore]     = useState(0)

  const handleSubmit = async () => {
    let correct = 0
    quiz.quiz_questions.forEach((q: DBQuestion) => {
      if (answers[q.id] === q.correct_option) correct++
    })
    const pct    = Math.round((correct / quiz.quiz_questions.length) * 100)
    const passed = pct >= quiz.pass_score
    setScore(pct)
    setSubmitted(true)
    if (userId) {
      await saveQuizAttempt(userId, quiz.id, pct, passed, answers)
    }
  }

  if (submitted) {
    const passed = score >= quiz.pass_score
    return (
      <div className={styles.quizResult}>
        <div className={styles.quizResultIcon}>{passed ? '🎉' : '😅'}</div>
        <h3 className={styles.quizResultTitle}>
          {passed ? 'You passed!' : 'Not quite — try again'}
        </h3>
        <div className={styles.quizScore}>
          <span className={styles.quizScoreNum}>{score}%</span>
          <span className={styles.quizScoreLabel}>
            {passed ? `Pass ✓ (needed ${quiz.pass_score}%)` : `Needed ${quiz.pass_score}%`}
          </span>
        </div>

        {/* Show correct answers */}
        <div className={styles.quizReview}>
          {quiz.quiz_questions.map((q: DBQuestion) => {
            const userAns    = answers[q.id]
            const isCorrect  = userAns === q.correct_option
            return (
              <div
                key={q.id}
                className={`${styles.reviewItem} ${isCorrect ? styles.reviewCorrect : styles.reviewWrong}`}
              >
                <p className={styles.reviewQ}>{q.question}</p>
                <p className={styles.reviewA}>
                  Your answer: <strong>
                    {q[`option_${userAns}` as keyof DBQuestion] as string ?? 'Not answered'}
                  </strong>
                  {!isCorrect && (
                    <> · Correct: <strong>
                      {q[`option_${q.correct_option}` as keyof DBQuestion] as string}
                    </strong></>
                  )}
                </p>
                {q.explanation && (
                  <p className={styles.reviewExp}>{q.explanation}</p>
                )}
              </div>
            )
          })}
        </div>

        <div className={styles.quizActions}>
          {!passed && (
            <button
              className="btn-ghost"
              onClick={() => { setSubmitted(false); setAnswers({}) }}
            >
              Try again
            </button>
          )}
          <button className="btn-candy" onClick={onDone}>
            {passed ? 'Continue learning →' : 'Back to lesson'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.quiz}>
      <h3 className={styles.quizTitle}>{quiz.title}</h3>
      <p className={styles.quizSub}>
        {quiz.quiz_questions.length} questions · Pass with {quiz.pass_score}%
      </p>

      {quiz.quiz_questions.map((q: DBQuestion, qi: number) => (
        <div key={q.id} className={styles.question}>
          <p className={styles.questionText}>
            <span className={styles.questionNum}>Q{qi + 1}.</span> {q.question}
          </p>
          <div className={styles.options}>
            {(['a','b','c','d'] as const).map((opt) => (
              <label
                key={opt}
                className={`${styles.option} ${answers[q.id] === opt ? styles.optionSelected : ''}`}
              >
                <input
                  type="radio"
                  name={q.id}
                  value={opt}
                  checked={answers[q.id] === opt}
                  onChange={() => setAnswers({ ...answers, [q.id]: opt })}
                  className={styles.optionRadio}
                />
                <span className={styles.optionLetter}>{opt.toUpperCase()}</span>
                <span className={styles.optionText}>
                  {q[`option_${opt}` as keyof DBQuestion] as string}
                </span>
              </label>
            ))}
          </div>
        </div>
      ))}

      <button
        className="btn-candy"
        onClick={handleSubmit}
        disabled={Object.keys(answers).length < quiz.quiz_questions.length}
      >
        Submit Quiz →
      </button>
    </div>
  )
}
