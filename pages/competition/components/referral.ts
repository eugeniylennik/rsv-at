import BasicPage from '@pages/Basic'
import { expect, Page } from '@playwright/test'
import { test } from '@fixture/fixtures'

export default class Referral extends BasicPage {

  private readonly referral = this.page.getByTestId('referral')

  private readonly selectors = {
    referralCounter: this.referral.getByTestId('referralCount'),
    btnCopyLink: this.referral.getByTestId('btnCopy')
  }

  constructor(page: Page) {
    super(page)
  }

  async getReferralLink(): Promise<string> {
    return test.step('Copy referral link', async () => {
      await this.clickElement(this.selectors.btnCopyLink)
      return await this.getClipboardText()
    })
  }

  private async getClipboardText(): Promise<string> {
    return test.step('Retrieve text from clipboard', async () => {
      try {
        return await this.page.evaluate(async () => {
          return await navigator.clipboard.readText()
        })
      } catch (error) {
        console.error('Error reading text from clipboard:', error)
        return ''
      }
    })
  }

  async openReferralLink(link: string): Promise<Page> {
    return test.step(`Open referral link: ${link} using new context`, async () => {
      const page = await this.createNewContext()
      await page.goto(link)
      return page
    })
  }

  async getReferralCount(): Promise<number> {
    return test.step('Get referral count', async () => {
      const count = await this.getElementText(this.selectors.referralCounter, { type: 'innerText' })
      return parseInt(count.trim(), 10)
    })
  }

  async expectReferralCount(expectedCount: string | number): Promise<void> {
    return test.step(`Expect referral count: ${expectedCount}`, async () => {
      await expect(this.selectors.referralCounter).toHaveText(String(expectedCount))
    })
  }
}
