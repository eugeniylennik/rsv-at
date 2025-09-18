import { Page } from '@playwright/test'
import { endpoints } from '@utils/consts/endpoints'
import { TClientConfig } from '@utils/identity_clients'
import { tToken } from '@utils/models/identity.types'

export default class Portal {

  constructor(public page: Page) {
  }

  async getUserLocalStorage(client: TClientConfig): Promise<tToken> {
    const key = `oidc.user:${endpoints.identity.base()}:${client.client_id}`
    const str = await this.page.evaluate(key => localStorage.getItem(key), key)
    if (!str) throw Error(`Item '${key}' doesn't exist in localStorage`)
    return JSON.parse(str) as tToken
  }
}
