import {
  NextResponse,
} from 'next/server'

import {
  resourceStore,
} from '@/lib/resource-bus/ResourceStore'

import {
  PropertySchemaLoader,
} from '@/lib/resource-bus/PropertySchemaLoader'

import {
  PropertyValidator,
} from '@/lib/resource-bus/PropertyValidator'

import type {
  ResourceProperty,
} from '@/lib/resource-bus/properties'

interface RouteContext {
  params: Promise<{
    id: string
  }>
}

const schemaLoader =
  new PropertySchemaLoader()

const validator =
  new PropertyValidator()

export async function GET(
  _request: Request,
  context: RouteContext
) {
  try {
    const {
      id,
    } = await context.params

    const resource =
      await resourceStore.get(
        id
      )

    if (!resource) {
      return NextResponse.json(
        {
          error:
            'Resource not found',
        },
        {
          status: 404,
        }
      )
    }

    return NextResponse.json(
      resource
    )
  } catch (error) {
    console.error(
      'Failed to get resource:',
      error
    )

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to get resource',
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

    const resource =
      await resourceStore.get(
        id
      )

    if (!resource) {
      return NextResponse.json(
        {
          error:
            'Resource not found',
        },
        {
          status: 404,
        }
      )
    }

    const body =
      await request.json()

    const properties =
      body?.properties

    if (
      !Array.isArray(
        properties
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

    const typedProperties =
      properties as ResourceProperty[]

    const schema =
      await schemaLoader.loadSchema(
        `${resource.type}.json`
      )

    validator.validate(
      typedProperties,
      schema.properties,
      schema.allowCustomProperties
    )

    const propertyMap =
      Object.fromEntries(
        typedProperties.map(
          (property) => [
            property.name,
            property.value,
          ]
        )
      )

    const updated =
      await resourceStore.updateProperties(
        id,
        propertyMap
      )

    if (!updated) {
      return NextResponse.json(
        {
          error:
            'Resource not found',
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
    console.error(
      'Failed to update resource:',
      error
    )

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to update resource',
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
      await resourceStore.delete(
        id
      )

    if (!deleted) {
      return NextResponse.json(
        {
          error:
            'Resource not found',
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
    console.error(
      'Failed to delete resource:',
      error
    )

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to delete resource',
      },
      {
        status: 400,
      }
    )
  }
}
