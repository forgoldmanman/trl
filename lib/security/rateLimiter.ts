interface Bucket {
  count: number
  resetAt: number
}

interface RateLimitOptions {
  key: string
  limit: number
  windowMs: number
}

export interface RateLimitResult {
  allowed: boolean

  limit: number
  remaining: number

  resetAt: number
  retryAfterSeconds: number
}

const globalRateLimiter =
  globalThis as typeof globalThis & {
    __trlRateLimitBuckets?:
      Map<string, Bucket>
  }

const buckets =
  globalRateLimiter
    .__trlRateLimitBuckets ??
  new Map<string, Bucket>()

globalRateLimiter
  .__trlRateLimitBuckets =
    buckets

export function checkRateLimit({
  key,
  limit,
  windowMs,
}: RateLimitOptions):
  RateLimitResult {
  const now =
    Date.now()

  const existing =
    buckets.get(
      key
    )

  if (
    !existing ||
    existing.resetAt <= now
  ) {
    const resetAt =
      now + windowMs

    buckets.set(
      key,
      {
        count: 1,
        resetAt,
      }
    )

    return {
      allowed: true,

      limit,
      remaining:
        Math.max(
          0,
          limit - 1
        ),

      resetAt,

      retryAfterSeconds:
        Math.ceil(
          windowMs / 1000
        ),
    }
  }

  if (
    existing.count >=
    limit
  ) {
    return {
      allowed: false,

      limit,
      remaining: 0,

      resetAt:
        existing.resetAt,

      retryAfterSeconds:
        Math.max(
          1,
          Math.ceil(
            (
              existing.resetAt -
              now
            ) / 1000
          )
        ),
    }
  }

  existing.count += 1

  return {
    allowed: true,

    limit,

    remaining:
      Math.max(
        0,
        limit -
          existing.count
      ),

    resetAt:
      existing.resetAt,

    retryAfterSeconds:
      Math.max(
        1,
        Math.ceil(
          (
            existing.resetAt -
            now
          ) / 1000
        )
      ),
  }
}
