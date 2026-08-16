'use client'

import { ChevronDown, ChevronRight, MoreHorizontal } from 'lucide-react'
import type { ResearchNode as ResearchNodeType } from '@/types/research'

interface Props {
  node: ResearchNodeType
  level: number
  expanded: boolean
  hasChildren: boolean
  selected: boolean
  onToggle: () => void
  onSelect: () => void
}

export function ResearchNode({
  node,
  level,
  expanded,
  hasChildren,
  selected,
  onToggle,
  onSelect,
}: Props) {
  return (
    <div
      className="group"
      style={{
        paddingLeft: `${level * 16}px`,
      }}
    >
      <div
        className={[
          'flex items-center gap-2 rounded-lg px-2 py-1.5',
          'cursor-pointer transition-colors',
          selected
            ? 'bg-indigo-500/15 text-indigo-300'
            : 'hover:bg-white/5',
        ].join(' ')}
        onClick={onSelect}
      >
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            if (hasChildren) onToggle()
          }}
          className="w-5 h-5 flex items-center justify-center"
        >
          {hasChildren ? (
            expanded ? (
              <ChevronDown size={15} />
            ) : (
              <ChevronRight size={15} />
            )
          ) : null}
        </button>

        <div
          className={[
            'w-2 h-2 rounded-full shrink-0',
            node.status === 'active'
              ? 'bg-emerald-400'
              : node.status === 'completed'
                ? 'bg-blue-400'
                : node.status === 'rejected'
                  ? 'bg-red-400'
                  : 'bg-gray-500',
          ].join(' ')}
        />

        <span className="flex-1 truncate text-sm">
          {node.title}
        </span>

        <button
          type="button"
          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-white/10"
          onClick={(event) => {
            event.stopPropagation()
          }}
        >
          <MoreHorizontal size={16} />
        </button>
      </div>
    </div>
  )
}