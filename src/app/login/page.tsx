import { Suspense } from 'react'
import LoginClient from './LoginClient'

export default function LoginPage() {
  return (
    <Suspense fallback={<main style={{ padding: '4rem', textAlign: 'center' }}>Loading...</main>}>
      <LoginClient />
    </Suspense>
  )
}
