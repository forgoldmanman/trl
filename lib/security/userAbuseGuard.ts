import type {
  AbuseCategory,
} from '@/lib/security/abuseGuard'

import {
  abuseKeyForUser,
  checkAbuse,
  recordAbuse,
} from '@/lib/security/abuseGuard'

import {
  securityAudit,
} from '@/lib/security/securityAudit'

function getKey(
  userId: string
): string {
  return abuseKeyForUser(
    userId
  )
}

export function checkUserAbuse(
  userId: string
) {
  return checkAbuse(
    getKey(
      userId
    )
  )
}

export async function recordUserAbuse(
  userId: string,
  category:
    AbuseCategory
) {
  const result =
    recordAbuse(
      getKey(
        userId
      ),
      category
    )

  /*
   * Log the transition into
   * blocked state only once.
   *
   * Requests received while the
   * identity is already blocked
   * must not amplify the audit log.
   */
  if (
    result.newlyBlocked
  ) {
    await securityAudit({
      type:
        'ABUSE_BLOCKED',

      userId,

      reason:
        'USER_ABUSE_THRESHOLD',

      metadata: {
        category,

        score:
          result.score,

        retryAfterSeconds:
          result
            .retryAfterSeconds,
      },
    })
  }

  return result
}
