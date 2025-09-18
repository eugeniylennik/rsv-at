import { test } from '@fixture/fixtures'
import { Base, FieldAction, tNavItems } from '@pages/competition/tasks/data-request/base'
import { Page } from '@playwright/test'
import Nomination from '@pages/competition/nomination.page'

export default class SchoolEducation extends Base {

  navItem: tNavItems = 'School'

  private readonly school = this.page.getByTestId('dataRequestFormEducationSchool')

  protected readonly selectors = {
    ...super.getBaseSelectors(),
    inputNameEducational: this.school.getByTestId('institutionName'),
    checkboxUntilNow: this.school.getByTestId('untilNow'),
    city: this.school.getByTestId('city'),
    classNumber: this.school.getByTestId('classroom')
  }

  constructor(public page: Page) {
    super(page)
  }

  async typeNameEducational(name: string): Promise<void> {
    await test.step(`Type name educational: ${name}`, async () => {
      await this.typeInputField(this.selectors.inputNameEducational, name)
    })
  }

  async fillCity(
    city: string,
    catalog = 'city'
  ): Promise<void> {
    await test.step(`Fill city: ${city}`, async () => {
      await this.selectOption(
        this.selectors.city,
        city,
        catalog,
        { isSearch: true }
      )
    })
  }

  async typeClassNumber(number: number): Promise<void> {
    await test.step(`Type class number: ${number}`, async () => {
      await this.typeInputField(this.selectors.classNumber, number)
    })
  }

  private readonly fieldActions = {
    nameEducation: {
      fill: async (value: string): Promise<void> => this.typeNameEducational(value),
      actual: (): Promise<string> => this.getElementText(
        this.selectors.inputNameEducational,
        { type: 'inputValue' }
      ),
      field: 'Name Education'
    },
    city: {
      fill: async (value: string): Promise<void> => this.fillCity(value),
      actual: (): Promise<string> => this.getElementText(this.selectors.city),
      field: 'City'
    },
    dateStart: {
      fill: async (value: { month: string; year: number }): Promise<void> => this.setDateStart(value),
      actual: async (): Promise<{ month: string; year: number }> => {
        const month = await this.getElementText(this.selectors.dateStartMonth)
        const year = parseInt(await this.getElementText(this.selectors.dateStartYear), 10)
        return { month, year }
      },
      field: 'Date Start'
    },
    dateEnd: {
      fill: async (value: { month: string; year: number }): Promise<void> => this.setDateEnd(value),
      actual: async (): Promise<{ month: string; year: number }> => {
        const month = await this.getElementText(this.selectors.dateEndMonth)
        const year = parseInt(await this.getElementText(this.selectors.dateEndYear), 10)
        return { month, year }
      },
      field: 'Date End'
    },
    classNumber: {
      fill: async (value: number): Promise<void> => this.typeClassNumber(value),
      actual: async (): Promise<number> => parseInt(await this.getElementText(
        this.selectors.classNumber,
        { type: 'inputValue' }
      ), 10),
      field: 'Class number'
    },
    documents: {
      fill: async (): Promise<void> => this.uploadDocument(),
      actual: (): Promise<boolean> => this.fileLink.isVisible(),
      field: 'Documents'
    }
  }

  async fillFormDataRequest(
    data: Partial<SchoolFormDataRequest> | SchoolFormDataRequest,
    options: {
      submit?: boolean,
      waitRoadmap?: boolean
    }): Promise<void> {
    const {
      submit = true,
      waitRoadmap = true
    } = options
    await this.clickNavItem()

    await test.step('Fill form data request', async () => {
      for (const [key, value] of Object.entries(data)) {
        const field = this.fieldActions[key as keyof typeof this.fieldActions]

        if (value === undefined || !field) continue

        try {
          if (Array.isArray(value) && value.length === 0) continue
          await field.fill(value as never)
        } catch (error) {
          throw new Error(
            `Ошибка заполнения поля ${field.field}:` +
            `\nЗначение: ${JSON.stringify(value)}` +
            `\nОшибка: ${error instanceof Error ? error.message : String(error)}`
          )
        }
      }
    })
    if (submit && waitRoadmap) {
      await test.step('Submit form data request', async () => {
        await this.clickBtnNext()
        await new Nomination(this.page).waitRoadmapIsLoaded()
      })
    }
  }

  async verifyFormDataRequest(expected: Partial<SchoolFormDataRequest> | SchoolFormDataRequest): Promise<void> {
    await test.step('Verify form data request', async () => {
      const fieldMap = new Map<string, FieldAction>()
      for (const [key, mapping] of Object.entries(this.fieldActions)) {
        if (mapping.actual) {
          fieldMap.set(key, {
            actual: mapping.actual,
            field: mapping.field
          })
        }
      }
      await this.verifyFields(expected, fieldMap)
    })
  }
}

export interface SchoolFormDataRequest {
  foreignLevelId: number
  nameEducation: string
  city: string
  dateStart: { month: string, year: number }
  dateEnd: { month: string, year: number }
  classNumber: number
  documents: boolean
}
