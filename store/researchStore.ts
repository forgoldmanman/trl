import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import type {
  ResearchNode,
  ResearchResource,
} from '@/types/research'

interface ResearchStore {
  nodes: ResearchNode[]
  selectedNodeId: string | null

  createNode: (
    parentId: string | null,
    title?: string
  ) => string

  updateNode: (
    id: string,
    patch: Partial<ResearchNode>
  ) => void

  deleteNode: (id: string) => void

  selectNode: (id: string | null) => void

  addTag: (
    id: string,
    tag: string
  ) => void

  removeTag: (
    id: string,
    tag: string
  ) => void

  addResource: (
    nodeId: string,
    resource: ResearchResource
  ) => void

  removeResource: (
    nodeId: string,
    resourceId: string
  ) => void

  search: (
    query: string
  ) => ResearchNode[]
}

const now = () =>
  new Date().toISOString()

const createId = () =>
  `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 9)}`

const createRootNode = (): ResearchNode => {
  const timestamp = now()

  return {
    id: 'root',
    parentId: null,

    title: 'Research Lab',
    description: '',

    status: 'active',

    objective: '',
    hypothesis: '',

    tags: [],

    resources: [],

    createdAt: timestamp,
    updatedAt: timestamp,
  }
}

export const useResearchStore =
  create<ResearchStore>()(
    persist(
      (set, get) => ({
        nodes: [createRootNode()],

        selectedNodeId: 'root',

        createNode: (
          parentId,
          title = 'New Research Node'
        ) => {
          const id = createId()
          const timestamp = now()

          const node: ResearchNode = {
            id,
            parentId,

            title,
            description: '',

            status: 'draft',

            objective: '',
            hypothesis: '',

            tags: [],

            resources: [],

            createdAt: timestamp,
            updatedAt: timestamp,
          }

          set((state) => ({
            nodes: [
              ...state.nodes,
              node,
            ],

            selectedNodeId: id,
          }))

          return id
        },

        updateNode: (
          id,
          patch
        ) => {
          set((state) => ({
            nodes: state.nodes.map(
              (node) =>
                node.id === id
                  ? {
                      ...node,
                      ...patch,
                      updatedAt: now(),
                    }
                  : node
            ),
          }))
        },

        deleteNode: (id) => {
          if (id === 'root') {
            return
          }

          const { nodes } = get()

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
                  (node) => node.id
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

          const idsToDelete =
            new Set([
              id,
              ...collectDescendants(id),
            ])

          set((state) => ({
            nodes:
              state.nodes.filter(
                (node) =>
                  !idsToDelete.has(
                    node.id
                  )
              ),

            selectedNodeId:
              state.selectedNodeId &&
              idsToDelete.has(
                state.selectedNodeId
              )
                ? 'root'
                : state.selectedNodeId,
          }))
        },

        selectNode: (id) => {
          set({
            selectedNodeId: id,
          })
        },

        addTag: (
          id,
          tag
        ) => {
          const normalized =
            tag.trim()

          if (!normalized) {
            return
          }

          set((state) => ({
            nodes:
              state.nodes.map(
                (node) => {
                  if (
                    node.id !== id
                  ) {
                    return node
                  }

                  if (
                    node.tags.includes(
                      normalized
                    )
                  ) {
                    return node
                  }

                  return {
                    ...node,

                    tags: [
                      ...node.tags,
                      normalized,
                    ],

                    updatedAt: now(),
                  }
                }
              ),
          }))
        },

        removeTag: (
          id,
          tag
        ) => {
          set((state) => ({
            nodes:
              state.nodes.map(
                (node) =>
                  node.id === id
                    ? {
                        ...node,

                        tags:
                          node.tags.filter(
                            (item) =>
                              item !== tag
                          ),

                        updatedAt: now(),
                      }
                    : node
              ),
          }))
        },

        addResource: (
          nodeId,
          resource
        ) => {
          set((state) => ({
            nodes:
              state.nodes.map(
                (node) =>
                  node.id === nodeId
                    ? {
                        ...node,

                        resources: [
                          ...node.resources,
                          resource,
                        ],

                        updatedAt: now(),
                      }
                    : node
              ),
          }))
        },

        removeResource: (
          nodeId,
          resourceId
        ) => {
          set((state) => ({
            nodes:
              state.nodes.map(
                (node) =>
                  node.id === nodeId
                    ? {
                        ...node,

                        resources:
                          node.resources.filter(
                            (resource) =>
                              resource.id !==
                              resourceId
                          ),

                        updatedAt: now(),
                      }
                    : node
              ),
          }))
        },

        search: (
          query
        ) => {
          const normalized =
            query
              .trim()
              .toLowerCase()

          if (!normalized) {
            return get().nodes
          }

          return get().nodes.filter(
            (node) => {
              const haystack = [
                node.title,
                node.description,
                node.objective,
                node.hypothesis,
                ...node.tags,
                ...node.resources.map(
                  (resource) =>
                    resource.name
                ),
              ]
                .join(' ')
                .toLowerCase()

              return haystack.includes(
                normalized
              )
            }
          )
        },
      }),

      {
        name: 'trl-research-store',

        version: 1,
      }
    )
  )