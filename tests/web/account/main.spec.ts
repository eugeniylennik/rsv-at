import { test } from '@fixture/fixtures'
import { Participant } from '@utils/api/services/competition/participant/participant'
import { Classname, Namespace, Tags } from '@utils/consts/tags'
import { expect } from '@playwright/test'
import { PlaceholderMessages } from '@utils/consts/messages'
import { TestItMetaInfo } from '@testit/reporter'

test.describe(Namespace.Account, () => {
  test.describe(Classname.Main, () => {
    test.describe('Проекты', () => {
      test.describe('Пользователь является участником проекта', () => {
        test.beforeEach(async (
          { competition, contextUser, Account: { Main } }
        ) => {
          await new Participant(contextUser.api)
            .startNominationAsParticipant([competition.nomination.id])
          await Main.navigate()
        })
        test('Проект, в котором пользователь является участником, отображается в разделе Проекты',
          { tag: [Tags.Web, Tags.Competition] }, async ({ competition, Account: { Main } }) => {
            await TestItMetaInfo({
              namespace: Namespace.Account,
              classname: Classname.Main
            })

            const expected = {
              projectCount: 1,
              projectName: competition.project.name
            }

            await Main.expectProjectCount(expected.projectCount)
            await Main.expectProjectName(expected.projectName)
          }
        )
      })
      test.describe('Пользователь не является участником проекта', () => {
        test('В личном кабинете у пользователя отсутствуют проекты',
          { tag: [Tags.Web] }, async ({ contextUser, Account: { Main } }) => {
            await TestItMetaInfo({
              namespace: Namespace.Account,
              classname: Classname.Main
            })

            await Main.navigate()

            await expect(Main.projectCount).toBeVisible({ visible: false })
            await Main.expectProjectName(PlaceholderMessages.EmptyProjects)
          }
        )
      })
    })
  })
})
