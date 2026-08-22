export type TrlUserRole =
  | 'owner'
  | 'user'
  | 'viewer'

export type TrlUserStatus =
  | 'pending'
  | 'active'
  | 'disabled'

export type TrlUserProvider =
  | 'google'
  | 'credentials'

/*
 * Server-side user record.
 *
 * IMPORTANT:
 * passwordHash is private data.
 * Never return TrlUser directly
 * from a public API.
 */
export interface TrlUser {
  id: string

  email: string
  name: string | null
  image: string | null

  /*
   * Provider through which this
   * TRL identity was originally
   * registered.
   *
   * Email remains the unique TRL
   * identity key.
   */
  provider:
    TrlUserProvider

  /*
   * Google "sub".
   *
   * Null for credentials users.
   */
  providerUserId:
    string | null

  /*
   * Encoded scrypt password hash.
   *
   * Null for Google-only users.
   *
   * Format:
   * scrypt$N$r$p$salt$hash
   */
  passwordHash:
    string | null

  role:
    TrlUserRole

  status:
    TrlUserStatus

  createdAt: string
  updatedAt: string
}

/*
 * Safe representation that may
 * leave the server boundary.
 */
export interface PublicTrlUser {
  id: string

  email: string
  name: string | null
  image: string | null

  provider:
    TrlUserProvider

  providerUserId:
    string | null

  credentialsEnabled:
    boolean

  role:
    TrlUserRole

  status:
    TrlUserStatus

  createdAt: string
  updatedAt: string
}

export function toPublicTrlUser(
  user: TrlUser
): PublicTrlUser {
  return {
    id:
      user.id,

    email:
      user.email,

    name:
      user.name,

    image:
      user.image,

    provider:
      user.provider,

    providerUserId:
      user.providerUserId,

    credentialsEnabled:
      Boolean(
        user.passwordHash
      ),

    role:
      user.role,

    status:
      user.status,

    createdAt:
      user.createdAt,

    updatedAt:
      user.updatedAt,
  }
}
