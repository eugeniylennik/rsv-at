import { Page } from '@playwright/test'
import { endpoints } from '@utils/consts/endpoints'
import BasicPage from '@pages/Basic'

export abstract class Base extends BasicPage {

  abstract readonly pages: Pages
  readonly #tabs = this.page.locator('div.tabs')

  protected constructor(public page: Page) {
    super(page)
  }

  private static readonly PAGE_ROUTES: Record<Pages, string> = {
    main: endpoints.web.account.main(),
    competences: endpoints.web.account.competences(),
    projects: endpoints.web.account.projects(),
    learn: endpoints.web.account.learn(),
    internship: endpoints.web.account.internship(),
    more: endpoints.web.account.more()
  }

  private static readonly TAB_ITEMS: Record<Pages, string> = {
    main: 'Основное',
    competences: 'Компетенции',
    projects: 'Проекты',
    learn: 'Обучение',
    internship: 'Стажировки',
    more: 'Ещё'
  }

  async navigate(disableMobilePromo = true): Promise<void> {
    await this.page.goto(Base.PAGE_ROUTES[this.pages])
    if (disableMobilePromo) {
      await this.setAdviseMobilePromotionLocalStorage()
    }
  }

  async clickTabItem(): Promise<void> {
    await this.#tabs.getByText(Base.TAB_ITEMS[this.pages]).click()
  }

  async setAdviseMobilePromotionLocalStorage(): Promise<void> {
    await this.page.evaluate(() => {
      localStorage.setItem(
        'advise-mobile-promotion-closed',
        JSON.stringify({ value: true, ttl: null })
      )
    })
  }
}

export type Pages =
  | 'main'
  | 'competences'
  | 'projects'
  | 'learn'
  | 'internship'
  | 'more'
