import { test } from '@fixture/fixtures'
import { TaskBuilderReq } from '@utils/api/bodies/competition/task/task'
import { TaskDataMainSettings } from '@utils/api/bodies/competition/task/taskSettings/main'
import { Participant } from '@utils/api/services/competition/participant/participant'
import { StageBuilderReq } from '@utils/api/bodies/competition/stage'
import { expect } from '@playwright/test'
import { tStage } from '@utils/models/competition/stage'
import QueueParticipants from '@utils/api/services/competition/queue/participants'
import { tTask } from '@utils/models/competition/task'
import { Tags } from '@utils/consts/tags'
import { TestItMetaInfo } from '@testit/reporter'

const NAMESPACE = 'Кабинет участника'
const CLASSNAME = 'Этап'

test.describe(NAMESPACE, () => {
  test.describe(CLASSNAME, () => {
    test.describe('Автоматический перевод пользователя на следующий этап', () => {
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
      let stageSecond: tStage
      let taskSecond: tTask
      test.beforeEach(async (
        { competition, createStage, createTask, contextUser, Project: { Nomination } }
      ) => {
        stageSecond = await createStage(await StageBuilderReq.stage({
          name: 'Auto stage',
          nominationId: competition.nomination.id
        }))
        taskSecond = await createTask(TaskBuilderReq.task({
          name: 'SecondTask',
          stageId: stageSecond.id,
          taskSettings: {
            main: TaskDataMainSettings.main()
          }
        }))
        await new Participant(contextUser.api)
          .startNominationAsParticipant([competition.nomination.id])
        await Nomination.navigate(competition.project.id, { waitRoadmapIsLoaded: true })
      })
      test('Пользователь автоматически переводится на следующий этап при выполнении всех заданий', { tag: Tags.Competition }, async (
        { competition, Project: { Nomination, nomination: { Stage, Task: { DataRequest: { Main } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: NAMESPACE,
          classname: CLASSNAME
        })

        await Stage.expectStageNamePassingNow(competition.stage.name)
        await Stage.expectTaskNamePassingNow(competition.task.name)

        await Main.clickBtnSubmit()
        await Nomination.waitRoadmapIsLoaded()

        await Stage.expectStageNamePassingNow(stageSecond.name)
        await Stage.expectTaskNamePassingNow(taskSecond.name)
      })
    })
    test.describe('Ручной перевод пользователя на следующий этап', () => {
      let stageFirst: tStage
      let stageSecond: tStage
      test.beforeEach(async (
        { project, nomination, stageData, createStage, createTask, contextUser, Project: { Nomination } }
      ) => {
        stageFirst = await createStage(stageData)
        await createTask(TaskBuilderReq.task({
          taskSettings: {
            main: TaskDataMainSettings.main()
          },
          stageId: stageFirst.id
        }))
        const data = await StageBuilderReq.stage({
          name: 'Manual stage',
          nominationId: nomination.id
        })
        stageSecond = await createStage(data)
        await createTask(TaskBuilderReq.task({
          taskSettings: {
            main: TaskDataMainSettings.main()
          },
          stageId: stageSecond.id
        }))
        await new Participant(contextUser.api).startNominationAsParticipant([nomination.id])
        await Nomination.navigate(project.id, { waitRoadmapIsLoaded: true })
      })
      test.fixme('Пользователь в ручном режиме переводится на следующий этап при выполнении всех заданий', { tag: Tags.Competition }, async (
        {
          contextAdminApi,
          contextUser,
          Project: { Nomination, nomination: { Stage, Task: { DataRequest: { Main } } } },
          nomination
        }
      ) => {
        await TestItMetaInfo({
          namespace: NAMESPACE,
          classname: CLASSNAME
        })

        expect(await Stage.getStageNamePassingNow()).toBe(stageFirst.name)
        await Main.clickBtnSubmit()
        await Nomination.waitRoadmapIsLoaded()
        await new QueueParticipants(contextAdminApi).movenextstage({
          nominationId: nomination.id,
          selectAll: false,
          userId: [contextUser.userId]
        })
        expect(await Stage.getStageNamePassingNow()).toBe(stageSecond.name)
      })
    })
  })
})
