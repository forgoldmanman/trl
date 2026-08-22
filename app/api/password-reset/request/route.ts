import {
  NextResponse,
} from 'next/server'

import {
  trlUserStore,
} from '@/lib/auth/TrlUserStore'

import {
  passwordResetStore,
} from '@/lib/auth/PasswordResetStore'

import {
  checkRateLimit,
} from '@/lib/security/rateLimiter'

import {
  hashIdentity,
  securityAudit,
} from '@/lib/security/securityAudit'

const GENERIC_RESPONSE = {
  ok: true,

  message:
    'If the account is eligible, password reset instructions have been created.',
}

export async function POST(
  request: Request
) {
  try {
    const body =
      await request.json()

    const email =
      typeof body?.email ===
        'string'
        ? body.email
            .trim()
            .toLowerCase()
        : ''

    if (
      !email ||
      !email.includes('@')
    ) {
      return NextResponse.json(
        GENERIC_RESPONSE,
        {
          status: 202,
        }
      )
    }

    const clientIp =
      request.headers.get(
        'cf-connecting-ip'
      ) ??
      request.headers.get(
        'x-forwarded-for'
      ) ??
      'unknown'

    const rateLimit =
      checkRateLimit({
        key:
          `password-reset:${clientIp}:${hashIdentity(email)}`,

        limit: 5,

        windowMs:
          10 * 60 * 1000,
      })

    if (
      !rateLimit.allowed
    ) {
      return NextResponse.json(
        GENERIC_RESPONSE,
        {
          status: 202,
        }
      )
    }

    const user =
      await trlUserStore
        .findByEmail(
          email
        )

    /*
     * Do not reveal:
     * - whether the user exists
     * - whether credentials are enabled
     * - whether the account is disabled
     */
    if (
      !user ||
      !user.passwordHash
    ) {
      return NextResponse.json(
        GENERIC_RESPONSE,
        {
          status: 202,
        }
      )
    }

    const reset =
      await passwordResetStore
        .create(
          user.id,
          email
        )

    await securityAudit({
      type:
        'PASSWORD_RESET_REQUESTED',

      userId:
        user.id,

      identity:
        email,

      reason:
        'RESET_TOKEN_CREATED',

      metadata: {
        expiresAt:
          reset.expiresAt,
      },
    })

    /*
     * Temporary development delivery.
     *
     * Never expose the raw token
     * through the HTTP response.
     */
    if (
      process.env.NODE_ENV ===
      'development'
    ) {
      const baseUrl =
        process.env.AUTH_URL ??
        'http://127.0.0.1:51000'

      console.log(
        '\nTRL PASSWORD RESET LINK:\n' +
        `${baseUrl}/reset-password?token=${encodeURIComponent(reset.token)}\n`
      )
    }

    return NextResponse.json(
      GENERIC_RESPONSE,
      {
        status: 202,
      }
    )
  } catch (error) {
    console.error(
      'Password reset request failed:',
      error
    )

    /*
     * Generic response also on error.
     */
    return NextResponse.json(
      GENERIC_RESPONSE,
      {
        status: 202,
      }
    )
  }
}
