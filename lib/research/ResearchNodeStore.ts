import fs from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'

import type {
  ResearchNode,
  ResearchNodeStatus,
} from '@/types/research'

import {
  realtimeEventBus,
} from '@/lib/realtime/RealtimeEventBus'

export interface CreateResearchNodeInput {
  parentId: string | null
  title?: string

  description?: string

  status?: ResearchNodeStatus

  objective?: string
  hypothesis?: string

  tags?: string[]
}

export class ResearchNodeStore {
  private readonly nodeDir =
    path.join(
      process.cwd(),
      'data/nodes'
    )

  async ensureRoot():
    Promise<ResearchNode> {
    await this.ensureDirectory()

    const existing =
      await this.get(
        'root'
      )

    if (existing) {
      return existing
    }

    const timestamp =
      new Date().toISOString()

    const root:
      ResearchNode = {
        id: 'root',
        parentId: null,

        title:
          'Research Lab',

        description: '',

        status:
          'active',

        objective: '',
        hypothesis: '',

        tags: [],

        resources: [],

        createdAt:
          timestamp,

        updatedAt:
          timestamp,
      }

    await this.write(
      root
    )

    return root
  }

  async importNodes(
    nodes: ResearchNode[]
  ): Promise<ResearchNode[]> {
    await this.ensureDirectory()

    if (!Array.isArray(nodes)) {
      throw new Error(
        'nodes must be an array'
      )
    }

    const normalized:
      ResearchNode[] = []

    for (const node of nodes) {
      this.validateNodeId(
        node.id
      )

      if (
        node.parentId !== null
      ) {
        this.validateNodeId(
          node.parentId
        )
      }

      const imported:
        ResearchNode = {
        id:
          node.id,

        parentId:
          node.parentId,

        title:
          node.title || 'Research Node',

        description:
          node.description || '',

        status:
          node.status || 'draft',

        objective:
          node.objective || '',

        hypothesis:
          node.hypothesis || '',

        tags:
          Array.isArray(node.tags)
            ? node.tags
            : [],

        /*
         * Resources are server-side
         * now and are linked by nodeId.
         */
        resources: [],

        createdAt:
          node.createdAt ||
          new Date().toISOString(),

        updatedAt:
          node.updatedAt ||
          new Date().toISOString(),
      }

      normalized.push(
        imported
      )
    }

    const ids =
      new Set(
        normalized.map(
          (node) => node.id
        )
      )

    if (!ids.has('root')) {
      throw new Error(
        'Imported tree must contain root node'
      )
    }

    for (const node of normalized) {
      if (
        node.parentId !== null &&
        !ids.has(
          node.parentId
        )
      ) {
        throw new Error(
          `Parent node "${node.parentId}" not found for "${node.id}"`
        )
      }
    }

    for (const node of normalized) {
      await this.write(
        node
      )
    }

    realtimeEventBus.emit({
      entity:
        'node',

      action:
        'imported',

      nodeId:
        'root',
    })

    return normalized
  }

  async create(
    input:
      CreateResearchNodeInput
  ): Promise<ResearchNode> {
    await this.ensureRoot()

    if (
      input.parentId !== null
    ) {
      const parent =
        await this.get(
          input.parentId
        )

      if (!parent) {
        throw new Error(
          'Parent node not found'
        )
      }
    }

    const timestamp =
      new Date().toISOString()

    const node:
      ResearchNode = {
        id:
          randomUUID(),

        parentId:
          input.parentId,

        title:
          input.title?.trim() ||
          'New Research Node',

        description:
          input.description ?? '',

        status:
          input.status ??
          'draft',

        objective:
          input.objective ?? '',

        hypothesis:
          input.hypothesis ?? '',

        tags:
          input.tags ?? [],

        resources: [],

        createdAt:
          timestamp,

        updatedAt:
          timestamp,
      }

    await this.write(
      node
    )

    realtimeEventBus.emit({
      entity:
        'node',

      action:
        'created',

      nodeId:
        node.id,
    })

    return node
  }

  async update(
    nodeId: string,
    patch: Partial<
      Pick<
        ResearchNode,
        | 'title'
        | 'description'
        | 'status'
        | 'objective'
        | 'hypothesis'
        | 'tags'
      >
    >
  ): Promise<ResearchNode | null> {
    const existing =
      await this.get(
        nodeId
      )

    if (!existing) {
      return null
    }

    const updated:
      ResearchNode = {
        ...existing,
        ...patch,
        id:
          existing.id,
        parentId:
          existing.parentId,
        resources:
          existing.resources,
        createdAt:
          existing.createdAt,
        updatedAt:
          new Date().toISOString(),
      }

    await this.write(
      updated
    )

    realtimeEventBus.emit({
      entity:
        'node',

      action:
        'updated',

      nodeId:
        updated.id,
    })

    return updated
  }

  async delete(
    nodeId: string
  ): Promise<boolean> {
    if (
      nodeId === 'root'
    ) {
      throw new Error(
        'Root node cannot be deleted'
      )
    }

    const existing =
      await this.get(
        nodeId
      )

    if (!existing) {
      return false
    }

    const nodes =
      await this.list()

    const collectDescendants = (
      parentId: string
    ): string[] => {
      const children =
        nodes
          .filter(
            (node) =>
              node.parentId ===
              parentId
          )
          .map(
            (node) =>
              node.id
          )

      return children.flatMap(
        (childId) => [
          childId,
          ...collectDescendants(
            childId
          ),
        ]
      )
    }

    const idsToDelete = [
      nodeId,
      ...collectDescendants(
        nodeId
      ),
    ]

    await Promise.all(
      idsToDelete.map(
        (id) =>
          fs.rm(
            this.nodePath(
              id
            ),
            {
              force: true,
            }
          )
      )
    )

    realtimeEventBus.emit({
      entity:
        'node',

      action:
        'deleted',

      nodeId,
    })

    return true
  }

  async get(
    nodeId: string
  ): Promise<ResearchNode | null> {
    this.validateNodeId(
      nodeId
    )

    try {
      const raw =
        await fs.readFile(
          this.nodePath(
            nodeId
          ),
          'utf-8'
        )

      return JSON.parse(
        raw
      ) as ResearchNode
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

  async list():
    Promise<ResearchNode[]> {
    await this.ensureRoot()

    const entries =
      await fs.readdir(
        this.nodeDir,
        {
          withFileTypes: true,
        }
      )

    const nodes:
      ResearchNode[] = []

    for (
      const entry of entries
    ) {
      if (
        !entry.isFile() ||
        !entry.name.endsWith(
          '.json'
        )
      ) {
        continue
      }

      const nodeId =
        entry.name.slice(
          0,
          -'.json'.length
        )

      const node =
        await this.get(
          nodeId
        )

      if (node) {
        nodes.push(
          node
        )
      }
    }

    nodes.sort(
      (a, b) =>
        a.createdAt.localeCompare(
          b.createdAt
        )
    )

    return nodes
  }

  private async write(
    node: ResearchNode
  ): Promise<void> {
    await this.ensureDirectory()

    await fs.writeFile(
      this.nodePath(
        node.id
      ),
      JSON.stringify(
        node,
        null,
        2
      ),
      'utf-8'
    )
  }

  private async ensureDirectory():
    Promise<void> {
    await fs.mkdir(
      this.nodeDir,
      {
        recursive: true,
      }
    )
  }

  private nodePath(
    nodeId: string
  ): string {
    this.validateNodeId(
      nodeId
    )

    return path.join(
      this.nodeDir,
      `${nodeId}.json`
    )
  }

  private validateNodeId(
    nodeId: string
  ): void {
    if (
      !nodeId ||
      nodeId.includes('/') ||
      nodeId.includes('\\') ||
      nodeId === '.' ||
      nodeId === '..'
    ) {
      throw new Error(
        'Invalid node id'
      )
    }
  }

  private isNotFoundError(
    error: unknown
  ): boolean {
    return (
      typeof error ===
        'object' &&
      error !== null &&
      'code' in error &&
      error.code ===
        'ENOENT'
    )
  }
}

export const researchNodeStore =
  new ResearchNodeStore()
