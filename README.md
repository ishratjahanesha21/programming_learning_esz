<div align="center">
  <img src="public/Preview.png" alt=" ESZ learning platform Website" width="100%" style="border-radius:16px"/>
</div>

<br/>

<div align="center">


# Esz — Learn to Code

A full-featured Next.js 14 programming education platform with the **Playful Geometric** design system, Devicons, and NextAuth.js authentication.

---

## Tech Stack

| Layer        | Tech                          |
|--------------|-------------------------------|
| Framework    | Next.js 14 (App Router)       |
| Auth         | NextAuth.js v5 (beta)         |
| Styling      | CSS Modules + custom tokens   |
| Icons        | Devicons (CDN)                |
| Language     | TypeScript                    |
| Fonts        | Outfit + Plus Jakarta Sans    |

---

## Project Structure

```
esz/
├── src/
│   ├── app/
│   │   ├── api/auth/[...nextauth]/route.ts   # NextAuth handler
│   │   ├── courses/[id]/
│   │   │   ├── page.tsx                      # Server component (auth guard)
│   │   │   ├── CourseDetailClient.tsx        # Course detail UI
│   │   │   └── CourseDetailClient.module.css
│   │   ├── login/
│   │   │   ├── page.tsx                      # Server component
│   │   │   ├── LoginClient.tsx               # Login/signup form
│   │   │   └── LoginClient.module.css
│   │   ├── profile/
│   │   │   ├── page.tsx                      # Protected profile page
│   │   │   ├── ProfileClient.tsx
│   │   │   └── ProfileClient.module.css
│   │   ├── layout.tsx                        # Root layout
│   │   ├── page.tsx                          # Home page
│   │   ├── not-found.tsx
│   │   └── not-found.module.css
│   ├── auth.ts                               # NextAuth config
│   ├── middleware.ts                         # Edge auth guard
│   ├── components/
│   │   ├── auth/
│   │   │   ├── AuthModal.tsx                 # Login modal (triggers on course click)
│   │   │   └── AuthModal.module.css
│   │   ├── courses/
│   │   │   ├── CourseCard.tsx                # Triggers auth modal if not logged in
│   │   │   └── CourseCard.module.css
│   │   ├── home/
│   │   │   ├── HeroSection.tsx / .css
│   │   │   ├── MarqueeSection.tsx / .css
│   │   │   ├── LanguagesSection.tsx / .css
│   │   │   ├── ScenariosSection.tsx / .css
│   │   │   ├── CoursesSection.tsx / .css
│   │   │   ├── CompilerSection.tsx / .css
│   │   │   ├── TestimonialsSection.tsx / .css
│   │   │   ├── FaqSection.tsx / .css
│   │   │   └── CtaSection.tsx / .css
│   │   └── layout/
│   │       ├── Navbar.tsx / .css
│   │       └── Footer.tsx / .css
│   ├── lib/
│   │   ├── data.ts                           # All course/language data
│   │   └── auth-modal-context.tsx            # Modal open/close context
│   ├── styles/
│   │   └── globals.css                       # Design tokens + utilities
│   └── types/
│       └── next-auth.d.ts                    # Session type extensions
├── .env.local.example
├── next.config.js
├── package.json
└── tsconfig.json
```

---

## Quick Start

### 1. Install dependencies

```bash
cd esz
npm install
```

### 2. Set up environment variables

```bash
cp .env.local.example .env.local
```

Then fill in `.env.local`:

```env
# Generate with: openssl rand -base64 32
AUTH_SECRET=your_secret_here

# Google OAuth — https://console.cloud.google.com
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# GitHub OAuth — https://github.com/settings/developers
# Callback URL: http://localhost:3000/api/auth/callback/github
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...

NEXTAUTH_URL=http://localhost:3000
```

### 3. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Setting Up OAuth Providers

### Google

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project (or select existing)
3. Enable **Google+ API**
4. Go to **APIs & Services → Credentials → Create OAuth client ID**
5. Application type: **Web application**
6. Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (dev)
   - `https://yourdomain.com/api/auth/callback/google` (prod)
7. Copy Client ID and Secret to `.env.local`

### GitHub

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click **New OAuth App**
3. Fill in:
   - Homepage URL: `http://localhost:3000`
   - Callback URL: `http://localhost:3000/api/auth/callback/github`
4. Copy Client ID and generate a Client Secret
5. Add to `.env.local`

---

## Demo Login (Credentials)

Without setting up OAuth, you can use the built-in demo account:

| Field    | Value           |
|----------|-----------------|
| Email    | demo@esz.dev    |
| Password | password123     |

> **Note:** In production, replace the `MOCK_USERS` array in `src/auth.ts` with a real database (Prisma + PostgreSQL recommended).

---

## Auth Flow

### Course Card → Auth Modal

1. User visits homepage
2. User sees course cards — each card shows a **🔒 "Sign in to view"** overlay on hover
3. User clicks any course card
4. If **not logged in** → Auth modal slides in over the page
5. User signs in (Google / GitHub / Email)
6. After successful login → automatically redirected to the course detail page
7. If **already logged in** → goes directly to `/courses/[id]`

### Protected Routes

| Route            | Protection               |
|------------------|--------------------------|
| `/courses/[id]`  | Auth required (server)   |
| `/profile`       | Auth required (server)   |
| All others       | Public                   |

Both server-side (`auth()` in page components) and edge middleware (`middleware.ts`) protect these routes.

---

## Production Deployment (Vercel)

```bash
npm run build
```

Set all environment variables in your Vercel project settings, then:

```bash
vercel deploy
```

Update OAuth callback URLs to your production domain.

---

## Adding a Real Database

The current setup uses an in-memory mock user store. To add real persistence:

```bash
npm install @prisma/client prisma
npx prisma init
```

Then update `src/auth.ts` to query your database instead of `MOCK_USERS`.

Recommended adapters: `@auth/prisma-adapter` for Prisma.
# esz
