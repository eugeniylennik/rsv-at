import { APIClient } from '@utils/api/client/client'
import { APIRequestContext, APIResponse } from '@playwright/test'
import { test } from '@fixture/fixtures'
import { endpoints } from '@utils/consts/endpoints'
import { executeReq } from '@utils/api/base'

export class Testing implements APIClient {

  constructor(public context: APIRequestContext) {
  }

  async create(testData: Test): Promise<TestResp> {
    const action = (): Promise<APIResponse> => this.context.post(endpoints.testing.admin.tests.base(),
      { data: testData }
    )
    return executeReq<TestResp>('Creating test', action)
  }

  async update(testData: Test): Promise<TestResp> {
    if (!testData.id) {
      throw new Error('TestId is required for updating test')
    }
    const action = (): Promise<APIResponse> => this.context.put(endpoints.testing.admin.tests.id(testData.id!),
      { data: testData })
    return executeReq<TestResp>('Updating test', action)
  }

  async publish(id?: string): Promise<void> {
    if (!id) {
      throw new Error('TestId is required for publish test')
    }
    const action = (): Promise<APIResponse> => this.context.patch(endpoints.testing.admin.tests.status(id),
      { data: { status: 'published' } })
    return executeReq('Publish test', action)
  }

  async createAndPublishTest(testData: Test): Promise<TestResp> {
    const step = 'Creating published test'
    return test.step(step, async () => {
      const test = await this.create(testData)
      await this.publish(test.data.id)
      return test
    })
  }

  async archive(testId?: string): Promise<void> {
    if (!testId) {
      throw new Error('TestId is required for archive test')
    }
    const action = (): Promise<APIResponse> => this.context.delete(endpoints.testing.admin.tests.id(testId))
    return executeReq('Archive test', action)
  }
}
