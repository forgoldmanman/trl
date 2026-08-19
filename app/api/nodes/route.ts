import {
  NextResponse,
} from 'next/server'

import {
  researchNodeStore,
} from '@/lib/research/ResearchNodeStore'

import type {
  CreateResearchNodeInput,
} from '@/lib/research/ResearchNodeStore'

export async function GET() {
  try {
    const nodes =
      await researchNodeStore.list()

    return NextResponse.json(
      nodes
    )
  } catch (error) {
    console.error(
      'Failed to list research nodes:',
      error
    )

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to list research nodes',
      },
      {
        status: 500,
      }
    )
  }
}

export async function POST(
  request: Request
) {
  try {
    const body =
      await request.json()

    const input =
      body as CreateResearchNodeInput

    if (
      input.parentId !== null &&
      typeof input.parentId !==
        'string'
    ) {
      return NextResponse.json(
        {
          error:
            'parentId must be string or null',
        },
        {
          status: 400,
        }
      )
    }

    const node =
      await researchNodeStore.create(
        input
      )

    return NextResponse.json(
      node,
      {
        status: 201,
      }
    )
  } catch (error) {
    console.error(
      'Failed to create research node:',
      error
    )

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to create research node',
      },
      {
        status: 400,
      }
    )
  }
}
