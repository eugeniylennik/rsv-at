import { test } from '@fixture/fixtures'
import { Participant } from '@utils/api/services/competition/participant/participant'
import { NominationBuilderReq } from '@utils/api/bodies/competition/nomination'
import { StageBuilderReq } from '@utils/api/bodies/competition/stage'
import { TaskBuilderReq } from '@utils/api/bodies/competition/task/task'
import { expect } from '@playwright/test'
import { Classname, Namespace, Tags } from '@utils/consts/tags'
import { TaskDataMainSettings } from '@utils/api/bodies/competition/task/taskSettings/main'
import { endpoints } from '@utils/consts/endpoints'
import { TestItMetaInfo } from '@testit/reporter'
import { PlaceholderMessages } from '@utils/consts/messages'
import { NominationResponse } from '@utils/models/competition/nomination'

test.describe(Namespace.Competition, () => {
  test.describe(Classname.ExitNomination, () => {
    test.use({
      stageData: {
        autoPass: true
      },
      taskData: {
        taskSettings: {
          main: TaskDataMainSettings.main()
        }
      }
    })
    test.beforeEach(async (
      { competition, contextUser, Project: { Nomination } }
    ) => {
      await new Participant(contextUser.api)
        .startNominationAsParticipant([competition.nomination.id])
      await Nomination.navigate(competition.project.id, { waitRoadmapIsLoaded: true })
    })
    test('Пользователю доступен выход из номинации, если не пройден первый этап', { tag: Tags.Competition }, async (
      { competition, Project: { StartScreen, nomination: { Tabs } } }
    ) => {
      await TestItMetaInfo({
        namespace: Namespace.Competition,
        classname: Classname.ExitNomination
      })

      await Tabs.closeActiveNomination()
      await StartScreen.waitProjectIsLoaded()
      await StartScreen.expectStartScreenUrl(endpoints.competition.startScreen(competition.project.id))
      await StartScreen.expectButtonStartEnabled()
    })
    test('Пользователю не доступен выход из номинации при прохождении первого этапа', { tag: Tags.Competition }, async (
      { Project: { Nomination, nomination: { Tabs, Task: { DataRequest: { Main } } } } }
    ) => {
      await TestItMetaInfo({
        namespace: Namespace.Competition,
        classname: Classname.ExitNomination
      })

      await Main.clickBtnSubmit()
      await Nomination.waitRoadmapIsLoaded()
      await Tabs.clickActiveTabActionButton()
      await expect(Tabs.btnExitNomination).toBeVisible({ visible: false })
    })
  })
  test.describe(Classname.AddNomination, () => {
    let activeNomination: NominationResponse
    test.beforeEach(async (
      { competition, createNomination, createStage, createTask, contextUser, Project: { Nomination } }
    ) => {
      activeNomination = await createNomination(NominationBuilderReq.nomination({
        projectId: competition.project.id
      }))
      const stage = await createStage(await StageBuilderReq.stage({
        nominationId: activeNomination.id
      }))
      await createTask(TaskBuilderReq.task({
        taskSettings: {
          main: TaskDataMainSettings.main()
        },
        stageId: stage.id
      }))
      await new Participant(contextUser.api)
        .startNominationAsParticipant([competition.nomination.id])
      await Nomination.navigate(competition.project.id)
    })
    test('Пользователю номинации доступно участие в другой номинации проекта', { tag: Tags.Competition }, async (
      { competition, Project: { StartScreen, nomination: { Tabs } } }
    ) => {
      await TestItMetaInfo({
        namespace: Namespace.Competition,
        classname: Classname.AddNomination
      })

      await Tabs.clickBtnAddNomination()
      await StartScreen.waitProjectIsLoaded()

      await StartScreen.selectNominations([activeNomination.name])
      await StartScreen.clickBtnStart()

      await Tabs.expectActiveNominationNameTab(activeNomination.name)
      await Tabs.expectAvailableNominations([competition.nomination.name, activeNomination.name])
    })
  })
  test.describe(Classname.MoveUsingLinkNomination, () => {
    test.describe('Используя id проекта', () => {
      test('При открытии ссылки номинации, пользователь становится участником', async (
        { competition, contextUser, Project: { Nomination, nomination: { Tabs, Stage } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.MoveUsingLinkNomination
        })

        await Nomination.navigate(competition.project.id, {
          nominationId: competition.nomination.id,
          waitRoadmapIsLoaded: true
        })

        await Tabs.expectActiveNominationNameTab(competition.nomination.name)
        await Stage.expectStageNamePassingNow(competition.stage.name)
        await Stage.expectTaskNamePassingNow(competition.task.name)
      })
    })
    test.describe('Используя alias проекта', () => {
      test('При открытии ссылки номинации, пользователь становится участником', async (
        { competition, contextUser, Project: { Nomination, nomination: { Tabs, Stage } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.MoveUsingLinkNomination
        })

        await Nomination.navigate(competition.project.alias, {
          nominationId: competition.nomination.id,
          waitRoadmapIsLoaded: true
        })

        await Tabs.expectActiveNominationNameTab(competition.nomination.name)
        await Stage.expectStageNamePassingNow(competition.stage.name)
        await Stage.expectTaskNamePassingNow(competition.task.name)
      })
    })
    test.describe('Номинация доступна только по приглашению', () => {
      test.use({
        nominationData: {
          isByInvitation: true
        }
      })
      test('При открытии ссылки номинации, пользователь видит ошибку "Участие доступно только по приглашению"', async (
        { competition, contextUser, Project: { Nomination } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.MoveUsingLinkNomination
        })

        await Nomination.navigate(competition.project.id, {
          nominationId: competition.nomination.id
        })

        await Nomination.expectErrorMessage(PlaceholderMessages.ParticipationAvailableOnlyInvite)
        await expect(Nomination.btnProjects).toBeVisible()
      })
    })
    test.describe('Номинация ограничена числом направления участия', () => {
      test.use({
        projectData: {
          participantMaxNominations: '1'
        }
      })
      test.beforeEach(async (
        { competition, contextUser, createNomination, createStage, createTask }
      ) => {
        const activeNomination = await createNomination(NominationBuilderReq.nomination({
          projectId: competition.project.id
        }))
        const stage = await createStage(await StageBuilderReq.stage({
          nominationId: activeNomination.id
        }))
        await createTask(TaskBuilderReq.task({
          taskSettings: {
            main: TaskDataMainSettings.main()
          },
          stageId: stage.id
        }))
        await new Participant(contextUser.api)
          .startNominationAsParticipant([activeNomination.id])
      })
      test('При открытии ссылки номинации, пользователь видит ошибку "Выбрано максимальное число направления участия"', async (
        { competition, Project: { Nomination } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.MoveUsingLinkNomination
        })

        await Nomination.navigate(competition.project.id, {
          nominationId: competition.nomination.id
        })

        await Nomination.expectErrorMessage(PlaceholderMessages.MaxParticipationNomination)
        await expect(Nomination.btnProjects).toBeVisible()
      })
    })
  })
})
