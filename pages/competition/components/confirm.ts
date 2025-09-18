import { Page } from '@playwright/test'
import BasicPage from '@pages/Basic'

export default class Confirm extends BasicPage {

  readonly #confirmDialog = this.page.getByTestId('confirmDialog')

  private readonly selectors = {
    btnConfirmSend: this.#confirmDialog.getByRole('button', { name: 'Сохранить и отправить' }),
    btnConfirmExit: this.#confirmDialog.getByRole('button', { name: 'Да, я хочу выйти' })
  }

  constructor(public page: Page) {
    super(page)
  }

  async clickBtnConfirmSend(): Promise<void> {
    await this.clickElement(this.selectors.btnConfirmSend)
  }

  async clickBtnConfirmExist(): Promise<void> {
    await this.clickElement(this.selectors.btnConfirmExit)
  }
}
