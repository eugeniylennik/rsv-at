import { APIClient } from '@utils/api/client/client'
import { APIRequestContext } from '@playwright/test'
import Review from '@utils/api/services/examination/review'
import Internal from '@utils/models/examination/internal'

export default class Examination implements APIClient {

  review: Review
  internal: Internal

  constructor(public context: APIRequestContext) {
    this.review = new Review(context)
    this.internal = new Internal(context)
  }

}
