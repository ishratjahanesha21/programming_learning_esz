import type { Metadata } from 'next'
import '@/styles/globals.css'
import Navbar from '@/components/layout/Navbar'
import AuthModal from '@/components/auth/AuthModal'
import { AuthModalProvider } from '@/lib/auth-modal-context'
import { AuthProvider } from '@/lib/auth-context'

export const metadata: Metadata = {
  title: 'Esz — Learn to Code',
  description: 'The most approachable programming learning platform. Tutorials, live compiler, and structured courses — all free.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/devicon.min.css"
        />
      </head>
      <body>
        <AuthProvider>
          <AuthModalProvider>
            <Navbar />
            <AuthModal />
            {children}
          </AuthModalProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
