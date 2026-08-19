'use client'

import {
  useEffect,
} from 'react'

import {
  useResearchStore,
} from '@/store/researchStore'

interface ClientRealtimeEvent {
  entity:
    | 'node'
    | 'resource'
    | 'system'

  action: string

  nodeId?: string
  resourceId?: string

  timestamp?: string
}

export const REALTIME_EVENT =
  'trl:realtime'

export function RealtimeSync() {
  useEffect(() => {
    const source =
      new EventSource(
        '/api/events'
      )

    source.onopen = () => {
      console.log(
        'TRL realtime connected'
      )
    }

    source.onmessage = (
      message
    ) => {
      try {
        const event =
          JSON.parse(
            message.data
          ) as
            ClientRealtimeEvent

        if (
          event.entity ===
          'node'
        ) {
          void useResearchStore
            .getState()
            .loadNodes()
        }

        window.dispatchEvent(
          new CustomEvent(
            REALTIME_EVENT,
            {
              detail:
                event,
            }
          )
        )
      } catch (error) {
        console.error(
          'Failed to process realtime event:',
          error
        )
      }
    }

    source.onerror = () => {
      /*
       * EventSource automatically
       * reconnects. Do not close it.
       */
      console.warn(
        'TRL realtime connection interrupted; reconnecting...'
      )
    }

    return () => {
      source.close()
    }
  }, [])

  return null
}
