import { Locator, Page, test } from '@playwright/test'
import { tRegistration } from '@utils/models/identity.types'
import { Base, Pages } from '@pages/identity/base'
import ConfirmPage from '@pages/identity/confirm.page'

export default class RegistrationPage extends Base {

  pages: Pages = 'Registration'

  protected readonly selectors = {
    ...super.getBaseSelectors(),
    inputLastName: this.page.getByTestId('input-lastName'),
    inputFirstName: this.page.getByTestId('input-firstName'),
    inputPatronymic: this.page.getByTestId('input-patronymic'),
    checkboxNoPatronymic: this.page.getByTestId('checkbox-patronymic'),
    inputCity: this.page.getByTestId('input-city'),
    day: this.page.getByTestId('birth-day-select'),
    month: this.page.getByTestId('birth-month-select'),
    year: this.page.getByTestId('birth-year-select'),
    checkboxUserAgree: this.page.locator('[id="IsUserAgreementAccepted"]'),
    checkboxPersonalDataProcessingPolicyAccepted: this.page.locator('[id="IsPersonalDataProcessingPolicyAccepted"]'),
    checkboxAgreedToReceiveNews: this.page.locator('[id="AgreedToReceiveNews"]'),
    btnRegSubmit: this.page.getByTestId('btn-regSubmit'),
    linkLogin: this.page.getByTestId('link-login')
  }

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

  async typeCity(city: string): Promise<void> {
    await test.step(`Type city: ${city}`, async () => {
      await this.typeInputField(this.selectors.inputCity, city)
    })
  }

  private async selectDatePart(selector: Locator, value: number): Promise<void> {
    return test.step(`Select date part: ${value}`, async () => {
      await selector.selectOption(value.toString())
    })
  }

  async setBirthDay(birthDate: BirthDate): Promise<void> {
    await test.step('Set birth day', async () => {
      await Promise.all([
        this.selectDatePart(this.selectors.day, birthDate.day),
        this.selectDatePart(this.selectors.month, birthDate.month),
        this.selectDatePart(this.selectors.year, birthDate.year)
      ])
    })
  }

  async checkNoPatronymic(): Promise<void> {
    await test.step('Check no patronymic', async () => {
      await this.selectors.checkboxNoPatronymic.check()
    })
  }

  async checkUserAgree(): Promise<void> {
    await test.step('Check user agree', async () => {
      await this.selectors.checkboxUserAgree.check()
    })
  }

  async checkPersonalDataProcessingPolicyAccepted(): Promise<void> {
    await test.step('Check personal data processing policy accepted', async () => {
      await this.selectors.checkboxPersonalDataProcessingPolicyAccepted.check()
    })
  }

  async clickBtnRegSubmit(): Promise<void> {
    await test.step('Click registration submit button', async () => {
      await this.clickElement(this.selectors.btnRegSubmit)
    })
  }

  async fillRegistrationForm(
    user: tRegistration,
    options: RegistrationOptions = {}
  ): Promise<void> {
    const {
      isFullRegistration = true,
      isTwoFa = true
    } = options

    await test.step('Fill registration form', async () => {
      await this.typeLastName(user.LastName)
      await this.typeFirstName(user.FirstName)
      await this.typePatronymic(user.Patronymic)
      await this.typeCity(user.City)

      await this.setBirthDay({
        day: user.SelectedDate,
        month: user.SelectedMonth,
        year: user.SelectedYear
      })

      if (user.Email) await this.typeEmail(user.Email)
      if (user.Phone) await this.typePhone(user.Phone)

      await this.typePassword(user.Password)
      await this.typeConfirmPassword(user.ConfirmPassword)

      await this.checkUserAgree()
      await this.checkPersonalDataProcessingPolicyAccepted()

      if (isFullRegistration) {
        await test.step('Submit registration form', async () => {
          await this.clickElement(this.selectors.btnRegSubmit)
          if (isTwoFa) {
            await new ConfirmPage(this.page).submit2FaCode()
          }
        })
      }
    })
  }
}

interface BirthDate {
  day: number
  month: number
  year: number
}

interface RegistrationOptions {
  isFullRegistration?: boolean
  isTwoFa?: boolean
}
