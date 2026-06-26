'use client'
import { signIn } from 'next-auth/react'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import styles from './LoginClient.module.css'

interface Props { callbackUrl: string }

export default function LoginClient({ callbackUrl }: Props) {
  const [tab, setTab]           = useState<'login' | 'signup'>('login')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [name, setName]         = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const router = useRouter()

  const handleCredentials = async (e: React.FormEvent) => {
  e.preventDefault()
  setError('')
  setLoading(true)

  if (tab === 'signup') {
    // Save new user to Supabase
    const { createClient } = await import('@supabase/supabase-js')
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    // Check if email already exists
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

    // Insert new user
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

  // Log in with the credentials
  const res = await signIn('credentials', {
    email,
    password,
    redirect: false,
  })

  setLoading(false)

  if (res?.error) {
    setError('Invalid email or password.')
  } else {
    router.push(callbackUrl)
  }
}

  const handleOAuth = (provider: 'google' | 'github') => {
    signIn(provider, { callbackUrl })
  }

  return (
    <main className={`${styles.page} dot-bg`}>
      {/* Confetti */}
      <svg className={`${styles.shape} ${styles.s1}`} viewBox="0 0 46 46"><polygon points="23,2 44,44 2,44" fill="#FBBF24" stroke="#1E293B" strokeWidth="2"/></svg>
      <svg className={`${styles.shape} ${styles.s2}`} viewBox="0 0 38 38"><circle cx="19" cy="19" r="17" fill="#34D399" stroke="#1E293B" strokeWidth="2"/></svg>
      <svg className={`${styles.shape} ${styles.s3}`} viewBox="0 0 42 42"><rect width="42" height="42" rx="10" fill="#F472B6" stroke="#1E293B" strokeWidth="2"/></svg>
      <svg className={`${styles.shape} ${styles.s4}`} viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="#8B5CF6" stroke="#1E293B" strokeWidth="2"/></svg>

      <div className={styles.card}>
        {/* Logo */}
        <Link href="/" className={styles.logo}>
          <div className={styles.logoMark}>✦</div>
          <span>Esz</span>
        </Link>

        {/* Icon */}
        <div className={styles.iconWrap}>
          <div className={styles.icon}>🎓</div>
        </div>

        <h1 className={styles.title}>
          {tab === 'login' ? 'Welcome back' : 'Join Esz free'}
        </h1>
        <p className={styles.sub}>
          {tab === 'login'
            ? 'Sign in to access your courses and track progress.'
            : 'Create a free account and start learning today.'}
        </p>

        {/* Tabs */}
        <div className={styles.tabs}>
          <button className={`${styles.tab} ${tab === 'login'  ? styles.tabActive : ''}`} onClick={() => { setTab('login');  setError('') }}>Log In</button>
          <button className={`${styles.tab} ${tab === 'signup' ? styles.tabActive : ''}`} onClick={() => { setTab('signup'); setError('') }}>Sign Up</button>
        </div>

        {/* OAuth */}
        <div className={styles.oauthRow}>
          <button className={styles.oauthBtn} onClick={() => handleOAuth('google')} disabled={loading}>
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 32.8 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 20-8.9 20-20 0-1.3-.1-2.7-.4-4z"/>
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 15.6 18.9 12 24 12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"/>
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.4 35.6 26.8 36 24 36c-5.2 0-9.6-3.1-11.3-7.7L6 33.5C9.3 39.5 16.1 44 24 44z"/>
              <path fill="#1565C0" d="M43.6 20H24v8h11.3c-.8 2.3-2.3 4.2-4.2 5.6l6.2 5.2C40.8 35.5 44 30.2 44 24c0-1.3-.1-2.7-.4-4z"/>
            </svg>
            Continue with Google
          </button>
          <button className={styles.oauthBtn} onClick={() => handleOAuth('github')} disabled={loading}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.4.6.1.82-.26.82-.58v-2c-3.34.72-4.04-1.6-4.04-1.6-.54-1.38-1.32-1.74-1.32-1.74-1.08-.74.08-.72.08-.72 1.2.08 1.82 1.22 1.82 1.22 1.06 1.82 2.78 1.3 3.46 1 .1-.78.42-1.3.76-1.6-2.66-.3-5.46-1.34-5.46-5.94 0-1.32.46-2.38 1.22-3.22-.12-.3-.54-1.52.12-3.18 0 0 1-.32 3.3 1.22a11.4 11.4 0 0 1 6 0c2.28-1.54 3.28-1.22 3.28-1.22.66 1.66.24 2.88.12 3.18.76.84 1.22 1.9 1.22 3.22 0 4.62-2.8 5.62-5.48 5.92.44.38.82 1.1.82 2.22v3.28c0 .32.22.7.84.58A12.02 12.02 0 0 0 24 12C24 5.37 18.63 0 12 0z"/>
            </svg>
            Continue with GitHub
          </button>
        </div>

        <div className={styles.divider}><span>or continue with email</span></div>

        {/* Form */}
        <form onSubmit={handleCredentials} className={styles.form}>
          {tab === 'signup' && (
            <div className={styles.field}>
              <label className={styles.label}>Full Name</label>
              <input className={styles.input} type="text" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} required />
            </div>
          )}
          <div className={styles.field}>
            <label className={styles.label}>Email</label>
            <input className={styles.input} type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Password</label>
            <input className={styles.input} type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>

          {error && <div className={styles.error}>{error}</div>}

          {tab === 'login' && (
            <p className={styles.demo}>
              Demo account: <code>demo@esz.dev</code> / <code>password123</code>
            </p>
          )}

          <button type="submit" className={`btn-candy ${styles.submitBtn}`} disabled={loading}>
            {loading ? 'Please wait…' : tab === 'login' ? 'Log In →' : 'Create Free Account →'}
          </button>
        </form>

        <p className={styles.switchText}>
          {tab === 'login' ? "Don't have an account? " : 'Already have one? '}
          <button className={styles.switchLink} onClick={() => { setTab(tab === 'login' ? 'signup' : 'login'); setError('') }}>
            {tab === 'login' ? 'Sign up free' : 'Log in'}
          </button>
        </p>

        <p className={styles.backLink}>
          <Link href="/" className={styles.back}>← Back to home</Link>
        </p>
      </div>
    </main>
  )
}
