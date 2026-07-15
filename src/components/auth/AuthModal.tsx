'use client'
import { useAuthModal } from '@/lib/auth-modal-context'
import { useAuth } from '@/lib/auth-context'
import { apiLogin, apiSignup } from '@/lib/api'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import styles from './AuthModal.module.css'

export default function AuthModal() {
  const { isOpen, redirectAfter, close } = useAuthModal()
  const { login } = useAuth()
  const [tab, setTab]         = useState<'login' | 'signup'>('login')
  const [email, setEmail]     = useState('')
  const [password, setPassword] = useState('')
  const [name, setName]       = useState('')
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)
  const router  = useRouter()
  const trapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      trapRef.current?.focus()
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [close])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      let result
      if (tab === 'signup') {
        result = await apiSignup(name, email, password)
      } else {
        result = await apiLogin(email, password)
      }
      login(result.access_token, result.user)
      close()
      if (redirectAfter) router.push(redirectAfter)
    } catch (err: any) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.overlay} onClick={close} role="dialog" aria-modal="true" aria-label="Sign in">
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
        ref={trapRef}
        tabIndex={-1}
      >
        <button className={styles.closeBtn} onClick={close} aria-label="Close">✕</button>

        <div className={styles.iconWrap}>
          <div className={styles.icon}>✦</div>
        </div>

        <h2 className={styles.title}>
          {redirectAfter ? 'Sign in to view course' : 'Welcome to Esz'}
        </h2>
        <p className={styles.subtitle}>
          {redirectAfter
            ? 'Create a free account to access all courses and track your progress.'
            : 'Learn to code — free, forever.'}
        </p>

        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${tab === 'login' ? styles.tabActive : ''}`}
            onClick={() => { setTab('login'); setError('') }}
          >Log In</button>
          <button
            className={`${styles.tab} ${tab === 'signup' ? styles.tabActive : ''}`}
            onClick={() => { setTab('signup'); setError('') }}
          >Sign Up</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {tab === 'signup' && (
            <div className={styles.field}>
              <label className={styles.label}>Full Name</label>
              <input
                className={styles.input}
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}
          <div className={styles.field}>
            <label className={styles.label}>Email</label>
            <input
              className={styles.input}
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Password</label>
            <input
              className={styles.input}
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className={styles.error}>{error}</div>}

          {tab === 'login' && (
            <p className={styles.demo}>
              Demo: <code>demo@esz.dev</code> / <code>password123</code>
            </p>
          )}

          <button
            type="submit"
            className={`btn-candy ${styles.submitBtn}`}
            disabled={loading}
          >
            {loading ? 'Please wait…' : tab === 'login' ? 'Log In' : 'Create Free Account'}
          </button>
        </form>

        <p className={styles.switchText}>
          {tab === 'login' ? "Don't have an account? " : 'Already have one? '}
          <button
            className={styles.switchLink}
            onClick={() => { setTab(tab === 'login' ? 'signup' : 'login'); setError('') }}
          >
            {tab === 'login' ? 'Sign up free' : 'Log in'}
          </button>
        </p>
      </div>
    </div>
  )
}
