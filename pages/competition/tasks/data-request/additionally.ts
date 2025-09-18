import { Base, tNavItems } from '@pages/competition/tasks/data-request/base'
import { Locator, Page } from '@playwright/test'
import { Attributes, Class } from '@utils/consts/attributes'

export default class Additionally extends Base {

  navItem: tNavItems = 'Other'

  constructor(public page: Page) {
    super(page)
  }

  private _field = (placeholder: string): Locator => {
    return this.page.locator(`[placeholder="${placeholder}"]`)
  }

  field = (placeholder: string): Locator => {
    return this._field(placeholder)
  }

  private async isInputOrTextArea(placeholder: string): Promise<boolean> {
    const attr = await this.field(placeholder).getAttribute(Class)
    return attr?.includes(Attributes.InputField) || attr?.includes(Attributes.TextAreaField) || false
  }

  async typeField(placeholder: string, value: string): Promise<void> {
    if (await this.isInputOrTextArea(placeholder)) {
      await this.typeInputField(this.field(placeholder), value)
    } else {
      throw new Error(`Field with placeholder "${placeholder}" is not an input or text area`)
    }
  }
}
