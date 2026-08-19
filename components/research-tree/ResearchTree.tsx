'use client'

import { useMemo, useState, useEffect, useRef } from 'react'
import {
  ChevronDown,
  ChevronRight,
  FolderTree,
  FlaskConical,
  Search,
  Plus,
  X,
  CircleDot,
  CheckCircle2,
  Archive,
  Ban,
  MoreHorizontal,
  Tag,
  Pencil,
  Trash2,
} from 'lucide-react'

import { useResearchStore } from '@/store/researchStore'

import type {
  ResearchNode,
  ResearchNodeStatus,
} from '@/types/research'

interface ResearchTreeProps {
  onClose?: () => void
}

const statusColors: Record<ResearchNodeStatus, string> = {
  draft: 'text-slate-400',
  active: 'text-indigo-500',
  completed: 'text-emerald-500',
  rejected: 'text-red-400',
  archived: 'text-slate-500',
}

function StatusIcon({
  status,
}: {
  status: ResearchNodeStatus
}) {
  const size = 14

  switch (status) {
    case 'completed':
      return <CheckCircle2 size={size} />

    case 'rejected':
      return <Ban size={size} />

    case 'archived':
      return <Archive size={size} />

    case 'active':
      return <CircleDot size={size} />

    default:
      return <CircleDot size={size} />
  }
}

function NodeIcon({
  node,
}: {
  node: ResearchNode
}) {
  if (node.parentId === null) {
    return <FolderTree size={16} />
  }

  return <FlaskConical size={16} />
}

export function ResearchTree({
  onClose,
}: ResearchTreeProps) {
  const nodes = useResearchStore((state) => state.nodes)
  const selectedNodeId = useResearchStore(
    (state) => state.selectedNodeId
  )

  const selectNode = useResearchStore(
    (state) => state.selectNode
  )

  const createNode = useResearchStore(
    (state) => state.createNode
  )

  const updateNode = useResearchStore(
    (state) => state.updateNode
  )

  const deleteNode = useResearchStore(
    (state) => state.deleteNode
  )

  const [query, setQuery] = useState('')

  const [expanded, setExpanded] = useState<Set<string>>(
    new Set(['root'])
  )

  const [openMenuId, setOpenMenuId] = useState<string | null>(
    null
  )

  const menuRef = useRef<HTMLDivElement | null>(null)

  /*
   * ---------------------------------------------------------
   * CLOSE MOBILE ACTION MENU ON OUTSIDE TAP
   * ---------------------------------------------------------
   */

  useEffect(() => {
    if (!openMenuId) return

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target

      if (
        target instanceof Node &&
        menuRef.current?.contains(target)
      ) {
        return
      }

      setOpenMenuId(null)
    }

    document.addEventListener(
      'pointerdown',
      handlePointerDown
    )

    return () => {
      document.removeEventListener(
        'pointerdown',
        handlePointerDown
      )
    }
  }, [openMenuId])

  /*
   * ---------------------------------------------------------
   * TREE STRUCTURE
   * ---------------------------------------------------------
   */

  const childrenMap = useMemo(() => {
    const map = new Map<string | null, ResearchNode[]>()

    for (const node of nodes) {
      const children = map.get(node.parentId) ?? []

      children.push(node)

      map.set(node.parentId, children)
    }

    return map
  }, [nodes])

  /*
   * ---------------------------------------------------------
   * SEARCH
   * ---------------------------------------------------------
   */

  const normalizedQuery = query
    .trim()
    .toLowerCase()

  const matchingNodeIds = useMemo(() => {
    if (!normalizedQuery) {
      return new Set<string>()
    }

    const result = new Set<string>()

    for (const node of nodes) {
      const haystack = [
        node.title,
        node.description,
        node.objective,
        node.hypothesis,
        ...node.tags,
      ]
        .join(' ')
        .toLowerCase()

      if (haystack.includes(normalizedQuery)) {
        result.add(node.id)
      }
    }

    return result
  }, [nodes, normalizedQuery])

  /*
   * ---------------------------------------------------------
   * SEARCH VISIBILITY
   * ---------------------------------------------------------
   */

  const visibleNodeIds = useMemo(() => {
    if (!normalizedQuery) {
      return null
    }

    const visible = new Set<string>()

    const nodeMap = new Map(
      nodes.map((node) => [node.id, node])
    )

    for (const id of matchingNodeIds) {
      let current = nodeMap.get(id)

      while (current) {
        visible.add(current.id)

        if (!current.parentId) {
          break
        }

        current = nodeMap.get(current.parentId)
      }
    }

    return visible
  }, [
    nodes,
    matchingNodeIds,
    normalizedQuery,
  ])

  /*
   * ---------------------------------------------------------
   * EXPANSION
   * ---------------------------------------------------------
   */

  const isNodeExpanded = (id: string) => {
    if (normalizedQuery) {
      return true
    }

    return expanded.has(id)
  }

  const toggleNode = (id: string) => {
    setExpanded((current) => {
      const next = new Set(current)

      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }

      return next
    })
  }

  /*
   * ---------------------------------------------------------
   * CREATE NODE
   * ---------------------------------------------------------
   */

  const handleCreateNode =
    async (
      parentId: string
    ) => {
      try {
        const id =
          await createNode(
            parentId
          )

        setExpanded(
          (current) => {
            const next =
              new Set(
                current
              )

            next.add(
              parentId
            )

            return next
          }
        )

        selectNode(
          id
        )

        setOpenMenuId(
          null
        )
      } catch (error) {
        console.error(
          'Failed to create research node:',
          error
        )

        window.alert(
          error instanceof Error
            ? error.message
            : 'Failed to create research node'
        )
      }
    }

  /*
   * ---------------------------------------------------------
   * EDIT NODE
   * ---------------------------------------------------------
   */

  const handleEditNode = (node: ResearchNode) => {
    const nextTitle = window.prompt(
      'Назва дослідницької ноди:',
      node.title
    )

    if (
      nextTitle === null ||
      !nextTitle.trim()
    ) {
      return
    }

    void updateNode(
      node.id,
      {
        title:
          nextTitle.trim(),
      }
    ).catch(
      (error) => {
        console.error(
          'Failed to update research node:',
          error
        )

        window.alert(
          error instanceof Error
            ? error.message
            : 'Failed to update research node'
        )
      }
    )

    selectNode(node.id)
    setOpenMenuId(null)
  }

  /*
   * ---------------------------------------------------------
   * DELETE NODE
   * ---------------------------------------------------------
   */

  const handleDeleteNode = (node: ResearchNode) => {
    if (node.parentId === null) {
      return
    }

    const confirmed = window.confirm(
      `Видалити "${node.title}" та всі дочірні ноди?`
    )

    if (!confirmed) {
      return
    }

    void deleteNode(
      node.id
    ).catch(
      (error) => {
        console.error(
          'Failed to delete research node:',
          error
        )

        window.alert(
          error instanceof Error
            ? error.message
            : 'Failed to delete research node'
        )
      }
    )

    setOpenMenuId(null)
  }

  /*
   * ---------------------------------------------------------
   * TREE RENDER
   * ---------------------------------------------------------
   */

  const renderNode = (
    node: ResearchNode,
    level = 0,
  ): React.ReactNode => {
    if (
      visibleNodeIds &&
      !visibleNodeIds.has(node.id)
    ) {
      return null
    }

    const children =
      childrenMap.get(node.id) ?? []

    const hasChildren = children.length > 0
    const isExpanded = isNodeExpanded(node.id)
    const isSelected =
      selectedNodeId === node.id

    const isRoot = node.parentId === null

    return (
      <div key={node.id}>
        <div
          className={`
            group
            relative
            flex
            items-center
            gap-2
            min-h-9
            py-0.5
            pr-1
            rounded-lg
            cursor-pointer
            text-sm
            transition-colors

            ${
              isSelected
                ? `
                  bg-indigo-500/10
                  text-indigo-600
                  dark:text-indigo-300
                `
                : `
                  text-slate-600
                  dark:text-slate-300
                  hover:bg-slate-100
                  dark:hover:bg-white/[0.05]
                `
            }
          `}
          style={{
            paddingLeft: `${8 + level * 18}px`,
          }}
          onClick={() => {
            selectNode(node.id)
            setOpenMenuId(null)
          }}
        >
          {/* Expand / collapse */}
          {hasChildren ? (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()

                toggleNode(node.id)
              }}
              className="
                shrink-0
                p-0.5
                rounded
                hover:bg-slate-200
                dark:hover:bg-white/10
              "
            >
              {isExpanded ? (
                <ChevronDown size={14} />
              ) : (
                <ChevronRight size={14} />
              )}
            </button>
          ) : (
            <span className="w-[19px] shrink-0" />
          )}

          {/* Node icon */}
          <span
            className={`
              shrink-0
              ${
                isSelected
                  ? 'text-indigo-500'
                  : 'text-slate-400'
              }
            `}
          >
            <NodeIcon node={node} />
          </span>

          {/* Title */}
          <span className="truncate flex-1 min-w-0">
            {node.title}
          </span>

          {/* Tags */}
          {node.tags.length > 0 && (
            <span
              className="
                hidden
                sm:flex
                items-center
                gap-0.5
                shrink-0
                text-[10px]
                text-slate-400
              "
              title={`${node.tags.length} tags`}
            >
              <Tag size={10} />
              {node.tags.length}
            </span>
          )}

          {/* Status */}
          <span
            className={`
              shrink-0
              ${statusColors[node.status]}
            `}
            title={node.status}
          >
            <StatusIcon
              status={node.status}
            />
          </span>

          {/* Desktop actions */}
          <div
            className="
              hidden
              sm:flex
              items-center
              gap-0.5
              shrink-0
              opacity-0
              group-hover:opacity-100
              transition-opacity
            "
          >
            {/* Add child */}
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()

                handleCreateNode(node.id)
              }}
              className="
                p-1
                rounded
                text-slate-400
                hover:text-indigo-500
                hover:bg-slate-200
                dark:hover:bg-white/10
              "
              title="Нова дочірня нода"
            >
              <Plus size={14} />
            </button>

            {/* Edit */}
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()

                handleEditNode(node)
              }}
              className="
                p-1
                rounded
                text-slate-400
                hover:text-indigo-500
                hover:bg-slate-200
                dark:hover:bg-white/10
              "
              title="Редагувати"
            >
              <Pencil size={14} />
            </button>

            {/* Delete */}
            {!isRoot && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation()

                  handleDeleteNode(node)
                }}
                className="
                  p-1
                  rounded
                  text-slate-400
                  hover:text-red-500
                  hover:bg-red-500/10
                "
                title="Видалити"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()

              setOpenMenuId((current) =>
                current === node.id
                  ? null
                  : node.id
              )
            }}
            className="
              sm:hidden
              shrink-0
              p-1.5
              rounded-lg
              text-slate-400
              hover:text-slate-700
              dark:hover:text-slate-200
              hover:bg-slate-200
              dark:hover:bg-white/10
              touch-manipulation
            "
            aria-label="Дії ноди"
            title="Дії"
          >
            <MoreHorizontal size={17} />
          </button>

          {/* Mobile action menu */}
          {openMenuId === node.id && (
            <div
              ref={menuRef}
              className="
                sm:hidden
                absolute
                right-1
                top-full
                mt-1
                z-50
                min-w-[190px]
                rounded-xl
                border
                border-slate-200
                dark:border-white/10
                bg-white
                dark:bg-[#111522]
                shadow-xl
                shadow-black/15
                overflow-hidden
              "
              onClick={(event) => {
                event.stopPropagation()
              }}
            >
              {/* Add child */}
              <button
                type="button"
                onClick={() =>
                  handleCreateNode(node.id)
                }
                className="
                  w-full
                  flex
                  items-center
                  gap-3
                  px-3
                  py-2.5
                  text-left
                  text-sm
                  text-slate-600
                  dark:text-slate-200
                  hover:bg-slate-100
                  dark:hover:bg-white/10
                  touch-manipulation
                "
              >
                <Plus size={16} />
                <span>Нова дочірня</span>
              </button>

              {/* Edit */}
              <button
                type="button"
                onClick={() =>
                  handleEditNode(node)
                }
                className="
                  w-full
                  flex
                  items-center
                  gap-3
                  px-3
                  py-2.5
                  text-left
                  text-sm
                  text-slate-600
                  dark:text-slate-200
                  hover:bg-slate-100
                  dark:hover:bg-white/10
                  touch-manipulation
                "
              >
                <Pencil size={16} />
                <span>Редагувати</span>
              </button>

              {/* Delete */}
              {!isRoot && (
                <button
                  type="button"
                  onClick={() =>
                    handleDeleteNode(node)
                  }
                  className="
                    w-full
                    flex
                    items-center
                    gap-3
                    px-3
                    py-2.5
                    text-left
                    text-sm
                    text-red-500
                    hover:bg-red-500/10
                    touch-manipulation
                  "
                >
                  <Trash2 size={16} />
                  <span>Видалити</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Children */}
        {hasChildren && isExpanded && (
          <div>
            {children.map((child) =>
              renderNode(
                child,
                level + 1,
              )
            )}
          </div>
        )}
      </div>
    )
  }

  /*
   * ---------------------------------------------------------
   * ROOT NODES
   * ---------------------------------------------------------
   */

  const rootNodes =
    childrenMap.get(null) ?? []

  /*
   * ---------------------------------------------------------
   * COUNTERS
   * ---------------------------------------------------------
   */

  const visibleCount =
    normalizedQuery
      ? matchingNodeIds.size
      : nodes.length

  return (
    <div className="h-full flex flex-col">
      {/* HEADER */}
      <div
        className="
          shrink-0
          px-4
          py-3
          border-b
          border-slate-200
          dark:border-white/10
        "
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="font-semibold text-sm">
              Research Tree
            </div>

            <div
              className="
                text-[10px]
                text-slate-400
                uppercase
                tracking-wider
              "
            >
              Research Objects
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                handleCreateNode(
                  selectedNodeId ?? 'root'
                )
              }
              className="
                p-1.5
                rounded-lg
                hover:bg-slate-100
                dark:hover:bg-white/10
              "
              title="Новий дослідницький об'єкт"
            >
              <Plus size={17} />
            </button>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="
                  p-1.5
                  rounded-lg
                  hover:bg-slate-100
                  dark:hover:bg-white/10
                "
                title="Закрити"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="relative mt-3">
          <Search
            size={15}
            className="
              absolute
              left-3
              top-1/2
              -translate-y-1/2
              text-slate-400
            "
          />

          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
            }}
            type="text"
            placeholder="Пошук у дослідженнях..."
            className="
              w-full
              h-9
              pl-9
              pr-8
              rounded-lg
              text-xs

              bg-slate-100
              dark:bg-white/[0.05]

              border
              border-transparent
              dark:border-white/[0.06]

              placeholder:text-slate-400

              focus:outline-none
              focus:ring-2
              focus:ring-indigo-500/30
            "
          />

          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="
                absolute
                right-2
                top-1/2
                -translate-y-1/2
                p-1
                text-slate-400
                hover:text-slate-600
                dark:hover:text-slate-200
              "
              title="Очистити"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {normalizedQuery && (
          <div className="mt-2 text-[10px] text-slate-400">
            Знайдено: {matchingNodeIds.size}
          </div>
        )}
      </div>

      {/* TREE */}
      <div className="flex-1 overflow-y-auto p-2">
        {rootNodes.map((node) =>
          renderNode(node)
        )}

        {normalizedQuery &&
          matchingNodeIds.size === 0 && (
            <div
              className="
                py-10
                px-4
                text-center
                text-xs
                text-slate-400
              "
            >
              Нічого не знайдено
            </div>
          )}
      </div>

      {/* FOOTER */}
      <div
        className="
          shrink-0
          border-t
          border-slate-200
          dark:border-white/10
          px-3
          py-2
          text-[10px]
          text-slate-400
          flex
          items-center
          justify-between
        "
      >
        <span>
          {visibleCount} objects
        </span>

        <span>
          {nodes.length} total
        </span>
      </div>
    </div>
  )
}