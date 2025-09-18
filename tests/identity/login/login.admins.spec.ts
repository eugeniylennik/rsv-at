import { roles } from '@utils/consts/roles'
import { test } from '@fixture/fixtures'
import { rsv_portal } from '@utils/identity_clients'
import { tRoles } from '@utils/models/identity.types'
import { expect } from '@playwright/test'
import { Classname, Namespace, Tags } from '@utils/consts/tags'
import { TestItMetaInfo } from '@testit/reporter'

test.describe(Namespace.Identity, () => {
  roles.forEach((role) => {
    test.describe.parallel(Classname.LoginAdmins, async () => {
      let userId: number
      test.beforeEach(async (
        { userPhone, Identity: { Login }, profile }
      ) => {
        userId = await profile.getUserIdByFilter(userPhone.Phone)
        await profile.updateUserRoles(userId, [role])
        await Login.navigate(rsv_portal)
      })
      test(`Авторизация с админской ролью ${role}`, { tag: Tags.Identity }, async (
        { userPhone, Identity: { Login }, Header, Portal }
      ) => {
        await TestItMetaInfo({
          workItemIds: workItemIds[role],
          namespace: Namespace.Identity,
          classname: Classname.LoginAdmins
        })
        const expectUserRole = ['ROLE_USER', `${role}`]
        await Login.loginByPhone(userPhone, { isTwoFa: true })
        await Header.expectUserName(userPhone)
        const token = await Portal.getUserLocalStorage(rsv_portal)
        expect(token.profile.roles).toEqual(expectUserRole)
      })
    })
  })
})

const workItemIds: Record<tRoles, string[]> = {
  ROLE_USER: [''],
  ROLE_ADMIN: ['382'],
  ROLE_HEAD_OFFICE_MANAGER: ['526'],
  ROLE_USER_ADMIN_READ_ONLY: [''],
  ROLE_EXPERT: ['529'],
  ROLE_PROJECT_HEAD: ['1378'],
  ROLE_PROJECT_MANAGER: ['1379'],
  ROLE_LISTENER: ['1380'],
  ROLE_TESTING_ADMIN: [],
  ROLE_PRESS_ADMIN: ['525'],
  ROLE_CLUBS_ADMIN: ['528'],
  ROLE_CURATOR: ['530'],
  ROLE_LEADERS_ADMIN: ['531'],
  ROLE_CASHBACK_ADMIN: ['523'],
  ROLE_PROJECT_ADMIN: ['527'],
  ROLE_PROJECT_ADMIN_READ_ONLY: ['524'],
  ROLE_EDUCATION_ADMIN: ['532'],
  ROLE_USER_ADMIN_READ_ONLY_NO_CONTACTS: [],
  ROLE_LISTENER_NO_CONTACTS: ['2058'],
  ROLE_VACANCY_ADMIN: [],
  ROLE_EDUCATION_ADMIN_LIMIT: [],
  ROLE_TESTING_ADMIN_LIMIT: []
}
