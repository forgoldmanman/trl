import {
  auth,
} from '@/auth'

import {
  trlUserStore,
} from '@/lib/auth/TrlUserStore'

import type {
  TrlUser,
} from '@/lib/auth/types'

export type RequireOwnerResult =
  | {
      ok: true
      user: TrlUser
    }
  | {
      ok: false
      status: 401 | 403
      error: string
    }

export async function requireOwner():
  Promise<RequireOwnerResult> {
  const session =
    await auth()

  const trlUserId =
    session?.user?.trlUserId

  if (!trlUserId) {
    return {
      ok: false,
      status: 401,
      error: 'Unauthorized',
    }
  }

  /*
   * Do not trust the role stored
   * in an old JWT.
   *
   * Read the current user from
   * the server-side registry.
   */
  const user =
    await trlUserStore.get(
      trlUserId
    )

  if (
    !user ||
    user.status !== 'active'
  ) {
    return {
      ok: false,
      status: 403,
      error: 'Access denied',
    }
  }

  if (
    user.role !== 'owner'
  ) {
    return {
      ok: false,
      status: 403,
      error: 'Owner access required',
    }
  }

  return {
    ok: true,
    user,
  }
}
