import Base from '@pages/competition/base'
import { expect, Locator, Page } from '@playwright/test'
import { Attributes, Buttons, Class, Parent } from '@utils/consts/attributes'
import { test } from '@fixture/fixtures'

export default class StartScreen extends Base {

  private readonly selectors = {
    projectName: this.page.getByTestId('projectName'),
    greetingText: this.page.getByTestId('projectGreeteing'),
    buttonStart: this.page.getByRole('button', { name: /^(Начать|Добавить)$/ }),
    nominationName: (title: string): Locator => this.page.getByTestId(title).getByTestId(`title-${title}`),
    statements: this.page.getByTestId('statements'),
    statementText: 'span.checkbox__text',
    countMaxNomination: this.page.getByTestId('participantMaxNominations')
  }

  constructor(public page: Page) {
    super(page)
  }

  async clickBtnStart(waitRoadmapIsLoaded = true): Promise<void> {
    await test.step('Click start button', async () => {
      await this.clickElement(this.selectors.buttonStart)
    })

    if (waitRoadmapIsLoaded) {
      await this.waitRoadmapIsLoaded()
    }
  }

  async selectNominations(nominationNames: string[]): Promise<void> {
    if (!nominationNames.length) {
      throw new Error('Nomination name is required to select nomination')
    }

    await test.step(`Select nominations: ${nominationNames.join(', ')}`, async () => {
      for (const nomination of nominationNames) {
        const nominationLocator = this.selectors.nominationName(nomination)

        await expect(nominationLocator).toBeVisible()
        await this.clickElement(nominationLocator)

        const parentElement = nominationLocator.locator(Parent)
        await expect(parentElement).toHaveClass(new RegExp(Attributes.Active))
      }
    })
  }

  async isNominationsAvailable(nominations: string[]): Promise<boolean> {
    if (nominations.length === 0) {
      throw new Error('Nomination name is required')
    }

    return test.step(`Check nominations availability: ${nominations.join(', ')}`, async () => {
      const checks = await Promise.all(
        nominations.map(async nomination =>
          await this.selectors.nominationName(nomination).isVisible()
        )
      )
      return checks.every(Boolean)
    })
  }

  async isNominationDisabled(nomination: string): Promise<boolean> {
    return test.step(`Check if nomination "${nomination}" is disabled`, async () => {
      const element = this.selectors.nominationName(nomination)
      const classAttribute = await element.getAttribute(Class)
      return classAttribute?.includes('disabled') ?? false
    })
  }

  async checkStatements(statements?: string[]): Promise<void> {
    return test.step('Confirm statements', async () => {
      if (statements?.length) {
        for (const statement of statements) {
          await test.step(`Confirm statement: "${statement}"`, async () => {
            const statementLocator = this.selectors.statements.locator(this.selectors.statementText)
              .getByText(statement, { exact: true })
            await this.clickElement(statementLocator)
          })
        }
        return
      }

      const elements = await this.selectors.statements.all()
      for (const element of elements) {
        await test.step('Confirm statement', async () => {
          const statementTextLocator = element.locator(this.selectors.statementText)
          await this.clickElement(statementTextLocator)
        })
      }
    })
  }

  async expectStartScreenUrl(url: string): Promise<void> {
    await test.step(`Expect start screen url: ${url}`, async () => {
      await expect(this.page).toHaveURL(url)
    })
  }

  async expectProjectName(name: string): Promise<void> {
    await test.step(`Expect project name: ${name}`, async () => {
      await expect(this.selectors.projectName).toHaveText(name)
    })
  }

  async expectGreetingText(text: string): Promise<void> {
    await test.step(`Expect greeting text: ${text}`, async () => {
      await expect(this.selectors.greetingText).toHaveText(text)
    })
  }

  async expectButtonStartEnabled(isEnabled = true): Promise<void> {
    await test.step('Expect button start enabled', async () => {
      if (isEnabled) {
        await expect(this.selectors.buttonStart).toBeEnabled()
      } else {
        await expect(this.selectors.buttonStart).toHaveClass(Buttons.Disabled)
      }
    })
  }

  async expectCountMaxNominations(count: string | number): Promise<void> {
    await test.step('Expect count max nominations', async () => {
      await expect(this.selectors.countMaxNomination).toHaveText(String(count))
    })
  }

  async expectNominationDisabled(nomination: string): Promise<void> {
    await test.step(`Expect nomination "${nomination}" is disabled`, async () => {
      expect(this.isNominationDisabled(nomination)).toBeTruthy()
    })
  }
}
