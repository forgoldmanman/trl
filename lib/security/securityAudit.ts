import {
  createHash,
} from 'node:crypto'

import fs from 'node:fs/promises'
import path from 'node:path'

export interface SecurityAuditEvent {
  type: string

  userId?: string | null

  identity?: string | null

  reason?: string

  resource?: string

  metadata?: Record<
    string,
    string | number | boolean | null
  >
}

const logDir =
  path.join(
    process.cwd(),
    'data/security'
  )

const logFile =
  path.join(
    logDir,
    'security.log'
  )

export function hashIdentity(
  value: string
): string {
  return createHash(
    'sha256'
  )
    .update(
      value
        .trim()
        .toLowerCase()
    )
    .digest(
      'hex'
    )
}

export async function securityAudit(
  event: SecurityAuditEvent
): Promise<void> {
  try {
    await fs.mkdir(
      logDir,
      {
        recursive: true,
      }
    )

    const record = {
      timestamp:
        new Date()
          .toISOString(),

      ...event,

      identity:
        event.identity
          ? hashIdentity(
              event.identity
            )
          : undefined,
    }

    await fs.appendFile(
      logFile,
      JSON.stringify(
        record
      ) + '\n',
      'utf-8'
    )
  } catch (error) {
    console.error(
      'Failed to write security audit:',
      error
    )
  }
}
