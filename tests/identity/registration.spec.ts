import { test } from '@fixture/fixtures'
import { rsv_portal } from '@utils/identity_clients'
import { expect } from '@playwright/test'
import { ErrorHint } from '@utils/consts/messages'
import { Classname, Namespace, Tags } from '@utils/consts/tags'
import { tRegistration } from '@utils/models/identity.types'
import { TestItMetaInfo } from '@testit/reporter'

test.describe(Namespace.Identity, () => {
  test.describe(Classname.Registration, () => {
    let user: tRegistration
    test.beforeEach(async ({ Identity: { Registration } }) => {
      await Registration.navigate(rsv_portal)
    })
    test('Регистрация нового пользователя с помощью Email', { tag: Tags.Identity }, async (
      { userEmailData, Identity: { Registration }, Header }
    ) => {
      await TestItMetaInfo({
        workItemIds: ['378'],
        namespace: Namespace.Identity,
        classname: Classname.Registration
      })

      user = userEmailData
      await Registration.fillRegistrationForm(user)
      await Header.expectUserName(userEmailData)
    })
    test('Регистрация нового пользователя с помощью Phone', { tag: Tags.Identity }, async (
      { userPhoneData, Identity: { Registration }, Header }
    ) => {
      await TestItMetaInfo({
        workItemIds: ['379'],
        namespace: Namespace.Identity,
        classname: Classname.Registration
      })

      user = userPhoneData
      await Registration.fillRegistrationForm(user)
      await Header.expectUserName(userPhoneData)
    })
    test('Синхронизация данных регистрации пользователя с помощью Email в profile', { tag: Tags.Identity }, async (
      { userEmailData, Identity: { Registration }, profile }
    ) => {
      await TestItMetaInfo({
        namespace: Namespace.Identity,
        classname: Classname.Registration
      })

      user = userEmailData
      await Registration.fillRegistrationForm(user)

      const userId = await profile.getUserIdByFilter(user.Email)
      const u = await profile.getUserProfileById(userId)
      expect(u.data.info.name).toBe(user.FirstName)
      expect(u.data.info.surname).toBe(user.LastName)
      expect(u.data.info.patronymic).toBe(user.Patronymic)
      expect(u.data.info.email).toBe(user.Email)
      expect(u.data.info.regEmail).toBe(user.Email)
      expect(u.data.info.isEmailConfirmed).toBeTruthy()
      expect(u.data.info.tel).toBe(null)
    })
    test('Синхронизация данных регистрации пользователя с помощью Phone в profile', { tag: Tags.Identity }, async (
      { userPhoneData, Identity: { Registration }, profile }
    ) => {
      await TestItMetaInfo({
        namespace: Namespace.Identity,
        classname: Classname.Registration
      })

      user = userPhoneData
      await Registration.fillRegistrationForm(user)

      const userId = await profile.getUserIdByFilter(user.Phone)
      const u = await profile.getUserProfileById(userId)
      expect(u.data.info.name).toBe(user.FirstName)
      expect(u.data.info.surname).toBe(user.LastName)
      expect(u.data.info.patronymic).toBe(user.Patronymic)
      expect(u.data.info.email).toBe(null)
      expect(u.data.info.regEmail).toBe(null)
      expect(u.data.info.isEmailConfirmed).toBeFalsy()
      expect(u.data.info.tel).toBe(user.Phone)
      expect(u.data.info.isTelConfirmed).toBeTruthy()
    })
    test.afterEach(async ({ profile }) => {
      const userId = await profile.getUserIdByFilter(user.Email ? user.Email : user.Phone)
      await profile.deletePersonalData([userId])
    })
  })
})
test.describe(Namespace.Identity, () => {
  test.describe(Classname.Registration, () => {
    test.describe('Регистрация с уже зарегистрированными Email', () => {
      test('Ошибка валидации - Email уже зарегистрирован', { tag: Tags.Identity }, async (
        { userEmail, Identity: { Registration } }
      ) => {
        await TestItMetaInfo({
          workItemIds: ['446'],
          namespace: Namespace.Identity,
          classname: Classname.Registration
        })

        await Registration.navigate(rsv_portal)
        await Registration.fillRegistrationForm(userEmail, { isTwoFa: false })
        await Registration.expectErrorHintField('email', ErrorHint.alreadyRegistered)
      })
    })
    test.describe('Регистрация с уже зарегистрированными Phone', () => {
      test('Ошибка валидации - Phone уже зарегистрирован', { tag: Tags.Identity }, async (
        { userPhone, Identity: { Registration } }
      ) => {
        await TestItMetaInfo({
          workItemIds: ['446'],
          namespace: Namespace.Identity,
          classname: Classname.Registration
        })

        await Registration.navigate(rsv_portal)
        await Registration.fillRegistrationForm(userPhone, { isTwoFa: false })
        await Registration.expectErrorHintField('phone', ErrorHint.alreadyRegistered)
      })
    })
    test.describe('Регистрация c удаленным аккаунтом Email', () => {
      let userId: number
      test('Ошибка валидации - Аккаунт удален', { tag: Tags.Identity }, async (
        { identityClient, profile, userEmailData, Identity: { Registration } }
      ) => {
        await TestItMetaInfo({
          workItemIds: ['482'],
          namespace: Namespace.Identity,
          classname: Classname.Registration
        })

        await identityClient.createNewUser(userEmailData)
        userId = await profile.getUserIdByFilter(userEmailData.Email)
        await profile.markAsDeleted(userId)

        await Registration.navigate(rsv_portal)
        await Registration.fillRegistrationForm(userEmailData, { isTwoFa: false })
        await Registration.expectErrorHintField('email', ErrorHint.accountDeleted)
      })
      test.afterEach(async ({ profile }) => {
        await profile.deletePersonalData([userId], false)
      })
    })
    test.describe('Регистрация c удаленным аккаунтом Phone', () => {
      let userId: number
      test('Ошибка валидации - Аккаунт удален', { tag: Tags.Identity }, async (
        { identityClient, profile, userPhoneData, Identity: { Registration } }
      ) => {
        await TestItMetaInfo({
          workItemIds: ['482'],
          namespace: Namespace.Identity,
          classname: Classname.Registration
        })

        await identityClient.createNewUser(userPhoneData)
        userId = await profile.getUserIdByFilter(userPhoneData.Phone)
        await profile.markAsDeleted(userId)

        await Registration.navigate(rsv_portal)
        await Registration.fillRegistrationForm(userPhoneData, { isTwoFa: false })
        await Registration.expectErrorHintField('phone', ErrorHint.accountDeleted)
      })
      test.afterEach(async ({ profile }) => {
        await profile.deletePersonalData([userId], false)
      })
    })
  })
})
