import { test } from '@fixture/fixtures'
import { endpoints } from '@utils/consts/endpoints'
import { NominationBuilderReq } from '@utils/api/bodies/competition/nomination'
import { StageBuilderReq } from '@utils/api/bodies/competition/stage'
import { TaskBuilderReq } from '@utils/api/bodies/competition/task/task'
import { Tags, Namespace, Classname } from '@utils/consts/tags'
import { TaskDataMainSettings } from '@utils/api/bodies/competition/task/taskSettings/main'
import { TestItMetaInfo } from '@testit/reporter'
import { NominationResponse } from '@utils/models/competition/nomination'

test.describe(Namespace.Competition, () => {
  test.describe(Classname.StartScreen, () => {
    test.describe('Открытие кабинета участника c помощью id', () => {
      test.beforeEach(async (
        { competition, contextUser, Project: { StartScreen } }
      ) => {
        await StartScreen.navigate(competition.project.id, {
          isStartScreen: true
        })
      })
      test('Пользователь видит стартовую страницу кабинета участника', { tag: Tags.Competition }, async (
        { competition, Project: { StartScreen } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.StartScreen
        })
        await Promise.all([
          StartScreen.expectStartScreenUrl(endpoints.competition.startScreen(competition.project.id)),
          StartScreen.expectProjectName(competition.project.name),
          StartScreen.expectGreetingText(competition.project.greeting),
          StartScreen.expectButtonStartEnabled()
        ])
      })
      test('Добавление пользователя в номинацию', async (
        { competition, Project: { StartScreen, nomination: { Tabs } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.StartScreen
        })
        await StartScreen.clickBtnStart()
        await Tabs.expectActiveNominationNameTab(competition.nomination.name)
      })
    })
    test.describe('Открытие кабинета участника по alias', () => {
      test('Пользователь видит стартовую страницу кабинета участника', { tag: Tags.Competition }, async (
        { competition, contextUser, Project: { StartScreen } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.StartScreen
        })
        await StartScreen.navigate(competition.project.alias!, {
          isStartScreen: true
        })
        await Promise.all([
          StartScreen.expectStartScreenUrl(endpoints.competition.startScreen(competition.project.alias!)),
          StartScreen.expectProjectName(competition.project.name),
          StartScreen.expectGreetingText(competition.project.greeting),
          StartScreen.expectButtonStartEnabled()
        ])
      })
    })
    test.describe('Доступно для выбора несколько номинаций', () => {
      const nominations: string[] = []
      test.beforeEach(async (
        { competition, createNomination, createStage, createTask, contextUser, Project: { StartScreen } }
      ) => {
        const nomination = await createNomination(NominationBuilderReq.nomination({
          projectId: competition.project.id
        }))
        nominations.push(competition.nomination.name, nomination.name)
        const stage = await createStage(await StageBuilderReq.stage({
          nominationId: nomination.id
        }))
        await createTask(TaskBuilderReq.task({
          taskSettings: {
            main: TaskDataMainSettings.main()
          },
          stageId: stage.id
        }))
        await StartScreen.navigate(competition.project.id, {
          isStartScreen: true
        })
      })
      test('Добавление пользователя в несколько номинаций', { tag: Tags.Competition }, async (
        { competition, Project: { StartScreen, nomination: { Tabs } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.StartScreen
        })
        await StartScreen.expectButtonStartEnabled(false)

        await StartScreen.selectNominations(nominations)
        await StartScreen.expectButtonStartEnabled()

        await StartScreen.clickBtnStart()
        await Tabs.expectActiveNominationNameTab(competition.nomination.name)
        await Tabs.expectAvailableNominations(nominations)
      })
    })
    test.describe('Обязательные утверждения - statements', async () => {
      test.use({
        projectData: {
          statements: ['Statement 1', 'Statement 2']
        }
      })
      test('Кнопка "Начать" активна при выборе всех утверждений', { tag: Tags.Competition }, async (
        { competition, contextUser, Project: { StartScreen } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.StartScreen
        })

        await StartScreen.navigate(competition.project.id, { isStartScreen: true })

        await StartScreen.expectButtonStartEnabled(false)
        await StartScreen.checkStatements()
        await StartScreen.expectButtonStartEnabled()
      })
    })
    test.describe('Максимальное число номинации для участника', () => {
      const MAX_NOMINATIONS = 2
      let nomination1: NominationResponse
      let nomination2: NominationResponse
      test.use({
        projectData: {
          participantMaxNominations: String(MAX_NOMINATIONS)
        }
      })
      test.beforeEach(async (
        { competition, contextUser, createNomination, createStage, createTask, Project: { StartScreen } }
      ) => {
        nomination1 = await createNomination(NominationBuilderReq.nomination({
          name: 'Nomination 1',
          projectId: competition.project.id
        }))
        const stage = await createStage(await StageBuilderReq.stage({
          nominationId: nomination1.id
        }))
        await createTask(TaskBuilderReq.task({
          stageId: stage.id,
          taskSettings: {
            main: TaskDataMainSettings.main()
          }
        }))

        nomination2 = await createNomination(NominationBuilderReq.nomination({
          name: 'Nomination 2',
          projectId: competition.project.id
        }))
        const stage2 = await createStage(await StageBuilderReq.stage({
          nominationId: nomination2.id
        }))
        await createTask(TaskBuilderReq.task({
          stageId: stage2.id,
          taskSettings: {
            main: TaskDataMainSettings.main()
          }
        }))
        await StartScreen.navigate(competition.project.id, { isStartScreen: true })
      })
      test('Пользователю недоступно участие в номинации при превышении максимального числа', async (
        { competition, Project: { StartScreen, nomination: { Tabs } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.StartScreen
        })

        const verifyNominationsState = async (remaining: number, buttonEnabled: boolean): Promise<void> => {
          await StartScreen.expectCountMaxNominations(remaining)
          await StartScreen.expectButtonStartEnabled(buttonEnabled)
        }

        await verifyNominationsState(MAX_NOMINATIONS, false)

        const initialNominations = [competition.nomination.name, nomination1.name]
        for (const [index, nomination] of initialNominations.entries()) {
          await StartScreen.selectNominations([nomination])
          await verifyNominationsState(MAX_NOMINATIONS - (index + 1), true)
        }

        await StartScreen.expectNominationDisabled(nomination2.name)

        await StartScreen.clickBtnStart()
        await Tabs.expectActiveNominationNameTab(competition.nomination.name)
        await Tabs.expectAvailableNominations(initialNominations)
        await Tabs.expectAddNominationButtonVisible(false)

        await Tabs.closeActiveNomination()
        await Tabs.expectAddNominationButtonVisible(true)
        await Tabs.clickBtnAddNomination()

        await StartScreen.selectNominations([nomination2.name])
        await verifyNominationsState(MAX_NOMINATIONS - initialNominations.length, true)
        await StartScreen.clickBtnStart()

        await Tabs.expectActiveNominationNameTab(nomination2.name)
        await Tabs.expectAvailableNominations([nomination1.name, nomination2.name])
        await Tabs.expectAddNominationButtonVisible(false)
      })
    })
  })
})
