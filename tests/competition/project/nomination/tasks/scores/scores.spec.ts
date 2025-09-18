import { test } from '@fixture/fixtures'
import { TaskBuilderReq } from '@utils/api/bodies/competition/task/task'
import { TaskDataMainSettings } from '@utils/api/bodies/competition/task/taskSettings/main'
import { Participant } from '@utils/api/services/competition/participant/participant'
import { expect } from '@playwright/test'
import { tTaskCreate } from '@utils/models/competition/task'
import { Classname, Namespace, Tags } from '@utils/consts/tags'
import { delay } from '@utils/consts/delay'
import { TestItMetaInfo } from '@testit/reporter'

test.describe(Namespace.Competition, () => {
  test.describe(Classname.Score, () => {
    test.describe('Запрос данных', () => {
      test.describe('Учтенные баллы', () => {
        test.use({
          taskData: {
            taskSettings: {
              main: TaskDataMainSettings.main()
            },
            scoresQuantity: 10,
            scoresExcluded: false
          }
        })
        test.beforeEach(async (
          { competition, contextUser, Project: { Nomination } }
        ) => {
          await new Participant(contextUser.api).startNominationAsParticipant([competition.nomination.id])
          await Nomination.navigate(competition.project.id, { waitRoadmapIsLoaded: true })
        })
        test('Отображение учтенных баллов за прохождение задания с типом "Запрос данных"', { tag: Tags.Competition }, async (
          { competition, Project: { Nomination, nomination: { Task: { DataRequest: { Main } } } } }
        ) => {
          await TestItMetaInfo({
            namespace: Namespace.Competition,
            classname: Classname.Score
          })

          await Main.clickBtnSubmit()
          await Nomination.waitRoadmapIsLoaded()

          await Main.expectTaskMessageCompleted()
          await Main.expectTaskScore(competition.task.scoresQuantity)
          await Nomination.expectTotalScore(competition.task.scoresQuantity)
        })
        test('Удаление учтенных баллов за задание с типом "запрос данных" после выхода из номинации', { tag: Tags.Competition }, async (
          { competition, Project: { StartScreen, Nomination, nomination: { Tabs, Task: { DataRequest: { Main } } } } }
        ) => {
          await TestItMetaInfo({
            namespace: Namespace.Competition,
            classname: Classname.Score
          })

          await Main.clickBtnSubmit()
          await Main.expectTaskMessageCompleted()
          await Main.expectTaskScore(competition.task.scoresQuantity)
          await Nomination.expectTotalScore(competition.task.scoresQuantity)

          await Tabs.closeActiveNomination()
          await StartScreen.waitProjectIsLoaded()
          await StartScreen.clickBtnStart()
          await delay(1000)
          const isVisible = await Nomination.score.isVisible()
          expect(isVisible).toBeFalsy()
        })
      })
      test.describe('Неучтенные баллы', () => {
        test.use({
          taskData: {
            taskSettings: {
              main: TaskDataMainSettings.main()
            },
            scoresQuantity: 10
          }
        })
        test.beforeEach(async (
          { competition, contextUser, Project: { Nomination } }
        ) => {
          await new Participant(contextUser.api).startNominationAsParticipant([competition.nomination.id])
          await Nomination.navigate(competition.project.id, { waitRoadmapIsLoaded: true })
        })
        test('Отображение неучтенных баллов за прохождение задания с типом "Запрос данных"', { tag: Tags.Competition }, async (
          { Project: { Nomination, nomination: { Task: { DataRequest: { Main } } } } }
        ) => {
          await TestItMetaInfo({
            workItemIds: ['2064'],
            namespace: Namespace.Competition,
            classname: Classname.Score
          })

          await Main.clickBtnSubmit()

          await Main.expectTaskMessageCompleted()
          expect.soft(Main.taskScores).toBeVisible({ visible: false })
          expect.soft(Nomination.score).toBeVisible({ visible: false })
        })
      })
      test.describe('Сумма баллов', () => {
        test.use({
          taskData: {
            taskSettings: {
              main: TaskDataMainSettings.main()
            },
            scoresQuantity: 10,
            scoresExcluded: false
          }
        })
        let taskSecond: tTaskCreate
        test.beforeEach(async (
          { competition, createTask, contextUser, Project: { Nomination } }
        ) => {
          taskSecond = TaskBuilderReq.task({
            x: 300,
            taskSettings: {
              main: TaskDataMainSettings.main()
            },
            scoresQuantity: 20,
            scoresExcluded: false,
            stageId: competition.stage.id
          })
          await createTask(taskSecond)
          await new Participant(contextUser.api).startNominationAsParticipant([competition.nomination.id])
          await Nomination.navigate(competition.project.id, { waitRoadmapIsLoaded: true })
        })
        test('Отображение суммы учтенных баллов за задание с типом "запрос данных"', { tag: Tags.Competition }, async (
          { competition, Project: { Nomination, nomination: { Task: { DataRequest: { Main } } } } }
        ) => {
          await TestItMetaInfo({
            workItemIds: ['2066'],
            namespace: Namespace.Competition,
            classname: Classname.Score
          })

          // Complete first
          await Main.clickBtnSubmit()
          await Nomination.waitRoadmapIsLoaded()

          // Complete second task and verify
          await Main.clickBtnSubmit()
          await Nomination.waitRoadmapIsLoaded()

          const expected = {
            taskSecondScore: taskSecond.scoresQuantity,
            totalScore: (competition.task.scoresQuantity ?? 0) + (taskSecond.scoresQuantity ?? 0)
          }

          await Main.expectTaskMessageCompleted()
          await Main.expectTaskScore(expected.taskSecondScore)

          // Verify total score
          await Nomination.expectTotalScore(expected.totalScore)
        })
      })
    })
  })
})
