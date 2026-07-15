'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { apiLogin, apiSignup } from '@/lib/api'
import styles from './LoginClient.module.css'

export default function LoginClient() {
  const [tab, setTab]           = useState<'login' | 'signup'>('login')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [name, setName]         = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const { login } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/'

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
      router.push(callbackUrl)
    } catch (err: any) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className={`${styles.page} dot-bg`}>
      <svg className={`${styles.shape} ${styles.s1}`} viewBox="0 0 46 46"><polygon points="23,2 44,44 2,44" fill="#FBBF24" stroke="#1E293B" strokeWidth="2"/></svg>
      <svg className={`${styles.shape} ${styles.s2}`} viewBox="0 0 38 38"><circle cx="19" cy="19" r="17" fill="#34D399" stroke="#1E293B" strokeWidth="2"/></svg>
      <svg className={`${styles.shape} ${styles.s3}`} viewBox="0 0 42 42"><rect width="42" height="42" rx="10" fill="#F472B6" stroke="#1E293B" strokeWidth="2"/></svg>
      <svg className={`${styles.shape} ${styles.s4}`} viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="#8B5CF6" stroke="#1E293B" strokeWidth="2"/></svg>

      <div className={styles.card}>
        <Link href="/" className={styles.logo}>
          <div className={styles.logoMark}>✦</div>
          <span>Esz</span>
        </Link>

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

        <div className={styles.tabs}>
          <button className={`${styles.tab} ${tab === 'login'  ? styles.tabActive : ''}`} onClick={() => { setTab('login');  setError('') }}>Log In</button>
          <button className={`${styles.tab} ${tab === 'signup' ? styles.tabActive : ''}`} onClick={() => { setTab('signup'); setError('') }}>Sign Up</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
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
