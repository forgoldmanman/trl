import {
  auth,
} from '@/auth'

import {
  realtimeEventBus,
} from '@/lib/realtime/RealtimeEventBus'

import {
  acquireSseConnection,
  releaseSseConnection,
} from '@/lib/security/sseConnectionGuard'

import {
  securityAudit,
} from '@/lib/security/securityAudit'

import {
  checkUserAbuse,
  recordUserAbuse,
} from '@/lib/security/userAbuseGuard'

export const runtime =
  'nodejs'

export const dynamic =
  'force-dynamic'

export async function GET(
  request: Request
) {
  const session =
    await auth()

  const userId =
    session?.user
      ?.trlUserId

  if (!userId) {
    return Response.json(
      {
        error:
          'Unauthorized',
      },
      {
        status: 401,
      }
    )
  }

  const abuse =
    checkUserAbuse(
      userId
    )

  if (
    !abuse.allowed
  ) {
    return Response.json(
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

  if (
    !acquireSseConnection(
      userId
    )
  ) {
    await securityAudit({
      type:
        'SSE_REJECTED',

      userId,

      resource:
        'realtime-events',

      reason:
        'CONNECTION_LIMIT',
    })

    await recordUserAbuse(
      userId,
      'SSE_ABUSE'
    )

    return Response.json(
      {
        error:
          'Too many realtime connections',
      },
      {
        status: 429,
      }
    )
  }

  const encoder =
    new TextEncoder()

  let unsubscribe:
    (() => void) | null =
      null

  let heartbeat:
    ReturnType<
      typeof setInterval
    > | null =
      null

  let released =
    false

  const release = () => {
    if (released) {
      return
    }

    released =
      true

    releaseSseConnection(
      userId
    )
  }

  const stream =
    new ReadableStream<
      Uint8Array
    >({
      start(controller) {
        const send = (
          value: string
        ) => {
          controller.enqueue(
            encoder.encode(
              value
            )
          )
        }

        send(
          `data: ${JSON.stringify({
            entity:
              'system',

            action:
              'connected',

            timestamp:
              new Date()
                .toISOString(),
          })}\n\n`
        )

        unsubscribe =
          realtimeEventBus
            .subscribe(
              (event) => {
                try {
                  send(
                    `data: ${JSON.stringify(
                      event
                    )}\n\n`
                  )
                } catch {
                  // disconnected
                }
              }
            )

        heartbeat =
          setInterval(
            () => {
              try {
                send(
                  `: ping ${Date.now()}\n\n`
                )
              } catch {
                // disconnected
              }
            },
            15_000
          )

        const close = () => {
          if (
            heartbeat
          ) {
            clearInterval(
              heartbeat
            )

            heartbeat =
              null
          }

          unsubscribe?.()
          unsubscribe =
            null

          release()

          try {
            controller.close()
          } catch {
            // already closed
          }
        }

        if (
          request.signal.aborted
        ) {
          close()
          return
        }

        request.signal
          .addEventListener(
            'abort',
            close,
            {
              once: true,
            }
          )
      },

      cancel() {
        if (
          heartbeat
        ) {
          clearInterval(
            heartbeat
          )

          heartbeat =
            null
        }

        unsubscribe?.()
        unsubscribe =
          null

        release()
      },
    })

  return new Response(
    stream,
    {
      headers: {
        'Content-Type':
          'text/event-stream; charset=utf-8',

        'Cache-Control':
          'no-cache, no-transform',

        Connection:
          'keep-alive',

        'X-Accel-Buffering':
          'no',
      },
    }
  )
}
