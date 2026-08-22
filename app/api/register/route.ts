import {
  NextResponse,
} from 'next/server'

import {
  trlUserStore,
} from '@/lib/auth/TrlUserStore'

import {
  hashPassword,
  validatePassword,
} from '@/lib/auth/password'

import {
  securityAudit,
} from '@/lib/security/securityAudit'

export async function POST(
  request: Request
) {
  try {
    const body =
      await request.json()

    const name =
      typeof body?.name ===
        'string'
        ? body.name.trim()
        : ''

    const email =
      typeof body?.email ===
        'string'
        ? body.email
            .trim()
            .toLowerCase()
        : ''

    const password =
      typeof body?.password ===
        'string'
        ? body.password
        : ''

    if (
      !email ||
      !email.includes('@')
    ) {
      return NextResponse.json(
        {
          error:
            'Registration failed',
        },
        {
          status: 400,
        }
      )
    }

    const passwordError =
      validatePassword(
        password
      )

    if (
      passwordError
    ) {
      return NextResponse.json(
        {
          error:
            passwordError,
        },
        {
          status: 400,
        }
      )
    }

    const existing =
      await trlUserStore
        .findByEmail(
          email
        )

    /*
     * Do not reveal whether
     * the email already exists.
     */
    if (existing) {
      await securityAudit({
        type:
          'REGISTRATION_REJECTED',

        identity:
          email,

        reason:
          'IDENTITY_ALREADY_EXISTS',
      })

      return NextResponse.json(
        {
          ok: true,

          message:
            'Registration request accepted',
        },
        {
          status: 202,
        }
      )
    }

    const passwordHash =
      await hashPassword(
        password
      )

    await trlUserStore.create({
      email,

      name:
        name || null,

      image:
        null,

      provider:
        'credentials',

      providerUserId:
        null,

      passwordHash,

      role:
        'user',

      status:
        'pending',
    })

    await securityAudit({
      type:
        'REGISTRATION_CREATED',

      identity:
        email,

      reason:
        'PENDING_APPROVAL',
    })

    return NextResponse.json(
      {
        ok: true,

        message:
          'Registration request accepted',
      },
      {
        status: 202,
      }
    )
  } catch (error) {
    console.error(
      'Failed to register TRL user:',
      error
    )

    return NextResponse.json(
      {
        error:
          'Registration failed',
      },
      {
        status: 400,
      }
    )
  }
}
