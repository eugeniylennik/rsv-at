import { test } from '@fixture/fixtures'
import { Participant } from '@utils/api/services/competition/participant/participant'
import LoginPage from '@pages/identity/login.page'
import StartScreen from '@pages/competition/startScreen.page'
import { Classname, Namespace, Tags } from '@utils/consts/tags'
import { TestItMetaInfo } from '@testit/reporter'

test.use({ permissions: ['clipboard-read', 'clipboard-write'] })

test.describe(Namespace.Competition, () => {
  test.describe(Classname.Referral, () => {
    test.describe('Приглашение пользователя', () => {
      test.beforeEach(async (
        { competition, contextUser, Project: { Nomination } }
      ) => {
        await new Participant(contextUser.api)
          .startNominationAsParticipant([competition.nomination.id])
        await Nomination.navigate(competition.project.id, {
          waitRoadmapIsLoaded: true
        })
      })
      test('Пользователю начисляются баллы при добавлении участника в номинацию по реферальной программе', { tag: Tags.Competition }, async (
        { competition, userEmail, Project: { Nomination, nomination: { Referral } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.Referral
        })

        const EXPECTED_REFERRAL_COUNT = 1
        const EXPECTED_REWARD = competition.nomination.referralReward

        await Nomination.clickReferral()
        const link = await Referral.getReferralLink()
        const referral = await Referral.openReferralLink(link)

        try {
          const loginPage = new LoginPage(referral)
          const startScreen = new StartScreen(referral)
          await loginPage.loginByEmail(userEmail)

          await startScreen.clickBtnStart()
        } finally {
          await referral.close()
        }

        await Nomination.reloadPage()
        await Nomination.expectTotalScore(EXPECTED_REWARD)

        await Nomination.clickReferral()
        await Referral.expectReferralCount(EXPECTED_REFERRAL_COUNT)
      })
    })
  })
})
