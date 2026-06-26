import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import LoginClient from './LoginClient'

interface Props {
  searchParams: { callbackUrl?: string }
}

export default async function LoginPage({ searchParams }: Props) {
  const session = await auth()
  if (session) redirect(searchParams.callbackUrl ?? '/')
  return <LoginClient callbackUrl={searchParams.callbackUrl ?? '/'} />
}
