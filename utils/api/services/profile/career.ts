import { APIClient } from '@utils/api/client/client'
import { APIRequestContext, APIResponse } from '@playwright/test'
import { endpoints } from '@utils/consts/endpoints'
import { tCareer } from '@utils/models/profile/career'
import { tResponse } from '@utils/api/services/profile/profile'
import { executeReq } from '@utils/api/base'

export default class Career implements APIClient {

  constructor(public context: APIRequestContext) {
  }

  async updateCareer(career: tCareer): Promise<void> {
    const createAction = (): Promise<APIResponse> => this.context.post(endpoints.profile.career.create(), {
      data: {}
    })
    const createResp = await executeReq<{ data: { id: number } }>('Create career', createAction)
    Object.assign(career, { id: createResp.data.id })

    const updateAction = (): Promise<APIResponse> => this.context.post(endpoints.profile.career.update(), {
      data: career
    })
    return executeReq<void>('Updating user career', updateAction)
  }

  async getUserCareers(userId?: number): Promise<tResponse<{ career: tCareer[] }>> {
    if (!userId) {
      throw new Error('UserId is undefined')
    }
    const action = (): Promise<APIResponse> => this.context.get(endpoints.profile.career.getById(userId))
    return executeReq<tResponse<{ career: tCareer[] }>>('Getting user careers', action)
  }

  async getUserCareer(userId?: number, organization?: string): Promise<tCareer> {
    const resp = await this.getUserCareers(userId)
    const career = resp.data.career.find(i => i.organisation == organization)
    if (!career) {
      throw new Error('Career is undefined')
    }
    return career
  }
}
