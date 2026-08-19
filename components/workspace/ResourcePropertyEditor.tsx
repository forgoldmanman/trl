'use client'

import type {
  ResourcePropertyDefinition,
  ResourcePropertyValue,
} from '@/lib/resource-bus/properties'

interface Props {
  definitions: Record<
    string,
    ResourcePropertyDefinition
  >

  values: Record<
    string,
    ResourcePropertyValue
  >

  onChange: (
    name: string,
    value: ResourcePropertyValue
  ) => void
}

export function ResourcePropertyEditor({
  definitions,
  values,
  onChange,
}: Props) {
  const entries =
    Object.values(definitions)

  if (entries.length === 0) {
    return null
  }

  return (
    <div className="space-y-4">

      <div>
        <div className="
          text-xs
          uppercase
          tracking-wider
          text-gray-500
        ">
          Resource Properties
        </div>

        <div className="
          mt-1
          text-xs
          text-slate-500
        ">
          Properties describe the resource
          and are validated by its schema.
        </div>
      </div>

      {entries.map(
        (definition) => {
          const value =
            values[
              definition.name
            ]

          return (
            <div
              key={definition.name}
            >

              <label className="
                block
                text-xs
                uppercase
                tracking-wider
                text-gray-500
                mb-2
              ">
                {definition.name}

                {definition.required && (
                  <span className="
                    ml-1
                    text-red-400
                  ">
                    *
                  </span>
                )}
              </label>

              {definition.type ===
                'boolean' ? (

                <label className="
                  flex
                  items-center
                  gap-2
                  text-sm
                ">
                  <input
                    type="checkbox"
                    checked={
                      value === true
                    }
                    onChange={(
                      event
                    ) =>
                      onChange(
                        definition.name,
                        event.target
                          .checked
                      )
                    }
                    className="
                      rounded
                      border-white/20
                      bg-white/5
                    "
                  />

                  <span>
                    {value === true
                      ? 'true'
                      : 'false'}
                  </span>
                </label>

              ) : definition.type ===
                'enum' ? (

                <select
                  value={
                    typeof value ===
                    'string'
                      ? value
                      : ''
                  }
                  onChange={(
                    event
                  ) =>
                    onChange(
                      definition.name,
                      event.target
                        .value
                    )
                  }
                  className="
                    w-full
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
                >
                  <option value="">
                    Select...
                  </option>

                  {(
                    definition.values ||
                    []
                  ).map(
                    (option) => (
                      <option
                        key={option}
                        value={option}
                      >
                        {option}
                      </option>
                    )
                  )}
                </select>

              ) : (

                <input
                  type={
                    definition.type ===
                    'number'
                      ? 'number'
                      : 'text'
                  }
                  value={
                    value === undefined
                      ? ''
                      : String(value)
                  }
                  onChange={(
                    event
                  ) => {
                    const raw =
                      event.target.value

                    if (
                      definition.type ===
                      'number'
                    ) {
                      if (
                        raw === ''
                      ) {
                        return
                      }

                      onChange(
                        definition.name,
                        Number(raw)
                      )

                      return
                    }

                    onChange(
                      definition.name,
                      raw
                    )
                  }}
                  placeholder={
                    definition.type ===
                    'number'
                      ? 'Number...'
                      : 'Value...'
                  }
                  className="
                    w-full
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

            </div>
          )
        }
      )}

    </div>
  )
}
