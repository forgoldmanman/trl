import {
  randomUUID,
} from 'node:crypto'

import fs from 'node:fs/promises'
import path from 'node:path'

import type {
  TrlUser,
  TrlUserProvider,
  TrlUserRole,
  TrlUserStatus,
} from './types'

export interface CreateTrlUserInput {
  email: string

  name?: string | null
  image?: string | null

  provider?:
    TrlUserProvider

  providerUserId?:
    string | null

  passwordHash?:
    string | null

  role:
    TrlUserRole

  status?:
    TrlUserStatus
}

export class TrlUserStore {
  private readonly userDir =
    path.join(
      process.cwd(),
      'data/users'
    )

  async list():
    Promise<TrlUser[]> {
    await this.ensureDirectory()

    const entries =
      await fs.readdir(
        this.userDir,
        {
          withFileTypes:
            true,
        }
      )

    const users:
      TrlUser[] = []

    for (
      const entry of entries
    ) {
      if (
        !entry.isFile() ||
        !entry.name.endsWith(
          '.json'
        )
      ) {
        continue
      }

      const id =
        entry.name.slice(
          0,
          -'.json'.length
        )

      const user =
        await this.get(
          id
        )

      if (user) {
        users.push(
          user
        )
      }
    }

    users.sort(
      (a, b) =>
        a.createdAt.localeCompare(
          b.createdAt
        )
    )

    return users
  }

  async count():
    Promise<number> {
    const users =
      await this.list()

    return users.length
  }

  async countActiveOwners():
    Promise<number> {
    const users =
      await this.list()

    return users.filter(
      (user) =>
        user.role ===
          'owner' &&
        user.status ===
          'active'
    ).length
  }

  async get(
    id: string
  ): Promise<TrlUser | null> {
    this.validateId(
      id
    )

    try {
      const content =
        await fs.readFile(
          this.userPath(
            id
          ),
          'utf-8'
        )

      const parsed =
        JSON.parse(
          content
        ) as Partial<
          TrlUser
        >

      /*
       * Backward compatibility
       * with Google-only records
       * created before credentials
       * support existed.
       */
      return {
        ...parsed,

        provider:
          parsed.provider ??
          'google',

        providerUserId:
          parsed.providerUserId ??
          null,

        passwordHash:
          parsed.passwordHash ??
          null,
      } as TrlUser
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
  }

  async findByEmail(
    email: string
  ): Promise<TrlUser | null> {
    const normalized =
      this.normalizeEmail(
        email
      )

    const users =
      await this.list()

    return (
      users.find(
        (user) =>
          user.email ===
          normalized
      ) ?? null
    )
  }

  async create(
    input:
      CreateTrlUserInput
  ): Promise<TrlUser> {
    const email =
      this.normalizeEmail(
        input.email
      )

    const existing =
      await this.findByEmail(
        email
      )

    if (existing) {
      throw new Error(
        'User already exists'
      )
    }

    const timestamp =
      new Date()
        .toISOString()

    const user:
      TrlUser = {
        id:
          randomUUID(),

        email,

        name:
          input.name ??
          null,

        image:
          input.image ??
          null,

        provider:
          input.provider ??
          'google',

        providerUserId:
          input.providerUserId ??
          null,

        passwordHash:
          input.passwordHash ??
          null,

        role:
          input.role,

        status:
          input.status ??
          'active',

        createdAt:
          timestamp,

        updatedAt:
          timestamp,
      }

    await this.write(
      user
    )

    return user
  }

  async update(
    id: string,
    patch: {
      role?:
        TrlUserRole

      status?:
        TrlUserStatus

      name?:
        string | null

      image?:
        string | null

      passwordHash?:
        string | null
    }
  ): Promise<TrlUser | null> {
    const existing =
      await this.get(
        id
      )

    if (!existing) {
      return null
    }

    const updated:
      TrlUser = {
        ...existing,
        ...patch,

        id:
          existing.id,

        email:
          existing.email,

        provider:
          existing.provider,

        providerUserId:
          existing.providerUserId,

        createdAt:
          existing.createdAt,

        updatedAt:
          new Date()
            .toISOString(),
      }

    await this.write(
      updated
    )

    return updated
  }

  async delete(
    id: string
  ): Promise<boolean> {
    const existing =
      await this.get(
        id
      )

    if (!existing) {
      return false
    }

    await fs.rm(
      this.userPath(
        id
      ),
      {
        force:
          true,
      }
    )

    return true
  }

  private async write(
    user: TrlUser
  ): Promise<void> {
    await this.ensureDirectory()

    await fs.writeFile(
      this.userPath(
        user.id
      ),
      JSON.stringify(
        user,
        null,
        2
      ),
      'utf-8'
    )
  }

  private async ensureDirectory():
    Promise<void> {
    await fs.mkdir(
      this.userDir,
      {
        recursive:
          true,
      }
    )
  }

  private normalizeEmail(
    email: string
  ): string {
    const normalized =
      email
        .trim()
        .toLowerCase()

    if (
      !normalized ||
      !normalized.includes(
        '@'
      )
    ) {
      throw new Error(
        'Invalid email'
      )
    }

    return normalized
  }

  private userPath(
    id: string
  ): string {
    this.validateId(
      id
    )

    return path.join(
      this.userDir,
      `${id}.json`
    )
  }

  private validateId(
    id: string
  ): void {
    if (
      !id ||
      id.includes('/') ||
      id.includes('\\') ||
      id === '.' ||
      id === '..'
    ) {
      throw new Error(
        'Invalid user id'
      )
    }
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

export const trlUserStore =
  new TrlUserStore()
