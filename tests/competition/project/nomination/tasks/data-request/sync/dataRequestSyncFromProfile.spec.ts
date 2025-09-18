import { test } from '@fixture/fixtures'
import { Profile } from '@utils/api/services/profile/profile'
import { Data, getCatalog, getIdFromCatalog } from '@utils/api/services/data/data'
import { tUser } from '@utils/models/profile/user'
import { Participant } from '@utils/api/services/competition/participant/participant'
import { fakerEN } from '@faker-js/faker'
import { APIRequestContext, Page } from '@playwright/test'
import { formatDate, formatDateUpdate, Month } from '@utils/consts/date'
import { Cities, Dadata } from '@utils/api/services/data/dadata'
import { Helpers } from '@utils/helpers'
import { Social } from '@utils/consts/social'
import { tEducation } from '@utils/models/profile/education'
import { tCareer } from '@utils/models/profile/career'
import { getBaseUrl } from '@utils/baseUrl'
import { Classname, Namespace, Tags } from '@utils/consts/tags'
import { Catalogs } from '@utils/consts/catalog'
import { tDocs, tDocType } from '@utils/models/profile/docs'
import Nomination from '@pages/competition/nomination.page'
import { tRegistration } from '@utils/models/identity.types'
import { MainFormDataRequest } from '@pages/competition/tasks/data-request/main'
import { ContactsFormDataRequest } from '@pages/competition/tasks/data-request/contacts'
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

const LANGUAGE_ENGLISH = Catalogs.Language.English
const LANGUAGE_NATIVE = Catalogs.LevelLanguage.Native
const DATE_START = { year: 2010, month: 1, day: 1 }
const DATE_END = { year: 2021, month: 1, day: 1 }

test.describe(Namespace.Competition, () => {
  test.describe(Classname.SyncFromProfile, () => {
    test.describe('Основная информация', () => {
      let user: tUser
      test.beforeEach(async (
        { competition, catalogs, contextUser, Project: { Nomination } }
      ) => {
        user = {
          gender: true,
          foreignStatusId: getIdFromCatalog(catalogs.user_status, Catalogs.UserStatus.working),
          activity: [getIdFromCatalog(catalogs.industries, Catalogs.Industries.IT)],
          interests: [{
            title: null,
            rsvDataId: getIdFromCatalog(catalogs.interests, Catalogs.Interests.programming)
          }],
          keySkills: [{
            title: null,
            rsvDataId: getIdFromCatalog(catalogs.key_skills, Catalogs.KeySkills.js)
          }],
          about: fakerEN.lorem.text(),
          foreignJobStatusId: getIdFromCatalog(catalogs.job_status, Catalogs.JobStatus.second),
          salaryLevel: Catalogs.SalaryLevel.fifthThousand
        }
        await prepareUserProfileAndNavigate({
          competition,
          contextUser,
          Nomination,
          profileData: { user: user }
        })
      })
      test('Основная информация пользователя отображается в кабинете участника', { tag: [Tags.Competition, Tags.Profile] }, async (
        { catalogs, contextUser, Project: { nomination: { Task: { DataRequest: { Main } } } } }
      ) => {
        await TestItMetaInfo({
          workItemIds: ['1433', '1399', '1400', '1401', '1403', '1404', '1405', '1406', '1407', '1567', '1568', '1570'],
          namespace: Namespace.Competition,
          classname: Classname.SyncFromProfile
        })

        const expected: Partial<MainFormDataRequest> = {
          lastName: contextUser.data.LastName,
          firstName: contextUser.data.FirstName,
          patronymic: contextUser.data.Patronymic,
          status: getCatalog(catalogs.user_status, Catalogs.UserStatus.working),
          address: contextUser.data.City,
          birthday: formatDate({
            day: contextUser.data.SelectedDate,
            month: contextUser.data.SelectedMonth,
            year: contextUser.data.SelectedYear
          }),
          about: user.about,
          industries: [getCatalog(catalogs.industries, Catalogs.Industries.IT)],
          keySkills: [getCatalog(catalogs.key_skills, Catalogs.KeySkills.js)],
          statusWork: getCatalog(catalogs.job_status, Catalogs.JobStatus.second),
          salaryLevel: Catalogs.SalaryLevel.fifthThousand
        }
        await Main.verifyFormDataRequest(expected)
      })
    })
    test.describe('Контактная информация', () => {
      let user: tUser
      test.beforeEach(async (
        { competition, contextUser, Project: { Nomination } }
      ) => {
        const address = await new Dadata(contextUser.api).getAddress(Cities.Moscow)
        user = {
          placeOfBirth: address,
          regAddress: address,
          tel: Helpers.generatePhoneNumber(),
          ok: Social.ok,
          vk: Social.vk,
          telegram: Social.telegram,
          zen: Social.zen,
          yappy: Social.yappi,
          tenchat: Social.tenchat,
          rutube: Social.rutube,
          yt: Social.yt,
          tiktok: Social.tiktok
        }
        await prepareUserProfileAndNavigate({
          competition,
          contextUser,
          Nomination,
          profileData: { user: user }
        })
      })
      test('Контактная информация пользователя отображается в кабинете участника', { tag: [Tags.Competition, Tags.Profile] }, async (
        { Project: { nomination: { Task: { DataRequest: { Contacts } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.SyncFromProfile
        })

        const expected: Partial<ContactsFormDataRequest> = {
          placeOfBirth: Cities.Moscow,
          regAddress: Cities.Moscow,
          phone: user.tel,
          email: user.email,
          socials: {
            ok: user.ok,
            vk: user.vk,
            telegram: user.telegram,
            zen: user.zen,
            yappy: user.yappy,
            tenchat: user.tenchat,
            rutube: user.rutube,
            youTube: user.yt,
            tikTok: user.tiktok
          }
        }

        await Contacts.clickNavItem()
        await Contacts.verifyFormDataRequest(expected)
      })
    })
    test.describe('Образование. Школа', () => {
      let schoolData: tEducation
      test.beforeEach(async (
        { competition, catalogs, contextUser, Project: { Nomination } }
      ) => {
        const address = await new Dadata(contextUser.api).getAddress(Cities.Moscow)
        schoolData = {
          city: address,
          dateEnd: formatDate(DATE_END),
          dateStart: formatDate(DATE_START),
          educationPlace: Catalogs.EducationLevel.middle,
          foreignLevelId: getIdFromCatalog(catalogs.education_level, Catalogs.EducationLevel.middle),
          isNotUniversityFromCatalog: true,
          schoolClass: 11,
          id: 0
        }
        await prepareUserProfileAndNavigate({
          competition,
          contextUser,
          Nomination,
          profileData: { education: schoolData }
        })
      })
      test('Образование. Школа отображается в кабинете участника', { tag: [Tags.Competition, Tags.Profile] }, async (
        { Project: { nomination: { Task: { DataRequest: { School } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.SyncFromProfile
        })

        const expected: Partial<SchoolFormDataRequest> = {
          nameEducation: Catalogs.EducationLevel.middle,
          city: Cities.Moscow,
          dateStart: { month: Month.jan, year: DATE_START.year },
          dateEnd: { month: Month.jan, year: DATE_END.year },
          classNumber: schoolData.schoolClass
        }
        await School.clickNavItem()
        await School.verifyFormDataRequest(expected)
      })
    })
    test.describe('Образование. Высшее', () => {
      test.beforeEach(async (
        { competition, catalogs, contextUser, Project: { Nomination } }
      ) => {
        const data = new Data(contextUser.api)
        const address = await new Dadata(contextUser.api).getAddress(Cities.Moscow)
        const higherData = {
          city: address,
          id: 0,
          courseNumber: 1,
          dateEnd: formatDateUpdate(DATE_END),
          dateStart: formatDateUpdate(DATE_START),
          educationProgram: Catalogs.EducationLevel.higherSpecialist,
          faculty: Catalogs.EducationLevel.higherSpecialist,
          foreignDegreeId: getIdFromCatalog(catalogs.academic_degree, Catalogs.AcademicDegree.candidate),
          foreignEducationFormId: getIdFromCatalog(catalogs.form_of_study, Catalogs.FormOfStudy.full_time),
          foreignLevelId: getIdFromCatalog(catalogs.education_level, Catalogs.EducationLevel.higherSpecialist),
          foreignPlaceId: (await data.getIdFromSearch('educational_institutions', Catalogs.EducationalInstitutions.ITMO)).id,
          foreignSpecialtyId: (await data.getIdFromSearch('education_specialities', Catalogs.EducationSpecialities.programEngineer)).id,
          qualification: Catalogs.EducationLevel.higherSpecialist
        }
        await prepareUserProfileAndNavigate({
          competition,
          contextUser,
          Nomination,
          profileData: { education: higherData }
        })
      })
      test('Образование. Высшее отображается в кабинете участника', { tag: [Tags.Competition, Tags.Profile] }, async (
        { catalogs, contextUser, Project: { nomination: { Task: { DataRequest: { Higher } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.SyncFromProfile
        })

        const expected = await (async (): Promise<Partial<HigherFormDataRequest>> => {
          const data = new Data(contextUser.api)
          const nameEducational = await data.getIdFromSearch('educational_institutions', Catalogs.EducationalInstitutions.ITMO)
          const specialty = await data.getIdFromSearch('education_specialities', Catalogs.EducationSpecialities.programEngineer)
          return {
            academicDegree: getCatalog(catalogs.academic_degree, Catalogs.AcademicDegree.candidate),
            city: Cities.Moscow,
            courseNumber: 1,
            educationLevel: getCatalog(catalogs.education_level, Catalogs.EducationLevel.higherSpecialist),
            faculty: getCatalog(catalogs.education_level, Catalogs.EducationLevel.higherSpecialist),
            formStudy: getCatalog(catalogs.form_of_study, Catalogs.FormOfStudy.full_time),
            dateStart: { month: Month.jan, year: DATE_START.year },
            dateEnd: { month: Month.jan, year: DATE_END.year },
            nameEducationProgram: getCatalog(catalogs.education_level, Catalogs.EducationLevel.higherSpecialist),
            nameEducational: nameEducational,
            qualification: Catalogs.EducationLevel.higherSpecialist,
            specialty: specialty
          } satisfies Partial<HigherFormDataRequest>
        })()
        await Higher.clickNavItem()
        await Higher.verifyFormDataRequest(expected)
      })
    })
    test.describe('Карьера', () => {
      let careerData: tCareer
      test.beforeEach(async (
        { competition, catalogs, contextUser, Project: { Nomination } }
      ) => {
        const address = await new Dadata(contextUser.api).getAddress(Cities.Moscow)
        careerData = {
          id: 0,
          dateEnd: formatDateUpdate(DATE_END),
          dateStart: formatDateUpdate(DATE_START),
          foreignPositionLevelId: getIdFromCatalog(catalogs.position_level, Catalogs.PositionLevel.worker),
          foreignWorkersNumberId: getIdFromCatalog(catalogs.workers_number, Catalogs.WorkersNumber.MoreThenFifthThousands),
          organisation: 'RSV',
          position: 'QA',
          region: address,
          responsibilities: 'Testing',
          website: getBaseUrl()
        }
        await prepareUserProfileAndNavigate({
          competition,
          contextUser,
          Nomination,
          profileData: { career: careerData }
        })
      })
      test('Карьера. Отображается в кабинете участника', { tag: [Tags.Competition, Tags.Profile] }, async (
        { catalogs, Project: { nomination: { Task: { DataRequest: { Career } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.SyncFromProfile
        })

        const expected: Partial<CareerFormDataRequest> = {
          dateStart: { month: Month.jan, year: DATE_START.year },
          dateEnd: { month: Month.jan, year: DATE_END.year },
          numberColleagues: getCatalog(catalogs.workers_number, Catalogs.WorkersNumber.MoreThenFifthThousands),
          organisation: careerData.organisation,
          position: careerData.position,
          positionLevel: getCatalog(catalogs.position_level, Catalogs.PositionLevel.worker),
          region: Cities.Moscow,
          responsibilities: careerData.responsibilities,
          site: careerData.website
        }
        await Career.clickNavItem()
        await Career.verifyFormDataRequest(expected)
      })
    })
    test.describe('Документы', () => {
      let passport: tDocs
      test.beforeEach(async (
        { competition, contextUser, Project: { Nomination } }
      ) => {
        passport = {
          creating: true,
          dateOfIssue: formatDateUpdate(DATE_START),
          issuer: 'RSV',
          issuerCode: '123123',
          num: '123456',
          series: '1234'
        }
        await prepareUserProfileAndNavigate({
          competition,
          contextUser,
          Nomination,
          profileData: { docs: { data: passport, type: 'pasport' } }
        })
      })
      test('Документы. Отображается в кабинете участника', { tag: [Tags.Competition, Tags.Profile] }, async (
        { Project: { nomination: { Task: { DataRequest: { Docs } } } } }
      ) => {
        await TestItMetaInfo({
          namespace: Namespace.Competition,
          classname: Classname.SyncFromProfile
        })

        const expected: Partial<DocsFormDataRequest> = {
          passport: {
            dateOfIssue: formatDate(DATE_START),
            issuer: passport.issuer,
            // issuerCode: passport.issuerCode,
            number: passport.num,
            series: passport.series
          }
        }
        await Docs.clickNavItem()
        await Docs.verifyFormDataRequest(expected)
      })
    })
    test.describe('Ещё', () => {
      let user: tUser
      test.beforeEach(async (
        { competition, catalogs, contextUser, Project: { Nomination } }
      ) => {
        user = {
          children: '1',
          foreignMaritalStatusId: getIdFromCatalog(catalogs.marital_status, Catalogs.MaterialStatus.RegisteredMarriage),
          isSocial: true,
          isVolunteer: true,
          socialActivity: 'Social Activity',
          volunteerActivity: 'Volunteer Activity',
          userLanguages: [{
            foreignLanguageId: getIdFromCatalog(catalogs.languages, LANGUAGE_ENGLISH),
            foreignLanguageLevelId: getIdFromCatalog(catalogs.level_language, LANGUAGE_NATIVE)
          }],
          rsvHrSource: [Catalogs.FromAgency.OfficialSiteRsv],
          centerCompetitionId: getIdFromCatalog(catalogs.centres_competition, Catalogs.CompetenceCenter.ck_0)
        }
        await prepareUserProfileAndNavigate({
          competition,
          contextUser,
          Nomination,
          profileData: { user: user }
        })
      })
      test('Ещё. Отображается в кабинете участника', { tag: [Tags.Competition, Tags.Profile] }, async (
        { catalogs, Project: { nomination: { Task: { DataRequest: { Other } } } } }
      ) => {
        await TestItMetaInfo({
          workItemIds: ['1595', '1599', '1601', '1603', '1578', '1593', '1580', '1584', '1586'],
          namespace: Namespace.Competition,
          classname: Classname.SyncFromProfile
        })

        const expected: Partial<OtherDataFormRequest> = {
          competenceCenter: getCatalog(catalogs.centres_competition, Catalogs.CompetenceCenter.ck_0),
          materialStatus: getCatalog(catalogs.marital_status, Catalogs.MaterialStatus.RegisteredMarriage),
          numberKids: user.children,
          typeSocial: user.socialActivity,
          typeVolunteer: user.volunteerActivity
        }
        await Other.clickNavItem()
        await Other.verifyFormDataRequest(expected)
      })
    })
  })
})

async function prepareUserProfileAndNavigate(
  { contextUser, Nomination, competition, profileData }: {
    contextUser: {
      page: Page,
      api: APIRequestContext
      data: tRegistration
    },
    competition: {
      project: ProjectResponse
      nomination: NominationResponse
      stage: tStage
      task: tTask
    },
    Nomination: Nomination,
    profileData: {
      user?: tUser
      education?: tEducation
      career?: tCareer
      docs?: { data: tDocs, type: tDocType }
    }
  }): Promise<void> {
  const profile = new Profile(contextUser.api)
  if (profileData.user) await profile.updateUserInfoProfile(profileData.user)
  if (profileData.education) await profile.education.updateEducation(profileData.education)
  if (profileData.career) await profile.career.updateCareer(profileData.career)
  if (profileData.docs) await profile.docs.createDocs(profileData.docs.data, profileData.docs.type)
  await new Participant(contextUser.api)
    .startNominationAsParticipant([competition.nomination.id])
  await Nomination.navigate(competition.project.id, { waitRoadmapIsLoaded: true })
}
