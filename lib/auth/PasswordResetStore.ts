import {
  createHash,
  randomBytes,
  randomUUID,
} from 'node:crypto'

import fs from 'node:fs/promises'
import path from 'node:path'

const RESET_TTL_MS =
  15 * 60 * 1000

interface PasswordResetRecord {
  userId: string
  identityHash: string

  createdAt: string
  expiresAt: string
}

function hashToken(
  token: string
): string {
  return createHash(
    'sha256'
  )
    .update(
      token
    )
    .digest(
      'hex'
    )
}

class PasswordResetStore {
  private readonly resetDir =
    path.join(
      process.cwd(),
      'data/security/password-resets'
    )

  async create(
    userId: string,
    email: string
  ): Promise<{
    token: string
    expiresAt: string
  }> {
    await this.ensureDirectory()

    const token =
      randomBytes(
        32
      )
        .toString(
          'base64url'
        )

    const tokenHash =
      hashToken(
        token
      )

    const now =
      new Date()

    const expiresAt =
      new Date(
        now.getTime() +
        RESET_TTL_MS
      )

    const record:
      PasswordResetRecord = {
        userId,

        identityHash:
          createHash(
            'sha256'
          )
            .update(
              email
                .trim()
                .toLowerCase()
            )
            .digest(
              'hex'
            ),

        createdAt:
          now.toISOString(),

        expiresAt:
          expiresAt
            .toISOString(),
      }

    await fs.writeFile(
      this.tokenPath(
        tokenHash
      ),
      JSON.stringify(
        record,
        null,
        2
      ),
      {
        encoding:
          'utf-8',

        flag:
          'wx',
      }
    )

    return {
      token,

      expiresAt:
        record.expiresAt,
    }
  }

  async consume(
    token: string
  ): Promise<
    PasswordResetRecord | null
  > {
    if (!token) {
      return null
    }

    await this.ensureDirectory()

    const tokenHash =
      hashToken(
        token
      )

    const source =
      this.tokenPath(
        tokenHash
      )

    /*
     * Atomic rename makes a token
     * single-use even if two reset
     * requests arrive concurrently.
     */
    const consuming =
      path.join(
        this.resetDir,
        `.consuming-${randomUUID()}.json`
      )

    try {
      await fs.rename(
        source,
        consuming
      )
    } catch (error) {
      if (
        this.isNotFoundError(
          error
        )
      ) {
        return null
      }

      throw error
    }

    try {
      const content =
        await fs.readFile(
          consuming,
          'utf-8'
        )

      const record =
        JSON.parse(
          content
        ) as PasswordResetRecord

      const expiresAt =
        Date.parse(
          record.expiresAt
        )

      if (
        !Number.isFinite(
          expiresAt
        ) ||
        expiresAt <=
          Date.now()
      ) {
        return null
      }

      return record
    } finally {
      await fs.rm(
        consuming,
        {
          force:
            true,
        }
      )
    }
  }

  private async ensureDirectory():
    Promise<void> {
    await fs.mkdir(
      this.resetDir,
      {
        recursive:
          true,
      }
    )
  }

  private tokenPath(
    tokenHash: string
  ): string {
    return path.join(
      this.resetDir,
      `${tokenHash}.json`
    )
  }

  private isNotFoundError(
    error: unknown
  ): boolean {
    return (
      typeof error ===
        'object' &&
      error !== null &&
      'code' in error &&
      error.code ===
        'ENOENT'
    )
  }
}

export const passwordResetStore =
  new PasswordResetStore()
