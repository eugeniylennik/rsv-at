import { Page } from '@playwright/test'
import { tUserCredits } from '@utils/models/identity.types'
import { Base, Pages } from '@pages/identity/base'
import ConfirmPage from './confirm.page'
import { test } from '@fixture/fixtures'

export default class LoginPage extends Base {

  pages: Pages = 'Login'

  protected readonly selectors = {
    ...super.getBaseSelectors(),
    phone: this.page.getByTestId('phone-container'),
    code: this.page.locator('div[class*=selected-flag]'),
    inputPassword: this.page.getByTestId('input-password'),
    btnLoginSubmit: this.page.getByTestId('btn-loginSubmit'),
    linkReg: this.page.getByTestId('link-reg'),
    linkResetPassword: this.page.getByTestId('link-rememberPassword'),
    loginForm: this.page.getByTestId('login-form'),
    errorMessage: this.page.getByTestId('error-message')
  } as const

  constructor(public page: Page) {
    super(page)
  }

  /**
   * Login with user credentials
   * @param user User credentials
   * @param options Login options
   */
  private async login(
    user: tUserCredits,
    options: LoginOptions
  ): Promise<void> {
    const { isEmailLogin, isTwoFa = false } = options

    await test.step(`Login with ${isEmailLogin ? 'email' : 'phone'}`, async () => {
      await this.waitForElement(this.selectors.loginForm)

      if (isEmailLogin) {
        if (!user?.Email || !user?.Password) {
          throw new Error('Email and Password are required for email login')
        }
        await this.typeEmail(user.Email)
      } else {
        if (!user?.Phone || !user?.Password) {
          throw new Error('Phone and Password are required for phone login')
        }
        await this.typePhone(user.Phone)
      }

      await test.step('Type password and submit', async () => {
        await this.typeInputField(this.selectors.inputPassword, user.Password)
        await this.clickElement(this.selectors.btnLoginSubmit)
      })

      if (isTwoFa) {
        await test.step('Complete 2FA verification', async () => {
          await new ConfirmPage(this.page).submit2FaCode()
        })
      }
    })
  }

  /**
   * Login with email credentials
   * @param user User credentials with email
   * @param options Login options
   */
  async loginByEmail(user: tUserCredits, options: LoginOptions = {}): Promise<void> {
    await this.login(user, { isEmailLogin: true, isTwoFa: options.isTwoFa })
  }

  /**
   * Login with phone credentials
   * @param user User credentials with phone
   * @param options Login options
   */
  async loginByPhone(user: tUserCredits, options: LoginOptions = {}): Promise<void> {
    await this.login(user, { isEmailLogin: false, isTwoFa: options.isTwoFa })
  }

  /**
   * Check if login was successful
   * @returns Promise<boolean>
   */
  async isLoginSuccessful(): Promise<boolean> {
    try {
      await this.waitForElement(this.selectors.loginForm, { state: 'detached', timeout: 5000 })
      return true
    } catch {
      return false
    }
  }

  /**
   * Click on registration link
   */
  async goToRegistration(): Promise<void> {
    await test.step('Navigate to registration page', async () => {
      await this.clickElement(this.selectors.linkReg)
    })
  }

  /**
   * Click on reset password link
   */
  async goToResetPassword(): Promise<void> {
    await test.step('Navigate to reset password page', async () => {
      await this.clickElement(this.selectors.linkResetPassword)
    })
  }
}

export interface LoginOptions {
  isEmailLogin?: boolean
  isTwoFa?: boolean
}
