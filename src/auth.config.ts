import type { NextAuthConfig } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import type { UserRole } from '@/types'

// Edge-safe auth config — no Prisma, no Node.js built-ins (node:path etc.).
// Used in middleware.ts which runs on the Edge Runtime.
// The actual credential validation (database lookup) lives in auth.ts.
export const authConfig = {
  session: { strategy: 'jwt' as const },

  pages: {
    signIn: '/login',
  },

  providers: [
    // Placeholder provider — authorize() is overridden in auth.ts.
    // The empty object is intentional: Edge middleware only needs to
    // verify the JWT, never re-run credential logic.
    Credentials({}),
  ],

  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id     = user.id     as string
        token.role   = user.role   as UserRole
        token.avatar = (user.avatar ?? '') as string
      }
      return token
    },
    session({ session, token }) {
      if (token && session.user) {
        session.user.id     = token.id     as string
        session.user.role   = token.role   as UserRole
        session.user.avatar = token.avatar as string
      }
      return session
    },
  },
} satisfies NextAuthConfig
