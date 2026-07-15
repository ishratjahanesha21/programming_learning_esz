'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { useAuthModal } from '@/lib/auth-modal-context'
import {
  apiGetLesson, apiCompleteLesson, apiSubmitQuiz,
  ApiLesson, ApiCourseDetail, ApiQuizQuestion,
} from '@/lib/api'
import styles from './LessonClient.module.css'

interface Props {
  lesson:           ApiLesson
  course:           ApiCourseDetail
  allLessons:       ApiLesson[]
  prevLesson:       ApiLesson | null
  nextLesson:       ApiLesson | null
  courseSlug:       string
}

export default function LessonClient({
  lesson, course, allLessons, prevLesson, nextLesson, courseSlug,
}: Props) {
  const router  = useRouter()
  const { user, token } = useAuth()
  const { open } = useAuthModal()
  const [done,  setDone]  = useState(false)
  const [showQuiz, setShowQuiz] = useState(false)
  const [quiz, setQuiz] = useState<any>(null)
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set())

  // Check if this is a free lesson
  const isFree = lesson.is_free_preview || lesson.position === 1

  // Fetch quiz if exists
  useEffect(() => {
    if (!token) return
    apiGetLesson(lesson.id, token).then((data) => {
      if (data.quiz) setQuiz(data.quiz)
    }).catch(() => {})
  }, [lesson.id, token])

  const handleMarkComplete = async () => {
    if (!user?.id || !token) {
      open(`/courses/${courseSlug}/lessons/${lesson.id}`)
      return
    }
    try {
      await apiCompleteLesson(courseSlug, lesson.id, token)
      setDone(true)
      setCompletedIds((prev) => new Set(prev).add(lesson.id))
      if (nextLesson) {
        router.push(`/courses/${courseSlug}/lessons/${nextLesson.id}`)
      }
    } catch {}
  }

  // Calculate completed from local state
  const progressPct = Math.round(
    (completedIds.size / (allLessons.length || 1)) * 100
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
          {allLessons.map((l, i) => (
            <Link
              key={l.id}
              href={`/courses/${courseSlug}/lessons/${l.id}`}
              className={`${styles.sideLesson} ${l.id === lesson.id ? styles.sideLessonActive : ''}`}
            >
              <span className={styles.sideNum}>{String(i + 1).padStart(2, '0')}</span>
              <span className={styles.sideTitle}>{l.title}</span>
              {completedIds.has(l.id) && (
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

        {/* Pro gate notice */}
        {!isFree && !user && (
          <div className={styles.quizTeaser}>
            <div className={styles.quizTeaserIcon}>🔒</div>
            <div>
              <h3 className={styles.quizTeaserTitle}>This lesson requires login</h3>
              <p className={styles.quizTeaserSub}>Sign in to access this lesson content</p>
            </div>
            <button className="btn-candy" onClick={() => open(`/courses/${courseSlug}/lessons/${lesson.id}`)}>
              Sign In →
            </button>
          </div>
        )}

        {/* Content */}
        {(isFree || user) && (
          <div className={styles.contentCard}>
            <div className={styles.lessonContent}>
              {lesson.content?.split('\n').map((para, i) =>
                para.trim() ? <p key={i}>{para}</p> : <br key={i} />
              )}
            </div>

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
        )}

        {/* Quiz section */}
        {quiz && !showQuiz && user && (
          <div className={styles.quizTeaser}>
            <div className={styles.quizTeaserIcon}>🧩</div>
            <div>
              <h3 className={styles.quizTeaserTitle}>{quiz.title}</h3>
              <p className={styles.quizTeaserSub}>
                {quiz.questions?.length} questions · Pass score: {quiz.pass_score}%
              </p>
            </div>
            <button className="btn-candy" onClick={() => setShowQuiz(true)}>
              Take Quiz →
            </button>
          </div>
        )}

        {/* Quiz component */}
        {quiz && showQuiz && token && (
          <QuizSection
            lessonId={lesson.id}
            quiz={quiz}
            token={token}
            onDone={() => setShowQuiz(false)}
          />
        )}

        {/* Navigation */}
        {(isFree || user) && (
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
        )}
      </main>
    </div>
  )
}

// ── Quiz Component ─────────────────────────────────────────
function QuizSection({
  lessonId, quiz, token, onDone,
}: {
  lessonId: string; quiz: any; token: string; onDone: () => void
}) {
  const [answers,   setAnswers]   = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)
  const [result,    setResult]    = useState<any>(null)

  const handleSubmit = async () => {
    try {
      const res = await apiSubmitQuiz(lessonId, answers, token)
      setResult(res)
      setSubmitted(true)
    } catch {}
  }

  if (submitted && result) {
    return (
      <div className={styles.quizResult}>
        <div className={styles.quizResultIcon}>{result.passed ? '🎉' : '😅'}</div>
        <h3 className={styles.quizResultTitle}>
          {result.passed ? 'You passed!' : 'Not quite — try again'}
        </h3>
        <div className={styles.quizScore}>
          <span className={styles.quizScoreNum}>{result.score}%</span>
          <span className={styles.quizScoreLabel}>
            {result.passed ? `Pass ✓` : `Needed ${quiz.pass_score}%`}
          </span>
        </div>

        <div className={styles.quizReview}>
          {result.review?.map((r: any) => (
            <div
              key={r.question_id}
              className={`${styles.reviewItem} ${r.is_correct ? styles.reviewCorrect : styles.reviewWrong}`}
            >
              <p className={styles.reviewQ}>{r.question}</p>
              <p className={styles.reviewA}>
                Your answer: <strong>{r.user_answer.toUpperCase()}</strong>
                {!r.is_correct && (
                  <> · Correct: <strong>{r.correct_answer.toUpperCase()}</strong></>
                )}
              </p>
              {r.explanation && (
                <p className={styles.reviewExp}>{r.explanation}</p>
              )}
            </div>
          ))}
        </div>

        <div className={styles.quizActions}>
          {!result.passed && (
            <button
              className="btn-ghost"
              onClick={() => { setSubmitted(false); setAnswers({}); setResult(null) }}
            >
              Try again
            </button>
          )}
          <button className="btn-candy" onClick={onDone}>
            {result.passed ? 'Continue learning →' : 'Back to lesson'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.quiz}>
      <h3 className={styles.quizTitle}>{quiz.title}</h3>
      <p className={styles.quizSub}>
        {quiz.questions?.length} questions · Pass with {quiz.pass_score}%
      </p>

      {quiz.questions?.map((q: ApiQuizQuestion, qi: number) => (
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
                  {q[`option_${opt}` as keyof ApiQuizQuestion] as string}
                </span>
              </label>
            ))}
          </div>
        </div>
      ))}

      <button
        className="btn-candy"
        onClick={handleSubmit}
        disabled={Object.keys(answers).length < (quiz.questions?.length || 0)}
      >
        Submit Quiz →
      </button>
    </div>
  )
}
