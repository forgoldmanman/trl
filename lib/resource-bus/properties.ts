export type ResourcePropertyType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'enum'

export type ResourcePropertyValue =
  | string
  | number
  | boolean

export interface ResourcePropertyDefinition {
  name: string
  type: ResourcePropertyType
  values?: string[]
  required?: boolean
}

export interface ResourceProperty {
  name: string
  value: ResourcePropertyValue
}
