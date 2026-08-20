const globalConnections =
  globalThis as typeof globalThis & {
    __trlSseConnections?:
      Map<string, number>
  }

const connections =
  globalConnections
    .__trlSseConnections ??
  new Map<string, number>()

globalConnections
  .__trlSseConnections =
    connections

export const MAX_SSE_CONNECTIONS =
  3

export function acquireSseConnection(
  userId: string
): boolean {
  const current =
    connections.get(
      userId
    ) ?? 0

  if (
    current >=
    MAX_SSE_CONNECTIONS
  ) {
    return false
  }

  connections.set(
    userId,
    current + 1
  )

  return true
}

export function releaseSseConnection(
  userId: string
): void {
  const current =
    connections.get(
      userId
    ) ?? 0

  if (
    current <= 1
  ) {
    connections.delete(
      userId
    )

    return
  }

  connections.set(
    userId,
    current - 1
  )
}
