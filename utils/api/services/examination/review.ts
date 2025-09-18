import { APIClient } from '@utils/api/client/client'
import { APIRequestContext, APIResponse } from '@playwright/test'
import { tReview, tReviewCreate } from '@utils/models/examination/review'
import { endpoints } from '@utils/consts/endpoints'
import { tResponse } from '@utils/api/services/profile/profile'
import { executeReq } from '@utils/api/base'

export default class Review implements APIClient {

  constructor(public context: APIRequestContext) {
  }

  async createReview(review: tReviewCreate): Promise<tReview> {
    const action = (): Promise<APIResponse> => this.context.post(endpoints.examination.review.base(), {
      data: review
    })
    return executeReq<tReview>(`Creating event review type - ${review.activityType}`, action, {
      validateInput: () => {
        if (!review.activityId) {
          throw new Error('ActivityId is required to create review')
        }
      }
    })
  }

  async experts(reviewId: number, action: 'add' | 'remove', userIds: number[], isSuper?: boolean): Promise<tResponse<null>> {
    switch (action) {
    case 'add': {
      const action = (): Promise<APIResponse> => this.context.post(endpoints.examination.review.expert.add(reviewId), {
        data: {
          userIds: userIds,
          isSuper: isSuper
        }
      })
      return executeReq<tResponse<null>>('Adding expert to event review', action)
    }
    case 'remove': {
      const action = (): Promise<APIResponse> => this.context.post(endpoints.examination.review.expert.remove(reviewId), {
        data: { userIds: userIds }
      })
      return executeReq<tResponse<null>>('Remove expert from event review', action)
    }
    }
  }
}
