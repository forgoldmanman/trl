import {
  NextResponse,
} from 'next/server'

import {
  auth,
} from '@/auth'

export default auth(
  (request) => {
    const pathname =
      request.nextUrl.pathname

    /*
     * Auth.js endpoints must
     * always remain public.
     */
    if (
      pathname.startsWith(
        '/api/auth'
      )
    ) {
      return NextResponse.next()
    }

    /*
     * Login page.
     *
     * Already authenticated users
     * do not need to see it again.
     */
    if (
      pathname === '/login'
    ) {
      const isActiveTrlUser =
        Boolean(
          request.auth?.user
            ?.trlUserId
        ) &&
        request.auth?.user
          ?.trlStatus ===
          'active'

      if (
        isActiveTrlUser
      ) {
        return NextResponse.redirect(
          new URL(
            '/',
            request.url
          )
        )
      }

      /*
       * Important:
       *
       * A stale Google session may
       * exist without TRL claims.
       *
       * Allow /login so the user can
       * authenticate again and receive
       * fresh TRL claims.
       */
      return NextResponse.next()
    }

    /*
     * Public local-credentials
     * registration and password
     * recovery flows.
     */
    if (
      pathname ===
        '/register' ||
      pathname ===
        '/api/register' ||
      pathname ===
        '/forgot-password' ||
      pathname ===
        '/reset-password' ||
      pathname.startsWith(
        '/api/password-reset/'
      )
    ) {
      return NextResponse.next()
    }

    /*
     * Generic authorization denial page.
     *
     * It intentionally does not expose
     * whether a TRL account exists,
     * is disabled, or has another
     * authorization problem.
     */
    if (
      pathname ===
      '/access-denied'
    ) {
      return NextResponse.next()
    }

    /*
     * Everything else is protected.
     */
    if (
      !request.auth?.user ||
      !request.auth.user.trlUserId ||
      request.auth.user.trlStatus !==
        'active'
    ) {
      /*
       * APIs should return 401,
       * not redirect HTML.
       *
       * This includes:
       *
       * /api/nodes
       * /api/resources
       * /api/events
       */
      if (
        pathname.startsWith(
          '/api/'
        )
      ) {
        return NextResponse.json(
          {
            error:
              'Unauthorized',
          },
          {
            status: 401,
          }
        )
      }

      return NextResponse.redirect(
        new URL(
          '/login',
          request.url
        )
      )
    }

    return NextResponse.next()
  }
)

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
