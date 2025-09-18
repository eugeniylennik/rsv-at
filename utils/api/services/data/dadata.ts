import { APIClient } from '@utils/api/client/client'
import { APIRequestContext, APIResponse } from '@playwright/test'
import { endpoints } from '@utils/consts/endpoints'
import { tDadata, tSuggestion } from '@utils/models/dadata/dadata'
import { executeReq } from '@utils/api/base'

export class Dadata implements APIClient {

  constructor(public context: APIRequestContext) {
  }

  async search(city: string): Promise<tDadata> {
    const formData: Record<string, string> = {
      query: city,
      type: 'address'
    }
    const action = (): Promise<APIResponse> => this.context.post(endpoints.dadata.search(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      form: formData
    })
    return executeReq<tDadata>('Getting dadata addresses', action)
  }

  async getAddress(city: string): Promise<tSuggestion> {
    const c = await this.search(city)
    return c.data.suggestions[0]
  }
}

export const Cities = {
  Moscow: 'Россия, г Москва',
  SaintPetersburg: 'Россия, г Санкт-Петербург'
}

export const Citizenship = {
  Russia: 'Россия'
}
