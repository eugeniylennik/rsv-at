import { expect, Locator, Page } from '@playwright/test'
import { Attributes, Class } from '@utils/consts/attributes'
import Confirm from '@pages/competition/components/confirm'
import BasicPage from '@pages/Basic'
import { test } from '@fixture/fixtures'

export default class Tabs extends BasicPage {

  private readonly tabs = this.page.getByTestId('nomination-tabs')
  private readonly menu = this.page.getByTestId('menu')

  private readonly selectors = {
    activeTab: this.tabs.getByTestId('nomination-tab-active'),
    btnAddNomination: this.tabs.getByTestId('addNomination'),
    tabActionsButtons: this.tabs.getByTestId('nomination-tab-active-icon-details'),
    nominationInfo: this.menu.getByTestId('nominationInfo'),
    exitNomination: this.menu.getByTestId('exitNomination'),
    getNominationByName: (nomination: string): Locator => this.menu.getByTestId(nomination)
  }

  get btnExitNomination(): Locator {
    return this.selectors.exitNomination
  }

  constructor(public page: Page) {
    super(page)
  }

  async isActiveNominationTab(name: string): Promise<boolean> {
    return test.step(`Check if nomination tab "${name}" is active`, async () => {
      const className = await this.selectors.activeTab.getAttribute(Class)
      return className?.includes(Attributes.Active) ?? false
    })
  }

  async clickActiveTabActionButton(): Promise<void> {
    return test.step('Click actions button on active tab', async () => {
      await this.clickElement(this.selectors.tabActionsButtons)
    })
  }

  async clickBtnAddNomination(): Promise<void> {
    return test.step('Click "Add Nomination" button', async () => {
      await this.clickElement(this.selectors.btnAddNomination)
    })
  }

  async closeActiveNomination(): Promise<void> {
    return test.step('Close active nomination', async () => {
      if (!await this.menu.isVisible()) {
        await this.clickActiveTabActionButton()
      }
      await this.clickElement(this.selectors.exitNomination)
      await new Confirm(this.page).clickBtnConfirmExist()
    })
  }

  async isNominationsAvailable(nominations: string[]): Promise<boolean> {
    return test.step('Check availability of nominations', async () => {
      if (!nominations.length) {
        throw new Error('Nomination name is required')
      }
      await this.waitForElement(this.menu)
      return await Promise.all(
        nominations.map(nomination => this.selectors.getNominationByName(nomination).isVisible())
      ).then(results => results.every(Boolean))
    })
  }

  async expectAvailableNominations(nominations: string[]): Promise<void> {
    return test.step('Verify nominations are available', async () => {
      if (!await this.menu.isVisible()) {
        await this.clickActiveTabActionButton()
      }
      const areAvailable = await this.isNominationsAvailable(nominations)
      expect(areAvailable).toBeTruthy()
    })
  }

  async expectActiveNominationNameTab(name: string): Promise<void> {
    return test.step(`Verify active tab is "${name}"`, async () => {
      const isActive = await this.isActiveNominationTab(name)
      expect(isActive).toBeTruthy()
    })
  }

  async expectAddNominationButtonVisible(isVisible: boolean): Promise<void> {
    return test.step(`Expect add nomination button to be ${isVisible ? 'visible' : 'hidden'}`, async () => {
      await expect(this.selectors.btnAddNomination).toBeVisible({ visible: isVisible })
    })
  }
}
