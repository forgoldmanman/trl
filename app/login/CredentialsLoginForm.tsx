'use client'

import {
  FormEvent,
  useState,
} from 'react'

import {
  signIn,
} from 'next-auth/react'

export function CredentialsLoginForm() {
  const [
    email,
    setEmail,
  ] = useState('')

  const [
    password,
    setPassword,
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

  const submit =
    async (
      event:
        FormEvent<HTMLFormElement>
    ) => {
      event.preventDefault()

      setError(
        null
      )

      setLoading(
        true
      )

      try {
        const result =
          await signIn(
            'credentials',
            {
              email,
              password,

              redirect:
                false,
            }
          )

        if (
          !result ||
          result.error
        ) {
          setError(
            'Invalid credentials or access is not currently available.'
          )

          return
        }

        /*
         * Hard navigation is
         * intentional here.
         *
         * It gives us a fresh
         * authenticated server render
         * and avoids dev-router/HMR
         * edge cases.
         */
        window.location.assign(
          '/'
        )
      } catch {
        setError(
          'Invalid credentials or access is not currently available.'
        )
      } finally {
        setLoading(
          false
        )
      }
    }

  return (
    <form
      onSubmit={
        submit
      }
      className="
        space-y-4
      "
    >
      <input
        type="email"
        value={email}
        onChange={(
          event
        ) =>
          setEmail(
            event.target.value
          )
        }
        placeholder="Email"
        autoComplete="email"
        required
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
        value={password}
        onChange={(
          event
        ) =>
          setPassword(
            event.target.value
          )
        }
        placeholder="Password"
        autoComplete="current-password"
        required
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

      <div
        className="
          -mt-1
          text-right
        "
      >
        <a
          href="/forgot-password"
          className="
            text-xs
            text-indigo-400
            hover:text-indigo-300
          "
        >
          Forgot password?
        </a>
      </div>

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
          ? 'Signing in...'
          : 'Sign in with password'}
      </button>
    </form>
  )
}
