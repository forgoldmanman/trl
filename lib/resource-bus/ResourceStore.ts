import fs from 'node:fs/promises'
import path from 'node:path'

import type {
  ResearchResource,
} from '@/types/research'

import {
  realtimeEventBus,
} from '@/lib/realtime/RealtimeEventBus'

export interface StoredResearchResource
  extends ResearchResource {
  type: string
}

export class ResourceStore {
  private readonly storageDir =
    path.join(
      process.cwd(),
      'data/storage'
    )

  private readonly resourceDir =
    path.join(
      process.cwd(),
      'data/resources'
    )

  async save(
    resource: ResearchResource,
    type: string,
    content: Buffer
  ): Promise<void> {
    await this.ensureDirectories()

    await fs.writeFile(
      this.storagePath(
        resource.storageKey
      ),
      content
    )

    try {
      await fs.writeFile(
        this.metadataPath(
          resource.id
        ),
        JSON.stringify(
          {
            ...resource,
            type,
          },
          null,
          2
        ),
        'utf-8'
      )

      realtimeEventBus.emit({
        entity:
          'resource',

        action:
          'created',

        nodeId:
          resource.nodeId,

        resourceId:
          resource.id,
      })
    } catch (error) {
      await fs.rm(
        this.storagePath(
          resource.storageKey
        ),
        {
          force: true,
        }
      )

      throw error
    }
  }

  async get(
    resourceId: string
  ): Promise<StoredResearchResource | null> {
    try {
      const raw =
        await fs.readFile(
          this.metadataPath(
            resourceId
          ),
          'utf-8'
        )

      return JSON.parse(
        raw
      ) as StoredResearchResource
    } catch (error) {
      if (
        this.isNotFoundError(
          error
        )
      ) {
        return null
      }

      throw error
    }
  }

  async list(
    nodeId?: string
  ): Promise<StoredResearchResource[]> {
    await this.ensureDirectories()

    const entries =
      await fs.readdir(
        this.resourceDir,
        {
          withFileTypes: true,
        }
      )

    const resources:
      StoredResearchResource[] = []

    for (const entry of entries) {
      if (
        !entry.isFile() ||
        !entry.name.endsWith('.json')
      ) {
        continue
      }

      const resourceId =
        entry.name.slice(
          0,
          -'.json'.length
        )

      const resource =
        await this.get(
          resourceId
        )

      if (!resource) {
        continue
      }

      if (
        nodeId !== undefined &&
        resource.nodeId !== nodeId
      ) {
        continue
      }

      resources.push(
        resource
      )
    }

    resources.sort(
      (a, b) =>
        b.createdAt.localeCompare(
          a.createdAt
        )
    )

    return resources
  }

  async updateProperties(
    resourceId: string,
    properties: Record<
      string,
      string | number | boolean
    >
  ): Promise<StoredResearchResource | null> {
    const resource =
      await this.get(
        resourceId
      )

    if (!resource) {
      return null
    }

    const updated:
      StoredResearchResource = {
        ...resource,
        properties,
      }

    await fs.writeFile(
      this.metadataPath(
        resourceId
      ),
      JSON.stringify(
        updated,
        null,
        2
      ),
      'utf-8'
    )

    realtimeEventBus.emit({
      entity:
        'resource',

      action:
        'updated',

      nodeId:
        updated.nodeId,

      resourceId:
        updated.id,
    })

    return updated
  }

  async getContent(
    resourceId: string
  ): Promise<{
    resource: StoredResearchResource
    content: Buffer
  } | null> {
    const resource =
      await this.get(
        resourceId
      )

    if (!resource) {
      return null
    }

    try {
      const content =
        await fs.readFile(
          this.storagePath(
            resource.storageKey
          )
        )

      return {
        resource,
        content,
      }
    } catch (error) {
      if (
        this.isNotFoundError(
          error
        )
      ) {
        return null
      }

      throw error
    }
  }

  async delete(
    resourceId: string
  ): Promise<boolean> {
    const resource =
      await this.get(
        resourceId
      )

    if (!resource) {
      return false
    }

    await fs.rm(
      this.storagePath(
        resource.storageKey
      ),
      {
        force: true,
      }
    )

    await fs.rm(
      this.metadataPath(
        resourceId
      ),
      {
        force: true,
      }
    )

    realtimeEventBus.emit({
      entity:
        'resource',

      action:
        'deleted',

      nodeId:
        resource.nodeId,

      resourceId:
        resource.id,
    })

    return true
  }

  private async ensureDirectories():
    Promise<void> {
    await Promise.all([
      fs.mkdir(
        this.storageDir,
        {
          recursive: true,
        }
      ),

      fs.mkdir(
        this.resourceDir,
        {
          recursive: true,
        }
      ),
    ])
  }

  private metadataPath(
    resourceId: string
  ): string {
    this.validateResourceId(
      resourceId
    )

    return path.join(
      this.resourceDir,
      `${resourceId}.json`
    )
  }

  private storagePath(
    storageKey: string
  ): string {
    this.validateStorageKey(
      storageKey
    )

    return path.join(
      this.storageDir,
      storageKey
    )
  }

  private validateResourceId(
    resourceId: string
  ): void {
    if (
      !resourceId ||
      resourceId.includes('/') ||
      resourceId.includes('\\') ||
      resourceId === '.' ||
      resourceId === '..'
    ) {
      throw new Error(
        'Invalid resource id'
      )
    }
  }

  private validateStorageKey(
    storageKey: string
  ): void {
    if (
      !storageKey ||
      storageKey.includes('/') ||
      storageKey.includes('\\') ||
      storageKey === '.' ||
      storageKey === '..'
    ) {
      throw new Error(
        'Invalid storage key'
      )
    }
  }

  private isNotFoundError(
    error: unknown
  ): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'ENOENT'
    )
  }
}

export const resourceStore =
  new ResourceStore()
