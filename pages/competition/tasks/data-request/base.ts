import { expect, Locator, Page } from '@playwright/test'
import BasicPage from '@pages/Basic'
import { test } from '@fixture/fixtures'
import { Month } from '@utils/consts/date'
import path from 'path'
import { Task } from '@utils/consts/messages'
import { Parent } from '@utils/consts/attributes'

export abstract class Base extends BasicPage {

  abstract navItem: tNavItems

  protected readonly selectors = {
    navItems: this.page.getByTestId('data-request-nav'),
    taskTitle: this.page.getByTestId('data-request-title__title'),
    notice: this.page.getByTestId('data-request-notice'),
    noticeText: this.page.getByTestId('data-request-notice-text'),
    btnOk: this.page.getByTestId('btnOK'),
    getFormSelectOptions: (catalog: string): Locator =>
      this.page.getByTestId(`form-select-options-${catalog}`),
    btnNext: this.page.getByTestId('btnNext'),
    btnSubmit: this.page.getByTestId('btnSave'),
    inputSearch: this.page.getByTestId('inputSearch'),
    optionValue: this.page.getByTestId('option-value'),
    optionClose: this.page.getByTestId('option-close'),
    option: this.page.getByTestId('option'),
    dateStartMonth: this.page.getByTestId('startDateMonth'),
    dateStartYear: this.page.getByTestId('startDateYear'),
    dateEndMonth: this.page.getByTestId('finishDateMonth'),
    dateEndYear: this.page.getByTestId('finishDateYear'),
    document: this.page.getByTestId('supportingDoc'),
    taskScore: this.page.getByTestId('taskScore'),
    taskMessageWaiting: this.page.getByTestId('data-request-title__waiting-message'),
    taskMessageComplete: this.page.getByTestId('data-request-title__completed-message')
  }

  protected readonly calendar = {
    yearButton: this.page.getByRole('button', { name: 'Open years overlay' }),
    monthButton: this.page.getByRole('button', { name: 'Open months overlay' }),
    yearItem: (year: number): Locator => this.page.locator(`data-test=${year}`),
    monthItem: (month: string): Locator => this.page.locator(`data-test=${month}`),
    dayItem: (date: Date): Locator => this.page.locator(`data-test=${date}`)
  }

  private readonly file = this.page.getByTestId('file')
  protected readonly fileLink = this.file.getByTestId('file')

  protected getBaseSelectors() {
    return this.selectors
  }

  protected constructor(public page: Page) {
    super(page)
  }

  get taskScores(): Locator {
    return this.selectors.taskScore
  }

  async clickBtnNext(): Promise<void> {
    await test.step('Click button next', async () => {
      await this.clickElement(this.selectors.btnNext)
    })
  }

  async clickBtnSubmit(): Promise<void> {
    await test.step('Click button submit', async () => {
      await this.clickElement(this.selectors.btnSubmit)
    })
  }

  async clickNavItem(): Promise<void> {
    const navItem = this.selectors.navItems
    const navItemMap: Record<tNavItems, Locator> = {
      Main: navItem.getByTestId('Main'),
      Contacts: navItem.getByTestId('Contacts'),
      School: navItem.getByTestId('EducationSchool'),
      Higher: navItem.getByTestId('EducationHigher'),
      Career: navItem.getByTestId('Careers'),
      Documents: navItem.getByTestId('Documents'),
      Other: navItem.getByTestId('Additionally'),
      Additionally: navItem.getByTestId('Additionally')
    }
    await test.step(`Click navigation tab item: ${navItemMap[this.navItem]}`, async () => {
      await this.clickElement(navItemMap[this.navItem])
    })
  }

  async selectOption(
    parentLocator: Locator,
    value: string | number,
    form: string,
    config?: SelectOptionConfig
  ): Promise<void>
  async selectOption(
    parentLocator: Locator,
    value: string[],
    form: string,
    config?: SelectOptionConfig
  ): Promise<void>

  async selectOption(
    parentLocator: Locator,
    value: string | string[] | number,
    catalog: string,
    config: SelectOptionConfig = {
      isSearch: false,
      isAutoClose: false,
      isClearBefore: false
    }
  ): Promise<void> {
    await test.step(`Select ${value.toString()} in ${catalog}`, async () => {
      const options = Array.isArray(value) ? value : [value]
      const formSelect = this.selectors.getFormSelectOptions(catalog)

      if (config.isClearBefore) {
        const options = await parentLocator.locator(
          this.selectors.optionValue
        ).all()
        for (const option of options) {
          await parentLocator.locator(
            this.selectors.optionClose
          ).click()
        }
      }

      await this.clickElement(parentLocator)
      await this.waitForElement(formSelect)

      for (const option of options) {
        if (config.isSearch) {
          await this.typeInputField(
            formSelect.locator(this.selectors.inputSearch),
            option
          )
          await this.page.waitForTimeout(100)
        }

        const optionLocator = formSelect
          .locator(this.selectors.option)
          .filter({ hasText: option.toString() })
          .first()

        await this.clickElement(optionLocator)
      }

      if (config.isAutoClose) {
        await this.clickElement(parentLocator)
      }
    })
  }

  async setDateStart(
    date: {
      month: string,
      year: number
    },
    month = 'startDateMonth',
    year = 'startDateYear'
  ): Promise<void> {
    await test.step(`Set date start: ${date.month} ${date.year}`, async () => {
      const _month = Object.values(Month).includes(date.month)
      if (!_month) {
        throw Error('Month is undefined')
      }
      await this.selectOption(
        this.selectors.dateStartMonth,
        date.month,
        month
      )
      await this.selectOption(
        this.selectors.dateStartYear,
        date.year,
        year
      )
    })
  }

  async setDateEnd(
    date: {
      month: string,
      year: number
    },
    month = 'finishDateMonth',
    year = 'finishDateYear'
  ): Promise<void> {
    await test.step(`Set date end: ${date.month} ${date.year}`, async () => {
      const _month = Object.values(Month).includes(date.month)
      if (!_month) {
        throw Error('Month is undefined')
      }
      await this.selectOption(
        this.selectors.dateEndMonth,
        date.month,
        month
      )
      await this.selectOption(
        this.selectors.dateEndYear,
        date.year,
        year
      )
    })
  }

  async uploadDocument(): Promise<void> {
    await test.step('Upload document', async () => {
      const filePath = path.join('tmp', 'logo.png')
      const fileChooserPromise = this.page.waitForEvent('filechooser')
      await this.clickElement(this.selectors.document.locator(Parent))
      const fileChooser = await fileChooserPromise
      await fileChooser.setFiles(filePath)
    })
  }

  // async isFieldValidationErrorPrompt(field: Locator, prompt: string): Promise<boolean> {
  // 	const attr = await field.getAttribute(Class)
  // 	const fieldTypes: FieldType[] = [
  // 		{ attribute: Attributes.SelectField, promptLocator: this.#promptSelect },
  // 		{ attribute: Attributes.SelectMultiAutoCompleteField, promptLocator: this.#promptMultiSelect },
  // 		{ attribute: Attributes.TextAreaField, promptLocator: this.#promptTextArea }
  // 	]
  // 	const fieldType = fieldTypes.find(type => attr?.includes(type.attribute))
  // 	if (fieldType) {
  // 		const isVisible = await field.locator(Parent).locator(fieldType.promptLocator).isVisible()
  // 		const promptText = await field.locator(Parent).locator(fieldType.promptLocator).innerText()
  // 		return isVisible && promptText === prompt
  // 	}
  // 	const isVisible = await field.locator(Parent).locator(this.#promptInput).isVisible()
  // 	const promptText = await field.locator(Parent).locator(this.#promptInput).innerText()
  // 	return isVisible && promptText === prompt
  // }

  protected async verifyFields<T>(
    expected: T,
    fieldMap: Map<string, {
      actual: () => Promise<unknown>
      field: string
    }>
  ): Promise<void> {
    const getExpectedValue = (value: unknown): unknown => {
      if (!value) return value

      if (Array.isArray(value)) {
        return value.length > 0 && typeof value[0] === 'object'
          ? value.map(item => ('field_value' in item ? item.field_value : item))
          : value
      }

      return typeof value === 'object'
        ? ('field_value' in value ? value.field_value : value)
        : value
    }

    for (const [key, value] of Object.entries(expected as Record<string, unknown>)) {
      if (value === undefined || !fieldMap.has(key)) continue

      const field = fieldMap.get(key)!
      const actualValue = await field.actual()
      const expectedValue = getExpectedValue(value)

      expect.soft(
        actualValue,
        `${field.field} mismatch: expected "${expectedValue}", but got "${actualValue}"`
      ).toStrictEqual(expectedValue)
    }
  }

  async expectTaskMessageWaiting(): Promise<void> {
    return test.step('Expect task message waiting', async () => {
      await expect(this.selectors.taskMessageWaiting).toHaveText(Task.waiting)
    })
  }

  async expectTaskMessageCompleted(): Promise<void> {
    return test.step('Expect task message completed', async () => {
      await expect(this.selectors.taskMessageComplete).toHaveText(Task.completed)
    })
  }

  async expectTaskScore(score?: string | number): Promise<void> {
    return test.step('Expect task score', async () => {
      await expect(this.selectors.taskScore).toHaveText(String(score))
    })
  }
}

// interface FieldType {
// 	attribute: string
// 	promptLocator: string
// }

export interface FieldAction {
  actual: () => Promise<unknown>
  field: string
}

export interface SelectOptionConfig {
  isSearch?: boolean
  isAutoClose?: boolean
  isClearBefore?: boolean
}

export type tNavItems =
  | 'Main'
  | 'Contacts'
  | 'School'
  | 'Higher'
  | 'Career'
  | 'Documents'
  | 'Other'
  | 'Additionally'
