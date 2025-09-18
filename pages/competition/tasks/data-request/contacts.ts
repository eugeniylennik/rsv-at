import { Base, tNavItems } from '@pages/competition/tasks/data-request/base'
import { expect, Locator, Page } from '@playwright/test'
import { countryCode } from '@components/code'
import { Class, Parent } from '@utils/consts/attributes'
import { test } from '@fixture/fixtures'
import Nomination from '@pages/competition/nomination.page'

export default class ContactsData extends Base {

  navItem: tNavItems = 'Contacts'
  private readonly contacts = this.page.getByTestId('dataRequestFormContacts')

  protected readonly selectors = {
    ...super.getBaseSelectors(),
    placeOfBirth: this.contacts.getByTestId('placeOfBirthSpecial'),
    checkboxPlaceOfBirthSpecial: this.contacts.getByTestId('checkboxPlaceOfBirthSpecial'),
    inputPlaceOfBirth: this.contacts.getByTestId('inputPlaceOfBirthSpecial'),
    regAddress: this.contacts.getByTestId('regAddress'),
    phone: this.contacts.getByTestId('phone'),
    phoneCode: this.page.locator('span.vti__country-code'),
    inputPhone: this.page.locator('input[type=tel]'),
    phoneCodeList: this.page.locator('ul.vti__dropdown-list'),
    email: this.contacts.getByTestId('email'),
    inputEmail: this.page.locator('input'),
    status: this.page.getByTestId('status'),
    inputSocial: this.page.getByTestId('input')
  } as const

  private readonly socialSelectors = {
    telegram: this.contacts.getByTestId('telegram'),
    vk: this.contacts.getByTestId('vk'),
    zen: this.contacts.getByTestId('zen'),
    ok: this.contacts.getByTestId('ok'),
    youTube: this.contacts.getByTestId('youTube'),
    tikTok: this.contacts.getByTestId('tikTok'),
    rutube: this.contacts.getByTestId('rutube'),
    yappy: this.contacts.getByTestId('yappy'),
    tenchat: this.contacts.getByTestId('tenchat')
  } as const

  protected readonly confirmSelectors = {
    inputConfirmation: this.contacts.getByTestId('inputConfirmationCode')
      .locator('input[id="confirmation_code"]'),
    btnSubmit: this.contacts.getByTestId('btnSubmit')
  }

  constructor(public page: Page) {
    super(page)
  }

  async isPhoneContains(phone: string): Promise<boolean> {
    if (!phone?.trim()) {
      throw new Error('Phone number is required')
    }
    const code = await this.selectors.phone
      .locator(this.selectors.phoneCode)
      .innerText()
    const number = await this.selectors.phone
      .locator(this.selectors.inputPhone)
      .inputValue()
    return code + number === phone
  }

  async fillPlaceOfBirth(
    address: string,
    catalog = 'placeOfBirthSpecial'
  ): Promise<void> {
    await test.step(`Fill place of birth with: "${address}"`, async () => {
      await this.selectOption(
        this.selectors.placeOfBirth,
        address,
        catalog,
        { isSearch: true }
      )
    })
  }

  async fillRegAddress(
    address: string,
    catalog = 'regAddress'
  ): Promise<void> {
    await test.step(`Fill registration address with: "${address}"`, async () => {
      await this.selectOption(
        this.selectors.regAddress,
        address,
        catalog,
        { isSearch: true }
      )
    })
  }

  async selectPhoneCode(
    country: string,
    code: string
  ): Promise<void> {
    await test.step(`Select phone code for ${country} with code ${code}`, async () => {
      await this.clickElement(this.selectors.phone
        .locator(this.selectors.phoneCodeList)
        .locator(`span[class='vti__flag ${country}']`)
        .locator(Parent)
        .getByText(code)
        .first()
      )
    })
  }

  async fillPhone(
    phone: string,
    needConfirm = false
  ): Promise<void> {
    await test.step(`Fill phone number: "${phone}" ${needConfirm ? 'with confirmation' : ''}`, async () => {
      if (!phone?.trim()) throw new Error('PhoneNumber is required')

      const phoneEntry = Object.entries(countryCode)
        .find(([_, code]) => phone.startsWith(code))

      if (!phoneEntry) throw new Error('Invalid country code')

      const [country, code] = phoneEntry
      const phoneNumber = phone.slice(code.length)

      await this.selectors.phone.locator(this.selectors.phoneCode).click()
      await this.selectPhoneCode(country, code)
      await this.typeInputField(
        this.selectors.phone.locator(this.selectors.inputPhone),
        phoneNumber
      )

      if (needConfirm) {
        await this.handleConfirmationFlow(
          this.selectors.phone.locator(this.selectors.status)
        )
      }
    })
  }

  async fillEmail(
    email: string,
    needConfirm = false
  ): Promise<void> {
    return test.step(`Fill email "${email}" ${needConfirm ? 'with confirmation' : ''}`, async () => {
      try {
        await this.typeInputField(this.selectors.email.locator(this.selectors.inputEmail), email)
        if (needConfirm) {
          await this.handleConfirmationFlow(
            this.selectors.email.locator(this.selectors.status)
          )
        }
      } catch (error: unknown) {
        throw new Error(`Failed to fill Email: ${(error as Error).message}`)
      }
    })
  }

  async fillSocials(socials: SocialsData): Promise<void> {
    await test.step('Fill social media links', async () => {
      const socialEntries = Object.entries(socials)
        .filter(([_, value]) => value) as [tSocials, string][]

      for (const [platform, url] of socialEntries) {
        await test.step(`Fill ${platform} with "${url}"`, async () => {
          const selector = this.socialSelectors[platform]
          await selector.click()
          await this.typeInputField(
            selector.locator(this.selectors.inputSocial),
            url
          )
        })
      }
    })
  }

  readonly CONFIRMATION_TIMEOUT = 5000
  readonly BUTTON_STATES = {
    CHECKING: 'Проверяется',
    NEED_CONFIRM: 'Подтвердить',
    CONFIRMED: 'Подтверждён'
  } as const

  async typeCodeConfirmation(): Promise<void> {
    return test.step('Type confirmation code', async () => {
      const code = process.env.CODE
      if (!code?.trim()) {
        throw new Error('CODE environment variable is missing or empty')
      }
      await this.typeInputField(this.confirmSelectors.inputConfirmation, code)
    })
  }

  async submitCodeConfirmation(): Promise<void> {
    return test.step('Submit confirmation code', async () => {
      await this.clickElement(this.confirmSelectors.btnSubmit)
    })
  }

  async confirmation(parentLocator: Locator): Promise<void> {
    return test.step('Handle confirmation process', async () => {
      try {
        await parentLocator.waitFor({ state: 'visible', timeout: this.CONFIRMATION_TIMEOUT })

        await expect(parentLocator).toHaveText(
          this.BUTTON_STATES.NEED_CONFIRM,
          { timeout: this.CONFIRMATION_TIMEOUT }
        )

        const status = await parentLocator.getAttribute(Class)
        if (!status?.includes('confirmed')) {
          await test.step('Process confirmation code', async () => {
            await this.clickElement(parentLocator)
            await this.typeCodeConfirmation()
            await this.submitCodeConfirmation()
          })
        }

        await expect(parentLocator).toHaveText(
          this.BUTTON_STATES.CONFIRMED,
          { timeout: this.CONFIRMATION_TIMEOUT }
        )
      } catch (error) {
        throw new Error(`Confirmation failed: ${(error as Error).message}`)
      }
    })
  }

  private readonly fieldActions = {
    placeOfBirth: {
      fill: async (value: string): Promise<void> => this.fillPlaceOfBirth(value),
      actual: (): Promise<string> => this.getElementText(this.selectors.placeOfBirth),
      field: 'PlaceOfBirth'
    },
    specialPlaceOfBirth: {
      fill: async (value: boolean): Promise<void> => this.selectors.checkboxPlaceOfBirthSpecial.setChecked(value),
      actual: (): Promise<boolean> => this.selectors.checkboxPlaceOfBirthSpecial.isChecked(),
      field: 'SpecialPlaceOfBirth'
    },
    regAddress: {
      fill: async (value: string): Promise<void> => this.fillRegAddress(value),
      actual: (): Promise<string> => this.getElementText(this.selectors.regAddress),
      field: 'Registration Address'
    },
    phone: {
      fill: async (value: string, needConfirm: boolean): Promise<void> => this.fillPhone(value, needConfirm),
      actual: async (): Promise<string> => {
        const code = await this.getElementText(this.selectors.phone.locator(this.selectors.phoneCode))
        const number = await this.getElementText(
          this.selectors.phone.locator(this.selectors.inputPhone),
          { type: 'inputValue' }
        )
        return (code + number).trim()
      },
      field: 'Phone'
    },
    isPhoneConfirmed: {
      fill: async (): Promise<void> => {
        return
      },
      actual: async (): Promise<boolean> => {
        return this.checkConfirmationStatus(
          this.selectors.phone.locator(this.selectors.status),
          this.BUTTON_STATES.CONFIRMED
        )
      },
      field: 'isPhoneConfirmed'
    },
    email: {
      fill: async (value: string, needConfirm: boolean): Promise<void> => this.fillEmail(value, needConfirm),
      actual: (): Promise<string> => this.getElementText(
        this.selectors.email.locator(this.selectors.inputEmail),
        { type: 'inputValue' }
      ),
      field: 'Email'
    },
    isEmailConfirmed: {
      fill: async (): Promise<void> => {
        return
      },
      actual: async (): Promise<boolean> => {
        return await this.checkConfirmationStatus(
          this.selectors.email.locator(this.selectors.status),
          this.BUTTON_STATES.CONFIRMED
        )
      },
      field: 'isEmailConfirmed'
    },
    socials: {
      fill: async (value: Partial<Record<tSocials, string>>): Promise<void> => this.fillSocials(value),
      actual: async (): Promise<Partial<Record<tSocials, string>>> => {
        const socialLinks: Partial<Record<tSocials, string>> = {}
        for (const [key, selector] of Object.entries(this.socialSelectors)) {
          const text = await this.getElementText(selector, { type: 'innerText' })
          if (text) {
            socialLinks[key as tSocials] = text
          }
        }
        return socialLinks
      },
      field: 'Socials'
    }
  }

  async fillFormDataRequest(
    data: Partial<ContactsFormDataRequest> | ContactsFormDataRequest,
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
        const value = data[key as keyof ContactsFormDataRequest]
        const field = this.fieldActions[key as keyof typeof this.fieldActions]

        if (value !== undefined && field) {
          if (Array.isArray(value) && value.length === 0) return
          await field.fill(value as never, (data.isEmailConfirmed || data.isPhoneConfirmed) ?? false)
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

  async verifyFormDataRequest(expected: Partial<ContactsFormDataRequest> | ContactsFormDataRequest): Promise<void> {
    await test.step('Verify form data request', async () => {
      const verificationPromises = Object.entries(this.fieldActions)
        .filter(([_, { actual }]) => actual)
        .map(async ([key, { actual, field }]) => {
          const expectedValue = expected[key as keyof ContactsFormDataRequest]
          if (expectedValue !== undefined) {
            const actualValue = await actual()
            expect(actualValue).toEqual(expectedValue)
          }
        })
      await Promise.all(verificationPromises)
    })
  }

  private async expectConfirmation(type: 'phone' | 'email', value?: string): Promise<void> {
    return test.step(`Verify ${type} confirmation`, async () => {
      if (!value) {
        throw new Error(`${type.charAt(0).toUpperCase() + type.slice(1)} confirmation check failed: ${type} is undefined`)
      }
      if (type === 'phone') {
        expect(await this.isPhoneContains(value)).toBeTruthy()
        await expect(this.selectors.phone.locator(this.selectors.status)).toHaveText(
          this.BUTTON_STATES.CONFIRMED,
          { timeout: this.CONFIRMATION_TIMEOUT }
        )
      } else {
        await expect(this.selectors.email.locator(this.selectors.inputEmail)).toHaveValue(value)
        await expect(this.selectors.email.locator(this.selectors.status)).toHaveText(
          this.BUTTON_STATES.CONFIRMED,
          { timeout: this.CONFIRMATION_TIMEOUT }
        )
      }
    })
  }

  async expectPhoneContainsAndConfirmed(phone?: string): Promise<void> {
    await test.step('Expect phone contains and confirmed', async () => {
      return this.expectConfirmation('phone', phone)
    })
  }

  async expectEmailContainsAndConfirmed(email?: string): Promise<void> {
    await test.step('Expect email contains and confirmed', async () => {
      return this.expectConfirmation('email', email)
    })
  }

  private async handleConfirmationFlow(
    locator: Locator
  ): Promise<void> {
    await this.waitForElement(locator)
    await expect(locator).toHaveText(
      this.BUTTON_STATES.NEED_CONFIRM,
      { timeout: this.CONFIRMATION_TIMEOUT }
    )

    const status = await locator.getAttribute(Class)
    if (!status?.includes('confirmed')) {
      await this.confirmation(locator)
    }

    await expect(locator).toHaveText(
      this.BUTTON_STATES.CONFIRMED,
      { timeout: this.CONFIRMATION_TIMEOUT }
    )
  }

  private async checkConfirmationStatus(
    locator: Locator,
    expectedStatus: string
  ): Promise<boolean> {
    try {
      await this.isElementVisible(locator)
      await expect(locator).not.toHaveText(
        this.BUTTON_STATES.CHECKING,
        { timeout: this.CONFIRMATION_TIMEOUT }
      )
      const status = await this.getElementText(locator, { type: 'textContent' })
      return status === expectedStatus
    } catch (error) {
      console.error(`Confirmation check failed: ${error}`)
      return false
    }
  }
}

type SocialsData = Partial<Record<tSocials, string>>

export interface ContactsFormDataRequest {
  placeOfBirth: string
  specialPlaceOfBirth: boolean
  regAddress: string
  phone: string
  isPhoneConfirmed: boolean
  email: string
  isEmailConfirmed: boolean
  socials: {
    telegram?: string
    vk?: string
    zen?: string
    ok?: string
    youTube?: string
    tikTok?: string
    rutube?: string
    yappy?: string
    tenchat?: string
  }
}

export type tSocials =
  | 'telegram'
  | 'vk'
  | 'zen'
  | 'ok'
  | 'youTube'
  | 'tikTok'
  | 'rutube'
  | 'yappy'
  | 'tenchat'
