'use client'
import Link from 'next/link'
import Image from 'next/image'
import { useSession, signOut } from 'next-auth/react'
import { useState } from 'react'
import { useAuthModal } from '@/lib/auth-modal-context'
import styles from './Navbar.module.css'

export default function Navbar() {
  const { data: session } = useSession()
  const { open }          = useAuthModal()
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleMobileLinkClick = () => {
    setMobileMenuOpen(false)
  }

  return (
    <nav className={styles.nav}>
      <Link href="/" className={styles.logo}>
        <div className={styles.logoMark}>✦</div>
        Esz
      </Link>

      <div className={styles.links}>
        <Link href="/?section=langs"   className={styles.link}>Tutorials</Link>
        {/* <Link href="/compiler" className={styles.link}>Compiler</Link> */}
        <Link href="/?section=courses" className={styles.link}>Courses</Link>
        <Link href="/pricing"  className={styles.link}>Pricing</Link>
        <Link href="/?section=faq"     className={styles.link}>FAQ</Link>
      </div>

      <div className={styles.right}>
        {session ? (
          <div className={styles.userMenu}>
            <button
              className={styles.avatarBtn}
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              aria-label="User menu"
            >
              {session.user?.image ? (
                <Image
                  src={session.user.image}
                  alt={session.user.name ?? 'User'}
                  width={32} height={32}
                  className={styles.avatarImg}
                />
              ) : (
                <div className={styles.avatarFallback}>
                  {(session.user?.name ?? 'U')[0].toUpperCase()}
                </div>
              )}
              <span className={styles.userName}>
                {session.user?.name?.split(' ')[0]}
              </span>
              <span className={styles.chevron}>▾</span>
            </button>

            {userMenuOpen && (
              <div className={styles.dropdown}>
                <div className={styles.dropdownHeader}>
                  <p className={styles.dropdownName}>{session.user?.name}</p>
                  <p className={styles.dropdownEmail}>{session.user?.email}</p>
                </div>
                <Link href="/profile" className={styles.dropdownItem}
                  onClick={() => setUserMenuOpen(false)}>
                  👤 My Profile
                </Link>
                <Link href="/pricing" className={styles.dropdownItemPro}
                  onClick={() => setUserMenuOpen(false)}>
                  💎 Upgrade to Pro
                </Link>
                <button
                  className={styles.dropdownItem}
                  onClick={() => { setUserMenuOpen(false); signOut({ callbackUrl: '/' }) }}
                >
                  🚪 Sign Out
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <button className="btn-ghost" onClick={() => open()}>Log In</button>
            <Link href="/pricing" className={styles.proBadge}>💎 Go Pro</Link>
            <button className="btn-candy" onClick={() => open()}>
              Start Free
              <span className={styles.arrowCircle}>→</span>
            </button>
          </>
        )}
      </div>

      <button
        className={styles.hamburger}
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Toggle menu"
        aria-expanded={mobileMenuOpen}
      >
        {mobileMenuOpen ? '✕' : '☰'}
      </button>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className={styles.mobileMenu}>
          <div className={styles.mobileLinks}>
            <Link href="/?section=langs" className={styles.mobileLink} onClick={handleMobileLinkClick}>
              Tutorials
            </Link>
            <Link href="/?section=courses" className={styles.mobileLink} onClick={handleMobileLinkClick}>
              Courses
            </Link>
            <Link href="/pricing" className={styles.mobileLink} onClick={handleMobileLinkClick}>
              Pricing
            </Link>
            <Link href="/?section=faq" className={styles.mobileLink} onClick={handleMobileLinkClick}>
              FAQ
            </Link>
          </div>

          {!session && (
            <div className={styles.mobileAuth}>
              <button className="btn-ghost" onClick={() => { open(); setMobileMenuOpen(false) }}>
                Log In
              </button>
              <button className="btn-candy" onClick={() => { open(); setMobileMenuOpen(false) }}>
                Start Free
                <span className={styles.arrowCircle}>→</span>
              </button>
            </div>
          )}

          {session && (
            <div className={styles.mobileUserMenu}>
              <Link href="/profile" className={styles.mobileLink} onClick={handleMobileLinkClick}>
                👤 My Profile
              </Link>
              <Link href="/pricing" className={styles.mobileLinkPro} onClick={handleMobileLinkClick}>
                💎 Upgrade to Pro
              </Link>
              <button
                className={styles.mobileLink}
                onClick={() => { setMobileMenuOpen(false); signOut({ callbackUrl: '/' }) }}
              >
                🚪 Sign Out
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}
