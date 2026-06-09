import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { authConfig } from '@/auth.config'
import type { UserRole } from '@/types'

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,

  // Override providers with the full Prisma-backed implementation.
  // This file only runs on Node.js (API routes, server actions) — never
  // in the Edge Runtime middleware, so node:path etc. are safe here.
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email:    { label: 'Email',    type: 'email'    },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const email    = credentials?.email    as string | undefined
        const password = credentials?.password as string | undefined

        if (!email || !password) return null

        const user = await prisma.user.findUnique({ where: { email } })
        if (!user) return null

        const valid = await bcrypt.compare(password, user.passwordHash)
        if (!valid) return null

        const initials = user.name
          .split(' ')
          .map((w: string) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase()

        return {
          id:     user.id,
          name:   user.name,
          email:  user.email,
          role:   user.role as UserRole,
          avatar: user.avatar ?? initials,
        }
      },
    }),
  ],
})
