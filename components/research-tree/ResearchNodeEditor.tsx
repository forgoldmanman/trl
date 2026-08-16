'use client'

import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { useResearchStore } from '@/store/researchStore'

interface Props {
  nodeId: string
}

export function ResearchNodeEditor({ nodeId }: Props) {
  const node = useResearchStore((state) =>
    state.nodes.find((item) => item.id === nodeId)
  )

  const updateNode = useResearchStore(
    (state) => state.updateNode
  )

  const addTag = useResearchStore(
    (state) => state.addTag
  )

  const removeTag = useResearchStore(
    (state) => state.removeTag
  )

  const [newTag, setNewTag] = useState('')

  if (!node) {
    return null
  }

  const addNewTag = () => {
    if (!newTag.trim()) return

    addTag(node.id, newTag)
    setNewTag('')
  }

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">
          Name
        </label>

        <input
          value={node.title}
          onChange={(event) =>
            updateNode(node.id, {
              title: event.target.value,
            })
          }
          className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">
          Status
        </label>

        <select
          value={node.status}
          onChange={(event) =>
            updateNode(node.id, {
              status: event.target.value as typeof node.status,
            })
          }
          className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
        >
          <option value="draft">Draft</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">
          Objective
        </label>

        <textarea
          value={node.objective}
          onChange={(event) =>
            updateNode(node.id, {
              objective: event.target.value,
            })
          }
          rows={3}
          className="w-full resize-none rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">
          Hypothesis
        </label>

        <textarea
          value={node.hypothesis}
          onChange={(event) =>
            updateNode(node.id, {
              hypothesis: event.target.value,
            })
          }
          rows={3}
          className="w-full resize-none rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">
          Tags
        </label>

        <div className="flex flex-wrap gap-2 mb-3">
          {node.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-2.5 py-1 text-xs text-indigo-300"
            >
              {tag}

              <button
                type="button"
                onClick={() =>
                  removeTag(node.id, tag)
                }
                className="hover:text-white"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            value={newTag}
            onChange={(event) =>
              setNewTag(event.target.value)
            }
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                addNewTag()
              }
            }}
            placeholder="Add tag..."
            className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />

          <button
            type="button"
            onClick={addNewTag}
            className="rounded-lg bg-indigo-500 px-3 text-white hover:bg-indigo-400"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}