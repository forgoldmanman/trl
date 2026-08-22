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

interface RouteContext {
  params:
    Promise<{
      id: string
    }>
}

export async function PATCH(
  request: Request,
  context: RouteContext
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

  const {
    id,
  } = await context.params

  const target =
    await trlUserStore.get(
      id
    )

  if (!target) {
    return NextResponse.json(
      {
        error:
          'User not found',
      },
      {
        status: 404,
      }
    )
  }

  try {
    const body =
      await request.json()

    const patch: {
      role?:
        TrlUserRole

      status?:
        TrlUserStatus
    } = {}

    if (
      body.role !==
      undefined
    ) {
      if (
        !VALID_ROLES.has(
          body.role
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

      patch.role =
        body.role
    }

    if (
      body.status !==
      undefined
    ) {
      if (
        !VALID_STATUSES.has(
          body.status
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

      patch.status =
        body.status
    }

    if (
      patch.role ===
        undefined &&
      patch.status ===
        undefined
    ) {
      return NextResponse.json(
        {
          error:
            'Nothing to update',
        },
        {
          status: 400,
        }
      )
    }

    /*
     * Current owner cannot
     * disable or demote itself.
     */
    if (
      target.id ===
      access.user.id
    ) {
      if (
        patch.role !==
          undefined &&
        patch.role !==
          'owner'
      ) {
        return NextResponse.json(
          {
            error:
              'You cannot demote your own owner account',
          },
          {
            status: 409,
          }
        )
      }

      if (
        patch.status ===
        'disabled'
      ) {
        return NextResponse.json(
          {
            error:
              'You cannot disable your own account',
          },
          {
            status: 409,
          }
        )
      }
    }

    /*
     * Protect the last active
     * owner even when another
     * owner performs the action.
     */
    const removesActiveOwner =
      target.role ===
        'owner' &&
      target.status ===
        'active' &&
      (
        (
          patch.role !==
            undefined &&
          patch.role !==
            'owner'
        ) ||
        patch.status ===
          'disabled'
      )

    if (
      removesActiveOwner
    ) {
      const ownerCount =
        await trlUserStore
          .countActiveOwners()

      if (
        ownerCount <= 1
      ) {
        return NextResponse.json(
          {
            error:
              'The last active owner cannot be demoted or disabled',
          },
          {
            status: 409,
          }
        )
      }
    }

    const updated =
      await trlUserStore.update(
        target.id,
        patch
      )

    return NextResponse.json(
      updated
        ? toPublicTrlUser(
            updated
          )
        : null
    )
  } catch (error) {
    console.error(
      'Failed to update TRL user:',
      error
    )

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to update user',
      },
      {
        status: 400,
      }
    )
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext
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

  const {
    id,
  } = await context.params

  const target =
    await trlUserStore.get(
      id
    )

  if (!target) {
    return NextResponse.json(
      {
        error:
          'User not found',
      },
      {
        status: 404,
      }
    )
  }

  if (
    target.id ===
    access.user.id
  ) {
    return NextResponse.json(
      {
        error:
          'You cannot delete your own account',
      },
      {
        status: 409,
      }
    )
  }

  if (
    target.role ===
      'owner' &&
    target.status ===
      'active'
  ) {
    const ownerCount =
      await trlUserStore
        .countActiveOwners()

    if (
      ownerCount <= 1
    ) {
      return NextResponse.json(
        {
          error:
            'The last active owner cannot be deleted',
        },
        {
          status: 409,
        }
      )
    }
  }

  await trlUserStore.delete(
    target.id
  )

  return new Response(
    null,
    {
      status: 204,
    }
  )
}
