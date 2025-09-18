import { Page } from '@playwright/test'
import BasicPage from '@pages/Basic'
import { test } from '@fixture/fixtures'

export default class ConfirmPage extends BasicPage {

  protected readonly selectors = {
    inputCode: this.page.getByTestId('input-code'),
    btnRepeat: this.page.getByTestId('btn-codeRepeat'),
    btnCodeSubmit: this.page.getByTestId('btn-confirmSubmit')
  } as const

  constructor(public page: Page) {
    super(page)
  }

  async submit2FaCode(): Promise<void> {
    await test.step('Submit 2FA code', async () => {
      const code = process.env.CODE
      if (!code) {
        throw new Error('Provide env CODE in .env file')
      }
      await this.typeInputField(this.selectors.inputCode, code)
      await this.clickElement(this.selectors.btnCodeSubmit)
    })
  }
}

