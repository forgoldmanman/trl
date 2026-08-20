import 'next-auth'
import 'next-auth/jwt'

import type {
  TrlUserRole,
  TrlUserStatus,
} from '@/lib/auth/types'

declare module 'next-auth' {
  interface User {
    trlUserId?: string
    trlRole?: TrlUserRole
    trlStatus?: TrlUserStatus

    provider?: string

    providerUserId?:
      string | null
  }

  interface Session {
    user: {
      id?: string

      name?: string | null
      email?: string | null
      image?: string | null

      provider?: string

      providerUserId?:
        string | null

      trlUserId?: string
      trlRole?: TrlUserRole
      trlStatus?: TrlUserStatus
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    provider?: string

    providerUserId?:
      string | null

    trlUserId?: string
    trlRole?: TrlUserRole
    trlStatus?: TrlUserStatus
  }
}

export {}
