import type {
  ResearchResource,
} from '@/types/research'

import type {
  ResourceProperty,
} from './properties'

import {
  TxtResourceLoader,
} from './loaders/TxtResourceLoader'

import {
  GenericFileResourceLoader,
} from './loaders/GenericFileResourceLoader'

import {
  resourceTypeRegistry,
} from './ResourceTypeRegistry'

export class ResourceBus {
  private readonly txtLoader =
    new TxtResourceLoader()

  private readonly genericLoader =
    new GenericFileResourceLoader()

  async load(
    file: File,
    nodeId: string,
    properties:
      ResourceProperty[] = []
  ): Promise<ResearchResource> {
    const definition =
      resourceTypeRegistry.detect(
        file
      )

    if (!definition) {
      const mimeType =
        file.type ||
        'application/octet-stream'

      throw new Error(
        `Unsupported resource type: ${mimeType}`
      )
    }

    if (
      definition.type ===
      'txt'
    ) {
      return this.txtLoader.load(
        file,
        nodeId,
        properties
      )
    }

    return this.genericLoader.load(
      file,
      nodeId,
      properties,
      definition
    )
  }
}

export const resourceBus =
  new ResourceBus()
