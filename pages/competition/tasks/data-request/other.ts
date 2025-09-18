import { Base, FieldAction, tNavItems } from '@pages/competition/tasks/data-request/base'
import { Page } from '@playwright/test'
import Additionally from '@pages/competition/tasks/data-request/additionally'
import { tCatalog } from '@utils/api/services/data/data'
import { test } from '@fixture/fixtures'
import Nomination from '@pages/competition/nomination.page'

export default class Other extends Base {

  additionally: Additionally
  navItem: tNavItems = 'Other'

  private readonly other = this.page.getByTestId('dataRequestFormAdditionally')

  protected readonly selectors = {
    ...super.getBaseSelectors(),
    maritalStatus: this.other.getByTestId('maritalStatus'),
    children: this.other.getByTestId('children'),
    citizenship: this.other.getByTestId('citizenship'),
    isSocial: this.other.getByTestId('isSocial'),
    socialActivity: this.other.getByTestId('socialActivity'),
    isVolunteer: this.other.getByTestId('isVolunteer'),
    volunteerActivity: this.other.getByTestId('volunteerActivity'),
    centerCompetition: this.other.getByTestId('centerCompetition'),
    btnAddLanguage: this.other.getByTestId('btnAddLanguage'),
    language: this.other.getByTestId('language'),
    languageLevel: this.other.getByTestId('languageLevel')
  }

  constructor(public page: Page) {
    super(page)
    this.additionally = new Additionally(page)
  }

  async selectMaterialStatus(
    status: string,
    catalog = 'maritalStatus'
  ): Promise<void> {
    await test.step(`Select material status: ${status}`, async () => {
      await this.selectOption(
        this.selectors.maritalStatus,
        status,
        catalog
      )
    })
  }

  async typeNumberKids(kids?: number | string): Promise<void> {
    await test.step(`Type number kids: ${kids}`, async () => {
      await this.typeInputField(this.selectors.children, kids)
    })
  }

  async fillCitizenship(
    citizenship: string,
    catalog = 'citizenship'
  ): Promise<void> {
    await test.step(`Fill citizenship: ${citizenship}`, async () => {
      await this.selectOption(
        this.selectors.citizenship,
        citizenship,
        catalog,
        { isSearch: true }
      )
    })
  }

  async setSocial(
    isSocial: boolean,
    type?: string
  ): Promise<void> {
    await test.step(`Set social: ${isSocial}`, async () => {
      if (isSocial) {
        await this.clickElement(
          this.selectors.isSocial.getByText('Да')
        )
        await this.typeInputField(this.selectors.socialActivity, type)
      } else {
        await this.clickElement(
          this.selectors.isSocial.getByText('Нет')
        )
      }
    })
  }

  async setVolunteer(
    isVolunteer: boolean,
    type?: string
  ): Promise<void> {
    await test.step(`Set volunteer: ${isVolunteer}`, async () => {
      if (isVolunteer) {
        await this.clickElement(
          this.selectors.isVolunteer.getByText('Да')
        )
        await this.typeInputField(this.selectors.volunteerActivity, type)
      } else {
        await this.clickElement(
          this.selectors.isVolunteer.getByText('Нет')
        )
      }
    })
  }

  async fillCompetenceCenter(
    competence: string,
    catalog = 'centerCompetition'
  ): Promise<void> {
    await test.step(`Fill competence center: ${competence}`, async () => {
      await this.selectOption(
        this.selectors.centerCompetition,
        competence,
        catalog
      )
    })
  }

  // async setCheckboxAgency(from: string): Promise<void> {
  // 	await test.step(`Set checkbox agency: ${from}`, async () => {
  // 		await this.clickElement(this.#checkboxesAgency.getByText(from, { exact: true }))
  // 	})
  // }

  async setLanguageAndLevel(
    language: string,
    level: string,
    catalogLanguage = 'language',
    catalogLevel = 'languageLevel'
  ): Promise<void> {
    await test.step(`Set language: ${language} and level: ${level}`, async () => {
      await this.selectOption(
        this.selectors.language,
        language,
        catalogLanguage
      )
      await this.selectOption(
        this.selectors.languageLevel,
        level,
        catalogLevel
      )
    })
  }

  private readonly fieldActions = {
    materialStatus: {
      fill: async (value: tCatalog): Promise<void> => this.selectMaterialStatus(value.field_value),
      actual: (): Promise<string> => this.getElementText(this.selectors.maritalStatus),
      field: 'Material Status'
    },
    numberKids: {
      fill: async (value: number | string): Promise<void> => this.typeNumberKids(value),
      actual: (): Promise<string> => this.getElementText(
        this.selectors.children,
        { type: 'inputValue' }
      ),
      field: 'Number Kids'
    },
    citizenship: {
      fill: async (value: string): Promise<void> => this.fillCitizenship(value),
      actual: (): Promise<string> => this.getElementText(this.selectors.citizenship),
      field: 'Citizenship'
    },
    typeSocial: {
      fill: async (value: string): Promise<void> => this.setSocial(true, value),
      actual: (): Promise<string> => this.getElementText(
        this.selectors.socialActivity,
        { type: 'inputValue' }
      ),
      field: 'Type Social'
    },
    typeVolunteer: {
      fill: async (value: string): Promise<void> => this.setVolunteer(true, value),
      actual: (): Promise<string> => this.getElementText(
        this.selectors.volunteerActivity,
        { type: 'inputValue' }
      ),
      field: 'Type Volunteer'
    },
    competenceCenter: {
      fill: async (value: tCatalog): Promise<void> => this.fillCompetenceCenter(value.field_value),
      actual: (): Promise<string> => this.getElementText(this.selectors.centerCompetition),
      field: 'Competence Center'
    },
    agency: {
      fill: async (value: string): Promise<void> => {
        return
      },
      actual: (): Promise<void> => Promise.resolve(),
      field: 'Agency'
    },
    language: {
      fill: async (value: { foreignLanguageId: tCatalog, foreignLanguageLevelId: tCatalog }): Promise<void> => {
        await this.setLanguageAndLevel(value.foreignLanguageId.field_value, value.foreignLanguageLevelId.field_value)
      },
      actual: (): Promise<string> => this.getElementText(this.selectors.language),
      field: 'Language'
    }
  }

  async fillFormDataRequest(
    data: Partial<OtherDataFormRequest> | OtherDataFormRequest,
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
      for (const key in data) {
        const value = data[key as keyof OtherDataFormRequest]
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

  async verifyFormDataRequest(expected: Partial<OtherDataFormRequest> | OtherDataFormRequest): Promise<void> {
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

export interface OtherDataFormRequest {
  numberKids: string
  typeSocial: string
  typeVolunteer: string
  materialStatus: tCatalog
  competenceCenter: tCatalog
  language: Language
  citizenship: string
  agency: string
}

interface Language {
  foreignLanguageId: tCatalog
  foreignLanguageLevelId: tCatalog
}
