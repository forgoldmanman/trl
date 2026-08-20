import {
  redirect,
} from 'next/navigation'

import {
  auth,
} from '@/auth'

import {
  AppShell,
} from '@/components/layout/AppShell'

export default async function Home() {
  const session =
    await auth()

  if (
    !session?.user
  ) {
    redirect(
      '/login'
    )
  }

  return (
    <AppShell
      user={{
        name:
          session.user.name ??
          null,

        email:
          session.user.email ??
          null,

        image:
          session.user.image ??
          null,

        role:
          session.user.trlRole ??
          null,
      }}
    />
  )
}
