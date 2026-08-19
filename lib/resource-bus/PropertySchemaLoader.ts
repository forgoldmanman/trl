import fs from 'node:fs/promises'
import path from 'node:path'

import type {
  ResourcePropertyDefinition,
  ResourcePropertyType,
} from './properties'

export interface ResourcePropertySchema {
  type: string
  mimeTypes: string[]
  allowCustomProperties: boolean

  properties: Record<
    string,
    ResourcePropertyDefinition
  >
}

interface ResourceSchemaFile {
  type: string
  mimeTypes: string[]

  allowCustomProperties?: boolean

  properties: Record<
    string,
    {
      type: ResourcePropertyType
      values?: string[]
      required?: boolean
    }
  >
}

export class PropertySchemaLoader {
  async loadSchema(
    schemaFile: string
  ): Promise<ResourcePropertySchema> {
    const schemaPath =
      path.join(
        process.cwd(),
        'data/schemas',
        schemaFile
      )

    const content =
      await fs.readFile(
        schemaPath,
        'utf-8'
      )

    const schema =
      JSON.parse(
        content
      ) as ResourceSchemaFile

    if (
      !schema.properties ||
      typeof schema.properties !==
        'object'
    ) {
      throw new Error(
        `Invalid resource schema: ${schemaFile}`
      )
    }

    const properties =
      Object.fromEntries(
        Object.entries(
          schema.properties
        ).map(
          ([name, definition]) => [
            name,
            {
              name,
              ...definition,
            },
          ]
        )
      )

    return {
      type:
        schema.type,

      mimeTypes:
        schema.mimeTypes ?? [],

      allowCustomProperties:
        schema.allowCustomProperties ===
        true,

      properties,
    }
  }

  async load(
    schemaFile: string
  ): Promise<
    Record<
      string,
      ResourcePropertyDefinition
    >
  > {
    const schema =
      await this.loadSchema(
        schemaFile
      )

    return schema.properties
  }
}
