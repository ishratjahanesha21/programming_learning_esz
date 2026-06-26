// import NextAuth from 'next-auth'
// import Google from 'next-auth/providers/google'
// import GitHub from 'next-auth/providers/github'
// import Credentials from 'next-auth/providers/credentials'
// import { createClient } from '@supabase/supabase-js'

// // Supabase client for auth
// const supabase = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL!,
//   process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
// )

// export const { handlers, auth, signIn, signOut } = NextAuth({
//   secret: process.env.AUTH_SECRET,

//   providers: [
//     Google({
//       clientId: process.env.GOOGLE_CLIENT_ID!,
//       clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
//     }),

//     GitHub({
//       clientId: process.env.GITHUB_CLIENT_ID!,
//       clientSecret: process.env.GITHUB_CLIENT_SECRET!,
//     }),

//     Credentials({
//       name: 'Email & Password',
//       credentials: {
//         email:    { label: 'Email',    type: 'email'    },
//         password: { label: 'Password', type: 'password' },
//       },
//       async authorize(credentials) {
//         if (!credentials?.email || !credentials?.password) return null

//         // Look up user in Supabase
//         const { data: user, error } = await supabase
//           .from('users')
//           .select('*')
//           .eq('email', (credentials.email as string).toLowerCase().trim())
//           .single()

//         if (error || !user) return null

//         // Check password matches
//         if (user.password !== credentials.password) return null

//         return {
//           id:    user.id,
//           name:  user.name,
//           email: user.email,
//           image: user.image ?? null,
//         }
//       },
//     }),
//   ],

//   pages: {
//     signIn: '/login',
//     error:  '/login',
//   },

//   callbacks: {
//     async jwt({ token, user }) {
//       if (user) token.id = user.id
//       return token
//     },
//     async session({ session, token }) {
//       if (session.user && token.id) {
//         session.user.id = token.id as string
//       }
//       return session
//     },
//   },

//   session: { strategy: 'jwt' },
// })