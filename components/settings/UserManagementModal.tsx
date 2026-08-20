'use client'

import {
  useCallback,
  useEffect,
  useState,
} from 'react'

import {
  Loader2,
  Plus,
  Trash2,
  X,
  Users,
} from 'lucide-react'

interface TrlUser {
  id: string

  email: string
  name: string | null
  image: string | null

  role:
    | 'owner'
    | 'user'
    | 'viewer'

  status:
    | 'active'
    | 'disabled'

  providerUserId:
    string | null

  createdAt: string
  updatedAt: string
}

interface Props {
  currentUserEmail:
    string | null

  onClose:
    () => void
}

export function UserManagementModal({
  currentUserEmail,
  onClose,
}: Props) {
  const [
    users,
    setUsers,
  ] = useState<TrlUser[]>([])

  const [
    loading,
    setLoading,
  ] = useState(true)

  const [
    saving,
    setSaving,
  ] = useState(false)

  const [
    deletingId,
    setDeletingId,
  ] = useState<
    string | null
  >(null)

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(null)

  const [
    email,
    setEmail,
  ] = useState('')

  const [
    role,
    setRole,
  ] = useState<
    'owner' |
    'user' |
    'viewer'
  >('user')

  const [
    status,
    setStatus,
  ] = useState<
    'active' |
    'disabled'
  >('active')

  const loadUsers =
    useCallback(
      async () => {
        setLoading(true)
        setError(null)

        try {
          const response =
            await fetch(
              '/api/users',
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
                `Failed to load users: HTTP ${response.status}`
            )
          }

          setUsers(
            result
          )
        } catch (error) {
          setError(
            error instanceof Error
              ? error.message
              : 'Failed to load users'
          )
        } finally {
          setLoading(false)
        }
      },
      []
    )

  useEffect(() => {
    void loadUsers()
  }, [loadUsers])

  const createUser =
    async () => {
      const normalized =
        email
          .trim()
          .toLowerCase()

      if (!normalized) {
        return
      }

      setSaving(true)
      setError(null)

      try {
        const response =
          await fetch(
            '/api/users',
            {
              method:
                'POST',

              headers: {
                'Content-Type':
                  'application/json',
              },

              body:
                JSON.stringify({
                  email:
                    normalized,

                  role,
                  status,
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
              `Failed to create user: HTTP ${response.status}`
          )
        }

        setEmail('')
        setRole('user')
        setStatus('active')

        await loadUsers()
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : 'Failed to create user'
        )
      } finally {
        setSaving(false)
      }
    }

  const updateUser =
    async (
      id: string,
      patch: {
        role?:
          TrlUser['role']

        status?:
          TrlUser['status']
      }
    ) => {
      setError(null)

      try {
        const response =
          await fetch(
            `/api/users/${encodeURIComponent(
              id
            )}`,
            {
              method:
                'PATCH',

              headers: {
                'Content-Type':
                  'application/json',
              },

              body:
                JSON.stringify(
                  patch
                ),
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
              `Failed to update user: HTTP ${response.status}`
          )
        }

        setUsers(
          (current) =>
            current.map(
              (user) =>
                user.id === id
                  ? result
                  : user
            )
        )
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : 'Failed to update user'
        )

        await loadUsers()
      }
    }

  const deleteUser =
    async (
      user: TrlUser
    ) => {
      const confirmed =
        window.confirm(
          `Видалити доступ для ${user.email}?`
        )

      if (!confirmed) {
        return
      }

      setDeletingId(
        user.id
      )

      setError(null)

      try {
        const response =
          await fetch(
            `/api/users/${encodeURIComponent(
              user.id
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
              `Failed to delete user: HTTP ${response.status}`
          )
        }

        await loadUsers()
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : 'Failed to delete user'
        )
      } finally {
        setDeletingId(
          null
        )
      }
    }

  return (
    <div
      className="
        fixed
        inset-0
        z-[100]
        flex
        items-center
        justify-center
        bg-black/60
        p-4
        backdrop-blur-sm
      "
    >
      <div
        className="
          flex
          max-h-[90vh]
          w-full
          max-w-4xl
          flex-col
          overflow-hidden
          rounded-2xl
          border
          border-slate-200
          bg-white
          shadow-2xl
          dark:border-white/10
          dark:bg-[#121622]
        "
      >
        <div
          className="
            flex
            items-center
            justify-between
            border-b
            border-slate-200
            px-5
            py-4
            dark:border-white/10
          "
        >
          <div
            className="
              flex
              items-center
              gap-3
            "
          >
            <Users
              size={20}
              className="
                text-indigo-500
              "
            />

            <div>
              <div
                className="
                  font-semibold
                "
              >
                Користувачі TRL
              </div>

              <div
                className="
                  text-xs
                  text-slate-500
                "
              >
                Google SSO allowlist та ролі
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="
              rounded-lg
              p-2
              text-slate-400
              hover:bg-slate-100
              dark:hover:bg-white/10
            "
          >
            <X size={18} />
          </button>
        </div>

        <div
          className="
            flex-1
            overflow-y-auto
            p-5
          "
        >
          {error && (
            <div
              className="
                mb-4
                rounded-lg
                border
                border-red-500/20
                bg-red-500/10
                px-4
                py-3
                text-sm
                text-red-400
              "
            >
              {error}
            </div>
          )}

          <div
            className="
              mb-6
              rounded-xl
              border
              border-slate-200
              p-4
              dark:border-white/10
            "
          >
            <div
              className="
                mb-3
                text-sm
                font-semibold
              "
            >
              Додати користувача
            </div>

            <div
              className="
                grid
                gap-3
                md:grid-cols-[1fr_150px_150px_auto]
              "
            >
              <input
                value={email}
                onChange={(
                  event
                ) =>
                  setEmail(
                    event.target.value
                  )
                }
                placeholder="user@gmail.com"
                className="
                  rounded-lg
                  border
                  border-slate-200
                  bg-transparent
                  px-3
                  py-2
                  text-sm
                  text-slate-900
                  placeholder:text-slate-400
                  dark:text-slate-100
                  dark:placeholder:text-slate-500
                  outline-none
                  focus:border-indigo-500
                  dark:border-white/10
                "
              />

              <select
                value={role}
                onChange={(
                  event
                ) =>
                  setRole(
                    event.target
                      .value as
                      typeof role
                  )
                }
                className="
                  rounded-lg
                  border
                  border-slate-200
                  bg-white
                  px-3
                  py-2
                  text-sm
                  text-slate-900
                  dark:border-white/10
                  dark:bg-[#121622]
                  dark:text-slate-100
                "
              >
                <option value="owner">
                  Owner
                </option>

                <option value="user">
                  User
                </option>

                <option value="viewer">
                  Viewer
                </option>
              </select>

              <select
                value={status}
                onChange={(
                  event
                ) =>
                  setStatus(
                    event.target
                      .value as
                      typeof status
                  )
                }
                className="
                  rounded-lg
                  border
                  border-slate-200
                  bg-white
                  px-3
                  py-2
                  text-sm
                  text-slate-900
                  dark:border-white/10
                  dark:bg-[#121622]
                  dark:text-slate-100
                "
              >
                <option value="active">
                  Active
                </option>

                <option value="disabled">
                  Disabled
                </option>
              </select>

              <button
                type="button"
                disabled={
                  saving ||
                  !email.trim()
                }
                onClick={() =>
                  void createUser()
                }
                className="
                  flex
                  items-center
                  justify-center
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
                {saving ? (
                  <Loader2
                    size={16}
                    className="
                      animate-spin
                    "
                  />
                ) : (
                  <Plus
                    size={16}
                  />
                )}

                Додати
              </button>
            </div>
          </div>

          {loading ? (
            <div
              className="
                flex
                min-h-[220px]
                items-center
                justify-center
              "
            >
              <Loader2
                size={28}
                className="
                  animate-spin
                  text-slate-400
                "
              />
            </div>
          ) : (
            <div
              className="
                space-y-2
              "
            >
              {users.map(
                (user) => {
                  const isSelf =
                    user.email ===
                    currentUserEmail
                      ?.trim()
                      .toLowerCase()

                  return (
                    <div
                      key={user.id}
                      className="
                        grid
                        items-center
                        gap-3
                        rounded-xl
                        border
                        border-slate-200
                        p-3
                        md:grid-cols-[1fr_150px_150px_44px]
                        dark:border-white/10
                      "
                    >
                      <div
                        className="
                          flex
                          min-w-0
                          items-center
                          gap-3
                        "
                      >
                        {user.image ? (
                          <img
                            src={
                              user.image
                            }
                            alt={
                              user.email
                            }
                            className="
                              h-9
                              w-9
                              shrink-0
                              rounded-full
                              object-cover
                            "
                          />
                        ) : (
                          <div
                            className="
                              flex
                              h-9
                              w-9
                              shrink-0
                              items-center
                              justify-center
                              rounded-full
                              bg-indigo-500/15
                              text-xs
                              font-semibold
                              text-indigo-400
                            "
                          >
                            {user.email
                              .slice(
                                0,
                                1
                              )
                              .toUpperCase()}
                          </div>
                        )}

                        <div
                          className="
                            min-w-0
                          "
                        >
                          <div
                            className="
                              truncate
                              text-sm
                              font-medium
                            "
                          >
                            {user.name ||
                              user.email}

                            {isSelf && (
                              <span
                                className="
                                  ml-2
                                  text-[10px]
                                  uppercase
                                  text-indigo-400
                                "
                              >
                                Ви
                              </span>
                            )}
                          </div>

                          <div
                            className="
                              truncate
                              text-xs
                              text-slate-500
                            "
                          >
                            {user.email}
                          </div>
                        </div>
                      </div>

                      <select
                        value={
                          user.role
                        }
                        disabled={
                          isSelf
                        }
                        onChange={(
                          event
                        ) =>
                          void updateUser(
                            user.id,
                            {
                              role:
                                event.target
                                  .value as
                                  TrlUser['role'],
                            }
                          )
                        }
                        className="
                          rounded-lg
                          border
                          border-slate-200
                          bg-white
                          px-3
                          py-2
                          text-sm
                          text-slate-900
                          disabled:cursor-not-allowed
                          disabled:opacity-50
                          dark:border-white/10
                          dark:bg-[#121622]
                          dark:text-slate-100
                        "
                      >
                        <option value="owner">
                          Owner
                        </option>

                        <option value="user">
                          User
                        </option>

                        <option value="viewer">
                          Viewer
                        </option>
                      </select>

                      <select
                        value={
                          user.status
                        }
                        disabled={
                          isSelf
                        }
                        onChange={(
                          event
                        ) =>
                          void updateUser(
                            user.id,
                            {
                              status:
                                event.target
                                  .value as
                                  TrlUser['status'],
                            }
                          )
                        }
                        className="
                          rounded-lg
                          border
                          border-slate-200
                          bg-white
                          px-3
                          py-2
                          text-sm
                          text-slate-900
                          disabled:cursor-not-allowed
                          disabled:opacity-50
                          dark:border-white/10
                          dark:bg-[#121622]
                          dark:text-slate-100
                        "
                      >
                        <option value="active">
                          Active
                        </option>

                        <option value="disabled">
                          Disabled
                        </option>
                      </select>

                      <button
                        type="button"
                        disabled={
                          isSelf ||
                          deletingId ===
                            user.id
                        }
                        onClick={() =>
                          void deleteUser(
                            user
                          )
                        }
                        title={
                          isSelf
                            ? 'Власний owner account видаляти не можна'
                            : 'Видалити користувача'
                        }
                        className="
                          flex
                          h-10
                          items-center
                          justify-center
                          rounded-lg
                          text-slate-400
                          hover:bg-red-500/10
                          hover:text-red-400
                          disabled:cursor-not-allowed
                          disabled:opacity-30
                        "
                      >
                        {deletingId ===
                        user.id ? (
                          <Loader2
                            size={16}
                            className="
                              animate-spin
                            "
                          />
                        ) : (
                          <Trash2
                            size={16}
                          />
                        )}
                      </button>
                    </div>
                  )
                }
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
