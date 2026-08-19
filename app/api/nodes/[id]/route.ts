import {
  NextResponse,
} from 'next/server'

import {
  researchNodeStore,
} from '@/lib/research/ResearchNodeStore'

interface RouteContext {
  params: Promise<{
    id: string
  }>
}

export async function GET(
  _request: Request,
  context: RouteContext
) {
  try {
    const {
      id,
    } = await context.params

    const node =
      await researchNodeStore.get(
        id
      )

    if (!node) {
      return NextResponse.json(
        {
          error:
            'Research node not found',
        },
        {
          status: 404,
        }
      )
    }

    return NextResponse.json(
      node
    )
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to get research node',
      },
      {
        status: 400,
      }
    )
  }
}

export async function PATCH(
  request: Request,
  context: RouteContext
) {
  try {
    const {
      id,
    } = await context.params

    const body =
      await request.json()

    const updated =
      await researchNodeStore.update(
        id,
        body
      )

    if (!updated) {
      return NextResponse.json(
        {
          error:
            'Research node not found',
        },
        {
          status: 404,
        }
      )
    }

    return NextResponse.json(
      updated
    )
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to update research node',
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
  try {
    const {
      id,
    } = await context.params

    const deleted =
      await researchNodeStore.delete(
        id
      )

    if (!deleted) {
      return NextResponse.json(
        {
          error:
            'Research node not found',
        },
        {
          status: 404,
        }
      )
    }

    return new Response(
      null,
      {
        status: 204,
      }
    )
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to delete research node',
      },
      {
        status: 400,
      }
    )
  }
}
