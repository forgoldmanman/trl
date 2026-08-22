import {
  NextResponse,
} from 'next/server'

import {
  auth,
} from '@/auth'

import {
  checkRateLimit,
} from '@/lib/security/rateLimiter'

import {
  securityAudit,
} from '@/lib/security/securityAudit'

import {
  checkUserAbuse,
  recordUserAbuse,
} from '@/lib/security/userAbuseGuard'

import type {
  ResourceProperty,
} from '@/lib/resource-bus/properties'

import {
  resourceBus,
} from '@/lib/resource-bus'

import {
  resourceStore,
} from '@/lib/resource-bus/ResourceStore'

export async function GET(
  request: Request
) {
  try {
    const {
      searchParams,
    } = new URL(
      request.url
    )

    const nodeId =
      searchParams.get(
        'nodeId'
      )

    const resources =
      await resourceStore.list(
        nodeId ?? undefined
      )

    return NextResponse.json(
      resources
    )
  } catch (error) {
    console.error(
      'Failed to list resources:',
      error
    )

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to list resources',
      },
      {
        status: 500,
      }
    )
  }
}

const MAX_UPLOAD_BYTES =
  50 * 1024 * 1024

const MAX_MULTIPART_BYTES =
  MAX_UPLOAD_BYTES +
  1024 * 1024

export async function POST(
  request: Request
) {
  try {
    const session =
      await auth()

    const userId =
      session?.user
        ?.trlUserId

    if (!userId) {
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

    /*
     * Unified Abuse Guard.
     *
     * Already blocked users are
     * rejected before rate-limit,
     * multipart parsing and file IO.
     *
     * Do not audit every blocked
     * request: that would allow
     * log amplification.
     */
    const abuse =
      checkUserAbuse(
        userId
      )

    if (
      !abuse.allowed
    ) {
      return NextResponse.json(
        {
          error:
            'Too many requests',
        },
        {
          status: 429,

          headers: {
            'Retry-After':
              String(
                abuse
                  .retryAfterSeconds
              ),
          },
        }
      )
    }

    const rateLimit =
      checkRateLimit({
        key:
          `upload:${userId}`,

        limit: 10,

        windowMs:
          60_000,
      })

    if (
      !rateLimit.allowed
    ) {
      await securityAudit({
        type:
          'RATE_LIMIT',

        userId,

        resource:
          'resource-upload',

        reason:
          'UPLOAD_RATE_LIMIT',
      })

      await recordUserAbuse(
        userId,
        'UPLOAD_RATE'
      )

      return NextResponse.json(
        {
          error:
            'Too many requests',
        },
        {
          status: 429,

          headers: {
            'Retry-After':
              String(
                rateLimit
                  .retryAfterSeconds
              ),
          },
        }
      )
    }

    const contentLength =
      Number(
        request.headers.get(
          'content-length'
        ) ?? '0'
      )

    if (
      Number.isFinite(
        contentLength
      ) &&
      contentLength >
        MAX_MULTIPART_BYTES
    ) {
      await securityAudit({
        type:
          'UPLOAD_REJECTED',

        userId,

        resource:
          'resource-upload',

        reason:
          'CONTENT_LENGTH_LIMIT',

        metadata: {
          contentLength,
        },
      })

      await recordUserAbuse(
        userId,
        'UPLOAD_OVERSIZE'
      )

      return NextResponse.json(
        {
          error:
            'Upload is too large',
        },
        {
          status: 413,
        }
      )
    }
    const formData =
      await request.formData()

    const file =
      formData.get('file')

    const nodeId =
      formData.get('nodeId')

    const propertiesRaw =
      formData.get(
        'properties'
      )

    if (
      file instanceof File &&
      file.size >
        MAX_UPLOAD_BYTES
    ) {
      await securityAudit({
        type:
          'UPLOAD_REJECTED',

        userId,

        resource:
          'resource-upload',

        reason:
          'FILE_SIZE_LIMIT',

        metadata: {
          fileSize:
            file.size,
        },
      })

      await recordUserAbuse(
        userId,
        'UPLOAD_OVERSIZE'
      )

      return NextResponse.json(
        {
          error:
            'Upload is too large',
        },
        {
          status: 413,
        }
      )
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          error:
            'File is required',
        },
        {
          status: 400,
        }
      )
    }

    if (
      typeof nodeId !== 'string' ||
      !nodeId.trim()
    ) {
      return NextResponse.json(
        {
          error:
            'nodeId is required',
        },
        {
          status: 400,
        }
      )
    }

    let properties:
      ResourceProperty[] = []

    if (
      typeof propertiesRaw ===
        'string' &&
      propertiesRaw.trim()
    ) {
      const parsed =
        JSON.parse(
          propertiesRaw
        )

      if (
        !Array.isArray(
          parsed
        )
      ) {
        return NextResponse.json(
          {
            error:
              'properties must be an array',
          },
          {
            status: 400,
          }
        )
      }

      properties = parsed
    }

    const resource =
      await resourceBus.load(
        file,
        nodeId,
        properties
      )

    return NextResponse.json(
      resource,
      {
        status: 201,
      }
    )
  } catch (error) {
    console.error(
      'Failed to create resource:',
      error
    )

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to create resource',
      },
      {
        status: 400,
      }
    )
  }
}
