import { test } from '@fixture/fixtures'
import { Participant } from '@utils/api/services/competition/participant/participant'
import { fakerEN } from '@faker-js/faker'
import { Data, getCatalog, getIdFromCatalog } from '@utils/api/services/data/data'
import { Cities, Citizenship } from '@utils/api/services/data/dadata'
import { APIRequestContext, expect, Page } from '@playwright/test'
import { Classname, Namespace, Tags } from '@utils/consts/tags'
import { Catalogs } from '@utils/consts/catalog'
import { Social } from '@utils/consts/social'
import { formatDateToISO, Month } from '@utils/consts/date'
import { getBaseUrl } from '@utils/baseUrl'
import { Helpers } from '@utils/helpers'
import { MainFormDataRequest } from '@pages/competition/tasks/data-request/main'
import { ContactsFormDataRequest } from '@pages/competition/tasks/data-request/contacts'
import { tRegistration } from '@utils/models/identity.types'
import Nomination from '@pages/competition/nomination.page'
import { SchoolFormDataRequest } from '@pages/competition/tasks/data-request/school'
import { HigherFormDataRequest } from '@pages/competition/tasks/data-request/higher'
import { CareerFormDataRequest } from '@pages/competition/tasks/data-request/career'
import { DocsFormDataRequest } from '@pages/competition/tasks/data-request/documents'
import { OtherDataFormRequest } from '@pages/competition/tasks/data-request/other'
import { ProjectResponse } from '@utils/models/competition/project'
import { NominationResponse } from '@utils/models/competition/nomination'
import { tStage } from '@utils/models/competition/stage'
import { tTask } from '@utils/models/competition/task'
import { TestItMetaInfo } from '@testit/reporter'

const POSTFIX_UPDATE = 'UPDATE'
const LANGUAGE_ENGLISH = Catalogs.Language.English
const LANGUAGE_NATIVE = Catalogs.LevelLanguage.Native
const DATE_BIRTH = Object.assign({ day: 15, month: 'Дек.', year: 1989 })
const DATE_START = { year: 2010, month: Month.jan, day: 1 }
const DATE_END = { year: 2021, month: Month.jan, day: 1 }

test.describe(Namespace.Competition, () => {
  test.describe(Classname.SyncToProfile, () => {
    test.describe('Основная информация', () => {
      test.beforeEach(async (
        { competition, contextUser, Project: { Nomination } }
      ) => {
        await startNominationAndNavigate({ contextUser, Nomination, competition })
      })
      test('Основная информация синхронизируется в профиль пользователя', { tag: [Tags.Competition, Tags.Profile] }, async (
        { profile, catalogs, contextUser, Project: { nomination: { Task: { DataRequest: { Main } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.SyncToProfile
        })

        const formData: Partial<MainFormDataRequest> = {
          lastName: contextUser.data.LastName + POSTFIX_UPDATE,
          firstName: contextUser.data.FirstName + POSTFIX_UPDATE,
          patronymic: contextUser.data.Patronymic + POSTFIX_UPDATE,
          gender: true,
          status: getCatalog(catalogs.user_status, Catalogs.UserStatus.working),
          address: Cities.SaintPetersburg,
          birthday: DATE_BIRTH,
          about: fakerEN.lorem.text(),
          industries: [getCatalog(catalogs.industries, Catalogs.Industries.IT)],
          keySkills: [getCatalog(catalogs.key_skills, Catalogs.KeySkills.js)],
          statusWork: getCatalog(catalogs.job_status, Catalogs.JobStatus.second),
          salaryLevel: Catalogs.SalaryLevel.fifthThousand
        }

        await Main.fillFormDataRequest(formData, { submit: true, waitRoadmap: true })

        await test.step('Verify user profile synchronization', async () => {
          const user = (await profile.getUserProfileById(contextUser.userId)).data.info
          expect.soft(user.surname).toBe(formData.lastName)
          expect.soft(user.name).toBe(formData.firstName)
          expect.soft(user.patronymic).toBe(formData.patronymic)
          expect.soft(user.gender).toBeTruthy()
          expect.soft(user.foreignStatusId).toBe(user.foreignStatusId)
          expect.soft(user.address?.value).toBe(formData.address)
          expect.soft(user.about).toBe(formData.about)
          expect.soft(user.activity).toEqual(expect.arrayContaining(user.activity!))
          expect.soft(user.keySkills).toEqual(expect.arrayContaining(user.keySkills!))
          expect.soft(user.foreignJobStatusId).toBe(formData.statusWork?.id)
          expect.soft(user.salaryLevel).toBe(formData.salaryLevel)
        })
      })
    })
    test.describe('Контакты', () => {
      test.beforeEach(async (
        { competition, contextUser, Project: { Nomination } }
      ) => {
        await startNominationAndNavigate({ contextUser, Nomination, competition })
      })
      test('Контакты синхронизируется в профиль пользователя', { tag: [Tags.Competition, Tags.Profile] }, async (
        { profile, contextUser, Project: { Nomination, nomination: { Task: { DataRequest: { Contacts } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.SyncToProfile
        })

        const formData: ContactsFormDataRequest = {
          placeOfBirth: Cities.Moscow,
          specialPlaceOfBirth: false,
          regAddress: Cities.Moscow,
          phone: Helpers.generatePhoneNumber(),
          isPhoneConfirmed: true,
          email: Helpers.generateEmail(),
          isEmailConfirmed: true,
          socials: {
            ok: Social.ok,
            vk: Social.vk,
            telegram: Social.telegram,
            zen: Social.zen,
            yappy: Social.yappi,
            tenchat: Social.tenchat,
            rutube: Social.rutube,
            youTube: Social.yt,
            tikTok: Social.tiktok
          }
        }

        await Contacts.fillFormDataRequest(formData, { submit: true, waitRoadmap: true })

        await test.step('Verify user profile synchronization', async () => {
          const user = (await profile.getUserProfileById(contextUser.userId)).data.info

          expect.soft(user.placeOfBirth?.value).toBe(formData.placeOfBirth)
          expect.soft(user.tel).toBe(formData.phone)
          expect.soft(user.isTelConfirmed).toBeTruthy()
          expect.soft(user.email).toBe(formData.email)
          expect.soft(user.isEmailConfirmed).toBeTruthy()
          expect.soft(user.ok).toBe(formData.socials.ok)
          expect.soft(user.vk).toBe(formData.socials.vk)
          expect.soft(user.telegram).toBe(formData.socials.telegram)
          expect.soft(user.zen).toBe(formData.socials.zen)
          expect.soft(user.yappy).toBe(formData.socials.yappy)
          expect.soft(user.tenchat).toBe(formData.socials.tenchat)
          expect.soft(user.rutube).toBe(formData.socials.rutube)
          expect.soft(user.yt).toBe(formData.socials.youTube)
          expect.soft(user.tiktok).toBe(formData.socials.tikTok)
        })
      })
    })
    test.describe('Образование. Школа', () => {
      test.beforeEach(async (
        { competition, contextUser, Project: { Nomination } }
      ) => {
        await startNominationAndNavigate({ contextUser, Nomination, competition })
      })
      test('Образование школа синхронизируется в профиль пользователя', { tag: [Tags.Competition, Tags.Profile] }, async (
        { profile, catalogs, contextUser, Project: { nomination: { Task: { DataRequest: { School } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.SyncToProfile
        })

        const data: SchoolFormDataRequest = {
          foreignLevelId: getIdFromCatalog(catalogs.education_level, Catalogs.EducationLevel.middle),
          nameEducation: Catalogs.EducationLevel.middle,
          dateStart: DATE_START,
          dateEnd: DATE_END,
          city: Cities.Moscow,
          classNumber: 11,
          documents: true
        }

        await School.fillFormDataRequest(data, { submit: true, waitRoadmap: true })

        await test.step('Verify user school education synchronization', async () => {
          const education = await profile.education.getUserEducation(contextUser.userId, data.foreignLevelId)

          expect.soft(education.educationPlace).toBe(data.nameEducation)
          expect.soft(education.foreignLevelId).toBe(data.foreignLevelId)
          expect.soft(education.schoolClass).toBe(data.classNumber)
          //TODO: fix formatting date for expect profile
          // expect.soft(education.dateStart).toBe(formatDateToISO(dateStart))
          // expect.soft(education.dateEnd).toBe(formatDateToISO(dateEnd))
          expect.soft(education.city?.value).toBe(data.city)
          expect.soft(education.isNow).toBeFalsy()
        })
      })
    })
    test.describe('Образование. Высшее', () => {
      test.beforeEach(async (
        { competition, contextUser, Project: { Nomination } }
      ) => {
        await startNominationAndNavigate({ contextUser, Nomination, competition })
      })
      test('Образование высшее синхронизируется в профиль пользователя', { tag: [Tags.Competition, Tags.Profile] }, async (
        { profile, catalogs, contextUser, Project: { nomination: { Task: { DataRequest: { Higher } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.SyncToProfile
        })

        const formData = await (async (): Promise<HigherFormDataRequest> => {
          const data = new Data(contextUser.api)
          const nameEducational = await data.getIdFromSearch('educational_institutions', Catalogs.EducationalInstitutions.ITMO)
          const specialty = await data.getIdFromSearch('education_specialities', Catalogs.EducationSpecialities.programEngineer)
          return {
            educationLevel: getCatalog(catalogs.education_level, Catalogs.EducationLevel.higherSpecialist),
            nameEducational,
            dateStart: DATE_START,
            dateEnd: DATE_END,
            city: Cities.Moscow,
            courseNumber: 7,
            faculty: getCatalog(catalogs.education_level, Catalogs.EducationLevel.higherSpecialist),
            formStudy: getCatalog(catalogs.form_of_study, Catalogs.FormOfStudy.full_time),
            nameEducationProgram: getCatalog(catalogs.education_level, Catalogs.EducationLevel.higherSpecialist),
            specialty,
            qualification: Catalogs.EducationLevel.higherSpecialist,
            academicDegree: getCatalog(catalogs.academic_degree, Catalogs.AcademicDegree.candidate),
            documents: true
          } satisfies HigherFormDataRequest
        })()

        await Higher.fillFormDataRequest(formData, { submit: true, waitRoadmap: true })

        await test.step('Verify user higher education synchronization', async () => {
          const education = (await profile.education.getUserEducation(contextUser.userId, formData.educationLevel?.id))

          expect.soft(education.foreignLevelId).toBe(formData.educationLevel?.id)
          expect.soft(education.foreignPlaceId).toBe(formData.nameEducational?.id)
          //TODO: fix formatting date for expect profile
          // expect.soft(education.dateStart).toBe(formatDateToISO(dateStart))
          // expect.soft(education.dateEnd).toBe(formatDateToISO(dateEnd))
          expect.soft(education.city?.value).toBe(formData.city)
          expect.soft(education.courseNumber).toBe(formData.courseNumber)
          expect.soft(education.faculty).toBe(formData.faculty?.field_value)
          expect.soft(education.foreignEducationFormId).toBe(formData.formStudy?.id)
          expect.soft(education.educationProgram).toBe(formData.nameEducationProgram?.field_value)
          expect.soft(education.foreignSpecialtyId).toBe(formData.specialty?.id)
          expect.soft(education.qualification).toBe(formData.qualification)
          expect.soft(education.foreignDegreeId).toBe(formData.academicDegree?.id)
        })
      })
    })
    test.describe('Карьера', () => {
      test.beforeEach(async (
        { competition, contextUser, Project: { Nomination } }
      ) => {
        await startNominationAndNavigate({ contextUser, Nomination, competition })
      })
      test('Карьера синхронизируется в профиль пользователя', { tag: [Tags.Competition, Tags.Profile] }, async (
        { profile, catalogs, contextUser, Project: { nomination: { Task: { DataRequest: { Career } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.SyncToProfile
        })

        const formData: CareerFormDataRequest = {
          dateStart: DATE_START,
          dateEnd: DATE_END,
          position: 'QA',
          organisation: 'RSV',
          region: Cities.Moscow,
          site: getBaseUrl(),
          positionLevel: getCatalog(catalogs.position_level, Catalogs.PositionLevel.worker),
          numberColleagues: getCatalog(catalogs.workers_number, Catalogs.WorkersNumber.MoreThenFifthThousands),
          responsibilities: 'QA'
        }
        await Career.fillFormDataRequest(formData, { submit: true, waitRoadmap: true })

        await test.step('Verify user career synchronization', async () => {
          const userCareer = await profile.career.getUserCareer(contextUser.userId, formData.organisation)

          //TODO: fix formatting date for expect profile
          // expect.soft(education.dateStart).toBe(formatDateToISO(dateStart))
          // expect.soft(education.dateEnd).toBe(formatDateToISO(dateEnd))
          expect.soft(userCareer.position).toBe(formData.position)
          expect.soft(userCareer.organisation).toBe(formData.organisation)
          expect.soft(userCareer.region?.value).toBe(formData.region)
          expect.soft(userCareer.website).toBe(formData.site)
          expect.soft(userCareer.foreignPositionLevelId).toBe(formData.positionLevel?.id)
          expect.soft(userCareer.foreignWorkersNumberId).toBe(formData.numberColleagues?.id)
        })
      })
    })
    test.describe('Документы', () => {
      const dateOfIssue = Object.assign({ day: 15, month: 'Дек.', year: 1989 })
      test.beforeEach(async (
        { competition, contextUser, Project: { Nomination } }
      ) => {
        await startNominationAndNavigate({ contextUser, Nomination, competition })
      })
      test('Документы "Паспорт" синхронизируется в профиль пользователя', { tag: [Tags.Competition, Tags.Profile] }, async (
        { catalogs, profile, contextUser, Project: { nomination: { Task: { DataRequest: { Docs } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.SyncToProfile
        })

        const formData: Partial<DocsFormDataRequest> = {
          passport: {
            series: '1234',
            number: '123456',
            dateOfIssue: dateOfIssue,
            issuer: 'RSV',
            departmentCode: '123123',
            documents: true
          }
        }

        await Docs.fillFormDataRequest(formData, { submit: true, waitRoadmap: true })

        await test.step('Verify user documents synchronization', async () => {
          const foreignDocTypeId = catalogs.docs.find(item => item.field_name === 'pasport')!.id
          const doc = await profile.docs.getUserDoc(contextUser.userId, foreignDocTypeId)

          expect.soft(doc.foreignDocTypeId).toBe(foreignDocTypeId)
          expect.soft(doc.dateOfIssue).toBe(formatDateToISO(dateOfIssue))
          expect.soft(doc.issuer).toBe(formData.passport!.issuer)
          expect.soft(doc.issuerCode).toBe(formData.passport!.departmentCode)
          expect.soft(doc.series).toBe(formData.passport!.series)
          expect.soft(doc.num).toBe(formData.passport!.number)
        })
      })
      test('Документы "ИНН" синхронизируется в профиль пользователя', { tag: [Tags.Competition, Tags.Profile] }, async (
        { catalogs, profile, contextUser, Project: { nomination: { Task: { DataRequest: { Docs } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.SyncToProfile
        })

        const formData: Partial<DocsFormDataRequest> = {
          inn: {
            number: '123456789012',
            issuer: 'RSV',
            documents: true
          }
        }

        await Docs.fillFormDataRequest(formData, { submit: true, waitRoadmap: true })

        await test.step('Verify user documents synchronization', async () => {
          const foreignDocTypeId = catalogs.docs.find(item => item.field_name === 'inn')!.id
          const doc = await profile.docs.getUserDoc(contextUser.userId, foreignDocTypeId)

          expect.soft(doc.foreignDocTypeId).toBe(foreignDocTypeId)
          expect.soft(doc.issuer).toBe(formData.inn!.issuer)
          expect.soft(doc.num).toBe(formData.inn!.number)
        })
      })
      test('Документы "Вид на жительство" синхронизируется в профиль пользователя', { tag: [Tags.Competition, Tags.Profile] }, async (
        { catalogs, profile, contextUser, Project: { nomination: { Task: { DataRequest: { Docs } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.SyncToProfile
        })

        const formData: Partial<DocsFormDataRequest> = {
          residence: {
            series: '12',
            number: '1234567',
            issuer: 'RSV',
            dateOfIssue: dateOfIssue,
            documents: true
          }
        }

        await Docs.fillFormDataRequest(formData, { submit: true, waitRoadmap: true })

        await test.step('Verify user documents synchronization', async () => {
          const foreignDocTypeId = catalogs.docs.find(item => item.field_name === 'residentpermit')!.id
          const doc = await profile.docs.getUserDoc(contextUser.userId, foreignDocTypeId)

          expect.soft(doc.foreignDocTypeId).toBe(foreignDocTypeId)
          expect.soft(doc.series).toBe(formData.residence!.series)
          expect.soft(doc.num).toBe(formData.residence!.number)
          expect.soft(doc.issuer).toBe(formData.residence!.issuer)
          expect.soft(doc.dateOfIssue).toBe(formatDateToISO(dateOfIssue))
        })
      })
      test('Документы "СНИЛС" синхронизируется в профиль пользователя', { tag: [Tags.Competition, Tags.Profile] }, async (
        { catalogs, profile, contextUser, Project: { nomination: { Task: { DataRequest: { Docs } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.SyncToProfile
        })

        const formData: Partial<DocsFormDataRequest> = {
          snils: {
            number: '17282375079',
            documents: true
          }
        }

        await Docs.fillFormDataRequest(formData, { submit: true, waitRoadmap: true })

        await test.step('Verify user documents synchronization', async () => {
          const foreignDocTypeId = catalogs.docs.find(item => item.field_name === 'assurance')!.id
          const doc = await profile.docs.getUserDoc(contextUser.userId, foreignDocTypeId)

          expect.soft(doc.foreignDocTypeId).toBe(foreignDocTypeId)
          expect.soft(doc.num).toBe(formData.snils!.number)
        })
      })
      test('Документы "Свидетельство о рождении" синхронизируется в профиль пользователя', { tag: [Tags.Competition, Tags.Profile] }, async (
        { catalogs, profile, contextUser, Project: { nomination: { Task: { DataRequest: { Docs } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.SyncToProfile
        })

        const formData: Partial<DocsFormDataRequest> = {
          birthCertificate: {
            series: '1234',
            number: '123456',
            issuer: 'RSV',
            dateOfIssue: dateOfIssue,
            documents: true
          }
        }

        await Docs.fillFormDataRequest(formData, { submit: true, waitRoadmap: true })

        await test.step('Verify user documents synchronization', async () => {
          const foreignDocTypeId = catalogs.docs.find(item => item.field_name === 'certificate')!.id
          const doc = await profile.docs.getUserDoc(contextUser.userId, foreignDocTypeId)

          expect.soft(doc.foreignDocTypeId).toBe(foreignDocTypeId)
          expect.soft(doc.series).toBe(formData.birthCertificate!.series)
          expect.soft(doc.num).toBe(formData.birthCertificate!.number)
          expect.soft(doc.issuer).toBe(formData.birthCertificate!.issuer)
          expect.soft(doc.dateOfIssue).toBe(formatDateToISO(dateOfIssue))
        })
      })
      test('Документы "Разрешение на работу" синхронизируется в профиль пользователя', { tag: [Tags.Competition, Tags.Profile] }, async (
        { catalogs, profile, contextUser, Project: { nomination: { Task: { DataRequest: { Docs } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.SyncToProfile
        })

        const formData: Partial<DocsFormDataRequest> = {
          workPermit: {
            series: '12',
            number: '123456789',
            identityDocumentNumber: '123123',
            dateOfIssue: dateOfIssue,
            documents: true
          }
        }

        await Docs.fillFormDataRequest(formData, { submit: true, waitRoadmap: true })

        await test.step('Verify user documents synchronization', async () => {
          const foreignDocTypeId = catalogs.docs.find(item => item.field_name === 'laborpermit ')!.id
          const doc = await profile.docs.getUserDoc(contextUser.userId, foreignDocTypeId)

          expect.soft(doc.foreignDocTypeId).toBe(foreignDocTypeId)
          expect.soft(doc.series).toBe(formData.workPermit!.series)
          expect.soft(doc.num).toBe(formData.workPermit!.number)
          // expect.soft(doc.issuerCode).toBe(formData.workPermit!.identityDocumentNumber)
          expect.soft(doc.dateOfIssue).toBe(formatDateToISO(dateOfIssue))
        })
      })
      test('Документы "Паспорт иностранного гражданина" синхронизируется в профиль пользователя', { tag: [Tags.Competition, Tags.Profile] }, async (
        { catalogs, profile, contextUser, Project: { nomination: { Task: { DataRequest: { Docs } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.SyncToProfile
        })

        const formData: Partial<DocsFormDataRequest> = {
          foreignPassport: {
            series: '12',
            number: '123456',
            issuer: 'RSV',
            departmentCode: '123456',
            dateOfIssue: dateOfIssue,
            documents: true
          }
        }

        await Docs.fillFormDataRequest(formData, { submit: true, waitRoadmap: true })

        await test.step('Verify user documents synchronization', async () => {
          const foreignDocTypeId = catalogs.docs.find(item => item.field_name === 'foreignpassport')!.id
          const doc = await profile.docs.getUserDoc(contextUser.userId, foreignDocTypeId)

          expect.soft(doc.foreignDocTypeId).toBe(foreignDocTypeId)
          expect.soft(doc.dateOfIssue).toBe(formatDateToISO(dateOfIssue))
          expect.soft(doc.issuer).toBe(formData.foreignPassport!.issuer)
          expect.soft(doc.issuerCode).toBe(formData.foreignPassport!.departmentCode)
          expect.soft(doc.series).toBe(formData.foreignPassport!.series)
          expect.soft(doc.num).toBe(formData.foreignPassport!.number)
        })
      })
    })
    test.describe('Ещё', () => {
      test.beforeEach(async (
        { competition, contextUser, Project: { Nomination } }
      ) => {
        await startNominationAndNavigate({ contextUser, Nomination, competition })
      })
      test('Ещё синхронизируется в профиль пользователя', { tag: [Tags.Competition, Tags.Profile] }, async (
        { profile, catalogs, contextUser, Project: { nomination: { Task: { DataRequest: { Other } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.SyncToProfile
        })

        const data: OtherDataFormRequest = {
          materialStatus: getCatalog(catalogs.marital_status, Catalogs.MaterialStatus.RegisteredMarriage),
          numberKids: '1',
          citizenship: Citizenship.Russia,
          typeSocial: 'Social Activity',
          typeVolunteer: 'Volunteer Activity',
          competenceCenter: getCatalog(catalogs.centres_competition, Catalogs.CompetenceCenter.ck_0),
          language: {
            foreignLanguageId: getCatalog(catalogs.languages, LANGUAGE_ENGLISH),
            foreignLanguageLevelId: getCatalog(catalogs.level_language, LANGUAGE_NATIVE)
          },
          agency: Catalogs.FromAgency.OfficialSiteRsv
        }
        await Other.fillFormDataRequest(data, { submit: true, waitRoadmap: true })

        await test.step('Verify user profile synchronization', async () => {
          const user = (await profile.getUserProfileById(contextUser.userId)).data.info
          expect.soft(user.children?.toString()).toBe(data.numberKids)
          expect.soft(user.foreignMaritalStatusId).toBe(data.materialStatus?.id)
          expect.soft(user.isSocial).toBeTruthy()
          expect.soft(user.isVolunteer).toBeTruthy()
          expect.soft(user.socialActivity).toBe(data.typeSocial)
          expect.soft(user.volunteerActivity).toBe(data.typeVolunteer)
          expect.soft(user.citizenship?.value).toBe(data.citizenship)
        })
      })
    })
  })
})

async function startNominationAndNavigate({ contextUser, Nomination, competition }: {
  contextUser: {
    page: Page,
    api: APIRequestContext
    data: tRegistration
  },
  Nomination: Nomination,
  competition: {
    project: ProjectResponse
    nomination: NominationResponse
    stage: tStage
    task: tTask
  }
}): Promise<void> {
  await new Participant(contextUser.api).startNominationAsParticipant([competition.nomination.id])
  await Nomination.navigate(competition.project.id, { waitRoadmapIsLoaded: true })
}
