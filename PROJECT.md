# Esz — Project Documentation

## Overview

**Esz** is a full-featured programming education platform built with Next.js 14. It provides tutorials, a live online compiler, structured courses with quizzes, user authentication, progress tracking, and a freemium pricing model (Free + Pro tiers).

- **Project Name:** Esz
- **Version:** 0.1.0
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** CSS Modules with custom design tokens
- **Database:** Supabase (PostgreSQL)
- **Auth:** NextAuth.js v5 (beta) + Supabase for user storage

---

## Tech Stack

| Layer            | Technology                                      |
|------------------|------------------------------------------------|
| Framework        | Next.js 14 (App Router)                         |
| Runtime          | Node.js                                         |
| Language         | TypeScript (strict mode)                        |
| Authentication   | NextAuth.js v5 (beta.19)                        |
| OAuth Providers  | Google, GitHub                                  |
| Database         | Supabase (PostgreSQL)                           |
| Styling          | CSS Modules + custom CSS tokens                 |
| Icons            | Devicons (CDN)                                  |
| Fonts            | Outfit (headings) + Plus Jakarta Sans (body)    |
| Code Execution   | Piston API (emkc.org)                           |
| Package Manager  | npm / pnpm                                      |

---

## Project Structure

```
esz-main/
├── src/
│   ├── app/                              # Next.js App Router pages
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/
│   │   │   │   └── route.ts             # NextAuth API handler
│   │   │   └── compile/
│   │   │       └── route.ts             # Code compilation API (Piston)
│   │   ├── courses/[id]/
│   │   │   ├── page.tsx                 # Course detail (server, auth-guarded)
│   │   │   ├── CourseDetailClient.tsx   # Course detail UI
│   │   │   ├── CourseDetailClient.module.css
│   │   │   └── lessons/[lessonId]/
│   │   │       ├── page.tsx             # Lesson page (server, auth + Pro guard)
│   │   │       ├── LessonClient.tsx     # Lesson content + quiz UI
│   │   │       ├── LessonClient.module.css
│   │   │       ├── ProGate.tsx          # Upgrade gate for locked lessons
│   │   │       └── ProGate.module.css
│   │   ├── login/
│   │   │   ├── page.tsx                 # Login page (server)
│   │   │   ├── LoginClient.tsx          # Login/signup form
│   │   │   └── LoginClient.module.css
│   │   ├── pricing/
│   │   │   ├── page.tsx                 # Pricing page (server)
│   │   │   ├── PricingClient.tsx        # Pricing tiers + FAQ
│   │   │   └── PricingClient.module.css
│   │   ├── profile/
│   │   │   ├── page.tsx                 # Profile page (server, auth-guarded)
│   │   │   ├── ProfileClient.tsx        # User dashboard
│   │   │   └── ProfileClient.module.css
│   │   ├── layout.tsx                   # Root layout (SessionProvider, Navbar, AuthModal)
│   │   ├── page.tsx                     # Home page
│   │   ├── not-found.tsx                # 404 page
│   │   └── not-found.module.css
│   ├── components/
│   │   ├── auth/
│   │   │   ├── AuthModal.tsx            # Slide-in login/signup modal
│   │   │   └── AuthModal.module.css
│   │   ├── courses/
│   │   │   ├── CourseCard.tsx            # Course card (triggers auth if not logged in)
│   │   │   └── CourseCard.module.css
│   │   ├── home/
│   │   │   ├── HeroSection.tsx / .css   # Hero with animated code card
│   │   │   ├── MarqueeSection.tsx / .css # Infinite scrolling language logos
│   │   │   ├── LanguagesSection.tsx / .css
│   │   │   ├── ScenariosSection.tsx / .css
│   │   │   ├── CoursesSection.tsx / .css # Course grid from Supabase
│   │   │   ├── CompilerSection.tsx / .css # Live compiler demo
│   │   │   ├── TestimonialsSection.tsx / .css
│   │   │   ├── FaqSection.tsx / .css
│   │   │   └── CtaSection.tsx / .css
│   │   └── layout/
│   │       ├── Navbar.tsx / .css        # Navigation with mobile menu
│   │       └── Footer.tsx / .css
│   ├── lib/
│   │   ├── data.ts                      # Static course/language/testimonial data
│   │   ├── db.ts                        # Supabase database queries
│   │   ├── supabase.ts                  # Supabase client initialization
│   │   └── auth-modal-context.tsx       # React context for auth modal state
│   ├── styles/
│   │   └── globals.css                  # Design tokens, buttons, utilities
│   ├── types/
│   │   ├── css.d.ts                     # CSS module type declarations
│   │   └── next-auth.d.ts              # Session type extensions
│   ├── auth.ts                          # NextAuth configuration
│   ├── middleware.ts                    # Edge middleware (route protection)
│   └── proxy.ts                        # Clerk middleware (unused/legacy)
├── public/
│   └── Preview.png                      # Site preview image
├── package.json
├── tsconfig.json
├── next.config.js
├── README.md
└── documentation.txt                    # Known issues notes
```

---

## Features

### 1. Home Page (`/`)
The landing page is composed of 9 modular sections:
- **HeroSection** — Animated hero with a live code card preview and CTA buttons
- **MarqueeSection** — Infinite scrolling language logo marquee
- **LanguagesSection** — Supported programming languages grid
- **ScenariosSection** — Use-case scenarios
- **CoursesSection** — Dynamic course cards fetched from Supabase
- **CompilerSection** — Live online compiler demo
- **TestimonialsSection** — User testimonials
- **FaqSection** — Frequently asked questions (accordion)
- **CtaSection** — Final call-to-action

Supports `?section=` query param to jump to a specific section (e.g., `/?section=courses`).

### 2. Authentication System
Three authentication methods:
- **Google OAuth** — via NextAuth.js Google provider
- **GitHub OAuth** — via NextAuth.js GitHub provider
- **Email/Password** — Credentials provider backed by Supabase `users` table

**Auth Flow:**
1. User clicks a course card or "Start Free" button
2. If not logged in, `AuthModal` slides in
3. User authenticates via OAuth or email/password
4. After login, redirects to the intended page (or homepage)

**Signup Flow:**
- Creates a new user record in Supabase `users` table
- Then signs in via NextAuth credentials provider

### 3. Course System
Courses are stored in Supabase with this hierarchy:
```
courses → chapters → lessons
```

Each course has:
- Metadata (title, description, language, level, rating, etc.)
- Chapters (ordered sections)
- Lessons (ordered within chapters, with content, code examples, duration)
- Free preview lessons (first lesson of each course is free)

**Course Detail Page** (`/courses/[id]`):
- Server-side auth guard
- Fetches full course with chapters/lessons from Supabase
- Expandable chapter accordion
- Lesson list with Free/Pro badges
- Sidebar with user info, stats, and share buttons

### 4. Lesson System
**Lesson Page** (`/courses/[id]/lessons/[lessonId]`):
- Server-side auth + Pro access guard
- Sidebar with full lesson list and progress bar
- Main content area with lesson text and code examples
- "Mark Complete & Continue" flow
- Prev/Next lesson navigation
- Quiz integration (if quiz exists for the lesson)

**Pro Gate** (`ProGate.tsx`):
- Shown when a non-Pro user tries to access a locked lesson
- Displays Pro benefits and upgrade CTA
- Links to pricing page

### 5. Quiz System
- Quizzes are associated with lessons in Supabase
- Multiple choice questions (A/B/C/D)
- Pass/fail scoring with configurable pass percentage
- Answer review with explanations
- Quiz attempts saved to Supabase `quiz_attempts` table

### 6. Online Compiler
- API route at `/api/compile`
- Uses Piston API (emkc.org) for code execution
- Supported languages: Python, JavaScript, Java, C, C++, SQL
- SQL mode wraps queries in an in-memory SQLite database with sample data
- 20-second timeout protection

### 7. User Profile (`/profile`)
Dashboard with three tabs:
- **My Courses** — Enrolled courses with progress bars
- **Certificates** — Earned course completion certificates
- **Search History** — Recent search queries

Sidebar shows:
- User avatar and stats (courses enrolled, lessons completed, certificates)
- Quiz performance summary (pass rate)
- Navigation tabs

### 8. Pricing Page (`/pricing`)
- **Free Tier** — First lesson of every course, online compiler, references, community
- **Pro Tier** — $9.99/mo or $6.99/mo billed yearly (30% savings)
- Monthly/Yearly toggle with dynamic pricing
- Feature comparison grid
- FAQ section
- Social proof stats
- Stripe integration placeholder (coming soon)

### 9. Responsive Navbar
- Desktop: Logo, navigation links, auth buttons/user menu
- Mobile: Hamburger menu with full navigation
- User dropdown with profile, upgrade, and sign-out options
- Auth modal trigger for non-authenticated users

---

## Database Schema (Supabase)

### Tables

| Table | Purpose |
|-------|---------|
| `users` | User accounts (id, name, email, password, provider, role, image) |
| `courses` | Course metadata (slug, title, language, level, ratings, etc.) |
| `chapters` | Course chapters (title, position, course_id) |
| `lessons` | Lesson content (title, content, code, duration, position, is_free_preview) |
| `quizzes` | Quiz metadata (title, pass_score, lesson_id) |
| `quiz_questions` | Individual questions (question, options A-D, correct_option, explanation) |
| `enrollments` | User-course enrollment records |
| `lesson_progress` | Per-lesson completion tracking |
| `user_course_progress` | Aggregate course progress view |
| `quiz_attempts` | Quiz submission records (score, passed, answers) |
| `comments` | Lesson comments (with parent_id for threads) |
| `search_history` | User search queries |
| `certificates` | Earned course certificates |

### Key Relationships
```
courses 1──N chapters 1──N lessons 1──1 quizzes 1──N quiz_questions
users  1──N enrollments N──1 courses
users  1──N lesson_progress N──1 lessons
users  1──N quiz_attempts N──1 quizzes
users  1──N certificates N──1 courses
```

---

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | Yes |
| `AUTH_SECRET` | NextAuth secret (generate with `openssl rand -base64 32`) | Yes |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | For Google login |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | For Google login |
| `GITHUB_CLIENT_ID` | GitHub OAuth client ID | For GitHub login |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth client secret | For GitHub login |
| `NEXTAUTH_URL` | Base URL (e.g., `http://localhost:3000`) | Yes |

---

## Route Protection

| Route | Protection | Mechanism |
|-------|-----------|-----------|
| `/` | Public | — |
| `/login` | Public | — |
| `/pricing` | Public | — |
| `/courses/[id]` | Auth required | Server-side `auth()` + edge middleware |
| `/courses/[id]/lessons/[lessonId]` | Auth + Pro check | Server-side `auth()` + DB role check |
| `/profile` | Auth required | Edge middleware redirect |
| `/api/compile` | Public | — |
| `/api/auth/*` | Public | NextAuth handler |

**Middleware** (`src/middleware.ts`):
- Matches `/profile/*` and `/courses/*`
- Redirects unauthenticated users to `/login?callbackUrl=...`

---

## Design System

### Visual Style: "Playful Geometric"
- Warm cream background (`#FFFDF5`)
- Bold navy text (`#1E293B`)
- Accent violet (`#8B5CF6`), pink (`#F472B6`), yellow (`#FBBF24`), mint (`#34D399`)
- Hard pop shadows (e.g., `4px 4px 0px 0px #1E293B`)
- Rounded pill buttons with bounce animations
- Dot grid background patterns
- Confetti SVG shapes on hero sections

### CSS Custom Properties
```css
--bg, --fg, --muted, --muted-fg, --accent, --accent-fg
--pink, --yellow, --mint, --border, --card
--pop, --pop-lg, --pop-sm (shadow variants)
--radius-sm/md/lg, --bounce
```

### Button Classes
- `.btn-candy` — Primary violet pill button with shadow
- `.btn-ghost` — Outlined transparent button
- `.btn-white-pop` — White button with yellow shadow (CTA)

### Typography
- **Headings:** Outfit (800 weight, tight letter-spacing)
- **Body:** Plus Jakarta Sans (400/500/600)
- **Code:** Monospace (in code blocks)

### Animations
- `marquee` — Infinite horizontal scroll
- `wiggle` — Gentle rotation oscillation
- `revealUp` — Fade-in + slide-up entrance
- Bounce easing on button interactions

---

## API Routes

### `POST /api/compile`
Compiles and executes code via Piston API.

**Request Body:**
```json
{
  "language": "python",
  "code": "print('Hello')",
  "stdin": ""
}
```

**Response:**
```json
{
  "stdout": "Hello\n",
  "stderr": "",
  "exitCode": 0
}
```

**Supported Languages:** Python 3.10, JavaScript 18.15, Java 15, C 10.2, C++ 10.2, SQL (via Python/SQLite wrapper)

### `POST /api/auth/callback/*`
NextAuth.js OAuth callback handlers (Google, GitHub).

---

## Key Files Reference

| File | Purpose |
|------|---------|
| `src/auth.ts` | NextAuth configuration (providers, callbacks, JWT strategy) |
| `src/middleware.ts` | Edge middleware for route protection |
| `src/lib/db.ts` | All Supabase database query functions |
| `src/lib/supabase.ts` | Supabase client singleton |
| `src/lib/data.ts` | Static data (languages, courses, testimonials, FAQs) |
| `src/lib/auth-modal-context.tsx` | React context for auth modal open/close state |
| `src/styles/globals.css` | Design tokens, global styles, utility classes |
| `src/app/layout.tsx` | Root layout (SessionProvider, AuthModal, Navbar) |
| `src/app/api/compile/route.ts` | Code compilation API endpoint |

---

## Known Issues & TODOs

From `documentation.txt`:
1. Authentication fixing needed
2. Responsive navbar fixing needed

Additional observations:
- `src/proxy.ts` contains unused Clerk middleware (legacy/dead code)
- Passwords are stored in plain text in Supabase (should use bcrypt hashing)
- The `@clerk/nextjs` dependency in `package.json` appears unused
- Stripe payment integration is placeholder only (shows alert)
- The `COURSES` array in `data.ts` is static; actual courses come from Supabase

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm or pnpm
- Supabase project with the required tables

### Installation
```bash
cd esz-main
npm install
```

### Environment Setup
Create `.env.local` (or use the existing `src/.env`):
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
AUTH_SECRET=your_auth_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
NEXTAUTH_URL=http://localhost:3000
```

### Development
```bash
npm run dev
# Open http://localhost:3000
```

### Production Build
```bash
npm run build
npm start
```

### Deployment (Vercel)
```bash
vercel deploy
```
Set all environment variables in Vercel project settings. Update OAuth callback URLs to production domain.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
