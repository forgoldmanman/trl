import {
  create,
} from 'zustand'

import type {
  ResearchNode,
  ResearchResource,
} from '@/types/research'

interface ResearchStore {
  nodes: ResearchNode[]

  selectedNodeId:
    string | null

  loading:
    boolean

  error:
    string | null

  loadNodes:
    () => Promise<void>

  createNode: (
    parentId: string | null,
    title?: string
  ) => Promise<string>

  updateNode: (
    id: string,
    patch:
      Partial<ResearchNode>
  ) => Promise<void>

  deleteNode: (
    id: string
  ) => Promise<void>

  selectNode: (
    id: string | null
  ) => void

  addTag: (
    id: string,
    tag: string
  ) => Promise<void>

  removeTag: (
    id: string,
    tag: string
  ) => Promise<void>

  /*
   * Legacy compatibility.
   *
   * Workspace resources are already
   * server-backed by ResourceStore.
   *
   * These two methods remain only
   * because ResearchNodeEditor still
   * references them.
   */
  addResource: (
    nodeId: string,
    resource:
      ResearchResource
  ) => void

  removeResource: (
    nodeId: string,
    resourceId: string
  ) => void

  search: (
    query: string
  ) => ResearchNode[]
}

function getErrorMessage(
  error: unknown
): string {
  return error instanceof Error
    ? error.message
    : 'Unknown research tree error'
}

export const useResearchStore =
  create<ResearchStore>()(
    (set, get) => ({
      nodes: [],

      selectedNodeId:
        'root',

      loading:
        false,

      error:
        null,

      /*
       * -----------------------------------------------------
       * LOAD
       * -----------------------------------------------------
       */

      loadNodes:
        async () => {
          set({
            loading:
              true,

            error:
              null,
          })

          try {
            const response =
              await fetch(
                '/api/nodes',
                {
                  cache:
                    'no-store',
                }
              )

            const result =
              await response
                .json()
                .catch(
                  () => null
                )

            if (!response.ok) {
              throw new Error(
                result?.error ||
                  `Failed to load nodes: HTTP ${response.status}`
              )
            }

            const nodes =
              result as
                ResearchNode[]

            set(
              (state) => {
                let selectedNodeId =
                  state.selectedNodeId

                if (
                  !selectedNodeId ||
                  !nodes.some(
                    (node) =>
                      node.id ===
                      selectedNodeId
                  )
                ) {
                  selectedNodeId =
                    nodes.some(
                      (node) =>
                        node.id ===
                        'root'
                    )
                      ? 'root'
                      : nodes[0]
                          ?.id ??
                        null
                }

                return {
                  nodes,
                  selectedNodeId,
                  loading:
                    false,
                  error:
                    null,
                }
              }
            )
          } catch (error) {
            console.error(
              'Failed to load research nodes:',
              error
            )

            set({
              loading:
                false,

              error:
                getErrorMessage(
                  error
                ),
            })
          }
        },

      /*
       * -----------------------------------------------------
       * CREATE
       * -----------------------------------------------------
       */

      createNode:
        async (
          parentId,
          title =
            'New Research Node'
        ) => {
          const response =
            await fetch(
              '/api/nodes',
              {
                method:
                  'POST',

                headers: {
                  'Content-Type':
                    'application/json',
                },

                body:
                  JSON.stringify({
                    parentId,
                    title,
                  }),
              }
            )

          const result =
            await response
              .json()
              .catch(
                () => null
              )

          if (!response.ok) {
            throw new Error(
              result?.error ||
                `Failed to create node: HTTP ${response.status}`
            )
          }

          const node =
            result as
              ResearchNode

          set(
            (state) => ({
              nodes: [
                ...state.nodes,
                node,
              ],

              selectedNodeId:
                node.id,
            })
          )

          return node.id
        },

      /*
       * -----------------------------------------------------
       * UPDATE
       * -----------------------------------------------------
       */

      updateNode:
        async (
          id,
          patch
        ) => {
          /*
           * Only server-editable
           * node fields are sent.
           *
           * id / parentId /
           * resources / timestamps
           * remain server-controlled.
           */
          const body: Record<
            string,
            unknown
          > = {}

          if (
            patch.title !==
            undefined
          ) {
            body.title =
              patch.title
          }

          if (
            patch.description !==
            undefined
          ) {
            body.description =
              patch.description
          }

          if (
            patch.status !==
            undefined
          ) {
            body.status =
              patch.status
          }

          if (
            patch.objective !==
            undefined
          ) {
            body.objective =
              patch.objective
          }

          if (
            patch.hypothesis !==
            undefined
          ) {
            body.hypothesis =
              patch.hypothesis
          }

          if (
            patch.tags !==
            undefined
          ) {
            body.tags =
              patch.tags
          }

          /*
           * Optimistic UI.
           */
          set(
            (state) => ({
              nodes:
                state.nodes.map(
                  (node) =>
                    node.id === id
                      ? {
                          ...node,
                          ...patch,
                        }
                      : node
                ),
            })
          )

          try {
            const response =
              await fetch(
                `/api/nodes/${encodeURIComponent(
                  id
                )}`,
                {
                  method:
                    'PATCH',

                  headers: {
                    'Content-Type':
                      'application/json',
                  },

                  body:
                    JSON.stringify(
                      body
                    ),
                }
              )

            const result =
              await response
                .json()
                .catch(
                  () => null
                )

            if (!response.ok) {
              throw new Error(
                result?.error ||
                  `Failed to update node: HTTP ${response.status}`
              )
            }

            const updated =
              result as
                ResearchNode

            set(
              (state) => ({
                nodes:
                  state.nodes.map(
                    (node) =>
                      node.id === id
                        ? {
                            ...node,
                            updatedAt:
                              updated.updatedAt,
                          }
                        : node
                  ),
              })
            )
          } catch (error) {
            console.error(
              'Failed to update research node:',
              error
            )

            /*
             * Server is source of truth.
             * Reload after failed
             * optimistic update.
             */
            await get()
              .loadNodes()

            throw error
          }
        },

      /*
       * -----------------------------------------------------
       * DELETE
       * -----------------------------------------------------
       */

      deleteNode:
        async (
          id
        ) => {
          if (
            id === 'root'
          ) {
            return
          }

          const response =
            await fetch(
              `/api/nodes/${encodeURIComponent(
                id
              )}`,
              {
                method:
                  'DELETE',
              }
            )

          if (
            response.status !==
            204
          ) {
            const result =
              await response
                .json()
                .catch(
                  () => null
                )

            throw new Error(
              result?.error ||
                `Failed to delete node: HTTP ${response.status}`
            )
          }

          /*
           * Server DELETE removes
           * descendants too.
           *
           * Reload to guarantee
           * identical server state.
           */
          await get()
            .loadNodes()
        },

      /*
       * -----------------------------------------------------
       * SELECTION
       * -----------------------------------------------------
       */

      selectNode:
        (id) => {
          set({
            selectedNodeId:
              id,
          })
        },

      /*
       * -----------------------------------------------------
       * TAGS
       * -----------------------------------------------------
       */

      addTag:
        async (
          id,
          tag
        ) => {
          const normalized =
            tag.trim()

          if (!normalized) {
            return
          }

          const node =
            get().nodes.find(
              (item) =>
                item.id === id
            )

          if (!node) {
            return
          }

          if (
            node.tags.includes(
              normalized
            )
          ) {
            return
          }

          await get()
            .updateNode(
              id,
              {
                tags: [
                  ...node.tags,
                  normalized,
                ],
              }
            )
        },

      removeTag:
        async (
          id,
          tag
        ) => {
          const node =
            get().nodes.find(
              (item) =>
                item.id === id
            )

          if (!node) {
            return
          }

          await get()
            .updateNode(
              id,
              {
                tags:
                  node.tags.filter(
                    (item) =>
                      item !== tag
                  ),
              }
            )
        },

      /*
       * -----------------------------------------------------
       * LEGACY RESOURCE METHODS
       * -----------------------------------------------------
       */

      addResource:
        (
          nodeId,
          resource
        ) => {
          set(
            (state) => ({
              nodes:
                state.nodes.map(
                  (node) =>
                    node.id ===
                    nodeId
                      ? {
                          ...node,

                          resources: [
                            ...node.resources,
                            resource,
                          ],
                        }
                      : node
                ),
            })
          )
        },

      removeResource:
        (
          nodeId,
          resourceId
        ) => {
          set(
            (state) => ({
              nodes:
                state.nodes.map(
                  (node) =>
                    node.id ===
                    nodeId
                      ? {
                          ...node,

                          resources:
                            node.resources.filter(
                              (resource) =>
                                resource.id !==
                                resourceId
                            ),
                        }
                      : node
                ),
            })
          )
        },

      /*
       * -----------------------------------------------------
       * SEARCH
       * -----------------------------------------------------
       */

      search:
        (
          query
        ) => {
          const normalized =
            query
              .trim()
              .toLowerCase()

          if (!normalized) {
            return get()
              .nodes
          }

          return get()
            .nodes
            .filter(
              (node) => {
                const haystack = [
                  node.title,
                  node.description,
                  node.objective,
                  node.hypothesis,
                  ...node.tags,
                ]
                  .join(' ')
                  .toLowerCase()

                return haystack.includes(
                  normalized
                )
              }
            )
        },
    })
  )
