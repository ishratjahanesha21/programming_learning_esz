import styles from './MarqueeSection.module.css'

const ITEMS = ['Python','JavaScript','Java','C++','SQL','Data Structures','Algorithms','Kotlin','Swift','Go','Rust','HTML & CSS']

export default function MarqueeSection() {
  const doubled = [...ITEMS, ...ITEMS]
  return (
    <div className={styles.wrap}>
      <div className={styles.track}>
        {doubled.map((item, i) => (
          <span key={i} className={styles.item}>
            {item}
            <span className={styles.star}>✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}
