import {
  NextResponse,
} from 'next/server'

import {
  requireOwner,
} from '@/lib/auth/requireOwner'

import {
  trlUserStore,
} from '@/lib/auth/TrlUserStore'

import {
  toPublicTrlUser,
} from '@/lib/auth/types'

import type {
  TrlUserRole,
  TrlUserStatus,
} from '@/lib/auth/types'

const VALID_ROLES =
  new Set<TrlUserRole>([
    'owner',
    'user',
    'viewer',
  ])

const VALID_STATUSES =
  new Set<TrlUserStatus>([
    'pending',
    'active',
    'disabled',
  ])

export async function GET() {
  const access =
    await requireOwner()

  if (!access.ok) {
    return NextResponse.json(
      {
        error:
          access.error,
      },
      {
        status:
          access.status,
      }
    )
  }

  const users =
    await trlUserStore.list()

  return NextResponse.json(
    users.map(
      toPublicTrlUser
    )
  )
}

export async function POST(
  request: Request
) {
  const access =
    await requireOwner()

  if (!access.ok) {
    return NextResponse.json(
      {
        error:
          access.error,
      },
      {
        status:
          access.status,
      }
    )
  }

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

    const role =
      body?.role ??
      'user'

    const status =
      body?.status ??
      'active'

    if (
      !email ||
      !email.includes('@')
    ) {
      return NextResponse.json(
        {
          error:
            'Valid email is required',
        },
        {
          status: 400,
        }
      )
    }

    if (
      !VALID_ROLES.has(
        role
      )
    ) {
      return NextResponse.json(
        {
          error:
            'Invalid role',
        },
        {
          status: 400,
        }
      )
    }

    if (
      !VALID_STATUSES.has(
        status
      )
    ) {
      return NextResponse.json(
        {
          error:
            'Invalid status',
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

    if (existing) {
      return NextResponse.json(
        {
          error:
            'User already exists',
        },
        {
          status: 409,
        }
      )
    }

    /*
     * The user has not logged
     * into Google yet.
     *
     * providerUserId will be
     * learned on first successful
     * login in a later step.
     */
    const user =
      await trlUserStore.create({
        email,

        name: null,
        image: null,

        providerUserId:
          null,

        role,
        status,
      })

    return NextResponse.json(
      toPublicTrlUser(
        user
      ),
      {
        status: 201,
      }
    )
  } catch (error) {
    console.error(
      'Failed to create TRL user:',
      error
    )

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to create user',
      },
      {
        status: 400,
      }
    )
  }
}
