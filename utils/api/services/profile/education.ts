import { APIClient } from '@utils/api/client/client'
import { APIRequestContext, APIResponse } from '@playwright/test'
import { tEducation } from '@utils/models/profile/education'
import { endpoints } from '@utils/consts/endpoints'
import { tResponse } from '@utils/api/services/profile/profile'
import { executeReq } from '@utils/api/base'

export default class Education implements APIClient {
  constructor(public context: APIRequestContext) {
  }

  async updateEducation(education: tEducation): Promise<void> {
    const createAction = (): Promise<APIResponse> => this.context.post(endpoints.profile.education.create(), {
      data: {}
    })
    const createResp = await executeReq<{ data: { id: number } }>('Create education', createAction)
    Object.assign(education, { id: createResp.data.id })

    const updateAction = (): Promise<APIResponse> => this.context.post(endpoints.profile.education.update(), {
      data: education
    })
    return executeReq<void>('Updating user education', updateAction)
  }

  async getUserEducations(userId?: number): Promise<tResponse<{ education: tEducation[] }>> {
    if (!userId) {
      throw new Error('UserId is undefined')
    }
    const action = (): Promise<APIResponse> => this.context.get(endpoints.profile.education.getById(userId))
    return executeReq<tResponse<{ education: tEducation[] }>>('Getting user education', action)
  }

  async getUserEducation(userId?: number, level?: number): Promise<tEducation> {
    const resp = await this.getUserEducations(userId)
    const edu = resp.data.education.find(i => i.foreignLevelId == level)
    if (!edu) {
      throw new Error('Education is undefined')
    }
    return edu
  }
}
