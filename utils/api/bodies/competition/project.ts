import { ProjectRequest } from '@utils/models/competition/project'
import { getBaseUrl, Service } from '@utils/baseUrl'
import { getCatalogs, getIdFromCatalog, tCatalog } from '@utils/api/services/data/data'
import { CATALOGS } from '@fixture/data.fixture'
import { Helpers } from '@utils/helpers/helpers'

const { dateStart, dateEnd } = Helpers.generateDates('project')
const alias = Helpers.generateRandomString(10).toLocaleLowerCase()

const PROJECT_DEFAULT = {
  name: 'Project_AUTO_' + dateStart,
  dateStart,
  dateEnd,
  supportEmail: 'platform@rsv-help.ru',
  supportText: 'Support text',
  alias,
  website: getBaseUrl(Service.Project),
  greeting: 'Greeting'
} as const

export const ProjectBuilderReq = {
  catalogs: async (): Promise<Map<string, tCatalog[]>> => {
    return getCatalogs([
      CATALOGS.SPK_PROJECT_TYPE,
      CATALOGS.PROJECTS_THEMATIC_DIRECTIONS
    ])
  },
  project: async (data?: ProjectRequest): Promise<ProjectRequest> => {
    const catalogs = await ProjectBuilderReq.catalogs()
    const project = {
      ...PROJECT_DEFAULT,
      ...data,
      type: data?.type ?? getIdFromCatalog(catalogs.get(CATALOGS.SPK_PROJECT_TYPE), 'project')
    }
    return Object.fromEntries(
      Object.entries(project).filter(([_, value]) => value !== undefined)
    ) as ProjectRequest
  }
} satisfies {
  catalogs: () => Promise<Map<string, tCatalog[]>>
  project: (data?: ProjectRequest) => Promise<ProjectRequest>
}
