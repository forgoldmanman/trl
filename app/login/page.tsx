import {
  signIn,
} from '@/auth'

export default function LoginPage() {
  return (
    <main className="
      min-h-screen
      flex
      items-center
      justify-center
      bg-slate-950
      text-white
      p-6
    ">
      <div className="
        w-full
        max-w-sm
        rounded-2xl
        border
        border-white/10
        bg-white/5
        p-6
        shadow-2xl
      ">
        <div className="
          text-xs
          uppercase
          tracking-widest
          text-indigo-400
        ">
          Trading Research Lab
        </div>

        <h1 className="
          mt-2
          text-2xl
          font-semibold
        ">
          Sign in
        </h1>

        <p className="
          mt-2
          text-sm
          text-slate-400
        ">
          Continue with your Google account.
        </p>

        <form
          className="
            mt-6
          "
          action={async () => {
            'use server'

            await signIn(
              'google',
              {
                redirectTo:
                  '/',
              }
            )
          }}
        >
          <button
            type="submit"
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
            "
          >
            Continue with Google
          </button>
        </form>
      </div>
    </main>
  )
}
