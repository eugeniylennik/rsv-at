import { APIClient } from '@utils/api/client/client'
import { APIRequestContext, APIResponse } from '@playwright/test'
import { endpoints } from '@utils/consts/endpoints'
import { executeReq } from '@utils/api/base'
import { tResponse } from '@utils/api/services/profile/profile'

export default class Internal implements APIClient {

  constructor(public context: APIRequestContext) {
  }

  createActivity = async (foreignId?: string, data?: {
    name: string,
    active: true,
    maxScore: number
  }): Promise<tResponse<[]>> => {
    if (!foreignId) {
      throw new Error('ForeignId is required')
    }
    const action = (): Promise<APIResponse> => this.context.post(
      endpoints.examination.internal.activities.test(foreignId), {
        headers: {
          'Authorization': '',
          'x-api-token': process.env.EXAMINATION_TOKEN!
        },
        data: data
      })
    return executeReq<tResponse<[]>>('Creating examination activity', action, {
      validateInput: () => {
        if (!process.env.EXAMINATION_TOKEN) {
          throw new Error('Environment variable EXAMINATION_TOKEN is missing')
        }
      },
      validateResponse: (response) => {
        if (response.status) {
          throw new Error('Failed request to create activity')
        }
      }
    })
  }
}
