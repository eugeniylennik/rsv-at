import { test } from '@fixture/fixtures'
import { rsv_portal } from '@utils/identity_clients'
import { ErrorHint } from '@utils/consts/messages'
import { Classname, Namespace, Tags } from '@utils/consts/tags'
import { TestItMetaInfo } from '@testit/reporter'

test.describe(Namespace.Identity, () => {
  test.describe(Classname.Login, () => {
    test.beforeEach(async ({ Identity: { Login } }) => {
      await Login.navigate(rsv_portal)
    })
    test('Авторизация пользователем Email с ролью ROLE_USER', { tag: Tags.Identity }, async (
      { userEmail, Identity: { Login }, Header }
    ) => {
      await TestItMetaInfo({
        workItemIds: ['368'],
        namespace: Namespace.Identity,
        classname: Classname.Login
      })

      await Login.loginByEmail(userEmail)
      await Header.expectUserName(userEmail)
    })
    test('Авторизация пользователем Phone с ролью ROLE_USER', { tag: Tags.Identity }, async (
      { userPhone, Identity: { Login }, Header }
    ) => {
      await TestItMetaInfo({
        workItemIds: ['369'],
        namespace: Namespace.Identity,
        classname: Classname.Login
      })

      await Login.loginByPhone(userPhone)
      await Header.expectUserName(userPhone)
    })
    test('Авторизация пользователем с ролью ROLE_ADMIN', { tag: Tags.Identity }, async (
      { userRoleAdmin, Identity: { Login }, Header }
    ) => {
      await TestItMetaInfo({
        workItemIds: ['382', '1699'],
        namespace: Namespace.Identity,
        classname: Classname.Login
      })

      await Login.loginByPhone(userRoleAdmin, { isTwoFa: true })
      await Header.expectUserName(userRoleAdmin)
    })
  })
})

test.describe(Namespace.Identity, () => {
  test.describe(Classname.Login, () => {
    let userId: number
    test.describe('Авторизация удаленным пользователем Email', { tag: Tags.Identity }, async () => {
      test('Валидация "Аккаунт удален"', { tag: Tags.Identity }, async (
        { identityClient, profile, userEmailData, Identity: { Login } }
      ) => {
        await TestItMetaInfo({
          workItemIds: ['480'],
          namespace: Namespace.Identity,
          classname: Classname.Login
        })

        await identityClient.createNewUser(userEmailData)
        userId = await profile.getUserIdByFilter(userEmailData.Email)
        await profile.markAsDeleted(userId)

        await Login.navigate(rsv_portal)
        await Login.loginByEmail(userEmailData)
        await Login.expectErrorHintField('email', ErrorHint.accountDeleted)
      })
    })
    test.describe('Авторизация удаленным пользователем Phone', { tag: Tags.Identity }, async () => {
      test('Валидация "Аккаунт удален"', { tag: Tags.Identity }, async (
        { identityClient, profile, userPhoneData, Identity: { Login } }
      ) => {
        await TestItMetaInfo({
          workItemIds: ['480'],
          namespace: Namespace.Identity,
          classname: Classname.Login
        })

        await identityClient.createNewUser(userPhoneData)
        userId = await profile.getUserIdByFilter(userPhoneData.Phone)
        await profile.markAsDeleted(userId)

        await Login.navigate(rsv_portal)
        await Login.loginByPhone(userPhoneData)
        await Login.expectErrorHintField('phone', ErrorHint.accountDeleted)
      })
    })
    test.afterEach(async ({ profile }) => {
      await profile.deletePersonalData([userId], false)
    })
  })
})
