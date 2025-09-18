import { Page } from '@playwright/test'
import { Base, tNavItems } from '@pages/competition/tasks/data-request/base'
import { tCatalog } from '@utils/api/services/data/data'
import { test } from '@fixture/fixtures'
import { Parent } from '@utils/consts/attributes'
import { monthMap, tMonth } from '@utils/consts/date'
import Nomination from '@pages/competition/nomination.page'

export default class MainData extends Base {

  navItem: tNavItems = 'Main'

  private readonly main = this.page.getByTestId('dataRequestFormMain')

  protected readonly selectors = {
    ...super.getBaseSelectors(),
    inputLastName: this.main.getByTestId('inputSurname'),
    inputFirstName: this.main.getByTestId('inputName'),
    inputPatronymic: this.main.getByTestId('inputPatronymic'),
    switcherNoPatronymic: this.main.getByTestId('inputHasNoPatronymic'),
    radioGenderMale: this.main.getByTestId('Male'),
    radioGenderFemale: this.main.getByTestId('Female'),
    status: this.main.getByTestId('userStatus'),
    address: this.main.getByTestId('address'),
    birthday: this.main.getByTestId('birthdate'),
    inputAboutMe: this.main.getByTestId('inputAbout'),
    industries: this.main.getByTestId('industriesIds'),
    keySkills: this.main.getByTestId('keySkills'),
    statusWork: this.main.getByTestId('jobStatus'),
    inputSalaryLevel: this.main.getByTestId('salaryLevel')
  } as const

  constructor(public page: Page) {
    super(page)
  }

  async typeFirstName(firstName: string): Promise<void> {
    await test.step(`Type first name: ${firstName}`, async () => {
      await this.typeInputField(this.selectors.inputFirstName, firstName)
    })
  }

  async typeLastName(lastName: string): Promise<void> {
    await test.step(`Type last name: ${lastName}`, async () => {
      await this.typeInputField(this.selectors.inputLastName, lastName)
    })
  }

  async typePatronymic(patronymic: string): Promise<void> {
    await test.step(`Type patronymic: ${patronymic}`, async () => {
      await this.typeInputField(this.selectors.inputPatronymic, patronymic)
    })
  }

  async switchNoPatronymic(): Promise<void> {
    await test.step('Switch no patronymic', async () => {
      await this.clickElement(this.selectors.switcherNoPatronymic)
    })
  }

  async setRadioGender(gender: boolean): Promise<void> {
    await test.step(`Set radio gender: ${gender}: ${gender ? 'Male' : 'Female'}`, async () => {
      const selector = gender ? this.selectors.radioGenderMale : this.selectors.radioGenderFemale
      await selector.locator(Parent).click()
    })
  }

  async typeAboutMe(text: string): Promise<void> {
    await test.step(`Type about me: ${text}`, async () => {
      await this.typeInputField(this.selectors.inputAboutMe, text)
    })
  }

  async isIndustriesContains(industries: string[]): Promise<boolean> {
    return test.step(`Check industries contains: ${industries}`, async () => {
      if (!industries) {
        return false
      }
      let chips = await this.selectors.industries
        .locator(this.selectors.optionValue)
        .allTextContents()

      chips = chips.map(item => item.trim())
      return industries.every(value => chips.includes(value))
    })
  }

  async isKeySkillsContains(keySkills: string[]): Promise<boolean> {
    return test.step(`Check key skills contains: ${keySkills}`, async () => {
      if (!keySkills) {
        return false
      }
      let chips = await this.selectors.keySkills
        .locator(this.selectors.optionValue)
        .allTextContents()

      chips = chips.map(item => item.trim())
      return keySkills.every(value => chips.includes(value))
    })
  }

  async getSalaryLevel(): Promise<number> {
    return test.step('Get salary level', async () => {
      const value = await this.getElementText(
        this.selectors.inputSalaryLevel,
        { type: 'inputValue' }
      )
      const salary = value.replace(/\D+/g, '')
      return parseInt(salary, 10)
    })
  }

  async selectStatus(
    value: string,
    catalog = 'userStatus'
  ): Promise<void> {
    await test.step(`Select status: ${value},
                     from catalog: ${catalog}`, async () => {
      await this.selectOption(
        this.selectors.status,
        value,
        catalog
      )
    })
  }

  async fillAddress(
    address: string,
    catalog = 'address'
  ): Promise<void> {
    await test.step(`Fill address: ${address}`, async () => {
      await this.selectOption(
        this.selectors.address,
        address,
        catalog,
        { isSearch: true }
      )
    })
  }

  async fillBirthday(birthDay: {
    day: number,
    month: tMonth,
    year: number
  }): Promise<void> {
    await test.step(`Select date: ${birthDay.day} ${birthDay.month} ${birthDay.year}`, async () => {
      const monthNumber = monthMap[birthDay.month]
      const date = new Date(birthDay.year, monthNumber!, birthDay.day)

      await this.clickElement(this.selectors.birthday)

      await this.clickElement(this.calendar.yearButton)
      await this.clickElement(this.calendar.yearItem(birthDay.year))

      await this.clickElement(this.calendar.monthButton)
      await this.clickElement(this.calendar.monthItem(birthDay.month))

      await this.clickElement(this.calendar.dayItem(date))
    })
  }

  async selectIndustries(
    industries: string[],
    catalog = 'industriesIds'
  ): Promise<void> {
    await test.step(`Select industries: ${industries}`, async () => {
      await this.selectOption(
        this.selectors.industries,
        industries,
        catalog,
        { isAutoClose: true }
      )
    })
  }

  async selectKeySkills(
    keySkills: string[],
    catalog = 'keySkills'
  ): Promise<void> {
    await test.step(`Select key skills: ${keySkills}`, async () => {
      await this.selectOption(
        this.selectors.keySkills,
        keySkills,
        catalog,
        { isAutoClose: true }
      )
    })
  }

  async selectStatusWork(
    option: string,
    catalog = 'jobStatus'
  ): Promise<void> {
    await test.step(`Select status work: ${option}`, async () => {
      await this.selectOption(
        this.selectors.statusWork,
        option,
        catalog
      )
    })
  }

  async typeSalaryLevel(salary: number): Promise<void> {
    await test.step(`Type salary level: ${salary}`, async () => {
      await this.typeInputField(this.selectors.inputSalaryLevel, salary)
    })
  }

  private readonly fieldActions = {
    firstName: {
      fill: async (value: string): Promise<void> => this.typeFirstName(value),
      actual: (): Promise<string> => this.getElementText(
        this.selectors.inputFirstName,
        { type: 'inputValue' }
      ),
      field: 'FirstName'
    },
    lastName: {
      fill: async (value: string): Promise<void> => this.typeLastName(value),
      actual: (): Promise<string> => this.getElementText(
        this.selectors.inputLastName,
        { type: 'inputValue' }
      ),
      field: 'LastName'
    },
    patronymic: {
      fill: async (value: string): Promise<void> => this.typePatronymic(value),
      actual: (): Promise<string> => this.getElementText(
        this.selectors.inputPatronymic,
        { type: 'inputValue' }
      ),
      field: 'Patronymic'
    },
    gender: {
      fill: async (value: boolean): Promise<void> => this.setRadioGender(value),
      actual: null,
      field: 'Gender'
    },
    status: {
      fill: async (value: tCatalog): Promise<void> => this.selectStatus(value.field_value),
      actual: (): Promise<string> => this.getElementText(this.selectors.status),
      field: 'Status'
    },
    address: {
      fill: async (value: string): Promise<void> => this.fillAddress(value),
      actual: (): Promise<string> => this.getElementText(this.selectors.address),
      field: 'Address'
    },
    birthday: {
      fill: async (value: {
        day: number,
        month: tMonth,
        year: number
      }): Promise<void> => this.fillBirthday(value),
      actual: (): Promise<string> => this.getElementText(this.selectors.birthday),
      field: 'Birthday'
    },
    about: {
      fill: async (value: string): Promise<void> => this.typeAboutMe(value),
      actual: (): Promise<string> => this.getElementText(
        this.selectors.inputAboutMe,
        { type: 'inputValue' }
      ),
      field: 'About'
    },
    industries: {
      fill: async (value: tCatalog[]): Promise<void> => this.selectIndustries(value.map(item => item.field_value)),
      actual: async (): Promise<string[]> => {
        const contents = await this.selectors.industries
          .locator(this.selectors.optionValue)
          .allTextContents()
        return contents.map(text => text.trim())
      },
      field: 'Industries'
    },
    keySkills: {
      fill: async (value: tCatalog[]): Promise<void> => this.selectKeySkills(value.map(item => item.field_value)),
      actual: async (): Promise<string[]> => {
        const contents = await this.selectors.keySkills
          .locator(this.selectors.optionValue)
          .allTextContents()
        return contents.map(text => text.trim())
      },
      field: 'KeySkills'
    },
    statusWork: {
      fill: async (value: tCatalog): Promise<void> => this.selectStatusWork(value.field_value),
      actual: (): Promise<string> => this.getElementText(this.selectors.statusWork),
      field: 'WorkStatus'
    },
    salaryLevel: {
      fill: async (value: number): Promise<void> => this.typeSalaryLevel(value),
      actual: (): Promise<number> => this.getSalaryLevel(),
      field: 'SalaryLevel'
    }
  }

  async fillFormDataRequest(
    data: Partial<MainFormDataRequest> | MainFormDataRequest,
    options: {
      submit?: boolean,
      waitRoadmap?: boolean
    }): Promise<void> {
    const {
      submit = true,
      waitRoadmap = true
    } = options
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

  async verifyFormDataRequest(expected: Partial<MainFormDataRequest> | MainFormDataRequest): Promise<void> {
    await test.step('Verify form data request', async () => {
      const map = new Map()
      for (const [key, mapping] of Object.entries(this.fieldActions)) {
        if (mapping.actual) {
          map.set(key, {
            actual: mapping.actual,
            field: mapping.field
          })
        }
      }
      await this.verifyFields(expected, map)
    })
  }
}

export interface MainFormDataRequest {
  firstName: string
  lastName: string
  patronymic: string
  gender: boolean
  status: tCatalog
  address: string
  birthday: string
  about: string
  industries: tCatalog[]
  keySkills: tCatalog[]
  statusWork: tCatalog
  salaryLevel: string | number
}
