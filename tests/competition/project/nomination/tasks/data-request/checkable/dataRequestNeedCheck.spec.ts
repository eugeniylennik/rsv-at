import { test } from '@fixture/fixtures'
import { TaskDataMainSettings } from '@utils/api/bodies/competition/task/taskSettings/main'
import { Participant } from '@utils/api/services/competition/participant/participant'
import { Classname, Namespace, Tags } from '@utils/consts/tags'
import { TestItMetaInfo } from '@testit/reporter'

test.use({
  taskData: {
    taskSettings: {
      isCheckable: true,
      main: TaskDataMainSettings.main()
    }
  }
})

test.describe(Namespace.Competition, () => {
  test.describe(Classname.CheckTask, () => {
    test.describe('Отправка результатов выполнения задания на проверку', () => {
      test.beforeEach(async (
        { competition, contextUser, Project: { Nomination } }
      ) => {
        await new Participant(contextUser.api).startNominationAsParticipant([competition.nomination.id])
        await Nomination.navigate(competition.project.id, { waitRoadmapIsLoaded: true })
      })
      test('Статус задания "На проверке"', { tag: Tags.Competition }, async (
        { Project: { Nomination, nomination: { Task: { DataRequest: { Main, Confirm } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.CheckTask
        })

        await Main.clickBtnSubmit()
        await Confirm.clickBtnConfirmSend()
        await Nomination.waitRoadmapIsLoaded()

        await Main.expectTaskMessageWaiting()
      })
    })
  })
})
