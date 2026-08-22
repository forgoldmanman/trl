'use client'

import {
  FormEvent,
  useState,
} from 'react'

import Link from 'next/link'

interface Props {
  token: string
}

export function ResetPasswordForm({
  token,
}: Props) {
  const [
    password,
    setPassword,
  ] = useState('')

  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState('')

  const [
    loading,
    setLoading,
  ] = useState(false)

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(null)

  const [
    success,
    setSuccess,
  ] = useState(false)

  const submit =
    async (
      event:
        FormEvent<HTMLFormElement>
    ) => {
      event.preventDefault()

      setError(
        null
      )

      if (!token) {
        setError(
          'Invalid or expired reset link'
        )

        return
      }

      if (
        password !==
        confirmPassword
      ) {
        setError(
          'Passwords do not match'
        )

        return
      }

      setLoading(
        true
      )

      try {
        const response =
          await fetch(
            '/api/password-reset/confirm',
            {
              method:
                'POST',

              headers: {
                'Content-Type':
                  'application/json',
              },

              body:
                JSON.stringify({
                  token,
                  password,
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
              'Password reset failed'
          )
        }

        setSuccess(
          true
        )
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : 'Password reset failed'
        )
      } finally {
        setLoading(
          false
        )
      }
    }

  return (
    <main
      className="
        min-h-screen
        flex
        items-center
        justify-center
        bg-slate-950
        p-6
        text-white
      "
    >
      <div
        className="
          w-full
          max-w-sm
          rounded-2xl
          border
          border-white/10
          bg-white/5
          p-6
          shadow-2xl
        "
      >
        <div
          className="
            text-xs
            uppercase
            tracking-widest
            text-indigo-400
          "
        >
          Trading Research Lab
        </div>

        <h1
          className="
            mt-2
            text-2xl
            font-semibold
          "
        >
          New password
        </h1>

        {success ? (
          <>
            <p
              className="
                mt-4
                text-sm
                leading-6
                text-slate-400
              "
            >
              Your password has been
              updated successfully.
            </p>

            <Link
              href="/login"
              className="
                mt-6
                block
                rounded-xl
                bg-indigo-500
                px-4
                py-3
                text-center
                text-sm
                font-medium
                text-white
                hover:bg-indigo-400
              "
            >
              Sign in
            </Link>
          </>
        ) : (
          <form
            onSubmit={
              submit
            }
            className="
              mt-6
              space-y-4
            "
          >
            <input
              type="password"
              value={password}
              onChange={(
                event
              ) =>
                setPassword(
                  event.target.value
                )
              }
              placeholder="New password"
              autoComplete="new-password"
              required
              minLength={10}
              maxLength={128}
              className="
                w-full
                rounded-xl
                border
                border-white/10
                bg-white/5
                px-4
                py-3
                text-sm
                text-white
                outline-none
                placeholder:text-slate-500
                focus:border-indigo-500
              "
            />

            <input
              type="password"
              value={
                confirmPassword
              }
              onChange={(
                event
              ) =>
                setConfirmPassword(
                  event.target.value
                )
              }
              placeholder="Confirm new password"
              autoComplete="new-password"
              required
              minLength={10}
              maxLength={128}
              className="
                w-full
                rounded-xl
                border
                border-white/10
                bg-white/5
                px-4
                py-3
                text-sm
                text-white
                outline-none
                placeholder:text-slate-500
                focus:border-indigo-500
              "
            />

            {error && (
              <div
                className="
                  rounded-xl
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

            <button
              type="submit"
              disabled={
                loading
              }
              className="
                w-full
                rounded-xl
                bg-indigo-500
                px-4
                py-3
                text-sm
                font-medium
                text-white
                hover:bg-indigo-400
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {loading
                ? 'Updating...'
                : 'Set new password'}
            </button>
          </form>
        )}
      </div>
    </main>
  )
}
