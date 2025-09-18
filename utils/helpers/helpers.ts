import { test as base } from '@playwright/test'
import { faker } from '@faker-js/faker'
import { createHash, randomBytes, webcrypto } from 'node:crypto'

const crypto = webcrypto

export class Helpers {

  static parameterizedTest<T>(
    title: string,
    testData: T[],
    testFn: (data: T) => Promise<void>
  ): void {
    for (const data of testData) {
      base(title, async () => {
        await testFn(data)
      })
    }
  }

  static async retry<T>(
    fn: () => Promise<T>,
    options: {
      maxRetries?: number;
      delayMs?: number;
      timeoutMs?: number;
      exponentialBackoff?: boolean
    } = {}
  ): Promise<T> {
    const {
      maxRetries = 3,
      delayMs = 1000,
      timeoutMs = 30000,
      exponentialBackoff = false
    } = options

    const startTime = Date.now()
    let attempts = 0
    let lastError: Error | undefined

    while (attempts <= maxRetries) {
      try {
        return await fn()
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error))
        attempts++

        if (attempts > maxRetries || (Date.now() - startTime) >= timeoutMs) {
          throw new Error(
            `Function failed after ${attempts} attempts: ${lastError.message}`
          )
        }
        const currentDelay = exponentialBackoff
          ? delayMs * Math.pow(2, attempts - 1) * (0.5 + Math.random() * 0.5)
          : delayMs

        await new Promise(resolve => setTimeout(resolve, currentDelay))
      }
    }

    throw new Error('Unexpected error in retry function')
  }

  static async waitForCondition(
    conditionFn: () => boolean | Promise<boolean>,
    options: {
      timeoutMs?: number;
      pollingIntervalMs?: number;
      errorMessage?: string
    } = {}
  ): Promise<void> {
    const {
      timeoutMs = 30000,
      pollingIntervalMs = 500,
      errorMessage = 'Condition not met'
    } = options
    const startTime = Date.now()

    while (Date.now() - startTime < timeoutMs) {
      if (await conditionFn()) {
        return
      }
      await new Promise(resolve => setTimeout(resolve, pollingIntervalMs))
    }

    throw new Error(errorMessage)
  }

  static generateRandomString(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    const randomBytes = new Uint8Array(length)
    crypto.getRandomValues(randomBytes)
    return Array.from(randomBytes)
      .map(x => chars[x % chars.length])
      .join('')
  }

  static dec2hex(dec: number): string {
    return ('0' + dec.toString(16)).substr(-2)
  }

  static generateCodeVerifier(): string {
    const array = randomBytes(32)
    return Array.from(array, (byte) => Helpers.dec2hex(byte)).join('')
  }

  static sha256(plain: string): Buffer {
    return createHash('sha256').update(plain).digest()
  }

  static base64UrlEncode(arrayBuffer: ArrayBuffer): string {
    let str = ''
    const bytes = new Uint8Array(arrayBuffer)
    const len = bytes.byteLength
    for (let i = 0; i < len; i++) {
      str += String.fromCharCode(bytes[i])
    }
    return btoa(str)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '')
  }

  static challengeFromVerifier(verifier: string): string {
    const hashed = Helpers.sha256(verifier)
    return Helpers.base64UrlEncode(hashed)
  }

  static getDateNowISO(): string {
    return new Date().toISOString()
  }

  static addTimeToDate(date: Date, years = 0, days = 0): Date {
    const resultDate = new Date(date)
    resultDate.setFullYear(resultDate.getFullYear() + years)
    resultDate.setDate(resultDate.getDate() + days)
    return resultDate
  }

  static generateDates(type: 'project' | 'stage' | 'task' | 'activity'): { dateStart: string, dateEnd: string } {
    const now = new Date()
    const dateStart = Helpers.getDateNowISO()

    interface TimeOffset {
      years: number
      days: number
      hours?: number
      minutes?: number
    }

    const offsets: Record<typeof type, TimeOffset> = {
      project: { years: 1, days: 0, hours: 0, minutes: 0 },
      stage: { years: 1, days: 0, hours: 0, minutes: -1 },
      task: { years: 1, days: 0, hours: 0, minutes: -2 },
      activity: { years: 1, days: 0, hours: 0, minutes: 0 }
    }

    const { years, days, hours = 0, minutes = 0 } = offsets[type]

    const endDate = new Date(now)
    endDate.setFullYear(endDate.getFullYear() + years)
    endDate.setDate(endDate.getDate() + days)
    endDate.setHours(endDate.getHours() + hours)
    endDate.setMinutes(endDate.getMinutes() + minutes)

    const dateEnd = endDate.toISOString()
    const formattedDateStart = type === 'activity' ? now.toISOString().slice(0, 16) : dateStart
    const formattedDateEnd = type === 'activity' ? dateEnd.slice(0, 16) : dateEnd

    return { dateStart: formattedDateStart, dateEnd: formattedDateEnd }
  }

  static generatePhoneNumber(): string {
    return '+7999' + Array.from(
      { length: 7 },
      () => Math.floor(Math.random() * 10)
    ).join('')
  }

  static generateEmail(): string {
    return faker.internet.email().toLowerCase()
  }

  static generateUUIDv4(): string {
    return crypto.randomUUID()
  }

  static compareObjects<T extends Record<string, unknown>, U extends Record<string, unknown>>(
    actual: T,
    expected: U,
    keys?: (keyof U)[]
  ): { passed: boolean; mismatches: { key: string; expected: unknown; actual: unknown }[] } {
    const keysToCompare = keys || Object.keys(expected) as (keyof U)[]
    const mismatches: { key: string; expected: unknown; actual: unknown }[] = []

    for (const key of keysToCompare) {
      const stringKey = String(key)
      const actualValue = actual[stringKey as keyof T]
      const expectedValue = expected[key]

      if (!this.equals(expectedValue, actualValue)) {
        mismatches.push({
          key: stringKey,
          expected: expectedValue,
          actual: actualValue
        })
      }
    }

    return {
      passed: mismatches.length === 0,
      mismatches
    }
  }

  private static equals(expected: unknown, actual: unknown): boolean {
    if (expected == null || actual == null) {
      return expected === actual
    }

    if (typeof expected === 'string' && typeof actual === 'string') {
      const isoDatePattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/
      if (isoDatePattern.test(expected) && isoDatePattern.test(actual)) {
        try {
          const expectedDate = new Date(expected)
          const actualDate = new Date(actual)
          return expectedDate.getTime() === actualDate.getTime()
        } catch {
          return expected === actual
        }
      }
    }

    if (typeof expected === 'object' && typeof actual === 'object') {
      if (expected instanceof Date && actual instanceof Date) {
        return expected.getTime() === actual.getTime()
      }

      if (Array.isArray(expected) && Array.isArray(actual)) {
        if (expected.length !== actual.length) return false
        return expected.every((val, idx) => this.equals(val, actual[idx]))
      }

      try {
        return JSON.stringify(expected) === JSON.stringify(actual)
      } catch {
        return expected === actual
      }
    }

    return expected === actual
  }

  static expectObjectsToMatch<T extends Record<string, any>, U extends Record<string, unknown>>(
    actual: T,
    expected: U,
    keys?: (keyof U)[]
  ): void {
    const result = this.compareObjects(actual, expected, keys)

    if (!result.passed) {
      const errorMessage = result.mismatches
        .map(mismatch =>
          `Key '${mismatch.key}' mismatch:\n  Expected: ${JSON.stringify(mismatch.expected)}\n  Actual: ${JSON.stringify(mismatch.actual)}`
        )
        .join('\n')

      throw new Error(`Objects do not match:\n${errorMessage}`)
    }
  }
}
