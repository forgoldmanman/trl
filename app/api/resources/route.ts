import {
  NextResponse,
} from 'next/server'

import type {
  ResourceProperty,
} from '@/lib/resource-bus/properties'

import {
  resourceBus,
} from '@/lib/resource-bus'

import {
  resourceStore,
} from '@/lib/resource-bus/ResourceStore'

export async function GET(
  request: Request
) {
  try {
    const {
      searchParams,
    } = new URL(
      request.url
    )

    const nodeId =
      searchParams.get(
        'nodeId'
      )

    const resources =
      await resourceStore.list(
        nodeId ?? undefined
      )

    return NextResponse.json(
      resources
    )
  } catch (error) {
    console.error(
      'Failed to list resources:',
      error
    )

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to list resources',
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
    const formData =
      await request.formData()

    const file =
      formData.get('file')

    const nodeId =
      formData.get('nodeId')

    const propertiesRaw =
      formData.get(
        'properties'
      )

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          error:
            'File is required',
        },
        {
          status: 400,
        }
      )
    }

    if (
      typeof nodeId !== 'string' ||
      !nodeId.trim()
    ) {
      return NextResponse.json(
        {
          error:
            'nodeId is required',
        },
        {
          status: 400,
        }
      )
    }

    let properties:
      ResourceProperty[] = []

    if (
      typeof propertiesRaw ===
        'string' &&
      propertiesRaw.trim()
    ) {
      const parsed =
        JSON.parse(
          propertiesRaw
        )

      if (
        !Array.isArray(
          parsed
        )
      ) {
        return NextResponse.json(
          {
            error:
              'properties must be an array',
          },
          {
            status: 400,
          }
        )
      }

      properties = parsed
    }

    const resource =
      await resourceBus.load(
        file,
        nodeId,
        properties
      )

    return NextResponse.json(
      resource,
      {
        status: 201,
      }
    )
  } catch (error) {
    console.error(
      'Failed to create resource:',
      error
    )

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to create resource',
      },
      {
        status: 400,
      }
    )
  }
}
