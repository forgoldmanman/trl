'use client'

import {
  useEffect,
  useState,
} from 'react'
import {
  Menu,
  Search,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  FlaskConical,
  Settings,
  X,
} from 'lucide-react'

import { ResearchTree } from '@/components/research-tree/ResearchTree'
import { Workspace } from '@/components/workspace/Workspace'

import {
  RealtimeSync,
} from '@/components/realtime/RealtimeSync'

import {
  useResearchStore,
} from '@/store/researchStore'

import {
  logout,
} from '@/app/actions/auth-actions'

import {
  UserManagementModal,
} from '@/components/settings/UserManagementModal'

interface AppShellProps {
  user: {
    name: string | null
    email: string | null
    image: string | null
    role: string | null
  }
}

export function AppShell({
  user,
}: AppShellProps) {
  const loadNodes =
    useResearchStore(
      (state) =>
        state.loadNodes
    )

  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dark, setDark] = useState(true)

  const [
    usersOpen,
    setUsersOpen,
  ] = useState(false)

  useEffect(() => {
    void loadNodes()
  }, [loadNodes])

  const openMobileTree = () => {
    setMobileOpen(true)
  }

  const closeMobileTree = () => {
    setMobileOpen(false)
  }

  return (
    <div className={dark ? 'dark' : ''}>
      <RealtimeSync />

      {usersOpen && (
        <UserManagementModal
          currentUserEmail={
            user.email
          }
          onClose={() =>
            setUsersOpen(
              false
            )
          }
        />
      )}
      <div
        className="
          min-h-screen
          bg-slate-100
          text-slate-900
          dark:bg-[#080a12]
          dark:text-slate-100
          transition-colors
          duration-300
        "
      >
        {/* ================================================= */}
        {/* HEADER                                            */}
        {/* ================================================= */}

        <header
          className="
            relative
            z-30
            h-16
            border-b
            border-slate-200
            dark:border-white/10
            bg-white/80
            dark:bg-[#0d101a]/85
            backdrop-blur-none
            flex
            items-center
            px-3
            sm:px-5
            gap-3
          "
        >
          {/* Mobile menu */}

          <button
            type="button"
            onClick={openMobileTree}
            aria-label="Відкрити дерево досліджень"
            className="
              lg:hidden
              shrink-0
              p-2.5
              rounded-lg
              text-slate-600
              dark:text-slate-300
              hover:bg-slate-100
              dark:hover:bg-white/10
              active:bg-slate-200
              dark:active:bg-white/15
              touch-manipulation
              select-none
            "
          >
            <Menu size={21} />
          </button>

          {/* Logo */}

          <div className="flex items-center gap-2 min-w-fit">
            <div
              className="
                w-9
                h-9
                rounded-xl
                bg-indigo-600
                flex
                items-center
                justify-center
                shadow-lg
                shadow-indigo-600/20
              "
            >
              <FlaskConical
                size={20}
                className="text-white"
              />
            </div>

            <div className="hidden sm:block">
              <div className="font-semibold tracking-tight">
                Trading Research Lab
              </div>

              <div
                className="
                  text-[10px]
                  uppercase
                  tracking-widest
                  text-slate-400
                "
              >
                Research Workspace
              </div>
            </div>
          </div>

          {/* Search */}

          <div className="flex-1 max-w-xl mx-auto min-w-0">
            <div className="relative">
              <Search
                size={17}
                className="
                  absolute
                  left-3
                  top-1/2
                  -translate-y-1/2
                  text-slate-400
                "
              />

              <input
                type="text"
                placeholder="Пошук об'єктів, стратегій, сесій..."
                className="
                  w-full
                  h-10
                  pl-10
                  pr-4
                  rounded-xl

                  bg-slate-100
                  dark:bg-white/[0.05]

                  border
                  border-transparent
                  dark:border-white/[0.06]

                  focus:outline-none
                  focus:ring-2
                  focus:ring-indigo-500/40

                  text-sm
                "
              />
            </div>
          </div>

          {/* Controls */}

          <div className="flex items-center gap-1 shrink-0">

            {/* Authenticated user */}

            <div className="
              hidden
              md:flex
              items-center
              gap-2
              mr-2
              min-w-0
            ">
              {user.image ? (
                <img
                  src={
                    user.image
                  }
                  alt={
                    user.name ||
                    user.email ||
                    'User'
                  }
                  className="
                    w-8
                    h-8
                    rounded-full
                    object-cover
                    border
                    border-white/10
                  "
                />
              ) : (
                <div className="
                  w-8
                  h-8
                  rounded-full
                  bg-indigo-500/20
                  text-indigo-400
                  flex
                  items-center
                  justify-center
                  text-xs
                  font-semibold
                ">
                  {(
                    user.name ||
                    user.email ||
                    'U'
                  )
                    .slice(0, 1)
                    .toUpperCase()}
                </div>
              )}

              <div className="
                hidden
                xl:block
                min-w-0
                max-w-[180px]
              ">
                <div className="
                  truncate
                  text-xs
                  font-medium
                ">
                  {user.name ||
                    'Google user'}
                </div>

                <div className="
                  truncate
                  text-[10px]
                  text-slate-400
                ">
                  {user.email}
                </div>
              </div>
            </div>

            <form
              action={
                logout
              }
            >
              <button
                type="submit"
                className="
                  hidden
                  sm:block
                  px-3
                  py-2
                  rounded-lg
                  text-xs
                  text-slate-500
                  hover:bg-slate-100
                  dark:hover:bg-white/10
                  dark:text-slate-400
                "
                title="Sign out"
              >
                Sign out
              </button>
            </form>
            <button
              type="button"
              onClick={() => setDark((value) => !value)}
              className="
                p-2.5
                rounded-lg
                hover:bg-slate-100
                dark:hover:bg-white/10
                active:scale-95
                transition-transform
              "
              title="Змінити тему"
            >
              {dark ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            {user.role ===
              'owner' && (
              <button
                type="button"
                onClick={() =>
                  setUsersOpen(
                    true
                  )
                }
                className="
                  hidden
                  sm:block
                  p-2.5
                  rounded-lg
                  hover:bg-slate-100
                  dark:hover:bg-white/10
                "
                title="Користувачі TRL"
              >
                <Settings
                  size={19}
                />
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                setSidebarOpen((value) => !value)
              }
              className="
                hidden
                lg:block
                p-2.5
                rounded-lg
                hover:bg-slate-100
                dark:hover:bg-white/10
              "
              title="Sidebar"
              aria-label="Перемкнути sidebar"
            >
              {sidebarOpen ? (
                <PanelLeftClose size={19} />
              ) : (
                <PanelLeftOpen size={19} />
              )}
            </button>
          </div>
        </header>

        {/* ================================================= */}
        {/* BODY                                              */}
        {/* ================================================= */}

        <div className="flex h-[calc(100vh-64px)]">
          {/* ================================================= */}
          {/* DESKTOP SIDEBAR                                  */}
          {/* ================================================= */}

          <aside
            className={`
              hidden
              lg:block
              shrink-0
              border-r
              border-slate-200
              dark:border-white/10
              bg-white/70
              dark:bg-[#0b0e17]/80
              backdrop-blur-xl
              transition-all
              duration-300
              overflow-hidden

              ${sidebarOpen ? 'w-72' : 'w-0'}
            `}
          >
            {sidebarOpen && (
              <ResearchTree />
            )}
          </aside>

          {/* ================================================= */}
          {/* MOBILE TREE                                      */}
          {/* ================================================= */}

          {mobileOpen && (
            <>
              {/* Overlay */}

              <div
                className="
                  fixed
                  inset-0
                  z-[9990]
                  bg-black/60
                  touch-none
                "
                onPointerDown={closeMobileTree}
                aria-hidden="true"
              />

              {/* Drawer */}

              <aside
                className="
                  fixed
                  left-0
                  top-0
                  bottom-0

                  z-[9991]

                  w-[88vw]
                  max-w-sm

                  bg-white
                  dark:bg-[#0b0e17]

                  border-r
                  border-slate-200
                  dark:border-white/10

                  shadow-2xl

                  overflow-hidden

                  touch-auto
                  select-none

                  [transform:translateZ(0)]
                "
                style={{
                  WebkitOverflowScrolling: 'touch',
                }}
                onPointerDown={(event) => {
                  event.stopPropagation()
                }}
              >
                {/* Mobile drawer header */}

                <div
                  className="
                    h-14
                    shrink-0
                    px-3
                    border-b
                    border-slate-200
                    dark:border-white/10
                    flex
                    items-center
                    justify-between
                  "
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="
                        w-8
                        h-8
                        rounded-lg
                        bg-indigo-600
                        flex
                        items-center
                        justify-center
                      "
                    >
                      <FlaskConical
                        size={17}
                        className="text-white"
                      />
                    </div>

                    <div>
                      <div className="font-semibold text-sm">
                        Research Tree
                      </div>

                      <div className="text-[9px] uppercase tracking-wider text-slate-400">
                        Research Objects
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={closeMobileTree}
                    aria-label="Закрити дерево"
                    className="
                      p-2
                      rounded-lg
                      text-slate-400
                      hover:text-slate-700
                      dark:hover:text-slate-200
                      hover:bg-slate-100
                      dark:hover:bg-white/10
                      active:bg-slate-200
                      dark:active:bg-white/15
                      touch-manipulation
                    "
                  >
                    <X size={19} />
                  </button>
                </div>

                {/* Tree */}

                <div
                  className="
                    absolute
                    left-0
                    right-0
                    top-14
                    bottom-0
                    overflow-y-auto
                    overscroll-contain
                  "
                  style={{
                    WebkitOverflowScrolling: 'touch',
                  }}
                >
                  <ResearchTree
                    onClose={closeMobileTree}
                  />
                </div>
              </aside>
            </>
          )}

          {/* ================================================= */}
          {/* WORKSPACE                                        */}
          {/* ================================================= */}

          <main
            className="
              flex-1
              min-w-0
              overflow-hidden
            "
          >
            <Workspace />
          </main>
        </div>
      </div>
    </div>
  )
}