'use client'

import {
  FormEvent,
  useState,
} from 'react'

import Link from 'next/link'

export default function RegisterPage() {
  const [
    name,
    setName,
  ] = useState('')

  const [
    email,
    setEmail,
  ] = useState('')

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
            '/api/register',
            {
              method:
                'POST',

              headers: {
                'Content-Type':
                  'application/json',
              },

              body:
                JSON.stringify({
                  name,
                  email,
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
              'Registration failed'
          )
        }

        setSuccess(
          true
        )
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : 'Registration failed'
        )
      } finally {
        setLoading(
          false
        )
      }
    }

  if (success) {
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
            max-w-md
            rounded-2xl
            border
            border-white/10
            bg-white/5
            p-7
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
            Registration received
          </h1>

          <p
            className="
              mt-4
              text-sm
              leading-6
              text-slate-400
            "
          >
            Your registration request
            has been accepted.
            Access will become available
            after administrator approval.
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
            Back to sign in
          </Link>
        </div>
      </main>
    )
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
          max-w-md
          rounded-2xl
          border
          border-white/10
          bg-white/5
          p-7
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
          Create account
        </h1>

        <p
          className="
            mt-2
            text-sm
            text-slate-400
          "
        >
          Registration requires
          administrator approval.
        </p>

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
            type="text"
            value={name}
            onChange={(
              event
            ) =>
              setName(
                event.target.value
              )
            }
            placeholder="Name"
            autoComplete="name"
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
            placeholder="Confirm password"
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
              ? 'Registering...'
              : 'Register'}
          </button>
        </form>

        <div
          className="
            mt-5
            text-center
            text-sm
            text-slate-500
          "
        >
          Already registered?{' '}

          <Link
            href="/login"
            className="
              text-indigo-400
              hover:text-indigo-300
            "
          >
            Sign in
          </Link>
        </div>
      </div>
    </main>
  )
}
