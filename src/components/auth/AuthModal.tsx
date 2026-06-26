'use client'
import { useAuthModal } from '@/lib/auth-modal-context'
import { signIn } from 'next-auth/react'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import styles from './AuthModal.module.css'

export default function AuthModal() {
  const { isOpen, redirectAfter, close } = useAuthModal()
  const [tab, setTab]         = useState<'login' | 'signup'>('login')
  const [email, setEmail]     = useState('')
  const [password, setPassword] = useState('')
  const [name, setName]       = useState('')
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)
  const router  = useRouter()
  const trapRef = useRef<HTMLDivElement>(null)

  // Trap focus inside modal
  useEffect(() => {
    if (isOpen) {
      trapRef.current?.focus()
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [close])

  if (!isOpen) return null

  const handleCredentials = async (e: React.FormEvent) => {
  e.preventDefault()
  setError('')
  setLoading(true)

  if (tab === 'signup') {
    // Save new user to Supabase database
    const { createClient } = await import('@supabase/supabase-js')
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    // Check if this email already has an account
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('email', email.toLowerCase().trim())
      .single()

    if (existing) {
      setError('An account with this email already exists. Please log in.')
      setLoading(false)
      return
    }

    // Save the new user to the database
    const { error: insertError } = await supabase
      .from('users')
      .insert({
        name:     name,
        email:    email.toLowerCase().trim(),
        password: password,
        provider: 'credentials',
      })

    if (insertError) {
      setError('Could not create account. Please try again.')
      setLoading(false)
      return
    }
  }

  // Now sign them in with NextAuth
  const res = await signIn('credentials', {
    email,
    password,
    redirect: false,
  })

  setLoading(false)

  if (res?.error) {
    setError('Invalid email or password.')
  } else {
    close()
    if (redirectAfter) router.push(redirectAfter)
  }
}

  const handleOAuth = async (provider: 'google' | 'github') => {
    setLoading(true)
    await signIn(provider, {
      callbackUrl: redirectAfter ?? '/',
    })
  }

  return (
    <div className={styles.overlay} onClick={close} role="dialog" aria-modal="true" aria-label="Sign in">
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
        ref={trapRef}
        tabIndex={-1}
      >
        {/* Close button */}
        <button className={styles.closeBtn} onClick={close} aria-label="Close">✕</button>

        {/* Icon */}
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

        {/* Tab switcher */}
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

        {/* OAuth buttons */}
        <div className={styles.oauthRow}>
          <button
            className={styles.oauthBtn}
            onClick={() => handleOAuth('google')}
            disabled={loading}
          >
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 32.8 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 20-8.9 20-20 0-1.3-.1-2.7-.4-4z"/>
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 15.6 18.9 12 24 12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"/>
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.4 35.6 26.8 36 24 36c-5.2 0-9.6-3.1-11.3-7.7L6 33.5C9.3 39.5 16.1 44 24 44z"/>
              <path fill="#1565C0" d="M43.6 20H24v8h11.3c-.8 2.3-2.3 4.2-4.2 5.6l6.2 5.2C40.8 35.5 44 30.2 44 24c0-1.3-.1-2.7-.4-4z"/>
            </svg>
            Continue with Google
          </button>
          <button
            className={styles.oauthBtn}
            onClick={() => handleOAuth('github')}
            disabled={loading}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.4.6.1.82-.26.82-.58v-2c-3.34.72-4.04-1.6-4.04-1.6-.54-1.38-1.32-1.74-1.32-1.74-1.08-.74.08-.72.08-.72 1.2.08 1.82 1.22 1.82 1.22 1.06 1.82 2.78 1.3 3.46 1 .1-.78.42-1.3.76-1.6-2.66-.3-5.46-1.34-5.46-5.94 0-1.32.46-2.38 1.22-3.22-.12-.3-.54-1.52.12-3.18 0 0 1-.32 3.3 1.22a11.4 11.4 0 0 1 6 0c2.28-1.54 3.28-1.22 3.28-1.22.66 1.66.24 2.88.12 3.18.76.84 1.22 1.9 1.22 3.22 0 4.62-2.8 5.62-5.48 5.92.44.38.82 1.1.82 2.22v3.28c0 .32.22.7.84.58A12.02 12.02 0 0 0 24 12C24 5.37 18.63 0 12 0z"/>
            </svg>
            Continue with GitHub
          </button>
        </div>

        <div className={styles.divider}><span>or</span></div>

        {/* Credentials form */}
        <form onSubmit={handleCredentials} className={styles.form}>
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
