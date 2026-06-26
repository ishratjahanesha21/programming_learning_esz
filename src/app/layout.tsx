import type { Metadata } from 'next'
import '@/styles/globals.css'
import { SessionProvider } from 'next-auth/react'
// import { auth } from '@/auth'
import Navbar from '@/components/layout/Navbar'
import AuthModal from '@/components/auth/AuthModal'
import { AuthModalProvider } from '@/lib/auth-modal-context'

export const metadata: Metadata = {
  title: 'Esz — Learn to Code',
  description: 'The most approachable programming learning platform. Tutorials, live compiler, and structured courses — all free.',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // const session = await auth()

  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/devicon.min.css"
        />
      </head>
      <body>
        <SessionProvider>
          <AuthModalProvider>
            <Navbar />
            <AuthModal />
            {children}
          </AuthModalProvider>
        </SessionProvider>
      </body>
    </html>
  )
}
