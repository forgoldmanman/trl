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
      if (
        request.auth?.user
      ) {
        return NextResponse.redirect(
          new URL(
            '/',
            request.url
          )
        )
      }

      return NextResponse.next()
    }

    /*
     * Everything else is protected.
     */
    if (
      !request.auth?.user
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
