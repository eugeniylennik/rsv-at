import { APIClient } from '@utils/api/client/client'
import { APIRequestContext, APIResponse } from '@playwright/test'
import { tMoveNextStage, tQueue } from '@utils/models/competition/participant'
import { endpoints } from '@utils/consts/endpoints'
import { executeReq } from '@utils/api/base'

export default class QueueParticipants implements APIClient {

  constructor(public context: APIRequestContext) {
  }

  async movenextstage(payload: tMoveNextStage): Promise<tQueue> {
    const action = (): Promise<APIResponse> => this.context.post(endpoints.competition.queue.participants.movenextstage(), {
      data: payload
    })
    return executeReq<tQueue>('Move participant to next stage', action, {
      validateResponse: (queue: tQueue) => {
        if (!queue.success) {
          throw new Error('Failed move to participant to next stage')
        }
      }
    })
  }
}
