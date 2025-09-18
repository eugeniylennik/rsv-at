import { getCatalogs, getIdFromCatalog, tCatalog } from '@utils/api/services/data/data'
import { PublicationRequest, SocialNetworksInfo } from '@utils/models/competition/publication'
import { CATALOGS } from '@fixture/data.fixture'
import { Social } from '@utils/consts/social'
import { getBaseUrl } from '@utils/baseUrl'
import { Catalogs } from '@utils/consts/catalog'
import { Helpers } from '@utils/helpers/helpers'
import { getCompetenceId, getCompetences } from '@utils/api/services/progress/progress'
import { Competence } from '@utils/models/progress/competence'
import { Competences } from '@utils/consts/competences'
import { Upload, UploadResponse } from '@utils/api/services/cms/upload'
import { APIRequestContext } from '@playwright/test'

const { dateStart, dateEnd } = Helpers.generateDates('project')

const SOCIAL_NETWORKS: SocialNetworksInfo = {
  ok: Social.ok,
  rutube: Social.rutube,
  telegram: Social.telegram,
  tenchat: Social.tenchat,
  tikTok: Social.tiktok,
  vk: Social.vk,
  yappy: Social.yappi,
  youTube: Social.yt,
  zen: Social.zen
}

const PUBLICATION: Partial<PublicationRequest> = {
  title: `Publication_AUTO_${dateStart}`,
  description: 'Description',
  text: 'Text',
  target_audience: '',
  big_image: '',
  hash_tags: ['hashtag1', 'hashtag2', 'hashtag3'],
  template: `Открыта регистрация на участие в проекте %project_name%! Для регистрации пройдите по <a href="${getBaseUrl()}/competitions/project/1/%publication_id%">ссылке</a>`,
  is_draft: false,
  is_url_access: false,
  social_networks_info: SOCIAL_NETWORKS
}

export const PublicationBuilderReq = {
  catalogs: async (): Promise<Map<string, tCatalog[]>> => {
    return getCatalogs([
      CATALOGS.POSSIBILITY,
      CATALOGS.PROJECTS_THEMATIC_DIRECTIONS,
      CATALOGS.PROJECT_SEASON_AGE,
      CATALOGS.COURSE_AREAS
    ])
  },
  competences: async (): Promise<Competence[]> => {
    return (await getCompetences()).data
  },
  upload: async (contextAdmin: APIRequestContext, filePath?: string): Promise<UploadResponse> => {
    return (await new Upload(contextAdmin).upload(filePath)).data
  },
  publications: async (contextAdminApi: APIRequestContext, data?: Partial<PublicationRequest>): Promise<PublicationRequest> => {
    if (!data?.project_id) {
      throw new Error('ProjectId is missing')
    }

    const [catalogs, competences] = await Promise.all([
      PublicationBuilderReq.catalogs(),
      PublicationBuilderReq.competences()
    ])

    const requiredDefaults: Pick<PublicationRequest, 'implementation_type' | 'show_participant_count'> = {
      implementation_type: 2,
      show_participant_count: false
    }

    const preview = await PublicationBuilderReq.upload(contextAdminApi, './tmp/logo.png')
    const bigImg = await PublicationBuilderReq.upload(contextAdminApi, './tmp/big_img.jpg')

    const optionalDefaults: Partial<PublicationRequest> = {
      ages: [
        getIdFromCatalog(catalogs.get(CATALOGS.PROJECT_SEASON_AGE), Catalogs.SeasonAge[1834])
      ],
      possibilities: [
        getIdFromCatalog(catalogs.get(CATALOGS.POSSIBILITY), Catalogs.Possibility.trip)
      ],
      preview: preview.fileName,
      big_image: bigImg.fileName,
      project_type: 0,
      quantity: 0,
      registration_date_end: dateEnd,
      registration_date_start: dateStart,
      site_link: getBaseUrl(),
      thematic_direction: [
        getIdFromCatalog(catalogs.get(CATALOGS.PROJECTS_THEMATIC_DIRECTIONS), Catalogs.ProjectThematicDirections.career)
      ],
      foreign_competence_ids: [
        getCompetenceId(competences, Competences.INTERNATIONAL_SOFTWARE)
      ],
      foreign_course_area_ids: [
        getIdFromCatalog(catalogs.get(CATALOGS.COURSE_AREAS), Catalogs.CourseAreas.area_1)
      ]
    }

    return {
      ...PUBLICATION,
      ...optionalDefaults,
      ...requiredDefaults,
      ...data
    } as PublicationRequest
  }
}
