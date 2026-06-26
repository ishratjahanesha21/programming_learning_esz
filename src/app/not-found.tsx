import Link from 'next/link'
import styles from './not-found.module.css'

export default function NotFound() {
  return (
    <main className={`${styles.page} dot-bg`}>
      <div className={styles.card}>
        <div className={styles.icon}>404</div>
        <h1 className={styles.title}>Page not found</h1>
        <p className={styles.sub}>Looks like this page took a wrong turn. Let&apos;s get you back on track.</p>
        <Link href="/" className="btn-candy">← Back to home</Link>
      </div>
    </main>
  )
}
