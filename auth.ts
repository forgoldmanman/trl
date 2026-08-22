import NextAuth from 'next-auth'

import Google from 'next-auth/providers/google'
import Credentials from 'next-auth/providers/credentials'

import {
  trlUserStore,
} from '@/lib/auth/TrlUserStore'

import {
  verifyPasswordOrDummy,
} from '@/lib/auth/password'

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

    Credentials({
      name:
        'Email and password',

      credentials: {
        email: {
          label:
            'Email',

          type:
            'email',
        },

        password: {
          label:
            'Password',

          type:
            'password',
        },
      },

      async authorize(
        credentials
      ) {
        const email =
          typeof credentials
            ?.email ===
            'string'
            ? credentials.email
                .trim()
                .toLowerCase()
            : ''

        const password =
          typeof credentials
            ?.password ===
            'string'
            ? credentials.password
            : ''

        if (
          !email ||
          !email.includes('@') ||
          !password
        ) {
          return null
        }

        /*
         * Reject an identity that is
         * already temporarily locked.
         *
         * Do not append more audit
         * records while blocked.
         */
        const abuse =
          checkAuthAbuse(
            email
          )

        if (
          !abuse.allowed
        ) {
          return null
        }

        const trlUser =
          await trlUserStore
            .findByEmail(
              email
            )

        /*
         * Even for an unknown email
         * execute scrypt against a
         * dummy hash.
         *
         * This reduces trivial account
         * enumeration by response time.
         */
        const passwordValid =
          await verifyPasswordOrDummy(
            password,
            trlUser
              ?.passwordHash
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

          return null
        }

        if (
          !trlUser
            .passwordHash ||
          !passwordValid
        ) {
          await securityAudit({
            type:
              'AUTH_DENIED',

            userId:
              trlUser.id,

            identity:
              email,

            reason:
              'INVALID_PASSWORD',
          })

          await recordAuthFailure(
            email,
            'INVALID_PASSWORD'
          )

          return null
        }

        if (
          trlUser.status ===
          'pending'
        ) {
          await securityAudit({
            type:
              'AUTH_DENIED',

            userId:
              trlUser.id,

            identity:
              email,

            reason:
              'PENDING',
          })

          await recordAuthFailure(
            email,
            'PENDING'
          )

          return null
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

          return null
        }

        recordAuthSuccess(
          email
        )

        return {
          id:
            trlUser.id,

          email:
            trlUser.email,

          name:
            trlUser.name,

          image:
            trlUser.image,

          trlUserId:
            trlUser.id,

          trlRole:
            trlUser.role,

          trlStatus:
            trlUser.status,

          provider:
            'credentials',

          providerUserId:
            null,
        }
      },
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

  logger: {
    error(error) {
      const type =
        typeof error ===
          'object' &&
        error !== null &&
        'type' in error
          ? String(
              error.type
            )
          : ''

      const name =
        error instanceof Error
          ? error.name
          : ''

      /*
       * Invalid credentials are an
       * expected authentication outcome,
       * not an application exception.
       *
       * Keep the terminal readable while
       * real AUTH_DENIED details continue
       * to be written to security.log.
       */
      if (
        type ===
          'CredentialsSignin' ||
        name ===
          'CredentialsSignin'
      ) {
        console.warn(
          [
            '',
            '┌──────────────────────────────────────────────┐',
            '│ TRL AUTH                                     │',
            '│ Credentials sign-in rejected                │',
            '│ Invalid credentials or access unavailable   │',
            '└──────────────────────────────────────────────┘',
            '',
          ].join('\n')
        )

        return
      }

      /*
       * Never suppress unexpected
       * Auth.js failures.
       */
      console.error(
        '[TRL AUTH ERROR]',
        error
      )
    },
  },

  callbacks: {
    async signIn({
      user,
      account,
      profile,
    }) {
      /*
       * Credentials authorization
       * was already completed inside
       * Credentials.authorize().
       */
      if (
        account?.provider ===
        'credentials'
      ) {
        return Boolean(
          user.trlUserId &&
          user.trlStatus ===
            'active'
        )
      }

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
        trlUser.status ===
        'pending'
      ) {
        await securityAudit({
          type:
            'AUTH_DENIED',

          userId:
            trlUser.id,

          identity:
            email,

          reason:
            'PENDING',
        })

        await recordAuthFailure(
          email,
          'PENDING'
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

      if (
        account?.provider ===
        'credentials'
      ) {
        token.provider =
          'credentials'

        token.providerUserId =
          null
      }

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
