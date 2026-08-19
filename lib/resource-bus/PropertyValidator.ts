import type {
  ResourceProperty,
  ResourcePropertyDefinition,
} from './properties'

export class PropertyValidator {
  validate(
    properties: ResourceProperty[],
    definitions: Record<
      string,
      ResourcePropertyDefinition
    >,
    allowCustomProperties = false
  ): void {
    const supplied =
      new Map(
        properties.map(
          (property) => [
            property.name,
            property.value,
          ]
        )
      )

    for (
      const definition of
      Object.values(
        definitions
      )
    ) {
      const value =
        supplied.get(
          definition.name
        )

      if (
        value === undefined
      ) {
        if (
          definition.required
        ) {
          throw new Error(
            `Required property "${definition.name}" is missing`
          )
        }

        continue
      }

      this.validateValue(
        definition,
        value
      )
    }

    const names =
      new Set<string>()

    for (
      const property of
      properties
    ) {
      if (
        names.has(
          property.name
        )
      ) {
        throw new Error(
          `Duplicate property "${property.name}"`
        )
      }

      names.add(
        property.name
      )

      if (
        definitions[
          property.name
        ]
      ) {
        continue
      }

      if (
        !allowCustomProperties
      ) {
        throw new Error(
          `Unknown property "${property.name}"`
        )
      }

      this.validateCustomProperty(
        property
      )
    }
  }

  private validateCustomProperty(
    property: ResourceProperty
  ): void {
    const name =
      property.name.trim()

    if (!name) {
      throw new Error(
        'Custom property name is required'
      )
    }

    if (
      name.length > 100
    ) {
      throw new Error(
        'Custom property name is too long'
      )
    }

    const value =
      property.value

    if (
      typeof value !== 'string' &&
      typeof value !== 'number' &&
      typeof value !== 'boolean'
    ) {
      throw new Error(
        `Invalid value for custom property "${name}"`
      )
    }

    if (
      typeof value ===
        'number' &&
      !Number.isFinite(value)
    ) {
      throw new Error(
        `Custom property "${name}" must be a finite number`
      )
    }
  }

  private validateValue(
    definition:
      ResourcePropertyDefinition,
    value: unknown
  ): void {
    switch (
      definition.type
    ) {
      case 'string':
        if (
          typeof value !==
          'string'
        ) {
          throw new Error(
            `Property "${definition.name}" must be string`
          )
        }
        return

      case 'number':
        if (
          typeof value !==
            'number' ||
          !Number.isFinite(
            value
          )
        ) {
          throw new Error(
            `Property "${definition.name}" must be number`
          )
        }
        return

      case 'boolean':
        if (
          typeof value !==
          'boolean'
        ) {
          throw new Error(
            `Property "${definition.name}" must be boolean`
          )
        }
        return

      case 'enum':
        if (
          typeof value !==
          'string'
        ) {
          throw new Error(
            `Property "${definition.name}" must be string`
          )
        }

        if (
          !definition.values?.includes(
            value
          )
        ) {
          throw new Error(
            `Invalid value "${value}" for property "${definition.name}"`
          )
        }

        return
    }
  }
}
