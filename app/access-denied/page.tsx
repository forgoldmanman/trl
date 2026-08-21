import {
  ShieldAlert,
} from 'lucide-react'

import {
  signOut,
} from '@/auth'

export default function AccessDeniedPage() {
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
          bg-white/[0.04]
          p-7
          shadow-2xl
        "
      >
        <div
          className="
            flex
            items-center
            gap-3
          "
        >
          <div
            className="
              flex
              h-11
              w-11
              items-center
              justify-center
              rounded-xl
              bg-amber-500/10
              text-amber-400
            "
          >
            <ShieldAlert
              size={22}
            />
          </div>

          <div>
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
                mt-1
                text-xl
                font-semibold
              "
            >
              Доступ не надано
            </h1>
          </div>
        </div>

        <p
          className="
            mt-5
            text-sm
            leading-6
            text-slate-300
          "
        >
          Не вдалося надати доступ
          до Trading Research Lab
          для цього Google-акаунта.
        </p>

        <p
          className="
            mt-3
            text-sm
            leading-6
            text-slate-400
          "
        >
          Якщо ви очікували доступ,
          зверніться до адміністратора
          TRL.
        </p>

        <form
          className="mt-6"
          action={async () => {
            'use server'

            await signOut({
              redirectTo:
                '/login',
            })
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
            Увійти іншим Google-акаунтом
          </button>
        </form>
      </div>
    </main>
  )
}
