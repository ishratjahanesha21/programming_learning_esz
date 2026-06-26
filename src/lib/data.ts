export interface Language {
  id: string
  name: string
  devicon: string
  desc: string
  color: string
}

export interface Course {
  id: string
  title: string
  language: string
  langId: string
  devicon: string
  tag: string
  tagColor: string
  tagBg: string
  bannerFrom: string
  bannerTo: string
  desc: string
  lessons: number
  hours: number
  rating: number
  badge: string
  badgeBg: string
  badgeColor: string
  topics: string[]
  instructor: string
  level: 'Beginner' | 'Intermediate' | 'Advanced'
}

export const LANGUAGES: Language[] = [
  { id: 'python',     name: 'Python',     devicon: 'python',     desc: 'Beginner friendly', color: '#3776AB' },
  { id: 'javascript', name: 'JavaScript', devicon: 'javascript', desc: 'Web & interactive',  color: '#F7DF1E' },
  { id: 'java',       name: 'Java',       devicon: 'java',       desc: 'OOP & enterprise',   color: '#E76F00' },
  { id: 'c',          name: 'C',          devicon: 'c',          desc: 'Systems & memory',   color: '#5C6BC0' },
  { id: 'cplusplus',  name: 'C++',        devicon: 'cplusplus',  desc: 'Performance',        color: '#00599C' },
  { id: 'r',          name: 'R',          devicon: 'r',          desc: 'Data science',       color: '#276DC3' },
  { id: 'mysql',      name: 'SQL',        devicon: 'mysql',      desc: 'Databases',          color: '#4479A1' },
]

export const COURSES: Course[] = [
  {
    id: 'python-fundamentals',
    title: 'Python Fundamentals',
    language: 'Python', langId: 'python', devicon: 'python',
    tag: 'Python', tagColor: '#1d4ed8', tagBg: '#dbeafe',
    bannerFrom: '#dbeafe', bannerTo: '#bfdbfe',
    desc: 'Variables, loops, functions, OOP — from scratch, gently.',
    lessons: 42, hours: 8, rating: 4.9,
    badge: 'HOT', badgeBg: '#F472B6', badgeColor: '#fff',
    level: 'Beginner',
    instructor: 'Sarah Chen',
    topics: ['Variables & Types','Control Flow','Functions','Lists & Dicts','OOP Basics','File I/O','Error Handling','Modules'],
  },
  {
    id: 'javascript-essentials',
    title: 'JavaScript Essentials',
    language: 'JavaScript', langId: 'javascript', devicon: 'javascript',
    tag: 'JavaScript', tagColor: '#be185d', tagBg: '#fce7f3',
    bannerFrom: '#fce7f3', bannerTo: '#fbcfe8',
    desc: 'DOM, ES6+, async/await — build real interactive things.',
    lessons: 48, hours: 11, rating: 4.8,
    badge: 'HOT', badgeBg: '#F472B6', badgeColor: '#fff',
    level: 'Beginner',
    instructor: 'Marcus Webb',
    topics: ['JS Basics','DOM Manipulation','Events','ES6+ Features','Promises','Async/Await','Fetch API','Local Storage'],
  },
  {
    id: 'dsa-masterclass',
    title: 'Data Structures & Algorithms',
    language: 'DSA', langId: 'python', devicon: 'python',
    tag: 'DSA', tagColor: '#065f46', tagBg: '#d1fae5',
    bannerFrom: '#d1fae5', bannerTo: '#a7f3d0',
    desc: 'Trees, graphs, DP — ace any interview, calmly.',
    lessons: 60, hours: 15, rating: 4.9,
    badge: 'PRO', badgeBg: '#8B5CF6', badgeColor: '#fff',
    level: 'Intermediate',
    instructor: 'Priya Sharma',
    topics: ['Arrays & Strings','Linked Lists','Stacks & Queues','Trees','Graphs','Sorting','Dynamic Programming','Greedy Algorithms'],
  },
  {
    id: 'c-programming',
    title: 'C Programming',
    language: 'C', langId: 'c', devicon: 'c',
    tag: 'C', tagColor: '#6d28d9', tagBg: '#ede9fe',
    bannerFrom: '#ede9fe', bannerTo: '#ddd6fe',
    desc: 'Pointers, memory, systems — demystified step by step.',
    lessons: 38, hours: 10, rating: 4.7,
    badge: 'FREE', badgeBg: '#FBBF24', badgeColor: '#1E293B',
    level: 'Beginner',
    instructor: 'Leo Müller',
    topics: ['Basics & Syntax','Pointers','Memory Management','Structs','File I/O','Preprocessor','Bit Manipulation','Makefiles'],
  },
  {
    id: 'java-programming',
    title: 'Java Programming',
    language: 'Java', langId: 'java', devicon: 'java',
    tag: 'Java', tagColor: '#c2410c', tagBg: '#ffedd5',
    bannerFrom: '#ffedd5', bannerTo: '#fed7aa',
    desc: 'OOP, collections, real-world Java patterns. All of it.',
    lessons: 56, hours: 12, rating: 4.8,
    badge: 'PRO', badgeBg: '#8B5CF6', badgeColor: '#fff',
    level: 'Beginner',
    instructor: 'Aisha Okonkwo',
    topics: ['OOP Principles','Inheritance','Interfaces','Collections','Generics','Streams','Exception Handling','Multithreading'],
  },
  {
    id: 'sql-beginners',
    title: 'SQL for Beginners',
    language: 'SQL', langId: 'mysql', devicon: 'mysql',
    tag: 'SQL', tagColor: '#a16207', tagBg: '#fef9c3',
    bannerFrom: '#fef9c3', bannerTo: '#fef08a',
    desc: 'Query, join, and shape data with real confidence.',
    lessons: 30, hours: 6, rating: 4.7,
    badge: 'PRO', badgeBg: '#8B5CF6', badgeColor: '#fff',
    level: 'Beginner',
    instructor: 'Daniel Park',
    topics: ['SELECT Basics','WHERE & Filtering','JOINs','Aggregations','Subqueries','Indexes','Transactions','Stored Procedures'],
  },
]

export const TESTIMONIALS = [
  { name: 'Aryan Reddy',  role: 'Python Developer',   initials: 'AR', color: '#8B5CF6', stars: 5, text: '"I tried three platforms before Esz. This one just clicked. The explanations are crystal clear and the examples actually make sense."' },
  { name: 'Sneha Kapoor', role: 'Software Engineer',   initials: 'SK', color: '#F472B6', stars: 5, text: '"The DSA course helped me crack my first internship. Step-by-step breakdowns for trees and graphs — like having a friend explain it."' },
  { name: 'Marcus H.',    role: 'Systems Programmer',  initials: 'MH', color: '#1E293B', stars: 5, text: '"Best free resource for C and C++. I\'ve been coming back for two years and the quality never slips."' },
  { name: 'Lina Osei',    role: 'Bootcamp Student',    initials: 'LO', color: '#34D399', stars: 5, text: '"The online compiler on mobile changed everything. I practice on the commute, at lunch, whenever. No excuses anymore."' },
]

export const FAQS = [
  { q: 'Is Esz really free?',                   a: 'Yes — all tutorials, the online compiler, and references are completely free. There\'s an optional PRO tier for ad-free reading, certificates, and exclusive courses. The core experience is free, always.' },
  { q: 'Which languages are supported?',         a: 'Python, JavaScript, Java, C, C++, SQL, Kotlin, Swift, Go, Rust, R, and HTML/CSS. New languages are added regularly — and you can vote on what comes next.' },
  { q: 'Do I need to install anything?',         a: 'Nothing at all. Every tutorial and the full compiler run in your browser. There\'s also an Esz app for offline access on iOS and Android.' },
  { q: 'Suitable for total beginners?',          a: 'Absolutely. Every course starts from zero at a pace that respects your time. No prior experience needed — just curiosity.' },
  { q: 'What makes Esz different?',              a: 'We obsess over clarity. Every explanation is direct, warm, and jargon-free. Learning to code should feel energizing — not like homework.' },
]
