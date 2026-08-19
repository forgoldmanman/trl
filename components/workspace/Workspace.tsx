'use client'

import {
  Grid3X3,
  List,
  SlidersHorizontal,
  Image as ImageIcon,
  BarChart3,
  FileText,
  Database,
  MoreHorizontal,
  Upload,
  Trash2,
} from 'lucide-react'

import { useResearchStore } from '@/store/researchStore'

const createResourceId = () =>
  `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 9)}`

const createTimestamp = () =>
  new Date().toISOString()

function formatSize(size: number) {
  if (size <= 0) {
    return '0 KB'
  }

  if (size < 1024) {
    return `${size} B`
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`
  }

  if (size < 1024 * 1024 * 1024) {
    return `${(size / 1024 / 1024).toFixed(1)} MB`
  }

  return `${(size / 1024 / 1024 / 1024).toFixed(1)} GB`
}

function getResourceType(mimeType: string) {
  if (mimeType.startsWith('image/')) {
    return 'chart'
  }

  if (
    mimeType === 'application/pdf' ||
    mimeType.includes('document')
  ) {
    return 'report'
  }

  return 'data'
}

function ResourceIcon({
  type,
}: {
  type: string
}) {
  if (type === 'chart') {
    return <BarChart3 size={22} />
  }

  if (type === 'report') {
    return <FileText size={22} />
  }

  return <Database size={22} />
}

export function Workspace() {
  const selectedNodeId =
    useResearchStore(
      (state) => state.selectedNodeId
    )

  const node = useResearchStore(
    (state) =>
      state.nodes.find(
        (item) =>
          item.id ===
          state.selectedNodeId
      )
  )

  const addResource =
    useResearchStore(
      (state) => state.addResource
    )

  const removeResource =
    useResearchStore(
      (state) => state.removeResource
    )

  const handleFileSelect = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file =
      event.target.files?.[0]

    if (!file || !selectedNodeId) {
      return
    }

    addResource(
      selectedNodeId,
      {
        id: createResourceId(),
        nodeId: selectedNodeId,

        name: file.name,
        mimeType:
          file.type ||
          'application/octet-stream',

        size: file.size,

        storageKey:
          `local/${selectedNodeId}/${file.name}`,

        createdAt:
          createTimestamp(),
      }
    )

    /*
     * Reset input so selecting
     * the same file again triggers
     * onChange.
     */
    event.target.value = ''
  }

  if (!node) {
    return (
      <div className="h-full flex items-center justify-center text-slate-500">
        Select a research node
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">

      {/* Workspace header */}
      <div className="
        shrink-0
        border-b border-slate-200
        dark:border-white/10
        bg-white/50
        dark:bg-white/[0.015]
      ">

        <div className="px-4 sm:px-6 py-4">

          <div className="
            flex items-center
            justify-between gap-4
          ">

            <div className="min-w-0">

              <div className="
                text-xs text-slate-400 mb-1
              ">
                Research Workspace
              </div>

              <h1 className="
                text-xl sm:text-2xl
                font-semibold truncate
              ">
                {node.title}
              </h1>

              <p className="
                text-sm
                text-slate-500
                dark:text-slate-400
                mt-1
              ">
                {node.description ||
                  'Research node'}
              </p>

            </div>

            <button
              className="
                p-2 rounded-lg
                hover:bg-slate-100
                dark:hover:bg-white/10
              "
              type="button"
            >
              <MoreHorizontal
                size={20}
              />
            </button>

          </div>

        </div>

        {/* Toolbar */}
        <div className="
          px-4 sm:px-6 pb-3
          flex items-center
          justify-between gap-3
        ">

          <div className="
            flex items-center gap-2
          ">

            <button
              type="button"
              className="
                px-3 py-1.5
                rounded-lg text-sm
                bg-indigo-500/10
                text-indigo-500
              "
            >
              All
            </button>

            <button
              type="button"
              className="
                px-3 py-1.5
                rounded-lg text-sm
                text-slate-500
                hover:bg-slate-100
                dark:hover:bg-white/5
              "
            >
              Charts
            </button>

            <button
              type="button"
              className="
                px-3 py-1.5
                rounded-lg text-sm
                text-slate-500
                hover:bg-slate-100
                dark:hover:bg-white/5
              "
            >
              Reports
            </button>

          </div>

          <div className="
            flex items-center gap-1
          ">

            <label
              className="
                cursor-pointer
                flex items-center
                gap-2
                px-3 py-1.5
                rounded-lg
                bg-indigo-500
                text-white
                text-sm
                hover:bg-indigo-400
              "
            >
              <Upload size={16} />

              <span className="hidden sm:inline">
                Add resource
              </span>

              <input
                type="file"
                className="hidden"
                onChange={
                  handleFileSelect
                }
              />
            </label>

            <button
              type="button"
              className="
                p-2 rounded-lg
                hover:bg-slate-100
                dark:hover:bg-white/10
              "
            >
              <SlidersHorizontal
                size={17}
              />
            </button>

            <button
              type="button"
              className="
                p-2 rounded-lg
                bg-slate-100
                dark:bg-white/10
              "
            >
              <Grid3X3 size={17} />
            </button>

            <button
              type="button"
              className="
                p-2 rounded-lg
                hover:bg-slate-100
                dark:hover:bg-white/10
              "
            >
              <List size={17} />
            </button>

          </div>

        </div>

      </div>

      {/* Resources */}
      <div className="
        flex-1
        overflow-y-auto
        p-4 sm:p-6
      ">

        {node.resources.length === 0 ? (

          <div className="
            min-h-[300px]
            flex flex-col
            items-center
            justify-center
            rounded-xl
            border border-dashed
            border-slate-300
            dark:border-white/10
            text-slate-400
          ">

            <Database
              size={42}
              strokeWidth={1.2}
            />

            <div className="
              mt-3 text-sm
              font-medium
            ">
              No resources
            </div>

            <div className="
              mt-1 text-xs
            ">
              Add a file to this
              research node
            </div>

          </div>

        ) : (

          <div className="
            grid
            grid-cols-2
            sm:grid-cols-3
            xl:grid-cols-4
            2xl:grid-cols-5
            gap-4
          ">

            {node.resources.map(
              (resource) => {

                const type =
                  getResourceType(
                    resource.mimeType
                  )

                return (
                  <div
                    key={resource.id}
                    className="
                      group
                      rounded-xl
                      overflow-hidden
                      border
                      border-slate-200
                      dark:border-white/10
                      bg-white
                      dark:bg-white/[0.025]
                      hover:border-indigo-500/50
                      hover:shadow-xl
                      hover:shadow-indigo-500/5
                      transition-all
                      duration-200
                    "
                  >

                    {/* Preview */}
                    <div className="
                      aspect-[4/3]
                      bg-slate-100
                      dark:bg-[#111522]
                      flex items-center
                      justify-center
                      text-slate-400
                      relative
                    ">

                      {type ===
                      'chart' ? (

                        <div className="
                          flex flex-col
                          items-center
                          gap-2
                        ">
                          <ImageIcon
                            size={34}
                            strokeWidth={1.2}
                          />

                          <span className="
                            text-xs
                          ">
                            IMAGE
                          </span>
                        </div>

                      ) : (

                        <ResourceIcon
                          type={type}
                        />

                      )}

                      {/* Delete */}
                      <button
                        type="button"
                        onClick={() =>
                          removeResource(
                            node.id,
                            resource.id
                          )
                        }
                        className="
                          absolute
                          top-2 right-2
                          opacity-0
                          group-hover:opacity-100
                          p-2 rounded-lg
                          bg-black/50
                          text-white
                          hover:bg-red-500
                          transition-opacity
                        "
                        title="Remove resource"
                      >
                        <Trash2
                          size={15}
                        />
                      </button>

                    </div>

                    {/* Metadata */}
                    <div className="p-3">

                      <div className="
                        font-medium
                        text-sm
                        truncate
                      ">
                        {resource.name}
                      </div>

                      <div className="
                        mt-1
                        text-xs
                        text-slate-400
                      ">
                        {formatSize(
                          resource.size
                        )}
                      </div>

                    </div>

                  </div>
                )
              }
            )}

          </div>

        )}

      </div>

    </div>
  )
}