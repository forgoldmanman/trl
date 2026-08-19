'use client'

import {
  Plus,
  Trash2,
} from 'lucide-react'

import type {
  ResourcePropertyValue,
} from '@/lib/resource-bus/properties'

export type CustomPropertyValueType =
  | 'string'
  | 'number'
  | 'boolean'

export interface CustomPropertyEntry {
  id: string
  name: string

  type:
    CustomPropertyValueType

  value:
    ResourcePropertyValue
}

interface Props {
  values:
    CustomPropertyEntry[]

  onChange: (
    values:
      CustomPropertyEntry[]
  ) => void
}

function createId() {
  return `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 9)}`
}

export function CustomPropertyEditor({
  values,
  onChange,
}: Props) {
  const addProperty = () => {
    onChange([
      ...values,
      {
        id:
          createId(),

        name:
          '',

        type:
          'string',

        value:
          '',
      },
    ])
  }

  const updateEntry = (
    id: string,
    patch:
      Partial<CustomPropertyEntry>
  ) => {
    onChange(
      values.map(
        (entry) =>
          entry.id === id
            ? {
                ...entry,
                ...patch,
              }
            : entry
      )
    )
  }

  const removeEntry = (
    id: string
  ) => {
    onChange(
      values.filter(
        (entry) =>
          entry.id !== id
      )
    )
  }

  const changeType = (
    entry:
      CustomPropertyEntry,
    type:
      CustomPropertyValueType
  ) => {
    let value:
      ResourcePropertyValue

    switch (type) {
      case 'number':
        value = 0
        break

      case 'boolean':
        value = false
        break

      default:
        value = ''
    }

    updateEntry(
      entry.id,
      {
        type,
        value,
      }
    )
  }

  return (
    <div className="
      space-y-3
    ">

      <div className="
        flex
        items-center
        justify-between
        gap-3
      ">

        <div>
          <div className="
            text-xs
            uppercase
            tracking-wider
            text-gray-500
          ">
            Custom Properties
          </div>

          <div className="
            mt-1
            text-xs
            text-slate-500
          ">
            Add arbitrary metadata
            specific to this resource.
          </div>
        </div>

        <button
          type="button"
          onClick={
            addProperty
          }
          className="
            flex
            items-center
            gap-1.5
            rounded-lg
            border
            border-white/10
            px-2.5
            py-1.5
            text-xs
            hover:bg-white/5
          "
        >
          <Plus
            size={14}
          />

          Add property
        </button>

      </div>

      {values.length === 0 ? (
        <div className="
          rounded-lg
          border
          border-dashed
          border-slate-200
          dark:border-white/10
          px-3
          py-4
          text-center
          text-xs
          text-slate-500
        ">
          No custom properties
        </div>
      ) : (
        <div className="
          space-y-2
        ">
          {values.map(
            (entry) => (
              <div
                key={
                  entry.id
                }
                className="
                  grid
                  grid-cols-[1fr_110px_1fr_auto]
                  gap-2
                  items-center
                "
              >

                <input
                  value={
                    entry.name
                  }
                  onChange={(
                    event
                  ) =>
                    updateEntry(
                      entry.id,
                      {
                        name:
                          event.target
                            .value,
                      }
                    )
                  }
                  placeholder="Property name"
                  className="
                    min-w-0
                    rounded-lg
                    border
                    border-white/10
                    bg-white/5
                    px-3
                    py-2
                    text-sm
                    outline-none
                    focus:border-indigo-500
                  "
                />

                <select
                  value={
                    entry.type
                  }
                  onChange={(
                    event
                  ) =>
                    changeType(
                      entry,
                      event.target
                        .value as
                        CustomPropertyValueType
                    )
                  }
                  className="
                    rounded-lg
                    border
                    border-white/10
                    bg-white/5
                    px-2
                    py-2
                    text-sm
                    outline-none
                  "
                >
                  <option value="string">
                    string
                  </option>

                  <option value="number">
                    number
                  </option>

                  <option value="boolean">
                    boolean
                  </option>
                </select>

                {entry.type ===
                'boolean' ? (
                  <select
                    value={
                      entry.value ===
                      true
                        ? 'true'
                        : 'false'
                    }
                    onChange={(
                      event
                    ) =>
                      updateEntry(
                        entry.id,
                        {
                          value:
                            event.target
                              .value ===
                            'true',
                        }
                      )
                    }
                    className="
                      min-w-0
                      rounded-lg
                      border
                      border-white/10
                      bg-white/5
                      px-3
                      py-2
                      text-sm
                      outline-none
                    "
                  >
                    <option value="false">
                      false
                    </option>

                    <option value="true">
                      true
                    </option>
                  </select>
                ) : (
                  <input
                    type={
                      entry.type ===
                      'number'
                        ? 'number'
                        : 'text'
                    }
                    value={
                      String(
                        entry.value
                      )
                    }
                    onChange={(
                      event
                    ) =>
                      updateEntry(
                        entry.id,
                        {
                          value:
                            entry.type ===
                            'number'
                              ? Number(
                                  event.target
                                    .value
                                )
                              : event.target
                                  .value,
                        }
                      )
                    }
                    placeholder="Value"
                    className="
                      min-w-0
                      rounded-lg
                      border
                      border-white/10
                      bg-white/5
                      px-3
                      py-2
                      text-sm
                      outline-none
                      focus:border-indigo-500
                    "
                  />
                )}

                <button
                  type="button"
                  onClick={() =>
                    removeEntry(
                      entry.id
                    )
                  }
                  className="
                    rounded-lg
                    p-2
                    text-slate-500
                    hover:bg-red-500/10
                    hover:text-red-400
                  "
                  title="Remove property"
                >
                  <Trash2
                    size={15}
                  />
                </button>

              </div>
            )
          )}
        </div>
      )}

    </div>
  )
}
