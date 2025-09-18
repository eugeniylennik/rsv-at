import { APIRequestContext, Fixtures } from '@playwright/test'
import { Testing } from '@utils/api/services/testing/testing'
import { UsersFixture } from '@fixture/user.fixture'
import { getAuthAPIContext } from '@utils/api/client/context'
import Examination from '@utils/api/services/examination/examination'
import { TestingBuilderReq } from '@utils/api/bodies/testing/testing'

export interface TestingFixture {
  contextAdminApi: APIRequestContext
  testing: Testing
  examination: Examination
  test: TestResp
  activities: {
    test: TestResp
  }
}

export const testingFixture: Fixtures<TestingFixture, UsersFixture> = {
  contextAdminApi: async ({ admin }, use) => {
    const context = await getAuthAPIContext(admin)
    await use(context)
  },
  testing: async ({ contextAdminApi }, use) => {
    const testing = new Testing(contextAdminApi)
    await use(testing)
  },
  examination: async ({ contextAdminApi }, use) => {
    const examination = new Examination(contextAdminApi)
    await use(examination)
  },
  test: async ({ testing }, use) => {
    const test = await testing.createAndPublishTest(TestingBuilderReq.test())
    await use(test)
    await testing.archive(test.data.id)
  },
  activities: async ({ examination, test }, use) => {
    await examination.internal.createActivity(test.data.id, {
      name: test.data.title,
      active: true,
      maxScore: 0
    })
    await use({ test: test })
  }
}
