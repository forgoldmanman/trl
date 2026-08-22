export type AbuseCategory =
  | 'AUTH_DENIED'
  | 'UPLOAD_OVERSIZE'
  | 'UPLOAD_RATE'
  | 'SSE_ABUSE'

interface AbuseState {
  score: number

  windowStartedAt: number

  blockedUntil: number | null
}

export interface AbuseResult {
  allowed: boolean

  score: number

  blockedUntil: number | null

  retryAfterSeconds: number
}

const ABUSE_WINDOW_MS =
  10 * 60 * 1000

const BLOCK_DURATION_MS =
  15 * 60 * 1000

const BLOCK_THRESHOLD =
  2

const weights:
  Record<
    AbuseCategory,
    number
  > = {
    AUTH_DENIED: 1,

    /*
     * One oversized upload may be
     * an honest user mistake.
     *
     * The second one inside the
     * abuse window triggers lock.
     */
    UPLOAD_OVERSIZE: 1,

    /*
     * This category is emitted only
     * after the dedicated upload
     * rate limiter is already
     * exceeded.
     *
     * Therefore one incident is
     * sufficient to lock.
     */
    UPLOAD_RATE: 2,

    SSE_ABUSE: 1,
  }

const globalAbuseGuard =
  globalThis as typeof globalThis & {
    __trlAbuseStates?:
      Map<string, AbuseState>
  }

const states =
  globalAbuseGuard
    .__trlAbuseStates ??
  new Map<
    string,
    AbuseState
  >()

globalAbuseGuard
  .__trlAbuseStates =
    states

function createState(
  now: number
): AbuseState {
  return {
    score: 0,

    windowStartedAt:
      now,

    blockedUntil:
      null,
  }
}

function getState(
  key: string,
  now: number
): AbuseState {
  let state =
    states.get(
      key
    )

  if (!state) {
    state =
      createState(
        now
      )

    states.set(
      key,
      state
    )

    return state
  }

  /*
   * Expired block.
   *
   * Start with a clean state.
   */
  if (
    state.blockedUntil !==
      null &&
    state.blockedUntil <=
      now
  ) {
    state =
      createState(
        now
      )

    states.set(
      key,
      state
    )

    return state
  }

  /*
   * Score window expired and
   * identity is not blocked.
   */
  if (
    state.blockedUntil ===
      null &&
    now -
      state.windowStartedAt >=
      ABUSE_WINDOW_MS
  ) {
    state =
      createState(
        now
      )

    states.set(
      key,
      state
    )
  }

  return state
}

export function checkAbuse(
  key: string
): AbuseResult {
  const now =
    Date.now()

  const state =
    getState(
      key,
      now
    )

  const blocked =
    state.blockedUntil !==
      null &&
    state.blockedUntil >
      now

  return {
    allowed:
      !blocked,

    score:
      state.score,

    blockedUntil:
      state.blockedUntil,

    retryAfterSeconds:
      blocked
        ? Math.max(
            1,
            Math.ceil(
              (
                state.blockedUntil! -
                now
              ) / 1000
            )
          )
        : 0,
  }
}

export function recordAbuse(
  key: string,
  category: AbuseCategory
): AbuseResult & {
  newlyBlocked: boolean
} {
  const now =
    Date.now()

  const state =
    getState(
      key,
      now
    )

  /*
   * Do not keep increasing score
   * while already blocked.
   *
   * This also prevents attackers
   * from extending the lock forever.
   */
  if (
    state.blockedUntil !==
      null &&
    state.blockedUntil >
      now
  ) {
    return {
      allowed: false,

      score:
        state.score,

      blockedUntil:
        state.blockedUntil,

      retryAfterSeconds:
        Math.max(
          1,
          Math.ceil(
            (
              state.blockedUntil -
              now
            ) / 1000
          )
        ),

      newlyBlocked:
        false,
    }
  }

  state.score +=
    weights[
      category
    ]

  let newlyBlocked =
    false

  if (
    state.score >=
    BLOCK_THRESHOLD
  ) {
    state.blockedUntil =
      now +
      BLOCK_DURATION_MS

    newlyBlocked =
      true
  }

  return {
    allowed:
      state.blockedUntil ===
      null,

    score:
      state.score,

    blockedUntil:
      state.blockedUntil,

    retryAfterSeconds:
      state.blockedUntil
        ? Math.max(
            1,
            Math.ceil(
              (
                state.blockedUntil -
                now
              ) / 1000
            )
          )
        : 0,

    newlyBlocked,
  }
}

export function clearAbuse(
  key: string
): void {
  states.delete(
    key
  )
}

export function abuseKeyForUser(
  userId: string
): string {
  return `user:${userId}`
}

export function abuseKeyForIdentityHash(
  identityHash: string
): string {
  return `identity:${identityHash}`
}
