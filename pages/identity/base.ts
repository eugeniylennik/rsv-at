import { expect, Locator, Page } from '@playwright/test'
import { TClientConfig } from '@utils/identity_clients'
import { endpoints } from '@utils/consts/endpoints'
import { countryCode } from '@components/code'
import { delay } from '@utils/consts/delay'
import { convertObjectToString } from '@utils/helpers/fields'
import BasicPage from '@pages/Basic'
import { test } from '@fixture/fixtures'

export abstract class Base extends BasicPage {

  abstract pages: Pages

  protected selectors = {
    radioEmail: this.page.getByTestId('is-phone-false'),
    inputEmail: this.page.getByTestId('input-email'),
    radioPhone: this.page.getByTestId('is-phone-true'),
    inputPhone: this.page.locator('.phone-container').getByTestId('input-phone'),
    inputPass: this.page.getByTestId('input-pass'),
    inputConfirmPass: this.page.getByTestId('input-confirmPass')
  } as const

  protected getBaseSelectors() {
    return this.selectors
  }

  protected constructor(public page: Page) {
    super(page)
  }

  getErrorHint = (field: string): Locator =>
    this.page.getByTestId(`errorHint-${field}`)

  async navigate(client: TClientConfig): Promise<void> {
    const resp = await this.page.request.get(endpoints.identity.connect.authorize(), {
      params: convertObjectToString(client)
    })

    if (!resp.ok()) {
      throw new Error('Failed request to /connect/authorized')
    }

    const [, returnUrl] = resp.url().split('ReturnUrl=')
    if (!returnUrl) {
      throw new Error('ReturnUrl is not defined')
    }

    const pageRoutes: Record<Pages, string> = {
      Login: resp.url(),
      Recovery: endpoints.identity.page.recovery(returnUrl),
      Registration: endpoints.identity.page.registration(returnUrl)
    }

    await test.step(`Navigate to ${pageRoutes[this.pages]}`, async () => {
      await this.page.goto(pageRoutes[this.pages])
    })
  }

  async typeEmail(email?: string): Promise<void> {
    if (!email) {
      throw new Error('Email is undefined')
    }
    await test.step(`Type user email: ${email}`, async () => {
      await this.selectors.radioEmail.setChecked(true)
      await this.typeInputField(this.selectors.inputEmail, email.toLowerCase())
    })
  }

  async typePhone(phone?: string): Promise<void> {
    if (!phone) {
      throw new Error('Phone is undefined')
    }
    await test.step(`Type user phone: ${phone}`, async () => {
      await this.selectors.radioPhone.setChecked(true)
      const code = Object.values(countryCode).find(code => phone.startsWith(code))
      const phoneNumber = code ? phone.slice(code.length) : phone
      await this.typeInputField(this.selectors.inputPhone, phoneNumber)
      await delay(1000)
    })
  }

  async typePassword(password: string): Promise<void> {
    await test.step(`Type user password: ${password}`, async () => {
      await this.typeInputField(this.selectors.inputPass, password)
    })
  }

  async typeConfirmPassword(password: string): Promise<void> {
    await test.step(`Type user confirm password: ${password}`, async () => {
      await this.typeInputField(this.selectors.inputConfirmPass, password)
    })
  }

  async expectErrorHintField(field: string, message: string): Promise<void> {
    const element = this.getErrorHint(field)
    await expect(element).toBeVisible()
    await expect(element).toHaveText(message)
  }
}

export type Pages =
  | 'Login'
  | 'Registration'
  | 'Recovery'
