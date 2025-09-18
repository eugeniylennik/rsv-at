import { APIRequestContext, Fixtures } from '@playwright/test'
import { Profile } from '@utils/api/services/profile/profile'
import { UsersFixture } from '@fixture/user.fixture'
import { getAuthAPIContext } from '@utils/api/client/context'

export interface ProfileFixture {
  contextAdminApi: APIRequestContext
  profile: Profile
}

export const profileFixture: Fixtures<ProfileFixture, UsersFixture> = {
  contextAdminApi: async ({ admin }, use) => {
    const context = await getAuthAPIContext(admin)
    await use(context)
  },
  profile: async ({ contextAdminApi }, use) => {
    await use(new Profile(contextAdminApi))
  }
}
