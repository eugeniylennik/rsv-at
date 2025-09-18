import { generateXlsxInviteUsers, XlsxData } from '@utils/helpers/excel/excel'
import { APIRequestContext, Fixtures } from '@playwright/test'
import Invite from '@utils/api/services/invite/invite'
import { UsersFixture } from '@fixture/user.fixture'
import { getAuthAPIContext } from '@utils/api/client/context'
import { Cities, Citizenship } from '@utils/api/services/data/dadata'
import { Catalogs } from '@utils/consts/catalog'
import { DataFixture } from '@fixture/data.fixture'
import * as fs from 'node:fs'
import { tRegistration } from '@utils/models/identity.types'
import { UserBody } from '@utils/api/bodies/identity/user'
import { Helpers } from '@utils/helpers/helpers'

export interface InviteFixture {
  contextAdminApi: APIRequestContext
  countUsersData: number
  inviteData: XlsxData[]
  inviteRegData: tRegistration[]
  invite: Invite
}

export const inviteFixture: Fixtures<InviteFixture & UsersFixture & DataFixture> = {
  contextAdminApi: async ({ admin }, use) => {
    const context = await getAuthAPIContext(admin)
    await use(context)
  },
  countUsersData: async ({}, use) => {
    await use(1)
  },
  inviteData: async ({ countUsersData, data }, use) => {
    const filePath = './tmp/draft_users_template.csv'

    const defaults = {
      firstName: 'Имя',
      lastName: 'Фамилия',
      middleName: 'Отчество',
      gender: 'Мужской',
      birthDate: '01.01.1970',
      startDate: '01.01.1970',
      endDate: '01.01.1980',
      docIssueDate: '01.01.1970',
      docSeries: '1234',
      docNumber: '123456',
      courseNumber: '7',
      docType: 'Паспорт РФ'
    }

    const universityId = await data.getIdFromSearch(
      'educational_institutions',
      Catalogs.EducationalInstitutions.ITMO
    ).then(result => result.id)

    const generateUserData = (_: number): XlsxData => ({
      email: Helpers.generateEmail(),
      phone: Helpers.generatePhoneNumber(),
      firstName: defaults.firstName,
      lastName: defaults.lastName,
      middleName: defaults.middleName,
      gender: defaults.gender,
      birthDate: defaults.birthDate,
      birthPlace: Cities.Moscow,
      citizenship: Citizenship.Russia,
      country: Citizenship.Russia,
      city: Cities.Moscow,
      organization: 'RSV',
      position: 'QA',
      universityId,
      faculty: Catalogs.EducationLevel.higherSpecialist,
      specialty: Catalogs.EducationSpecialities.it,
      educationLevel: Catalogs.EducationLevel.higherSpecialist,
      courseNumber: defaults.courseNumber,
      educationForm: Catalogs.FormOfStudy.full_time,
      programName: Catalogs.EducationSpecialities.it,
      startDate: defaults.startDate,
      endDate: defaults.endDate,
      docType: defaults.docType,
      docSeries: defaults.docSeries,
      docNumber: defaults.docNumber,
      docIssueDate: defaults.docIssueDate,
      language1: Catalogs.Language.English,
      level1: Catalogs.LevelLanguage.Native
    })

    const testData = Array.from(
      { length: countUsersData },
      generateUserData
    )

    try {
      await generateXlsxInviteUsers(testData, filePath)
      await use(testData)
    } finally {
      await fs.promises.unlink(filePath)
    }
  },
  inviteRegData: async ({ inviteData }, use) => {
    const transformToRegistration = (item: XlsxData): tRegistration => (
      UserBody.user(true, {
        Email: item.email,
        FirstName: item.firstName,
        LastName: item.lastName,
        Patronymic: item.middleName,
        ...parseBirthDate(item.birthDate)
      }))
    const parseBirthDate = (dateStr: string): {
      SelectedDate: number,
      SelectedMonth: number,
      SelectedYear: number
    } => {
      const [day, month, year] = dateStr.split('.').map(Number)
      return {
        SelectedDate: day,
        SelectedMonth: month,
        SelectedYear: year
      }
    }
    const data = inviteData.map(transformToRegistration)
    await use(data)
  },
  invite: async ({ contextAdminApi }, use) => {
    await use(new Invite(contextAdminApi))
  }
}
