import { APIResponse } from '@playwright/test'
import { test } from '@fixture/fixtures'
import { Helpers } from '@utils/helpers'

export async function handleResponse<T>(response: APIResponse, operation: string): Promise<T> {
  if (!response.ok()) {
    throw new Error(
      `Failed to ${operation} - Status: ${response.status()}, Error: ${await response.text()}`
    )
  }
  try {
    return await response.json() as T
  } catch {
    return {} as T
  }
}

export function executeReq<T>(
  step: string,
  action: () => Promise<APIResponse>,
  options: {
    validateInput?: () => void
    validateResponse?: (resp: T) => void
    transformResponse?: (data: Awaited<T>) => Awaited<T>
    retryCount?: number
    retryDelay?: number
    timeoutMs?: number
  } = {}
): Promise<T> {
  return test.step(step, async () => {
    const {
      validateInput,
      validateResponse,
      transformResponse,
      retryCount = 0,
      retryDelay = 1000,
      timeoutMs = 30000
    } = options

    if (validateInput) {
      validateInput()
    }

    return await Helpers.retry<T>(
      async () => {
        const resp = await action()
        let result = await handleResponse<T>(resp, step)

        if (transformResponse) {
          result = transformResponse(result)
        }
        if (validateResponse) {
          validateResponse(result)
        }
        return result
      },
      {
        maxRetries: retryCount,
        delayMs: retryDelay,
        timeoutMs: timeoutMs,
        exponentialBackoff: true
      }
    )
  })
}
