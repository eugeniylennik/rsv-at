import { Base, FieldAction, tNavItems } from '@pages/competition/tasks/data-request/base'
import test, { Page } from '@playwright/test'
import { tCatalog } from '@utils/api/services/data/data'
import Nomination from '@pages/competition/nomination.page'

export default class Career extends Base {

  navItem: tNavItems = 'Career'
  private readonly career = this.page.getByTestId('dataRequestFormCareer')

  protected readonly selectors = {
    ...super.getBaseSelectors(),
    hasNoCareer: this.career.getByTestId('hasNoCareer'),
    position: this.career.getByTestId('position'),
    organisation: this.career.getByTestId('organisation'),
    city: this.career.getByTestId('city'),
    linkSite: this.career.getByTestId('employerSite'),
    positionLevel: this.career.getByTestId('positionLevel'),
    workersNumber: this.career.getByTestId('workersNumber'),
    responsibilities: this.career.getByTestId('responsibilities')
  }

  constructor(public page: Page) {
    super(page)
  }

  async typePosition(position: string): Promise<void> {
    await test.step(`Type position: ${position}`, async () => {
      await this.typeInputField(this.selectors.position, position)
    })
  }

  async typeOrganisation(organisation: string): Promise<void> {
    await test.step(`Type organisation: ${organisation}`, async () => {
      await this.typeInputField(this.selectors.organisation, organisation)
    })
  }

  async fillAddress(
    region: string,
    catalog = 'city'
  ): Promise<void> {
    await test.step(`Fill region: ${region}`, async () => {
      await this.selectOption(
        this.selectors.city,
        region,
        catalog,
        { isSearch: true }
      )
    })
  }

  async typeSite(site: string): Promise<void> {
    await test.step(`Type site: ${site}`, async () => {
      await this.typeInputField(this.selectors.linkSite, site)
    })
  }

  async selectPositionLevel(
    level: string,
    catalog = 'positionLevel'
  ): Promise<void> {
    await test.step(`Select position level: ${level}`, async () => {
      await this.selectOption(
        this.selectors.positionLevel,
        level,
        catalog
      )
    })
  }

  async selectNumberColleagues(
    number: string,
    catalog = 'workersNumber'
  ): Promise<void> {
    await test.step(`Select number colleagues: ${number}`, async () => {
      await this.selectOption(
        this.selectors.workersNumber,
        number,
        catalog
      )
    })
  }

  async typeResponsibilities(responsibilities: string): Promise<void> {
    await test.step(`Type responsibilities: ${responsibilities}`, async () => {
      await this.typeInputField(this.selectors.responsibilities, responsibilities)
    })
  }

  private readonly fieldActions = {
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
    position: {
      fill: async (value: string): Promise<void> => this.typePosition(value),
      actual: (): Promise<string> => this.getElementText(
        this.selectors.position,
        { type: 'inputValue' }
      ),
      field: 'Position'
    },
    organisation: {
      fill: async (value: string): Promise<void> => this.typeOrganisation(value),
      actual: (): Promise<string> => this.getElementText(
        this.selectors.organisation,
        { type: 'inputValue' }
      ),
      field: 'Organisation'
    },
    region: {
      fill: async (value: string): Promise<void> => this.fillAddress(value),
      actual: (): Promise<string> => this.getElementText(this.selectors.city),
      field: 'Region'
    },
    site: {
      fill: async (value: string): Promise<void> => this.typeSite(value),
      actual: (): Promise<string> => this.getElementText(
        this.selectors.linkSite,
        { type: 'inputValue' }
      ),
      field: 'Site'
    },
    positionLevel: {
      fill: async (value: tCatalog): Promise<void> => this.selectPositionLevel(value.field_value),
      actual: (): Promise<string> => this.getElementText(this.selectors.positionLevel),
      field: 'Position Level'
    },
    numberColleagues: {
      fill: async (value: tCatalog): Promise<void> => this.selectNumberColleagues(value.field_value),
      actual: (): Promise<string> => this.getElementText(this.selectors.workersNumber),
      field: 'Number Colleagues'
    },
    responsibilities: {
      fill: async (value: string): Promise<void> => this.typeResponsibilities(value),
      actual: (): Promise<string> => this.getElementText(
        this.selectors.responsibilities,
        { type: 'inputValue' }
      ),
      field: 'Responsibilities'
    }
  }

  async fillFormDataRequest(
    data: Partial<CareerFormDataRequest> | CareerFormDataRequest,
    options: {
      submit?: boolean,
      waitRoadmap?: boolean
    }
  ): Promise<void> {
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

  async verifyFormDataRequest(expected: Partial<CareerFormDataRequest> | CareerFormDataRequest): Promise<void> {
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

export interface CareerFormDataRequest {
  dateStart: { month: string, year: number }
  dateEnd: { month: string, year: number }
  positionLevel: tCatalog
  numberColleagues: tCatalog
  organisation: string
  position: string
  region: string
  responsibilities: string
  site: string
}
