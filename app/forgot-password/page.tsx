'use client'

import {
  FormEvent,
  useState,
} from 'react'

import Link from 'next/link'

export default function ForgotPasswordPage() {
  const [
    email,
    setEmail,
  ] = useState('')

  const [
    loading,
    setLoading,
  ] = useState(false)

  const [
    submitted,
    setSubmitted,
  ] = useState(false)

  const submit =
    async (
      event:
        FormEvent<HTMLFormElement>
    ) => {
      event.preventDefault()

      setLoading(
        true
      )

      try {
        await fetch(
          '/api/password-reset/request',
          {
            method:
              'POST',

            headers: {
              'Content-Type':
                'application/json',
            },

            body:
              JSON.stringify({
                email,
              }),
          }
        )
      } finally {
        /*
         * Always show the same
         * result. Do not reveal
         * account existence.
         */
        setSubmitted(
          true
        )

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
          Reset password
        </h1>

        {submitted ? (
          <>
            <p
              className="
                mt-4
                text-sm
                leading-6
                text-slate-400
              "
            >
              If this account is eligible,
              password reset instructions
              have been created.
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
          </>
        ) : (
          <>
            <p
              className="
                mt-2
                text-sm
                text-slate-400
              "
            >
              Enter the email associated
              with your TRL account.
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
                  ? 'Requesting...'
                  : 'Reset password'}
              </button>
            </form>

            <div
              className="
                mt-5
                text-center
              "
            >
              <Link
                href="/login"
                className="
                  text-sm
                  text-slate-500
                  hover:text-slate-300
                "
              >
                Back to sign in
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
