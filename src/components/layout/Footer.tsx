import Link from 'next/link'
import styles from './Footer.module.css'

const LINKS = {
  Learn:   [['Python','#'],['JavaScript','#'],['Java','#'],['C / C++','#'],['SQL','#']],
  Tools:   [['Online Compiler','#'],['Code Examples','#'],['References','#'],['Courses','#courses']],
  Company: [['About','#'],['Blog','#'],['Careers','#'],['Contact','#']],
}

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <div>
          <div className={styles.brand}>
            <div className={styles.brandDot} />
            Esz
          </div>
          <p className={styles.brandDesc}>
            Clear, calm, effective programming education — free for everyone, always.
          </p>
        </div>

        {Object.entries(LINKS).map(([heading, links]) => (
          <div key={heading} className={styles.col}>
            <h4 className={styles.colHead}>{heading}</h4>
            {links.map(([label, href]) => (
              <Link key={label} href={href} className={styles.colLink}>{label}</Link>
            ))}
          </div>
        ))}
      </div>

      <div className={styles.bottom}>
        <span>© 2025 Esz. Made with ✦ and good energy.</span>
        <div className={styles.bottomLinks}>
          <Link href="#">Privacy</Link>
          <Link href="#">Terms</Link>
          <Link href="#">Cookies</Link>
        </div>
      </div>
    </footer>
  )
}
