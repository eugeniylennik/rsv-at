import { expect, Locator, Page } from '@playwright/test'
import Base from '@pages/competition/base'
import { test } from '@fixture/fixtures'

export default class Nomination extends Base {

  private readonly selectors = {
    totalScore: this.page.getByTestId('totalScore'),
    status: this.page.getByTestId('status'),
    referral: this.page.getByTestId('btnReferral'),
    errorMessage: this.page.getByTestId('error-message-upper'),
    btnNominations: this.page.getByTestId('btnNominations'),
    btnProjects: this.page.getByTestId('btnProjects')
  }

  get btnNominations(): Locator {
    return this.selectors.btnNominations
  }

  get btnProjects(): Locator {
    return this.selectors.btnProjects
  }

  constructor(public page: Page) {
    super(page)
  }

  get score(): Locator {
    return this.selectors.totalScore
  }

  async getScore(): Promise<number> {
    return test.step('Getting total score nomination', async () => {
      const score = await this.getElementText(this.selectors.totalScore, { type: 'innerText' })
      return parseInt(score.trim(), 10)
    })
  }

  async getStatus(): Promise<string> {
    return test.step('Getting participant status nomination', async () => {
      return await this.getElementText(this.selectors.status, { type: 'innerText' })
    })
  }

  async clickReferral(): Promise<void> {
    await test.step('Click referral program button', async () => {
      await this.clickElement(this.selectors.referral)
    })
  }

  async reloadPage(): Promise<void> {
    return super.reloadPage()
  }

  async expectTotalScore(expectedScore?: string | number): Promise<void> {
    await test.step(`Expect total score: ${expectedScore}`, async () => {
      await expect(this.selectors.totalScore).toHaveText(String(expectedScore))
    })
  }

  async expectErrorMessage(errorMessage: string): Promise<void> {
    await test.step(`Expect error message: ${errorMessage}`, async () => {
      await expect(this.selectors.errorMessage).toHaveText(errorMessage)
    })
  }

  async clickLookAnotherNomination(): Promise<void> {
    await test.step('Click look another nomination button', async () => {
      await this.clickElement(this.selectors.btnNominations)
    })
  }
}
