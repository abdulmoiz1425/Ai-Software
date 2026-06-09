import { UserRole } from '@/types'
import 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id:     string
      name:   string
      email:  string
      role:   UserRole
      avatar: string
    }
  }

  interface User {
    role:    UserRole
    avatar?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id:     string
    role:   UserRole
    avatar: string
  }
}
