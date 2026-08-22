import {
  randomBytes,
  scrypt,
  timingSafeEqual,
} from 'node:crypto'

const SCRYPT_N =
  16_384

const SCRYPT_R =
  8

const SCRYPT_P =
  1

const KEY_LENGTH =
  64

const MAX_MEMORY =
  64 * 1024 * 1024

/*
 * Used when an email does not exist
 * or credentials are not enabled.
 *
 * We still execute scrypt so login
 * timing does not trivially reveal
 * whether an account exists.
 */
const DUMMY_PASSWORD_HASH =
  [
    'scrypt',
    '16384',
    '8',
    '1',
    'dHJsLWNyZWRlbnRpYWxzLWR1bW15LXNhbHQtdjE=',
    'OzJs2aQ1hsZdF2KuElgsMZ+aS3aWBGjcHnLrxtfVyG0UGZYoK8ARDbq1m1pUjo8PMD1vkBWUWkjY0Uszn6zEHw==',
  ].join('$')

function deriveKey(
  password: string,
  salt: Buffer,
  n: number,
  r: number,
  p: number
): Promise<Buffer> {
  return new Promise(
    (
      resolve,
      reject
    ) => {
      scrypt(
        password,
        salt,
        KEY_LENGTH,
        {
          N: n,
          r,
          p,
          maxmem:
            MAX_MEMORY,
        },
        (
          error,
          derivedKey
        ) => {
          if (error) {
            reject(
              error
            )

            return
          }

          resolve(
            derivedKey as Buffer
          )
        }
      )
    }
  )
}

export function validatePassword(
  password: string
): string | null {
  if (
    password.length < 10
  ) {
    return (
      'Password must contain at least 10 characters'
    )
  }

  if (
    password.length > 128
  ) {
    return (
      'Password must not exceed 128 characters'
    )
  }

  if (
    !password.trim()
  ) {
    return (
      'Password cannot contain only whitespace'
    )
  }

  return null
}

export async function hashPassword(
  password: string
): Promise<string> {
  const validationError =
    validatePassword(
      password
    )

  if (validationError) {
    throw new Error(
      validationError
    )
  }

  const salt =
    randomBytes(
      16
    )

  const derived =
    await deriveKey(
      password,
      salt,
      SCRYPT_N,
      SCRYPT_R,
      SCRYPT_P
    )

  return [
    'scrypt',

    SCRYPT_N,
    SCRYPT_R,
    SCRYPT_P,

    salt.toString(
      'base64'
    ),

    derived.toString(
      'base64'
    ),
  ].join('$')
}

export async function verifyPassword(
  password: string,
  encodedHash: string
): Promise<boolean> {
  try {
    const parts =
      encodedHash.split(
        '$'
      )

    if (
      parts.length !== 6 ||
      parts[0] !==
        'scrypt'
    ) {
      return false
    }

    const n =
      Number(
        parts[1]
      )

    const r =
      Number(
        parts[2]
      )

    const p =
      Number(
        parts[3]
      )

    /*
     * Do not accept arbitrary
     * parameters from stored data.
     *
     * This prevents a corrupted
     * credential record from
     * requesting unreasonable CPU
     * or memory.
     */
    if (
      n !== SCRYPT_N ||
      r !== SCRYPT_R ||
      p !== SCRYPT_P
    ) {
      return false
    }

    const salt =
      Buffer.from(
        parts[4],
        'base64'
      )

    const expected =
      Buffer.from(
        parts[5],
        'base64'
      )

    if (
      expected.length !==
      KEY_LENGTH
    ) {
      return false
    }

    const actual =
      await deriveKey(
        password,
        salt,
        n,
        r,
        p
      )

    return timingSafeEqual(
      actual,
      expected
    )
  } catch {
    return false
  }
}

export async function verifyPasswordOrDummy(
  password: string,
  encodedHash:
    string | null | undefined
): Promise<boolean> {
  return verifyPassword(
    password,
    encodedHash ??
      DUMMY_PASSWORD_HASH
  )
}
