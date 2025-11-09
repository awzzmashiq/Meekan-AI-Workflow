'use client'

import type { ReactNode } from 'react'
import { createContext, useMemo } from 'react'

export type AppSession = {
  user: {
    id: string
    email: string
    emailVerified?: boolean
    name?: string | null
    image?: string | null
    createdAt?: Date
    updatedAt?: Date
  } | null
  session?: {
    id?: string
    userId?: string
    activeOrganizationId?: string | null
  }
} | null

export type SessionHookResult = {
  data: AppSession
  isPending: boolean
  error: Error | null
  refetch: () => Promise<void>
}

const defaultValue: SessionHookResult = {
  data: null,
  isPending: false,
  error: null,
  refetch: async () => {},
}

export const SessionContext = createContext<SessionHookResult | null>(defaultValue)

export function SessionProvider({ children }: { children: ReactNode }) {
  const value = useMemo(() => defaultValue, [])
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}




