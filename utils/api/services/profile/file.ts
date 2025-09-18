import { APIClient } from '@utils/api/client/client'
import { APIRequestContext } from '@playwright/test'

export default class FileUploader implements APIClient {

  constructor(public context: APIRequestContext) {
  }
}
