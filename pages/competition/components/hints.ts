import { Locator, Page } from '@playwright/test'
import BasicPage from '@pages/Basic'

export default class Hints extends BasicPage {

  readonly #hint = this.page.locator('div.rsv-hint')
  readonly #btnOk = this.#hint.locator('button.rsv-hint__button')
  readonly #btnClose = this.#hint.locator('a')

  constructor(public page: Page) {
    super(page)
  }

  get btnOk(): Locator {
    return this.#btnOk
  }

  get btnClose(): Locator {
    return this.#btnClose
  }

  async closeHint(): Promise<void> {
    await this.clickElement(this.btnClose)
  }

  async setHintsViewedLocalStorage(): Promise<void> {
    const expirationDate = new Date()
    expirationDate.setMonth(expirationDate.getMonth() + 3)

    const hintsConfig: HintsStorage = {
      hideAll: true,
      expire: expirationDate.toISOString()
    }

    await this.page.evaluate((config) => {
      localStorage.setItem('rsv-hints', JSON.stringify(config))
    }, hintsConfig)
  }
}

interface HintsStorage {
  hideAll: boolean
  expire: string
}
