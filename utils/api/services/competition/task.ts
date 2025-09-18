import { Client } from '@utils/api/client/client'
import { APIRequestContext, APIResponse } from '@playwright/test'
import { tTaskCreate, tTask } from '@utils/models/competition/task'
import { endpoints } from '@utils/consts/endpoints'
import { executeReq } from '@utils/api/base'

export class Task extends Client {

  constructor(public context: APIRequestContext) {
    super(context)
  }

  async createTask(data: tTaskCreate): Promise<tTask> {
    const action = (): Promise<APIResponse> => this.post(
      endpoints.competition.task.createTask(), 
      data
    )
    return executeReq<tTask>('Creating task', action, {
      validateInput: () => {
        if (!data.stageId) {
          throw new Error('StageId is required to create task')
        }
      }
    })
  }
}
