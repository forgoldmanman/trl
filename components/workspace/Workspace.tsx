'use client'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  BarChart3,
  Database,
  ExternalLink,
  FileText,
  Grid3X3,
  Image as ImageIcon,
  List,
  Loader2,
  MoreHorizontal,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react'

import {
  useResearchStore,
} from '@/store/researchStore'

import {
  ResourcePropertyEditor,
} from '@/components/workspace/ResourcePropertyEditor'

import {
  ResourceDetailsModal,
} from '@/components/workspace/ResourceDetailsModal'

import type {
  ResearchResource,
} from '@/types/research'

import type {
  ResourceProperty,
  ResourcePropertyDefinition,
  ResourcePropertyValue,
} from '@/lib/resource-bus/properties'

interface StoredResearchResource
  extends ResearchResource {
  type: string
}

function formatSize(
  size: number
) {
  if (size <= 0) {
    return '0 KB'
  }

  if (size < 1024) {
    return `${size} B`
  }

  if (
    size <
    1024 * 1024
  ) {
    return `${(
      size / 1024
    ).toFixed(1)} KB`
  }

  if (
    size <
    1024 * 1024 * 1024
  ) {
    return `${(
      size /
      1024 /
      1024
    ).toFixed(1)} MB`
  }

  return `${(
    size /
    1024 /
    1024 /
    1024
  ).toFixed(1)} GB`
}

function getResourceType(
  mimeType: string
) {
  if (
    mimeType.startsWith(
      'image/'
    )
  ) {
    return 'chart'
  }

  if (
    mimeType ===
      'application/pdf' ||
    mimeType.includes(
      'document'
    )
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
    return (
      <BarChart3
        size={22}
      />
    )
  }

  if (type === 'report') {
    return (
      <FileText
        size={22}
      />
    )
  }

  return (
    <Database
      size={22}
    />
  )
}

function createDefaultPropertyValues(
  definitions: Record<
    string,
    ResourcePropertyDefinition
  >
): Record<
  string,
  ResourcePropertyValue
> {
  const values: Record<
    string,
    ResourcePropertyValue
  > = {}

  for (
    const definition of
    Object.values(
      definitions
    )
  ) {
    /*
     * If enum has only one
     * possible value, select it
     * automatically.
     *
     * TXT encoding -> utf-8
     */
    if (
      definition.type ===
        'enum' &&
      definition.values?.length ===
        1
    ) {
      values[
        definition.name
      ] =
        definition.values[0]

      continue
    }

    if (
      definition.type ===
      'boolean'
    ) {
      values[
        definition.name
      ] = false
    }
  }

  return values
}

export function Workspace() {
  const selectedNodeId =
    useResearchStore(
      (state) =>
        state.selectedNodeId
    )

  const node =
    useResearchStore(
      (state) =>
        state.nodes.find(
          (item) =>
            item.id ===
            state.selectedNodeId
        )
    )

  const [
    resources,
    setResources,
  ] = useState<
    StoredResearchResource[]
  >([])

  const [
    loading,
    setLoading,
  ] = useState(false)

  const [
    uploading,
    setUploading,
  ] = useState(false)

  const [
    schemaLoading,
    setSchemaLoading,
  ] = useState(false)

  const [
    deletingId,
    setDeletingId,
  ] = useState<
    string | null
  >(null)


  const [
    selectedResource,
    setSelectedResource,
  ] = useState<
    StoredResearchResource | null
  >(null)

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(null)

  /*
   * File waiting for property
   * input before upload.
   */
  const [
    pendingFile,
    setPendingFile,
  ] = useState<
    File | null
  >(null)

  const [
    propertyDefinitions,
    setPropertyDefinitions,
  ] = useState<
    Record<
      string,
      ResourcePropertyDefinition
    >
  >({})

  const [
    propertyValues,
    setPropertyValues,
  ] = useState<
    Record<
      string,
      ResourcePropertyValue
    >
  >({})

  const fileInputRef =
    useRef<
      HTMLInputElement | null
    >(null)

  /*
   * ---------------------------------------------------------
   * LOAD RESOURCES
   * ---------------------------------------------------------
   */

  const loadResources =
    useCallback(
      async () => {
        if (
          !selectedNodeId
        ) {
          setResources([])
          return
        }

        setLoading(true)
        setError(null)

        try {
          const response =
            await fetch(
              `/api/resources?nodeId=${encodeURIComponent(
                selectedNodeId
              )}`,
              {
                cache:
                  'no-store',
              }
            )

          if (!response.ok) {
            throw new Error(
              `Failed to load resources: HTTP ${response.status}`
            )
          }

          const result =
            (await response.json()) as
              StoredResearchResource[]

          setResources(
            result
          )
        } catch (error) {
          console.error(
            'Failed to load resources:',
            error
          )

          setError(
            error instanceof Error
              ? error.message
              : 'Failed to load resources'
          )

          setResources([])
        } finally {
          setLoading(false)
        }
      },
      [
        selectedNodeId,
      ]
    )

  useEffect(() => {
    void loadResources()
  }, [loadResources])

  /*
   * ---------------------------------------------------------
   * RESET PENDING UPLOAD
   * ---------------------------------------------------------
   */

  const resetPendingUpload =
    () => {
      setPendingFile(null)

      setPropertyDefinitions(
        {}
      )

      setPropertyValues(
        {}
      )

      if (
        fileInputRef.current
      ) {
        fileInputRef.current.value =
          ''
      }
    }

  /*
   * ---------------------------------------------------------
   * SELECT FILE
   *
   * Do NOT upload yet.
   *
   * Load schema first.
   * ---------------------------------------------------------
   */

  const handleFileSelect =
    async (
      event:
        React.ChangeEvent<HTMLInputElement>
    ) => {
      const file =
        event.target
          .files?.[0]

      if (
        !file ||
        !selectedNodeId
      ) {
        return
      }

      setError(null)

      try {
        if (
          !file.name
            .toLowerCase()
            .endsWith(
              '.txt'
            )
        ) {
          throw new Error(
            'Only .txt files are currently supported'
          )
        }

        setSchemaLoading(
          true
        )

        const response =
          await fetch(
            '/api/resources/schema?type=txt',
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
              `Failed to load TXT schema: HTTP ${response.status}`
          )
        }

        const schema =
          result as {
            type: string
            mimeTypes: string[]
            allowCustomProperties: boolean
            properties: Record<
              string,
              ResourcePropertyDefinition
            >
          }

        const definitions =
          schema.properties

        setPropertyDefinitions(
          definitions
        )

        setPropertyValues(
          createDefaultPropertyValues(
            definitions
          )
        )

        setPendingFile(
          file
        )
      } catch (error) {
        console.error(
          'Failed to prepare resource upload:',
          error
        )

        const message =
          error instanceof Error
            ? error.message
            : 'Failed to prepare resource upload'

        setError(
          message
        )

        window.alert(
          message
        )

        resetPendingUpload()
      } finally {
        setSchemaLoading(
          false
        )
      }
    }

  /*
   * ---------------------------------------------------------
   * PROPERTY CHANGE
   * ---------------------------------------------------------
   */

  const handlePropertyChange =
    (
      name: string,
      value:
        ResourcePropertyValue
    ) => {
      setPropertyValues(
        (current) => ({
          ...current,
          [name]:
            value,
        })
      )
    }

  /*
   * ---------------------------------------------------------
   * BUILD PROPERTY ARRAY
   * ---------------------------------------------------------
   */

  const buildProperties =
    (): ResourceProperty[] => {
      const properties:
        ResourceProperty[] = []

      for (
        const definition of
        Object.values(
          propertyDefinitions
        )
      ) {
        const value =
          propertyValues[
            definition.name
          ]

        if (
          value === undefined
        ) {
          continue
        }

        /*
         * Optional empty string
         * means "not supplied".
         */
        if (
          typeof value ===
            'string' &&
          value.trim() ===
            '' &&
          !definition.required
        ) {
          continue
        }

        properties.push({
          name:
            definition.name,

          value,
        })
      }

      return properties
    }

  /*
   * ---------------------------------------------------------
   * UPLOAD AFTER PROPERTIES
   * ---------------------------------------------------------
   */

  const handleUpload =
    async () => {
      if (
        !pendingFile ||
        !selectedNodeId
      ) {
        return
      }

      setUploading(true)
      setError(null)

      try {
        const properties =
          buildProperties()

        const formData =
          new FormData()

        formData.append(
          'file',
          pendingFile
        )

        formData.append(
          'nodeId',
          selectedNodeId
        )

        formData.append(
          'properties',
          JSON.stringify(
            properties
          )
        )

        const response =
          await fetch(
            '/api/resources',
            {
              method:
                'POST',

              body:
                formData,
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
              'Failed to upload resource'
          )
        }

        resetPendingUpload()

        await loadResources()
      } catch (error) {
        console.error(
          'Failed to upload resource:',
          error
        )

        const message =
          error instanceof Error
            ? error.message
            : 'Failed to upload resource'

        setError(
          message
        )

        window.alert(
          message
        )
      } finally {
        setUploading(
          false
        )
      }
    }

  /*
   * ---------------------------------------------------------
   * DELETE
   * ---------------------------------------------------------
   */

  const handleDelete =
    async (
      resource:
        StoredResearchResource
    ) => {
      const confirmed =
        window.confirm(
          `Delete "${resource.name}"?`
        )

      if (!confirmed) {
        return
      }

      setDeletingId(
        resource.id
      )

      setError(null)

      try {
        const response =
          await fetch(
            `/api/resources/${encodeURIComponent(
              resource.id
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
              `Failed to delete resource: HTTP ${response.status}`
          )
        }

        await loadResources()
      } catch (error) {
        console.error(
          'Failed to delete resource:',
          error
        )

        const message =
          error instanceof Error
            ? error.message
            : 'Failed to delete resource'

        setError(
          message
        )

        window.alert(
          message
        )
      } finally {
        setDeletingId(
          null
        )
      }
    }

  if (!node) {
    return (
      <div className="
        h-full
        flex
        items-center
        justify-center
        text-slate-500
      ">
        Select a research node
      </div>
    )
  }

  return (
    <div className="
      h-full
      flex
      flex-col
    ">

      {/* Workspace header */}
      <div className="
        shrink-0
        border-b
        border-slate-200
        dark:border-white/10
        bg-white/50
        dark:bg-white/[0.015]
      ">

        <div className="
          px-4
          sm:px-6
          py-4
        ">

          <div className="
            flex
            items-center
            justify-between
            gap-4
          ">

            <div className="
              min-w-0
            ">

              <div className="
                text-xs
                text-slate-400
                mb-1
              ">
                Research Workspace
              </div>

              <h1 className="
                text-xl
                sm:text-2xl
                font-semibold
                truncate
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
                p-2
                rounded-lg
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
          px-4
          sm:px-6
          pb-3
          flex
          items-center
          justify-between
          gap-3
        ">

          <div className="
            flex
            items-center
            gap-2
          ">

            <button
              type="button"
              className="
                px-3
                py-1.5
                rounded-lg
                text-sm
                bg-indigo-500/10
                text-indigo-500
              "
            >
              All
            </button>

            <button
              type="button"
              className="
                px-3
                py-1.5
                rounded-lg
                text-sm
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
                px-3
                py-1.5
                rounded-lg
                text-sm
                text-slate-500
                hover:bg-slate-100
                dark:hover:bg-white/5
              "
            >
              Reports
            </button>

          </div>

          <div className="
            flex
            items-center
            gap-1
          ">

            <input
              ref={
                fileInputRef
              }
              type="file"
              accept=".txt,text/plain"
              className="hidden"
              disabled={
                uploading ||
                schemaLoading
              }
              onChange={
                handleFileSelect
              }
            />

            <button
              type="button"
              disabled={
                uploading ||
                schemaLoading
              }
              onClick={() =>
                fileInputRef.current?.click()
              }
              className="
                cursor-pointer
                flex
                items-center
                gap-2
                px-3
                py-1.5
                rounded-lg
                bg-indigo-500
                text-white
                text-sm
                hover:bg-indigo-400
                disabled:opacity-50
                disabled:cursor-not-allowed
              "
            >
              {schemaLoading ? (
                <Loader2
                  size={16}
                  className="
                    animate-spin
                  "
                />
              ) : (
                <Upload
                  size={16}
                />
              )}

              <span className="
                hidden
                sm:inline
              ">
                {schemaLoading
                  ? 'Loading schema...'
                  : 'Add resource'}
              </span>
            </button>

            <button
              type="button"
              className="
                p-2
                rounded-lg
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
                p-2
                rounded-lg
                bg-slate-100
                dark:bg-white/10
              "
            >
              <Grid3X3
                size={17}
              />
            </button>

            <button
              type="button"
              className="
                p-2
                rounded-lg
                hover:bg-slate-100
                dark:hover:bg-white/10
              "
            >
              <List
                size={17}
              />
            </button>

          </div>

        </div>

      </div>

      {/* Resources */}
      <div className="
        flex-1
        overflow-y-auto
        p-4
        sm:p-6
      ">

        {error && (
          <div className="
            mb-4
            rounded-lg
            border
            border-red-500/20
            bg-red-500/10
            px-4
            py-3
            text-sm
            text-red-400
          ">
            {error}
          </div>
        )}

        {loading ? (

          <div className="
            min-h-[300px]
            flex
            items-center
            justify-center
            text-slate-400
          ">
            <Loader2
              size={28}
              className="
                animate-spin
              "
            />
          </div>

        ) : resources.length ===
          0 ? (

          <div className="
            min-h-[300px]
            flex
            flex-col
            items-center
            justify-center
            rounded-xl
            border
            border-dashed
            border-slate-300
            dark:border-white/10
            text-slate-400
          ">

            <Database
              size={42}
              strokeWidth={
                1.2
              }
            />

            <div className="
              mt-3
              text-sm
              font-medium
            ">
              No resources
            </div>

            <div className="
              mt-1
              text-xs
            ">
              Add a .txt file to
              this research node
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

            {resources.map(
              (resource) => {
                const type =
                  getResourceType(
                    resource.mimeType
                  )

                return (
                  <div
                    key={
                      resource.id
                    }
                    onClick={() =>
                      setSelectedResource(
                        resource
                      )
                    }
                    className="
                      cursor-pointer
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

                    <div className="
                      aspect-[4/3]
                      bg-slate-100
                      dark:bg-[#111522]
                      flex
                      items-center
                      justify-center
                      text-slate-400
                      relative
                    ">

                      {type ===
                      'chart' ? (

                        <div className="
                          flex
                          flex-col
                          items-center
                          gap-2
                        ">
                          <ImageIcon
                            size={34}
                            strokeWidth={
                              1.2
                            }
                          />

                          <span className="
                            text-xs
                          ">
                            IMAGE
                          </span>
                        </div>

                      ) : (

                        <ResourceIcon
                          type={
                            type
                          }
                        />

                      )}

                      <a
                        href={
                          `/api/resources/${encodeURIComponent(
                            resource.id
                          )}/content`
                        }
                        onClick={(
                          event
                        ) =>
                          event.stopPropagation()
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="
                          absolute
                          top-2
                          left-2
                          opacity-0
                          group-hover:opacity-100
                          p-2
                          rounded-lg
                          bg-black/50
                          text-white
                          hover:bg-indigo-500
                          transition-opacity
                        "
                        title="Open resource"
                      >
                        <ExternalLink
                          size={15}
                        />
                      </a>

                      <button
                        type="button"
                        disabled={
                          deletingId ===
                          resource.id
                        }
                        onClick={(
                          event
                        ) => {
                          event.stopPropagation()

                          void handleDelete(
                            resource
                          )
                        }}
                        className="
                          absolute
                          top-2
                          right-2
                          opacity-0
                          group-hover:opacity-100
                          p-2
                          rounded-lg
                          bg-black/50
                          text-white
                          hover:bg-red-500
                          transition-opacity
                          disabled:opacity-50
                        "
                        title="Delete resource"
                      >
                        {deletingId ===
                        resource.id ? (
                          <Loader2
                            size={15}
                            className="
                              animate-spin
                            "
                          />
                        ) : (
                          <Trash2
                            size={15}
                          />
                        )}
                      </button>

                    </div>

                    <div className="
                      p-3
                    ">

                      <div className="
                        font-medium
                        text-sm
                        truncate
                      ">
                        {
                          resource.name
                        }
                      </div>

                      <div className="
                        mt-1
                        flex
                        items-center
                        gap-2
                        text-xs
                        text-slate-400
                      ">
                        <span>
                          {formatSize(
                            resource.size
                          )}
                        </span>

                        <span>
                          ·
                        </span>

                        <span className="
                          uppercase
                        ">
                          {
                            resource.type
                          }
                        </span>
                      </div>

                    </div>

                  </div>
                )
              }
            )}

          </div>

        )}

      </div>

      {/* RESOURCE DETAILS */}
      {selectedResource && (
        <ResourceDetailsModal
          resource={
            selectedResource
          }
          deleting={
            deletingId ===
            selectedResource.id
          }
          onClose={() =>
            setSelectedResource(
              null
            )
          }
          onDelete={(
            resource
          ) =>
            void handleDelete(
              resource
            )
          }
          onUpdated={(
            updated
          ) => {
            setSelectedResource(
              updated
            )

            setResources(
              (current) =>
                current.map(
                  (resource) =>
                    resource.id ===
                    updated.id
                      ? updated
                      : resource
                )
            )
          }}
        />
      )}

      {/* PROPERTY DIALOG */}
      {pendingFile && (
        <div className="
          fixed
          inset-0
          z-50
          flex
          items-center
          justify-center
          bg-black/60
          p-4
          backdrop-blur-sm
        ">

          <div className="
            w-full
            max-w-lg
            max-h-[90vh]
            overflow-y-auto
            rounded-2xl
            border
            border-slate-200
            dark:border-white/10
            bg-white
            dark:bg-[#121622]
            shadow-2xl
          ">

            <div className="
              flex
              items-start
              justify-between
              gap-4
              border-b
              border-slate-200
              dark:border-white/10
              px-5
              py-4
            ">

              <div className="
                min-w-0
              ">
                <div className="
                  text-sm
                  font-semibold
                ">
                  Resource properties
                </div>

                <div className="
                  mt-1
                  truncate
                  text-xs
                  text-slate-500
                ">
                  {pendingFile.name}
                </div>
              </div>

              <button
                type="button"
                disabled={
                  uploading
                }
                onClick={
                  resetPendingUpload
                }
                className="
                  shrink-0
                  rounded-lg
                  p-2
                  text-slate-500
                  hover:bg-slate-100
                  dark:hover:bg-white/10
                "
              >
                <X
                  size={18}
                />
              </button>

            </div>

            <div className="
              px-5
              py-5
            ">

              <ResourcePropertyEditor
                definitions={
                  propertyDefinitions
                }
                values={
                  propertyValues
                }
                onChange={
                  handlePropertyChange
                }
              />

            </div>

            <div className="
              flex
              items-center
              justify-end
              gap-2
              border-t
              border-slate-200
              dark:border-white/10
              px-5
              py-4
            ">

              <button
                type="button"
                disabled={
                  uploading
                }
                onClick={
                  resetPendingUpload
                }
                className="
                  rounded-lg
                  px-4
                  py-2
                  text-sm
                  text-slate-500
                  hover:bg-slate-100
                  dark:hover:bg-white/10
                  disabled:opacity-50
                "
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={
                  uploading
                }
                onClick={() =>
                  void handleUpload()
                }
                className="
                  flex
                  items-center
                  gap-2
                  rounded-lg
                  bg-indigo-500
                  px-4
                  py-2
                  text-sm
                  text-white
                  hover:bg-indigo-400
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                {uploading ? (
                  <>
                    <Loader2
                      size={16}
                      className="
                        animate-spin
                      "
                    />

                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload
                      size={16}
                    />

                    Upload
                  </>
                )}
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  )
}
