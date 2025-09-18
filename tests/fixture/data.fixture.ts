import { APIRequestContext, Fixtures } from '@playwright/test'
import { Data, tCatalog } from '@utils/api/services/data/data'
import { UsersFixture } from '@fixture/user.fixture'
import { getAuthAPIContext } from '@utils/api/client/context'

export const CATALOGS = {
  SPK_PROJECT_TYPE: 'spk_project_type',
  PROJECTS_THEMATIC_DIRECTIONS: 'projects_thematic_directions',
  STAGE_HISTORY: 'stage_history',
  JOB_STATUS: 'job_status',
  INDUSTRIES: 'industries',
  INTERESTS: 'interests',
  USER_STATUS: 'user_status',
  KEY_SKILLS: 'key_skills',
  EDUCATION_LEVEL: 'education_level',
  ACADEMIC_DEGREE: 'academic_degree',
  FORM_OF_STUDY: 'form_of_study',
  POSITION_LEVEL: 'position_level',
  WORKERS_NUMBER: 'workers_number',
  DOCS: 'docs',
  MATERIAL_STATUS: 'marital_status',
  LANGUAGES: 'languages',
  LEVEL_LANGUAGE: 'level_language',
  CENTRES_COMPETITION: 'centres_competition',
  POSSIBILITY: 'possibility',
  PROJECT_SEASON_AGE: 'project_season_age',
  COURSE_AREAS: 'course_areas'
} as const

type CatalogKeys = keyof typeof CATALOGS
type CatalogValues = (typeof CATALOGS)[CatalogKeys]

export interface DataFixture {
  contextAdminApi: APIRequestContext
  catalogs: Record<CatalogValues, tCatalog[]>
  data: Data
}

export const dataFixture: Fixtures<DataFixture, UsersFixture> = {
  contextAdminApi: async ({ admin }, use) => {
    const context = await getAuthAPIContext(admin)
    await use(context)
  },
  catalogs: async ({ contextAdminApi }, use) => {
    const data = new Data(contextAdminApi)
    const catalogKeys = Object.values(CATALOGS)
    const catalogs = await data.getCatalogs(catalogKeys)
    await use(
      catalogKeys.reduce((acc, key) => ({
        ...acc,
        [key]: catalogs.get(key)!
      }), {} as Record<CatalogValues, tCatalog[]>)
    )
  },
  data: async ({ contextAdminApi }, use) => {
    await use(new Data(contextAdminApi))
  }
}

