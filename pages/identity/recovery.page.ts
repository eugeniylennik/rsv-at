import { test } from '@fixture/fixtures'
import { Base, Pages } from '@pages/identity/base'
import { Page } from '@playwright/test'

export class RecoveryPage extends Base {

  pages: Pages = 'Recovery'

  protected readonly selectors = {
    ...super.getBaseSelectors(),
    btnRecoverySubmit: this.page.getByTestId('btn-recoverySubmit'),
    btnChangePasswordSubmit: this.page.getByTestId('btn-changePasswordSubmit')
  }

  constructor(public page: Page) {
    super(page)
  }

  async clickBtnRecoverySubmit(): Promise<void> {
    await test.step('Click recovery submit button', async () => {
      await this.clickElement(this.selectors.btnRecoverySubmit)
    })
  }

  async clickBtnChangePasswordSubmit(): Promise<void> {
    await test.step('Click change password submit button', async () => {
      await this.clickElement(this.selectors.btnChangePasswordSubmit)
    })
  }

  async submitNewPassword(password: string): Promise<void> {
    await test.step('Submit new password', async () => {
      await test.step(`Type new password: ${password}`, async () => {
        await this.typePassword(password)
      })

      await test.step(`Type confirmation new password: ${password}`, async () => {
        await this.typeConfirmPassword(password)
      })

      await this.clickBtnChangePasswordSubmit()
    })
  }
}
