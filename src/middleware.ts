import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Auth is now handled client-side via JWT stored in localStorage.
// This middleware is kept as a placeholder for future server-side checks.
export function middleware(request: NextRequest) {
  return NextResponse.next()
}

export const config = {
  matcher: ['/profile/:path*'],
}
