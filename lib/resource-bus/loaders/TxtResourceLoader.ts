import { randomUUID } from 'node:crypto'

import type {
  ResearchResource,
} from '@/types/research'

import type {
  ResourceProperty,
} from '../properties'

import {
  PropertySchemaLoader,
} from '../PropertySchemaLoader'

import {
  PropertyValidator,
} from '../PropertyValidator'

import {
  resourceStore,
} from '../ResourceStore'

export class TxtResourceLoader {
  private readonly schemaLoader =
    new PropertySchemaLoader()

  private readonly validator =
    new PropertyValidator()

  async load(
    file: File,
    nodeId: string,
    properties: ResourceProperty[]
  ): Promise<ResearchResource> {
    this.validateFile(file)

    const schema =
      await this.schemaLoader.loadSchema(
        'txt.json'
      )

    this.validator.validate(
      properties,
      schema.properties,
      schema.allowCustomProperties
    )

    const resourceId =
      randomUUID()

    const createdAt =
      new Date().toISOString()

    const content =
      Buffer.from(
        await file.arrayBuffer()
      )

    const storageKey =
      `${resourceId}.txt`

    const propertyMap =
      Object.fromEntries(
        properties.map(
          (property) => [
            property.name,
            property.value,
          ]
        )
      )

    const resource:
      ResearchResource = {
        id: resourceId,
        nodeId,

        name: file.name,
        mimeType: 'text/plain',
        size: content.length,

        storageKey,

        properties:
          propertyMap,

        createdAt,
      }

    await resourceStore.save(
      resource,
      'txt',
      content
    )

    return resource
  }

  private validateFile(
    file: File
  ): void {
    if (
      !file.name
        .toLowerCase()
        .endsWith('.txt')
    ) {
      throw new Error(
        'Only .txt files are supported'
      )
    }

    if (
      file.type &&
      file.type !== 'text/plain'
    ) {
      throw new Error(
        `Invalid MIME type: ${file.type}`
      )
    }
  }
}
