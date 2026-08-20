export type TrlUserRole =
  | 'owner'
  | 'user'
  | 'viewer'

export type TrlUserStatus =
  | 'active'
  | 'disabled'

export interface TrlUser {
  id: string

  email: string
  name: string | null
  image: string | null

  provider: 'google'

  providerUserId:
    string | null

  role:
    TrlUserRole

  status:
    TrlUserStatus

  createdAt: string
  updatedAt: string
}
