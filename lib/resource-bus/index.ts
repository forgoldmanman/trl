import type { ResearchResource } from '@/types/research'
import type { ResourceProperty } from './properties'
import { TxtResourceLoader } from './loaders/TxtResourceLoader'

export class ResourceBus {
  private readonly txtLoader =
    new TxtResourceLoader()

  async load(
    file: File,
    nodeId: string,
    properties: ResourceProperty[] = []
  ): Promise<ResearchResource> {
    const mimeType =
      file.type || 'application/octet-stream'

    if (
      mimeType === 'text/plain' ||
      file.name.toLowerCase().endsWith('.txt')
    ) {
      return this.txtLoader.load(
        file,
        nodeId,
        properties
      )
    }

    throw new Error(
      `Unsupported resource type: ${mimeType}`
    )
  }
}

export const resourceBus =
  new ResourceBus()
