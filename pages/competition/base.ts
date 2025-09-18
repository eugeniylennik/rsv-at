import { Page } from '@playwright/test'
import { endpoints } from '@utils/consts/endpoints'
import { test } from '@fixture/fixtures'
import Hints from '@pages/competition/components/hints'
import BasicPage from '@pages/Basic'
import { StatusCodes } from '@utils/consts/codes'

export default class Base extends BasicPage {

  constructor(public page: Page) {
    super(page)
  }

  async navigate(
    idOrAlias: string,
    options: NavigateOptions = {}
  ): Promise<void> {
    const {
      isStartScreen = false,
      disableHints = true,
      waitProjectIsLoaded = true,
      waitRoadmapIsLoaded = false,
      nominationId
    } = options

    // let url = isStartScreen
    // 	? `http://localhost:5174/start-screen/${idOrAlias}`
    // 	: `http://localhost:5174/${idOrAlias}`

    let url = isStartScreen
      ? endpoints.competition.startScreen(idOrAlias)
      : `${endpoints.competition.base()}/${idOrAlias}`

    if (nominationId && !isStartScreen) {
      url = `${url}/${nominationId}`
    }

    return test.step(`Navigate url - ${url}`, async () => {
      await this.page.goto(url)
      if (disableHints) {
        await this.setMobilePromotionClosedLocalStorage()
        await new Hints(this.page).setHintsViewedLocalStorage()
      }
      await this.page.reload()
      await this.waitFor({
        waitProject: waitProjectIsLoaded,
        waitRoadmap: waitRoadmapIsLoaded
      })
    })
  }

  async waitProjectIsLoaded(): Promise<void> {
    return test.step('Waiting project is loaded', async () => {
      try {
        await this.page.waitForResponse(
          resp =>
            resp.url().includes(endpoints.competition.project.createProject()) &&
            resp.status() === StatusCodes.ok,
          { timeout: 30000 }
        )
      } catch (error) {
        throw new Error(`Failed to load project: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    })
  }

  async waitRoadmapIsLoaded(): Promise<void> {
    return test.step('Waiting roadmap is loaded', async () => {
      try {
        await this.page.waitForResponse(
          resp =>
            resp.url().includes(endpoints.competition.participant.roadmap()) &&
            resp.status() === StatusCodes.ok,
          { timeout: 30000 }
        )
      } catch (error) {
        throw new Error(`Failed to load roadmap: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    })
  }

  async setMobilePromotionClosedLocalStorage(): Promise<void> {
    const value = 'true'
    await this.page.evaluate(value => {
      localStorage.setItem('advise-mobile-promotion-closed', value)
    }, value)
  }

  private async waitFor({
    waitProject,
    waitRoadmap
  }: {
    waitProject: boolean,
    waitRoadmap: boolean
  }): Promise<void> {
    const promises: Promise<void>[] = []

    if (waitProject) promises.push(this.waitProjectIsLoaded())
    if (waitRoadmap) promises.push(this.waitRoadmapIsLoaded())

    await Promise.all(promises)
  }
}

interface NavigateOptions {
  isStartScreen?: boolean
  disableHints?: boolean
  waitProjectIsLoaded?: boolean
  waitRoadmapIsLoaded?: boolean
  nominationId?: string
}
