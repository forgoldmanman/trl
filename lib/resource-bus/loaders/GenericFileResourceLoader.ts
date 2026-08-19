import {
  randomUUID,
} from 'node:crypto'

import type {
  ResearchResource,
} from '@/types/research'

import type {
  ResourceProperty,
} from '../properties'

import type {
  ResourceTypeDefinition,
} from '../ResourceTypeRegistry'

import {
  PropertySchemaLoader,
} from '../PropertySchemaLoader'

import {
  PropertyValidator,
} from '../PropertyValidator'

import {
  resourceStore,
} from '../ResourceStore'

import {
  resourceTypeRegistry,
} from '../ResourceTypeRegistry'

export class GenericFileResourceLoader {
  private readonly schemaLoader =
    new PropertySchemaLoader()

  private readonly validator =
    new PropertyValidator()

  async load(
    file: File,
    nodeId: string,
    properties:
      ResourceProperty[],
    definition:
      ResourceTypeDefinition
  ): Promise<ResearchResource> {
    const schema =
      await this.schemaLoader.loadSchema(
        definition.schemaFile
      )

    this.validator.validate(
      properties,
      schema.properties,
      schema.allowCustomProperties
    )

    const resourceId =
      randomUUID()

    const content =
      Buffer.from(
        await file.arrayBuffer()
      )

    const extension =
      resourceTypeRegistry.extensionFor(
        file,
        definition
      )

    const storageKey =
      extension
        ? `${resourceId}${extension}`
        : resourceId

    const mimeType =
      file.type?.trim() ||
      definition.mimeTypes[0] ||
      'application/octet-stream'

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
        id:
          resourceId,

        nodeId,

        name:
          file.name,

        mimeType,

        size:
          content.length,

        storageKey,

        properties:
          propertyMap,

        createdAt:
          new Date()
            .toISOString(),
      }

    await resourceStore.save(
      resource,
      definition.type,
      content
    )

    return resource
  }
}
