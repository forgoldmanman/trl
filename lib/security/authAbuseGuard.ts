import {
  abuseKeyForIdentityHash,
  checkAbuse,
  clearAbuse,
  recordAbuse,
} from '@/lib/security/abuseGuard'

import {
  hashIdentity,
  securityAudit,
} from '@/lib/security/securityAudit'

export type AuthFailureReason =
  | 'NOT_REGISTERED'
  | 'INVALID_PASSWORD'
  | 'PENDING'
  | 'DISABLED'

function getKey(
  identity: string
): string {
  return abuseKeyForIdentityHash(
    hashIdentity(
      identity
    )
  )
}

export function checkAuthAbuse(
  identity: string
) {
  return checkAbuse(
    getKey(
      identity
    )
  )
}

export async function recordAuthFailure(
  identity: string,
  reason:
    AuthFailureReason
) {
  const result =
    recordAbuse(
      getKey(
        identity
      ),
      'AUTH_DENIED'
    )

  if (
    result.newlyBlocked
  ) {
    await securityAudit({
      type:
        'AUTH_BLOCKED',

      identity,

      reason:
        'AUTH_FAILURE_THRESHOLD',

      metadata: {
        failureReason:
          reason,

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

export function recordAuthSuccess(
  identity: string
): void {
  clearAbuse(
    getKey(
      identity
    )
  )
}
