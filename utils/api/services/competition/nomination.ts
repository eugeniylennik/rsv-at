import { APIRequestContext, APIResponse } from '@playwright/test'
import { NominationRequest, NominationResponse } from '@utils/models/competition/nomination'
import { endpoints } from '@utils/consts/endpoints'
import { executeReq } from '@utils/api/base'
import { Client } from '@utils/api/client/client'

export class Nomination extends Client {

  constructor(public context: APIRequestContext) {
    super(context)
  }

  async createNomination(data: NominationRequest): Promise<NominationResponse> {
    const action = (): Promise<APIResponse> => this.post(
      endpoints.competition.nomination.createNomination(),
      data
    )
    return executeReq<NominationResponse>('Creating nomination', action, {
      validateInput: () => {
        if (!data.projectId) {
          throw new Error('ProjectId is required to create nomination')
        }
      }
    })
  }
}
