import { test } from '@fixture/fixtures'
import { TaskDataContactsSettings } from '@utils/api/bodies/competition/task/taskSettings/contacts'
import { Participant } from '@utils/api/services/competition/participant/participant'
import { Classname, Namespace, Tags } from '@utils/consts/tags'
import { TestItMetaInfo } from '@testit/reporter'

test.use({
  taskData: {
    taskSettings: {
      contacts: TaskDataContactsSettings.contacts()
    }
  }
})

test.describe(Namespace.Competition, () => {
  test.describe(Classname.DataRequest, () => {
    test.describe('Контактная информация', () => {
      test.describe('Номер телефона', () => {
        test.beforeEach(async (
          { competition, contextUserPhone, Project: { Nomination } }
        ) => {
          await new Participant(contextUserPhone.api)
            .startNominationAsParticipant([competition.nomination.id])
          await Nomination.navigate(competition.project.id, { waitRoadmapIsLoaded: true })
        })
        test('Статус "Подтвержден"', { tag: [Tags.Competition] }, async (
          { contextUserPhone, Project: { nomination: { Task: { DataRequest: { Contacts } } } } }
        ) => {
          await TestItMetaInfo({
            namespace: Namespace.Competition,
            classname: Classname.DataRequest
          })

          await Contacts.expectPhoneContainsAndConfirmed(contextUserPhone.data.Phone)
        })
      })
      test.describe('Email', () => {
        test.beforeEach(async (
          { competition, contextUser, Project: { Nomination } }
        ) => {
          await new Participant(contextUser.api)
            .startNominationAsParticipant([competition.nomination.id])
          await Nomination.navigate(competition.project.id, { waitRoadmapIsLoaded: true })
        })
        test('Статус "Подтвержден"', { tag: [Tags.Competition] }, async (
          { contextUser, Project: { nomination: { Task: { DataRequest: { Contacts } } } } }
        ) => {
          await TestItMetaInfo({
            namespace: Namespace.Competition,
            classname: Classname.DataRequest
          })

          await Contacts.expectEmailContainsAndConfirmed(contextUser.data.Email)
        })
      })
    })
  })
})
