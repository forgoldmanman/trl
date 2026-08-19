import {
  randomUUID,
} from 'node:crypto'

export type RealtimeEntity =
  | 'node'
  | 'resource'

export type RealtimeAction =
  | 'created'
  | 'updated'
  | 'deleted'
  | 'imported'

export interface RealtimeEvent {
  id: string

  entity:
    RealtimeEntity

  action:
    RealtimeAction

  nodeId?: string
  resourceId?: string

  timestamp: string
}

export type RealtimeEventInput =
  Omit<
    RealtimeEvent,
    'id' | 'timestamp'
  >

type Listener = (
  event: RealtimeEvent
) => void

export class RealtimeEventBus {
  private readonly listeners =
    new Set<Listener>()

  subscribe(
    listener: Listener
  ): () => void {
    this.listeners.add(
      listener
    )

    return () => {
      this.listeners.delete(
        listener
      )
    }
  }

  emit(
    input: RealtimeEventInput
  ): RealtimeEvent {
    const event:
      RealtimeEvent = {
        ...input,

        id:
          randomUUID(),

        timestamp:
          new Date()
            .toISOString(),
      }

    for (
      const listener of
      this.listeners
    ) {
      try {
        listener(
          event
        )
      } catch (error) {
        console.error(
          'Realtime listener failed:',
          error
        )
      }
    }

    return event
  }

  listenerCount():
    number {
    return this.listeners.size
  }
}

/*
 * Keep one instance even during
 * Next.js development module reloads.
 */
const globalRealtime =
  globalThis as typeof globalThis & {
    __trlRealtimeEventBus?:
      RealtimeEventBus
  }

export const realtimeEventBus =
  globalRealtime
    .__trlRealtimeEventBus ??
  new RealtimeEventBus()

globalRealtime
  .__trlRealtimeEventBus =
    realtimeEventBus
