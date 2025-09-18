import { Page } from '@playwright/test'
import BasicPage from '@pages/Basic'

export default class Code extends BasicPage {

  readonly #modal = this.page.locator('ul.iti__country-list')
  readonly #listCode = this.#modal.locator('li')

  constructor(public page: Page) {
    super(page)
  }

  async selectByDialCode(code: number): Promise<void> {
    await this.clickElement(this.#listCode.locator(`data-dial-code=${code}`))
  }

  async selectByCountryCode(code: string): Promise<void> {
    await this.clickElement(this.#listCode.locator(`data-country-code=${code}`))
  }
}

export const countryCode = {
  ru: '+7',
  by: '+375',
  az: '+994',
  am: '+374',
  kg: '+996'
}
