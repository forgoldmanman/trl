

'use client'

import { useState } from 'react'
import {
  Plus,
  X,
  FileText,
  Trash2,
} from 'lucide-react'

import { useResearchStore } from '@/store/researchStore'

interface Props {
  nodeId: string
}

const createResourceId = () =>
  `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 9)}`

const createTimestamp = () =>
  new Date().toISOString()

export function ResearchNodeEditor({
  nodeId,
}: Props) {
  const node = useResearchStore((state) =>
    state.nodes.find(
      (item) => item.id === nodeId
    )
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

  const addResource = useResearchStore(
    (state) => state.addResource
  )

  const removeResource = useResearchStore(
    (state) => state.removeResource
  )

  const [newTag, setNewTag] = useState('')
  const [newResourceName, setNewResourceName] =
    useState('')

  if (!node) {
    return null
  }

  const addNewTag = () => {
    const value = newTag.trim()

    if (!value) {
      return
    }

    void addTag(
      node.id,
      value
    )
    setNewTag('')
  }

  const addNewResource = () => {
    const name =
      newResourceName.trim()

    if (!name) {
      return
    }

    addResource(node.id, {
      id: createResourceId(),
      nodeId: node.id,

      name,

      mimeType:
        'application/octet-stream',

      size: 0,

      storageKey:
        `local/${node.id}/${name}`,

      properties: {},

      createdAt:
        createTimestamp(),
    })

    setNewResourceName('')
  }

  return (
    <div className="space-y-6">

      {/* NAME */}
      <div>
        <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">
          Name
        </label>

        <input
          value={node.title}
          onChange={(event) =>
            void updateNode(node.id, {
              title:
                event.target.value,
            })
          }
          className="
            w-full rounded-lg
            border border-white/10
            bg-white/5 px-3 py-2
            text-sm outline-none
            focus:border-indigo-500
          "
        />
      </div>

      {/* STATUS */}
      <div>
        <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">
          Status
        </label>

        <select
          value={node.status}
          onChange={(event) =>
            void updateNode(node.id, {
              status:
                event.target.value as
                  typeof node.status,
            })
          }
          className="
            w-full rounded-lg
            border border-white/10
            bg-white/5 px-3 py-2
            text-sm outline-none
          "
        >
          <option value="draft">
            Draft
          </option>

          <option value="active">
            Active
          </option>

          <option value="completed">
            Completed
          </option>

          <option value="rejected">
            Rejected
          </option>

          <option value="archived">
            Archived
          </option>
        </select>
      </div>

      {/* OBJECTIVE */}
      <div>
        <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">
          Objective
        </label>

        <textarea
          value={node.objective}
          onChange={(event) =>
            void updateNode(node.id, {
              objective:
                event.target.value,
            })
          }
          rows={3}
          className="
            w-full resize-none
            rounded-lg
            border border-white/10
            bg-white/5 px-3 py-2
            text-sm outline-none
            focus:border-indigo-500
          "
        />
      </div>

      {/* HYPOTHESIS */}
      <div>
        <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">
          Hypothesis
        </label>

        <textarea
          value={node.hypothesis}
          onChange={(event) =>
            void updateNode(node.id, {
              hypothesis:
                event.target.value,
            })
          }
          rows={3}
          className="
            w-full resize-none
            rounded-lg
            border border-white/10
            bg-white/5 px-3 py-2
            text-sm outline-none
            focus:border-indigo-500
          "
        />
      </div>

      {/* TAGS */}
      <div>
        <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">
          Tags
        </label>

        <div className="flex flex-wrap gap-2 mb-3">
          {node.tags.map((tag) => (
            <span
              key={tag}
              className="
                inline-flex items-center
                gap-1 rounded-full
                bg-indigo-500/15
                px-2.5 py-1
                text-xs text-indigo-300
              "
            >
              {tag}

              <button
                type="button"
                onClick={() =>
                  void removeTag(
                    node.id,
                    tag
                  )
                }
                className="
                  hover:text-white
                "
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
              setNewTag(
                event.target.value
              )
            }
            onKeyDown={(event) => {
              if (
                event.key === 'Enter'
              ) {
                event.preventDefault()
                addNewTag()
              }
            }}
            placeholder="Add tag..."
            className="
              flex-1 rounded-lg
              border border-white/10
              bg-white/5 px-3 py-2
              text-sm outline-none
              focus:border-indigo-500
            "
          />

          <button
            type="button"
            onClick={addNewTag}
            className="
              rounded-lg
              bg-indigo-500
              px-3 text-white
              hover:bg-indigo-400
            "
          >
            <Plus size={16} />
          </button>
        </div>
      </div>

      {/* RESOURCES */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-xs uppercase tracking-wider text-gray-500">
            Resources
          </label>

          <span className="text-[10px] text-gray-500">
            {node.resources.length}
          </span>
        </div>

        {node.resources.length > 0 && (
          <div className="space-y-2 mb-3">
            {node.resources.map(
              (resource) => (
                <div
                  key={resource.id}
                  className="
                    flex items-center
                    gap-2 rounded-lg
                    border border-white/10
                    bg-white/5
                    px-3 py-2
                  "
                >
                  <FileText
                    size={16}
                    className="
                      shrink-0
                      text-indigo-400
                    "
                  />

                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm">
                      {resource.name}
                    </div>

                    <div className="truncate text-[10px] text-gray-500">
                      {resource.storageKey}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      removeResource(
                        node.id,
                        resource.id
                      )
                    }
                    className="
                      shrink-0
                      rounded-md
                      p-1.5
                      text-gray-500
                      hover:bg-red-500/10
                      hover:text-red-400
                    "
                    title="Remove resource"
                  >
                    <Trash2
                      size={14}
                    />
                  </button>
                </div>
              )
            )}
          </div>
        )}

        <div className="flex gap-2">
          <input
            value={
              newResourceName
            }
            onChange={(event) =>
              setNewResourceName(
                event.target.value
              )
            }
            onKeyDown={(event) => {
              if (
                event.key === 'Enter'
              ) {
                event.preventDefault()
                addNewResource()
              }
            }}
            placeholder="Resource name..."
            className="
              flex-1 rounded-lg
              border border-white/10
              bg-white/5 px-3 py-2
              text-sm outline-none
              focus:border-indigo-500
            "
          />

          <button
            type="button"
            onClick={
              addNewResource
            }
            className="
              rounded-lg
              bg-indigo-500
              px-3 text-white
              hover:bg-indigo-400
            "
            title="Add resource"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>

    </div>
  )
}

