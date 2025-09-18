import { expect, Page } from '@playwright/test'
import BasicPage from '@pages/Basic'
import { tRegistration } from '@utils/models/identity.types'
import { test } from '@fixture/fixtures'

export default class Header extends BasicPage {

  private readonly header = this.page.getByTestId('header')

  private readonly selectors = {
    userDisplayName: this.header.getByTestId('userDisplayName')
  }

  constructor(public page: Page) {
    super(page)
  }

  async expectUserName(user: tRegistration): Promise<void> {
    await test.step(`Expect user name: ${user.FirstName} ${user.LastName}`, async () => {
      const userInfo = await this.getElementText(this.selectors.userDisplayName, { timeout: 10000 })
      expect(userInfo).toBe(`${user.FirstName} ${user.LastName}`)
    })
  }
}
