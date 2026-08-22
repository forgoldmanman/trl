import {
  NextResponse,
} from 'next/server'

import {
  passwordResetStore,
} from '@/lib/auth/PasswordResetStore'

import {
  trlUserStore,
} from '@/lib/auth/TrlUserStore'

import {
  hashPassword,
  validatePassword,
} from '@/lib/auth/password'

import {
  recordAuthSuccess,
} from '@/lib/security/authAbuseGuard'

import {
  securityAudit,
} from '@/lib/security/securityAudit'

export async function POST(
  request: Request
) {
  try {
    const body =
      await request.json()

    const token =
      typeof body?.token ===
        'string'
        ? body.token
        : ''

    const password =
      typeof body?.password ===
        'string'
        ? body.password
        : ''

    const passwordError =
      validatePassword(
        password
      )

    if (
      !token ||
      passwordError
    ) {
      return NextResponse.json(
        {
          error:
            passwordError ??
            'Invalid or expired reset link',
        },
        {
          status: 400,
        }
      )
    }

    /*
     * consume() is single-use.
     */
    const reset =
      await passwordResetStore
        .consume(
          token
        )

    if (!reset) {
      return NextResponse.json(
        {
          error:
            'Invalid or expired reset link',
        },
        {
          status: 400,
        }
      )
    }

    const user =
      await trlUserStore.get(
        reset.userId
      )

    if (
      !user ||
      !user.passwordHash
    ) {
      return NextResponse.json(
        {
          error:
            'Invalid or expired reset link',
        },
        {
          status: 400,
        }
      )
    }

    const passwordHash =
      await hashPassword(
        password
      )

    await trlUserStore.update(
      user.id,
      {
        passwordHash,
      }
    )

    /*
     * Successful password reset
     * also clears temporary auth
     * abuse lock for this identity.
     */
    recordAuthSuccess(
      user.email
    )

    await securityAudit({
      type:
        'PASSWORD_RESET_COMPLETED',

      userId:
        user.id,

      identity:
        user.email,

      reason:
        'PASSWORD_UPDATED',
    })

    return NextResponse.json({
      ok: true,
    })
  } catch (error) {
    console.error(
      'Password reset failed:',
      error
    )

    return NextResponse.json(
      {
        error:
          'Invalid or expired reset link',
      },
      {
        status: 400,
      }
    )
  }
}
