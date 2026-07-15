'use client'
import { useEffect, useRef, useState } from 'react'
import { apiListCourses, ApiCourse } from '@/lib/api'
import CourseCard from '@/components/courses/CourseCard'
import styles from './CoursesSection.module.css'

export default function CoursesSection() {
  const ref = useRef<HTMLDivElement>(null)
  const [courses, setCourses] = useState<ApiCourse[]>([])

  useEffect(() => {
    apiListCourses().then(setCourses).catch(() => {})
  }, [])

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) } }),
      { threshold: 0.08 }
    )
    ref.current?.querySelectorAll('.reveal').forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [courses])

  return (
    <section className={styles.section} id="courses" ref={ref}>
      <div className={`${styles.header} reveal`}>
        <div>
          <div className="sec-label">🎓 Structured Courses</div>
          <h2 className={styles.title}>Go deep.<br />Go fast.</h2>
          <p className={styles.sub}>Step-by-step paths from zero to confident. No filler, just progress.</p>
        </div>
      </div>

      <div className={`${styles.grid} reveal`} style={{ transitionDelay: '0.1s' }}>
        {courses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>

      <div className={`${styles.hint} reveal`} style={{ transitionDelay: '0.2s' }}>
        <div className={styles.hintInner}>
          <span className={styles.lockPill}>🔒 Click any course card to sign in and unlock full access</span>
        </div>
      </div>
    </section>
  )
}
