import { Base, Pages } from '@pages/web/account/base'
import { expect, Locator, Page } from '@playwright/test'
import { Parent } from '@utils/consts/attributes'
import { test } from '@fixture/fixtures'

export default class Main extends Base {

  constructor(page: Page) {
    super(page)
  }

  readonly pages: Pages = 'main'
  private readonly main = this.page.locator('div.tab-wrapper')
  private readonly titleCard = this.page.locator(':where(h3.tabs-card__header-title, h3.empty-tabs-card__header-title)')

  private getBlock(block: Block): Locator {
    const texts = {
      projects: 'Проекты',
      courses: 'Обучение'
    }
    return this.main
      .locator(this.titleCard)
      .filter({ hasText: texts[block] })
      .locator(Parent)
      .locator(Parent)
  }

  private get projects(): Locator {
    return this.getBlock('projects')
  }

  private get courses(): Locator {
    return this.getBlock('courses')
  }

  get projectCount(): Locator {
    return this._projectCount
  }

  get projectName(): Locator {
    return this._projectName
  }

  private readonly _projectCount = this.projects.locator('span.tabs-card__header-count')
  private readonly _projectName = this.projects.locator(':where(h4.tabs-card__body-card-top-info-title, div.empty-tabs-card__empty)')

  async getProjectCount(): Promise<string> {
    return test.step('Get project count', async () => {
      return this.getElementText(this.projectCount, { type: 'innerText' })
    })
  }

  async getProjectName(): Promise<string> {
    return test.step('Get project name', async () => {
      return this.getElementText(this.projectName, { type: 'innerText' })
    })
  }

  async expectProjectCount(count: string | number): Promise<void> {
    await test.step('Expect project count', async () => {
      await expect(this.projectCount).toHaveText(String(count))
    })
  }

  async expectProjectName(name: string): Promise<void> {
    await test.step('Expect project name', async () => {
      await expect(this.projectName).toHaveText(name)
    })
  }
}

type Block =
  | 'projects'
  | 'courses'
