import {
  NextResponse,
} from 'next/server'

import {
  auth,
} from '@/auth'

import {
  trlUserStore,
} from '@/lib/auth/TrlUserStore'

import {
  toPublicTrlUser,
} from '@/lib/auth/types'

export async function POST() {
  try {
    const session =
      await auth()

    const email =
      session?.user?.email

    if (!email) {
      return NextResponse.json(
        {
          error:
            'Authenticated Google user is required',
        },
        {
          status: 401,
        }
      )
    }

    const count =
      await trlUserStore.count()

    if (
      count > 0
    ) {
      return NextResponse.json(
        {
          error:
            'TRL User Registry is already initialized',
        },
        {
          status: 409,
        }
      )
    }

    const user =
      await trlUserStore.create({
        email,

        name:
          session.user.name ??
          null,

        image:
          session.user.image ??
          null,

        providerUserId:
          session.user
            .providerUserId ??
          null,

        role:
          'owner',

        status:
          'active',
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
      'Failed to bootstrap TRL owner:',
      error
    )

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to bootstrap TRL owner',
      },
      {
        status: 400,
      }
    )
  }
}
