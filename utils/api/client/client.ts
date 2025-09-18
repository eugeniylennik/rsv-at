import { APIRequestContext } from '@playwright/test'
import { API } from '@utils/api/middleware/api'

export interface APIClient {
  context: APIRequestContext
}

export class Client extends API implements APIClient {
  constructor(public context: APIRequestContext) {
    super(context)
  }
}
