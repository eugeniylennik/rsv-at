import { tRegistration, tUserCredits } from '@utils/models/identity.types'
import { APIRequestContext, Fixtures, Page } from '@playwright/test'
import { getAuthAPIContext, getAuthContextNewUser } from '@utils/api/client/context'
import { UserBody } from '@utils/api/bodies/identity/user'
import { ProfileFixture } from '@fixture/profile.fixture'
import { AuthAPIClient, getAuthAPIClient } from '@utils/api/client/auth'

export interface UsersFixture {
  admin: tUserCredits
  userEmailData: tRegistration
  userPhoneData: tRegistration
  userEmail: tRegistration
  userPhone: tRegistration
  userRoleAdmin: tRegistration
}

export interface UsersContextFixture {
  page: Page
  contextAdminApi: APIRequestContext
  identityClient: AuthAPIClient
  contextUser: {
    page: Page,
    api: APIRequestContext
    data: tRegistration
    userId: number
  }
  contextUserPhone: {
    page: Page,
    api: APIRequestContext
    data: tRegistration
    userId: number
  }
}

export const usersContextFixture: Fixtures<
  UsersContextFixture &
  UsersFixture &
  ProfileFixture &
  tRegistration
> = {
  page: async ({ page }, use) => {
    await use(page)
    await page.close()
  },
  identityClient: async ({}, use) => {
    const client = await getAuthAPIClient()
    await use(client)
  },
  contextAdminApi: async ({ admin }, use) => {
    const context = await getAuthAPIContext(admin)
    await use(context)
  },
  userEmailData: async ({}, use) => {
    await use(UserBody.user())
  },
  userPhoneData: async ({}, use) => {
    await use(UserBody.user(false))
  },
  contextUser: async ({ page, profile }, use) => {
    const user = UserBody.user()
    const context = await getAuthContextNewUser(page, user)
    const userId = await profile.getUserIdByFilter(user.Email)
    await use({
      page: context.page,
      api: context.context,
      data: user,
      userId: userId
    })
    await profile.deletePersonalData([userId])
  },
  contextUserPhone: async ({ page, profile }, use) => {
    const user = UserBody.user(false)
    const context = await getAuthContextNewUser(page, user)
    const userId = await profile.getUserIdByFilter(user.Phone)
    await use({
      page: context.page,
      api: context.context,
      data: user,
      userId: userId
    })
    await profile.deletePersonalData([userId])
  },
  userEmail: async ({ identityClient, profile }, use) => {
    const user = UserBody.user()
    await identityClient.createNewUser(user)
    await use(user)
    const userId = await profile.getUserIdByFilter(user.Email)
    await profile.deletePersonalData([userId])
  },
  userPhone: async ({ identityClient, profile }, use) => {
    const user = UserBody.user(false)
    await identityClient.createNewUser(user)
    await use(user)
    const userId = await profile.getUserIdByFilter(user.Phone)
    await profile.deletePersonalData([userId])
  },
  userRoleAdmin: async ({ userPhone, profile }, use) => {
    const userId = await profile.getUserIdByFilter(userPhone.Phone)
    await profile.updateUserRoles(userId, ['ROLE_ADMIN'])
    await use(userPhone)
  }
}

export const usersFixture: Fixtures<UsersFixture> = {
  admin: async ({}, use) => {
    const admin: tUserCredits = {
      Email: process.env.ADMIN_EMAIL,
      Password: process.env.ADMIN_PASSWORD,
      Phone: process.env.ADMIN_PHONE,
      Roles: ['ROLE_ADMIN']
    }
    if (!admin.Email || !admin.Password) {
      throw Error('Provide "ADMIN_EMAIL" or "ADMIN_PASSWORD" inside .env')
    }
    await use(admin)
  }
}
