import {
  NextResponse,
} from 'next/server'

import {
  researchNodeStore,
} from '@/lib/research/ResearchNodeStore'

import type {
  ResearchNode,
} from '@/types/research'

export async function POST(
  request: Request
) {
  try {
    const body =
      await request.json()

    const nodes =
      body?.nodes

    if (
      !Array.isArray(
        nodes
      )
    ) {
      return NextResponse.json(
        {
          error:
            'nodes must be an array',
        },
        {
          status: 400,
        }
      )
    }

    const imported =
      await researchNodeStore.importNodes(
        nodes as ResearchNode[]
      )

    return NextResponse.json(
      {
        imported:
          imported.length,

        nodes:
          imported,
      }
    )
  } catch (error) {
    console.error(
      'Failed to import research tree:',
      error
    )

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to import research tree',
      },
      {
        status: 400,
      }
    )
  }
}
