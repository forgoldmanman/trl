import {
  NextResponse,
} from 'next/server'

import {
  PropertySchemaLoader,
} from '@/lib/resource-bus/PropertySchemaLoader'

const schemaLoader =
  new PropertySchemaLoader()

export async function GET(
  request: Request
) {
  const {
    searchParams,
  } = new URL(
    request.url
  )

  const type =
    searchParams.get(
      'type'
    )

  if (!type) {
    return NextResponse.json(
      {
        error:
          'Resource type is required',
      },
      {
        status: 400,
      }
    )
  }

  try {
    const schema =
      await schemaLoader.loadSchema(
        `${type}.json`
      )

    return NextResponse.json(
      schema
    )
  } catch (error) {
    console.error(
      'Failed to load resource schema:',
      error
    )

    return NextResponse.json(
      {
        error:
          'Resource schema not found',
      },
      {
        status: 404,
      }
    )
  }
}
