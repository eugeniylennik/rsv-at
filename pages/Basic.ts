import { chromium, expect, Locator, Page } from '@playwright/test'
import { test } from '@fixture/fixtures'

const DEFAULT_TIMEOUT = 5000
const DEFAULT_WAIT_STATE = 'visible'

export class BaseError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'BasePageError'
  }
}

export interface WaitOptions {
  state?: 'attached' | 'detached' | 'visible' | 'hidden'
  timeout?: number
}

export type TextContentType = 'textContent' | 'inputValue' | 'innerText'

export interface GetTextOptions {
  type?: TextContentType
  timeout?: number
  trim?: boolean
  context?: Locator
}

export default class BasicPage {
  protected readonly defaultTimeout = DEFAULT_TIMEOUT

  constructor(public readonly page: Page) {
  }

  private getDefaultWaitOptions(options: WaitOptions): Required<WaitOptions> {
    return {
      state: options.state ?? DEFAULT_WAIT_STATE,
      timeout: options.timeout ?? this.defaultTimeout
    }
  }

  private handleError(
    error: unknown,
    message: string,
    locator: Locator
  ): never {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    throw new BaseError(`${message}: ${errorMessage}\nSelector: ${locator}`)
  }

  protected async waitForElement(
    locator: Locator,
    options: WaitOptions = {}
  ): Promise<void> {
    const { state, timeout } = this.getDefaultWaitOptions(options)
    try {
      await test.step(`Wait for element to be ${state}`, async () => {
        await locator.waitFor({ state, timeout })
      })
    } catch (error) {
      this.handleError(error, 'Element wait failed', locator)
    }
  }

  protected async typeInputField(
    locator: Locator,
    value: string | number | undefined,
    options: {
      isClearBefore?: boolean
      isBlur?: boolean
      isScrollNeeded?: boolean
      timeout?: number
      context?: Locator
    } = {}
  ): Promise<void> {
    if (!value?.toString().trim()) {
      throw new BaseError('Value is required for type input')
    }

    const {
      isClearBefore = true,
      isBlur = true,
      isScrollNeeded = true,
      context
    } = options

    try {
      const targetLocator = context
        ? context.locator(locator)
        : locator

      await this.waitForElement(targetLocator, options)

      await test.step(`Type "${value}" into input field`, async () => {
        if (isScrollNeeded) {
          await targetLocator.scrollIntoViewIfNeeded({ timeout: options.timeout ?? this.defaultTimeout })
        }

        if (isClearBefore) {
          await targetLocator.clear()
        }

        await targetLocator.fill(value.toString(), { force: true })

        if (isBlur) {
          await targetLocator.press('Tab')
        }
      })
    } catch (error) {
      this.handleError(
        error,
        `Failed to type into input${context ? ' within context' : ''}`,
        locator
      )
    }
  }

  protected async isElementVisible(
    locator: Locator,
    options: { timeout?: number } = {}
  ): Promise<boolean> {
    const { timeout = this.defaultTimeout } = options
    try {
      await this.waitForElement(locator, { timeout })
      return true
    } catch {
      return false
    }
  }

  protected async getElementText(
    locator: Locator,
    options: GetTextOptions = {}
  ): Promise<string> {
    const { type = 'innerText', timeout = this.defaultTimeout, trim = true, context } = options

    const targetLocator = context
      ? context.locator(locator)
      : locator

    try {
      await targetLocator.waitFor({ state: DEFAULT_WAIT_STATE, timeout })

      return await test.step(`Get ${type} from element`, async () => {
        let text = '';
        const startTime = Date.now()

        while (true) {
          switch (type) {
          case 'textContent':
            text = await targetLocator.textContent() || ''
            break
          case 'inputValue':
            text = await targetLocator.inputValue() || ''
            break
          case 'innerText':
            text = await targetLocator.innerText() || ''
            break
          default:
            throw new BaseError(`Unsupported text content type: ${type}`)
          }

          if (text.trim() !== '' || (Date.now() - startTime) > timeout) {
            break
          }
          await new Promise(resolve => setTimeout(resolve, 100))
        }

        return trim ? text.trim() : text
      })
    } catch (error) {
      this.handleError(error, 'Failed to get element text', locator)
    }
  }

  protected async clickElement(
    locator: Locator,
    options: {
      timeout?: number,
      context?: Locator,
      force?: boolean
    } = {}
  ): Promise<void> {
    const { timeout = this.defaultTimeout, context, force = false } = options

    const targetLocator = context
      ? context.locator(locator)
      : locator

    await test.step('Click element', async () => {
      await this.waitForElement(targetLocator, { timeout })
      await targetLocator.click({ force })
    })
  }

  protected async expectElementToBeVisible(locator: Locator, timeout?: number): Promise<void> {
    await test.step('Expect element to be visible', async () => {
      await expect(locator).toBeVisible({ timeout: timeout ?? this.defaultTimeout })
    })
  }

  protected async expectElementToHaveText(locator: Locator, text: string | RegExp, timeout?: number): Promise<void> {
    await test.step(`Expect element to have text "${text}"`, async () => {
      await expect(locator).toHaveText(text, { timeout: timeout ?? this.defaultTimeout })
    })
  }

  protected async reloadPage(): Promise<void> {
    await test.step('Reload page', async () => {
      await this.page.reload()
    })
  }

  protected async createNewContext(): Promise<Page> {
    return await test.step('Create new browser context', async () => {
      const browser = await chromium.launch()
      const context = await browser.newContext()
      return await context.newPage()
    })
  }
}
