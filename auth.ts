import NextAuth from 'next-auth'
import Google from 'next-auth/providers/google'

import {
  trlUserStore,
} from '@/lib/auth/TrlUserStore'

import {
  securityAudit,
} from '@/lib/security/securityAudit'

import {
  checkAuthAbuse,
  recordAuthFailure,
  recordAuthSuccess,
} from '@/lib/security/authAbuseGuard'

export const {
  handlers,
  auth,
  signIn,
  signOut,
} = NextAuth({
  providers: [
    Google({
      clientId:
        process.env.AUTH_GOOGLE_ID,

      clientSecret:
        process.env.AUTH_GOOGLE_SECRET,
    }),
  ],

  session: {
    strategy:
      'jwt',
  },

  pages: {
    signIn:
      '/login',
  },

  callbacks: {
    /*
     * -------------------------------------------------------
     * TRL AUTHORIZATION
     * -------------------------------------------------------
     *
     * Google answers:
     *   "Who is this user?"
     *
     * TRL User Registry answers:
     *   "May this user enter TRL?"
     */
    async signIn({
      user,
      account,
      profile,
    }) {
      if (
        account?.provider !==
        'google'
      ) {
        return false
      }

      const email =
        user.email
          ?.trim()
          .toLowerCase()

      if (!email) {
        await securityAudit({
          type:
            'AUTH_DENIED',

          reason:
            'NO_EMAIL',
        })

        return '/access-denied'
      }

      const abuse =
        checkAuthAbuse(
          email
        )

      if (
        !abuse.allowed
      ) {
        return '/access-denied'
      }

      const trlUser =
        await trlUserStore
          .findByEmail(
            email
          )

      if (!trlUser) {
        await securityAudit({
          type:
            'AUTH_DENIED',

          identity:
            email,

          reason:
            'NOT_REGISTERED',
        })

        await recordAuthFailure(
          email,
          'NOT_REGISTERED'
        )

        return '/access-denied'
      }

      if (
        trlUser.status !==
        'active'
      ) {
        await securityAudit({
          type:
            'AUTH_DENIED',

          userId:
            trlUser.id,

          identity:
            email,

          reason:
            'DISABLED',
        })

        await recordAuthFailure(
          email,
          'DISABLED'
        )

        return '/access-denied'
      }

      /*
       * Attach TRL identity to
       * Auth.js user object.
       *
       * jwt() receives this object
       * during initial sign-in.
       */
      user.trlUserId =
        trlUser.id

      user.trlRole =
        trlUser.role

      user.trlStatus =
        trlUser.status

      user.provider =
        'google'

      user.providerUserId =
        typeof profile?.sub ===
          'string'
          ? profile.sub
          : trlUser.providerUserId

      recordAuthSuccess(
        email
      )

      return true
    },

    /*
     * -------------------------------------------------------
     * JWT
     * -------------------------------------------------------
     */

    async jwt({
      token,
      user,
      account,
      profile,
    }) {
      if (
        account?.provider ===
        'google'
      ) {
        token.provider =
          'google'

        if (
          typeof profile?.sub ===
          'string'
        ) {
          token.providerUserId =
            profile.sub
        }
      }

      /*
       * Only present during
       * initial sign-in.
       */
      if (
        user?.trlUserId
      ) {
        token.trlUserId =
          user.trlUserId

        token.trlRole =
          user.trlRole

        token.trlStatus =
          user.trlStatus

        token.provider =
          user.provider ??
          token.provider

        token.providerUserId =
          user.providerUserId ??
          token.providerUserId
      }

      return token
    },

    /*
     * -------------------------------------------------------
     * SESSION
     * -------------------------------------------------------
     */

    async session({
      session,
      token,
    }) {
      if (
        session.user
      ) {
        session.user.id =
          token.sub ?? ''

        session.user.provider =
          token.provider

        session.user.providerUserId =
          token.providerUserId ??
          null

        session.user.trlUserId =
          token.trlUserId

        session.user.trlRole =
          token.trlRole

        session.user.trlStatus =
          token.trlStatus
      }

      return session
    },
  },
})
