import {
  NextResponse,
} from 'next/server'

import {
  resourceStore,
} from '@/lib/resource-bus/ResourceStore'

interface RouteContext {
  params: Promise<{
    id: string
  }>
}

function getContentType(
  mimeType: string
): string {
  if (
    mimeType.startsWith(
      'text/'
    )
  ) {
    return `${mimeType}; charset=utf-8`
  }

  if (
    mimeType ===
    'application/json'
  ) {
    return 'application/json; charset=utf-8'
  }

  return mimeType
}

export async function GET(
  _request: Request,
  context: RouteContext
) {
  try {
    const {
      id,
    } = await context.params

    const result =
      await resourceStore.getContent(
        id
      )

    if (!result) {
      return NextResponse.json(
        {
          error:
            'Resource content not found',
        },
        {
          status: 404,
        }
      )
    }

    const {
      resource,
      content,
    } = result

    return new Response(
      new Uint8Array(
        content
      ),
      {
        status: 200,

        headers: {
          'Content-Type':
            getContentType(
              resource.mimeType
            ),

          'Content-Length':
            String(
              content.length
            ),

          'Content-Disposition':
            `inline; filename="${encodeURIComponent(
              resource.name
            )}"`,
        },
      }
    )
  } catch (error) {
    console.error(
      'Failed to get resource content:',
      error
    )

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to get resource content',
      },
      {
        status: 400,
      }
    )
  }
}
