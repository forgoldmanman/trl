import {
  realtimeEventBus,
} from '@/lib/realtime/RealtimeEventBus'

export const runtime =
  'nodejs'

export const dynamic =
  'force-dynamic'

export async function GET(
  request: Request
) {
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

        /*
         * Initial event confirms
         * that SSE is alive.
         */
        send(
          `data: ${JSON.stringify({
            entity: 'system',
            action: 'connected',
            timestamp:
              new Date()
                .toISOString(),
          })}\n\n`
        )

        unsubscribe =
          realtimeEventBus.subscribe(
            (event) => {
              try {
                send(
                  `data: ${JSON.stringify(
                    event
                  )}\n\n`
                )
              } catch {
                /*
                 * Client probably
                 * disconnected.
                 */
              }
            }
          )

        /*
         * Keep proxies and mobile
         * connections alive.
         */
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

        request.signal.addEventListener(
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
