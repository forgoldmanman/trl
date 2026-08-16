export type ResearchNodeStatus =
  | 'draft'
  | 'active'
  | 'completed'
  | 'rejected'
  | 'archived'

export interface ResearchResource {
  id: string
  nodeId: string

  name: string
  mimeType: string
  size: number

  storageKey: string

  createdAt: string
}

export interface ResearchNode {
  id: string
  parentId: string | null

  title: string
  description: string

  status: ResearchNodeStatus

  objective: string
  hypothesis: string

  tags: string[]

  resources: ResearchResource[]

  createdAt: string
  updatedAt: string
}