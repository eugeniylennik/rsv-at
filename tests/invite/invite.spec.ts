import { test } from '@fixture/fixtures'
import { Participant } from '@utils/api/services/competition/participant/participant'
import { expect } from '@playwright/test'
import { Namespace } from '@utils/consts/tags'
import { TestItMetaInfo } from '@testit/reporter'

test.describe.serial(Namespace.Invite, () => {
  test.describe('Загрузка пользователей csv', () => {
    const userIds: number[] = []

    test('Загрузка из CSV черновик с признаком "Добавить в номинацию". Добавление в номинацию', async (
      { competition, inviteData, invite, contextAdminApi, profile }
    ) => {
      await TestItMetaInfo({
        workItemIds: ['731'],
        namespace: Namespace.Invite
      })

      const result = await invite.upload({ nominationId: competition.nomination.id })
      expect.soft(result.statistics.nominationStatistics.addedToSpk2Nomination)
        .toBe(inviteData.length)

      const participantIds = (await new Participant(contextAdminApi)
        .getNominationParticipants({ nominationId: competition.nomination.id }))
        .participants?.map(participant => participant.userId)

      for (const user of inviteData) {
        const uid = await profile.getUserIdByFilter(user.email, true)
        userIds.push(uid)
        expect(participantIds).toContainEqual(uid)
      }
    })

    test('Загрузка из CSV зарегистрированного пользователя с признаком "Добавить в номинацию". Добавление в номинацию', async (
      { competition, inviteData, inviteRegData, identityClient, invite, contextAdminApi, profile }
    ) => {
      await TestItMetaInfo({
        workItemIds: ['730'],
        namespace: Namespace.Invite
      })

      for (const user of inviteRegData) {
        await identityClient.createNewUser(user)
      }

      const result = await invite.upload({ nominationId: competition.nomination.id })
      expect.soft(result.statistics.nominationStatistics.addedToSpk2Nomination)
        .toBe(inviteData.length)

      const participantIds = (await new Participant(contextAdminApi)
        .getNominationParticipants({ nominationId: competition.nomination.id }))
        .participants?.map(participant => participant.userId)

      for (const user of inviteData) {
        const uid = await profile.getUserIdByFilter(user.email)
        userIds.push(uid)
        expect(participantIds).toContainEqual(uid)
      }
    })

    test.afterEach(async ({ profile }) => {
      await profile.deletePersonalData(userIds)
      userIds.length = 0
    })
  })
})
