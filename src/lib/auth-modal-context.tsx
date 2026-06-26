'use client'
import { createContext, useContext, useState, ReactNode } from 'react'

interface AuthModalCtx {
  isOpen: boolean
  redirectAfter: string | null
  open: (redirect?: string) => void
  close: () => void
}

const Ctx = createContext<AuthModalCtx>({
  isOpen: false,
  redirectAfter: null,
  open: () => {},
  close: () => {},
})

export function AuthModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const [redirectAfter, setRedirectAfter] = useState<string | null>(null)

  const open = (redirect?: string) => {
    setRedirectAfter(redirect ?? null)
    setIsOpen(true)
  }
  const close = () => setIsOpen(false)

  return (
    <Ctx.Provider value={{ isOpen, redirectAfter, open, close }}>
      {children}
    </Ctx.Provider>
  )
}

export const useAuthModal = () => useContext(Ctx)
