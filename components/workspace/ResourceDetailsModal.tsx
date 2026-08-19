'use client'

import {
  useEffect,
  useState,
} from 'react'

import {
  ExternalLink,
  Loader2,
  Pencil,
  Save,
  Trash2,
  X,
} from 'lucide-react'

import {
  ResourcePropertyEditor,
} from './ResourcePropertyEditor'

import {
  CustomPropertyEditor,
} from './CustomPropertyEditor'

import type {
  CustomPropertyEntry,
} from './CustomPropertyEditor'

import type {
  ResearchResource,
} from '@/types/research'

import type {
  ResourceProperty,
  ResourcePropertyDefinition,
  ResourcePropertyValue,
} from '@/lib/resource-bus/properties'

export interface DetailedResource
  extends ResearchResource {
  type: string
}

interface ResourceSchemaResponse {
  type: string

  mimeTypes:
    string[]

  allowCustomProperties:
    boolean

  properties:
    Record<
      string,
      ResourcePropertyDefinition
    >
}

type Tab =
  | 'details'
  | 'content'
  | 'properties'

interface Props {
  resource:
    DetailedResource

  deleting?:
    boolean

  onClose:
    () => void

  onDelete: (
    resource:
      DetailedResource
  ) => void

  onUpdated: (
    resource:
      DetailedResource
  ) => void
}

function formatSize(
  size: number
) {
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

  return `${(
    size /
    1024 /
    1024
  ).toFixed(1)} MB`
}

function createCustomId() {
  return `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 9)}`
}

function inferCustomType(
  value:
    ResourcePropertyValue
): CustomPropertyEntry['type'] {
  if (
    typeof value ===
    'number'
  ) {
    return 'number'
  }

  if (
    typeof value ===
    'boolean'
  ) {
    return 'boolean'
  }

  return 'string'
}

export function ResourceDetailsModal({
  resource,
  deleting = false,
  onClose,
  onDelete,
  onUpdated,
}: Props) {
  const [
    tab,
    setTab,
  ] = useState<Tab>(
    'details'
  )

  const [
    editing,
    setEditing,
  ] = useState(false)

  const [
    loadingSchema,
    setLoadingSchema,
  ] = useState(false)

  const [
    saving,
    setSaving,
  ] = useState(false)

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(null)

  const [
    definitions,
    setDefinitions,
  ] = useState<
    Record<
      string,
      ResourcePropertyDefinition
    >
  >({})

  const [
    allowCustomProperties,
    setAllowCustomProperties,
  ] = useState(false)

  const [
    values,
    setValues,
  ] = useState<
    Record<
      string,
      ResourcePropertyValue
    >
  >({})

  const [
    customValues,
    setCustomValues,
  ] = useState<
    CustomPropertyEntry[]
  >([])

  const [
    content,
    setContent,
  ] = useState('')

  const [
    contentLoading,
    setContentLoading,
  ] = useState(false)

  const [
    contentLoaded,
    setContentLoaded,
  ] = useState(false)

  /*
   * ---------------------------------------------------------
   * INLINE CONTENT
   * ---------------------------------------------------------
   */

  useEffect(() => {
    if (
      tab !== 'content' ||
      contentLoaded
    ) {
      return
    }

    let cancelled =
      false

    const loadContent =
      async () => {
        setContentLoading(
          true
        )

        setError(null)

        try {
          const response =
            await fetch(
              `/api/resources/${encodeURIComponent(
                resource.id
              )}/content`,
              {
                cache:
                  'no-store',
              }
            )

          if (
            !response.ok
          ) {
            throw new Error(
              `Failed to load content: HTTP ${response.status}`
            )
          }

          const text =
            await response.text()

          if (!cancelled) {
            setContent(
              text
            )

            setContentLoaded(
              true
            )
          }
        } catch (error) {
          if (!cancelled) {
            setError(
              error instanceof
                Error
                ? error.message
                : 'Failed to load content'
            )
          }
        } finally {
          if (!cancelled) {
            setContentLoading(
              false
            )
          }
        }
      }

    void loadContent()

    return () => {
      cancelled = true
    }
  }, [
    tab,
    contentLoaded,
    resource.id,
  ])

  /*
   * ---------------------------------------------------------
   * EDIT PROPERTIES
   * ---------------------------------------------------------
   */

  const startEdit =
    async () => {
      setLoadingSchema(true)
      setError(null)

      try {
        const response =
          await fetch(
            `/api/resources/schema?type=${encodeURIComponent(
              resource.type
            )}`,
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
              `Failed to load schema: HTTP ${response.status}`
          )
        }

        const schema =
          result as
            ResourceSchemaResponse

        setDefinitions(
          schema.properties
        )

        setAllowCustomProperties(
          schema.allowCustomProperties
        )

        const initialValues:
          Record<
            string,
            ResourcePropertyValue
          > = {}

        for (
          const definition of
          Object.values(
            schema.properties
          )
        ) {
          const existing =
            resource.properties[
              definition.name
            ]

          if (
            existing !==
            undefined
          ) {
            initialValues[
              definition.name
            ] = existing

            continue
          }

          if (
            definition.type ===
              'enum' &&
            definition.values
              ?.length === 1
          ) {
            initialValues[
              definition.name
            ] =
              definition.values[0]
          }

          if (
            definition.type ===
            'boolean'
          ) {
            initialValues[
              definition.name
            ] = false
          }
        }

        setValues(
          initialValues
        )

        const custom =
          Object.entries(
            resource.properties
          )
            .filter(
              ([name]) =>
                !schema.properties[
                  name
                ]
            )
            .map(
              ([
                name,
                value,
              ]) => ({
                id:
                  createCustomId(),

                name,

                type:
                  inferCustomType(
                    value
                  ),

                value,
              })
            )

        setCustomValues(
          custom
        )

        setEditing(true)
        setTab(
          'properties'
        )
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : 'Failed to load resource schema'
        )
      } finally {
        setLoadingSchema(
          false
        )
      }
    }

  const cancelEdit = () => {
    setEditing(false)
    setError(null)
  }

  const handlePropertyChange =
    (
      name: string,
      value:
        ResourcePropertyValue
    ) => {
      setValues(
        (current) => ({
          ...current,
          [name]:
            value,
        })
      )
    }

  const buildProperties =
    (): ResourceProperty[] => {
      const result:
        ResourceProperty[] = []

      for (
        const definition of
        Object.values(
          definitions
        )
      ) {
        const value =
          values[
            definition.name
          ]

        if (
          value ===
          undefined
        ) {
          continue
        }

        if (
          typeof value ===
            'string' &&
          value.trim() ===
            '' &&
          !definition.required
        ) {
          continue
        }

        result.push({
          name:
            definition.name,

          value,
        })
      }

      for (
        const custom of
        customValues
      ) {
        const name =
          custom.name.trim()

        if (!name) {
          continue
        }

        result.push({
          name,

          value:
            custom.value,
        })
      }

      return result
    }

  const saveProperties =
    async () => {
      setSaving(true)
      setError(null)

      try {
        const properties =
          buildProperties()

        const response =
          await fetch(
            `/api/resources/${encodeURIComponent(
              resource.id
            )}`,
            {
              method:
                'PATCH',

              headers: {
                'Content-Type':
                  'application/json',
              },

              body:
                JSON.stringify({
                  properties,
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
              `Failed to update resource: HTTP ${response.status}`
          )
        }

        onUpdated(
          result as
            DetailedResource
        )

        setEditing(false)
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : 'Failed to update resource'
        )
      } finally {
        setSaving(false)
      }
    }

  return (
    <div
      className="
        fixed
        inset-0
        z-40
        flex
        items-center
        justify-center
        bg-black/60
        p-4
        backdrop-blur-sm
      "
      onClick={
        onClose
      }
    >
      <div
        className="
          flex
          w-full
          max-w-4xl
          max-h-[90vh]
          flex-col
          overflow-hidden
          rounded-2xl
          border
          border-slate-200
          dark:border-white/10
          bg-white
          dark:bg-[#121622]
          shadow-2xl
        "
        onClick={(
          event
        ) =>
          event.stopPropagation()
        }
      >

        {/* HEADER */}
        <div className="
          flex
          shrink-0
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
              text-xs
              uppercase
              tracking-wider
              text-slate-400
            ">
              Resource
            </div>

            <div className="
              mt-1
              truncate
              text-lg
              font-semibold
            ">
              {resource.name}
            </div>
          </div>

          <button
            type="button"
            onClick={
              onClose
            }
            className="
              rounded-lg
              p-2
              text-slate-500
              hover:bg-slate-100
              dark:hover:bg-white/10
            "
          >
            <X size={18} />
          </button>

        </div>

        {/* TABS */}
        <div className="
          flex
          shrink-0
          gap-1
          border-b
          border-slate-200
          dark:border-white/10
          px-5
        ">

          {(
            [
              'details',
              'content',
              'properties',
            ] as Tab[]
          ).map(
            (item) => (
              <button
                key={
                  item
                }
                type="button"
                onClick={() =>
                  setTab(
                    item
                  )
                }
                className={`
                  border-b-2
                  px-3
                  py-3
                  text-sm
                  capitalize
                  ${
                    tab === item
                      ? `
                        border-indigo-500
                        text-indigo-500
                      `
                      : `
                        border-transparent
                        text-slate-500
                        hover:text-slate-700
                        dark:hover:text-slate-300
                      `
                  }
                `}
              >
                {item}
              </button>
            )
          )}

        </div>

        {/* BODY */}
        <div className="
          flex-1
          overflow-y-auto
          px-5
          py-5
        ">

          {error && (
            <div className="
              mb-4
              rounded-lg
              border
              border-red-500/20
              bg-red-500/10
              px-3
              py-2
              text-sm
              text-red-400
            ">
              {error}
            </div>
          )}

          {tab ===
          'details' && (
            <div className="
              grid
              grid-cols-2
              gap-5
            ">

              <div>
                <div className="
                  text-xs
                  uppercase
                  tracking-wider
                  text-slate-400
                ">
                  Type
                </div>

                <div className="
                  mt-1
                  text-sm
                ">
                  {resource.type}
                </div>
              </div>

              <div>
                <div className="
                  text-xs
                  uppercase
                  tracking-wider
                  text-slate-400
                ">
                  Size
                </div>

                <div className="
                  mt-1
                  text-sm
                ">
                  {formatSize(
                    resource.size
                  )}
                </div>
              </div>

              <div>
                <div className="
                  text-xs
                  uppercase
                  tracking-wider
                  text-slate-400
                ">
                  MIME
                </div>

                <div className="
                  mt-1
                  text-sm
                ">
                  {
                    resource.mimeType
                  }
                </div>
              </div>

              <div>
                <div className="
                  text-xs
                  uppercase
                  tracking-wider
                  text-slate-400
                ">
                  Created
                </div>

                <div className="
                  mt-1
                  text-sm
                ">
                  {new Date(
                    resource.createdAt
                  ).toLocaleString()}
                </div>
              </div>

              <div className="
                col-span-2
              ">
                <div className="
                  text-xs
                  uppercase
                  tracking-wider
                  text-slate-400
                ">
                  Resource ID
                </div>

                <div className="
                  mt-1
                  break-all
                  font-mono
                  text-xs
                ">
                  {resource.id}
                </div>
              </div>

            </div>
          )}

          {tab ===
          'content' && (
            <div className="
              min-h-[400px]
            ">

              {contentLoading ? (
                <div className="
                  flex
                  min-h-[400px]
                  items-center
                  justify-center
                ">
                  <Loader2
                    size={28}
                    className="
                      animate-spin
                      text-slate-400
                    "
                  />
                </div>
              ) : (
                <pre className="
                  min-h-[400px]
                  overflow-x-auto
                  whitespace-pre-wrap
                  break-words
                  rounded-xl
                  border
                  border-slate-200
                  dark:border-white/10
                  bg-slate-50
                  dark:bg-black/20
                  p-4
                  font-mono
                  text-sm
                  leading-6
                ">
                  {content}
                </pre>
              )}

            </div>
          )}

          {tab ===
          'properties' && (
            <div className="
              space-y-6
            ">

              {editing ? (
                <>
                  <ResourcePropertyEditor
                    definitions={
                      definitions
                    }
                    values={
                      values
                    }
                    onChange={
                      handlePropertyChange
                    }
                  />

                  {allowCustomProperties && (
                    <CustomPropertyEditor
                      values={
                        customValues
                      }
                      onChange={
                        setCustomValues
                      }
                    />
                  )}
                </>
              ) : (
                <>
                  {Object.keys(
                    resource.properties
                  ).length === 0 ? (
                    <div className="
                      rounded-lg
                      border
                      border-dashed
                      border-slate-200
                      dark:border-white/10
                      px-3
                      py-4
                      text-sm
                      text-slate-400
                    ">
                      No properties
                    </div>
                  ) : (
                    <div className="
                      divide-y
                      divide-slate-200
                      overflow-hidden
                      rounded-lg
                      border
                      border-slate-200
                      dark:divide-white/10
                      dark:border-white/10
                    ">
                      {Object.entries(
                        resource.properties
                      ).map(
                        ([
                          name,
                          value,
                        ]) => (
                          <div
                            key={
                              name
                            }
                            className="
                              grid
                              grid-cols-[180px_1fr]
                              gap-3
                              px-3
                              py-2.5
                              text-sm
                            "
                          >
                            <div className="
                              text-slate-500
                            ">
                              {name}
                            </div>

                            <div className="
                              break-words
                            ">
                              {String(
                                value
                              )}
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  )}
                </>
              )}

            </div>
          )}

        </div>

        {/* FOOTER */}
        <div className="
          flex
          shrink-0
          items-center
          justify-between
          gap-3
          border-t
          border-slate-200
          dark:border-white/10
          px-5
          py-4
        ">

          {editing ? (
            <>
              <button
                type="button"
                disabled={
                  saving
                }
                onClick={
                  cancelEdit
                }
                className="
                  rounded-lg
                  px-4
                  py-2
                  text-sm
                  text-slate-500
                  hover:bg-slate-100
                  dark:hover:bg-white/10
                "
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={
                  saving
                }
                onClick={() =>
                  void saveProperties()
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
                  disabled:opacity-50
                "
              >
                {saving ? (
                  <Loader2
                    size={16}
                    className="
                      animate-spin
                    "
                  />
                ) : (
                  <Save
                    size={16}
                  />
                )}

                {saving
                  ? 'Saving...'
                  : 'Save'}
              </button>
            </>
          ) : (
            <>
              <div className="
                flex
                items-center
                gap-2
              ">

                <button
                  type="button"
                  disabled={
                    deleting
                  }
                  onClick={() =>
                    onDelete(
                      resource
                    )
                  }
                  className="
                    flex
                    items-center
                    gap-2
                    rounded-lg
                    px-3
                    py-2
                    text-sm
                    text-red-500
                    hover:bg-red-500/10
                  "
                >
                  <Trash2
                    size={16}
                  />

                  Delete
                </button>

                <button
                  type="button"
                  disabled={
                    loadingSchema
                  }
                  onClick={() =>
                    void startEdit()
                  }
                  className="
                    flex
                    items-center
                    gap-2
                    rounded-lg
                    px-3
                    py-2
                    text-sm
                    text-slate-500
                    hover:bg-slate-100
                    dark:hover:bg-white/10
                  "
                >
                  {loadingSchema ? (
                    <Loader2
                      size={16}
                      className="
                        animate-spin
                      "
                    />
                  ) : (
                    <Pencil
                      size={16}
                    />
                  )}

                  Edit properties
                </button>

              </div>

              <a
                href={
                  `/api/resources/${encodeURIComponent(
                    resource.id
                  )}/content`
                }
                target="_blank"
                rel="noreferrer"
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
                "
              >
                <ExternalLink
                  size={16}
                />

                Open external
              </a>
            </>
          )}

        </div>

      </div>
    </div>
  )
}
