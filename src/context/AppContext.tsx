'use client'

import { createContext, useContext, useState, ReactNode } from 'react'
import { useSession } from 'next-auth/react'
import { User, UserRole } from '@/types'

/* Kept for dashboard components that reference MOCK_USERS directly */
export const MOCK_USERS: Record<UserRole, User> = {
  hr_operator:    { id: '1', name: 'Sarah Ahmad',  email: 'sarah@company.com', role: 'hr_operator',    avatar: 'SA' },
  sales_operator: { id: '2', name: 'James Park',   email: 'james@company.com', role: 'sales_operator', avatar: 'JP' },
  admin:          { id: '3', name: 'Abdul Rahman', email: 'admin@company.com', role: 'admin',          avatar: 'AR' },
}

interface AppContextType {
  user: User
  notificationCount: number
  setNotificationCount: (n: number) => void
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const { data: session } = useSession()
  const [notificationCount, setNotificationCount] = useState(5)

  /* Use real session user when available, fall back to admin mock while loading */
  const user: User = session?.user
    ? {
        id:     session.user.id,
        name:   session.user.name  ?? 'User',
        email:  session.user.email ?? '',
        role:   session.user.role  ?? 'admin',
        avatar: session.user.avatar,
      }
    : MOCK_USERS.admin

  return (
    <AppContext.Provider value={{ user, notificationCount, setNotificationCount }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
