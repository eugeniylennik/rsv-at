import { test } from '@fixture/fixtures'
import { rsv_portal } from '@utils/identity_clients'
import { ErrorHint } from '@utils/consts/messages'
import { Classname, Namespace, Tags } from '@utils/consts/tags'
import { TestItMetaInfo } from '@testit/reporter'

const NEW_PASSWORD = '!54321ytrewQ'

test.describe(Namespace.Identity, () => {
  test.describe(Classname.Recovery, () => {
    test.describe('Email', () => {
      test('Восстановление пароля с помощью Email', { tag: Tags.Identity }, async (
        { userEmail, Identity: { Recovery, Confirm, Login }, Header }
      ) => {
        await TestItMetaInfo({
          workItemIds: ['380'],
          namespace: Namespace.Identity,
          classname: Classname.Recovery
        })

        await Recovery.navigate(rsv_portal)

        await Recovery.typeEmail(userEmail.Email)
        await Recovery.clickBtnRecoverySubmit()
        await Confirm.submit2FaCode()
        await Recovery.submitNewPassword(NEW_PASSWORD)
        await Login.loginByEmail(userEmail)
        await Login.expectErrorHintField('password', ErrorHint.invalidPassword)

        userEmail.Password = NEW_PASSWORD
        await Login.loginByEmail(userEmail)
        await Header.expectUserName(userEmail)
      })
    })
    test.describe('Phone', () => {
      test('Восстановление пароля с помощью Phone', { tag: Tags.Identity }, async (
        { userPhone, Identity: { Recovery, Confirm, Login }, Header }
      ) => {
        await TestItMetaInfo({
          workItemIds: ['381'],
          namespace: Namespace.Identity,
          classname: Classname.Recovery
        })

        await Recovery.navigate(rsv_portal)

        await Recovery.typePhone(userPhone.Phone)
        await Recovery.clickBtnRecoverySubmit()
        await Confirm.submit2FaCode()
        await Recovery.submitNewPassword(NEW_PASSWORD)
        await Login.loginByPhone(userPhone)
        await Login.expectErrorHintField('password', ErrorHint.invalidPassword)
        userPhone.Password = NEW_PASSWORD
        await Login.loginByPhone(userPhone)
        await Header.expectUserName(userPhone)
      })
    })
  })
})
