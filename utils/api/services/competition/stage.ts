import { Client } from '@utils/api/client/client'
import { APIRequestContext, APIResponse } from '@playwright/test'
import { tStageCreate, tStage } from '@utils/models/competition/stage'
import { endpoints } from '@utils/consts/endpoints'
import { executeReq } from '@utils/api/base'

export class Stage extends Client {

  constructor(public context: APIRequestContext) {
    super(context)
  }

  async createStage(data: tStageCreate): Promise<tStage> {
    const action = (): Promise<APIResponse> => this.post(
      endpoints.competition.stage.createStage(), 
      data
    )
    return executeReq<tStage>('Creating stage', action, {
      validateInput: () => {
        if (!data.nominationId) {
          throw new Error('NominationId is required to create stage')
        }
      }
    })
  }
}
