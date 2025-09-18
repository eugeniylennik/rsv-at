import { getBaseUrl, Service } from '../baseUrl'
import { tCatalogs } from '@utils/api/services/data/data'

export const endpoints = {
  identity: {
    base: (): string => getBaseUrl(Service.Identity),
    connect: {
      authorize: (): string => endpoints.identity.base() + '/connect/authorize',
      callback: (): string => endpoints.identity.base() + '/connect/authorize/callback',
      token: (): string => endpoints.identity.base() + '/connect/token',
      callbackLocation: (path: string): string => `/connect/authorize/callback?${new URLSearchParams(path)
        .toString().replace('+', '%20')}`
    },
    page: {
      login: (): string => endpoints.identity.base() + '/Account/Login',
      registration: (returnUrl?: string): string => {
        return returnUrl ? endpoints.identity.base() + `/Registration?returnUrl=${returnUrl}` : endpoints.identity.base() + '/Registration'
      },
      recovery: (returnUrl?: string): string => {
        return returnUrl ? endpoints.identity.base() + `/Recovery?returnUrl=${returnUrl}` : endpoints.identity.base() + '/Recovery'
      }
    }
  },
  profile: {
    base: (): string => getBaseUrl(Service.Profile),
    user: {
      userId: (id: number): string => endpoints.profile.base() + `/user/${id}`,
      markAsDeleted: (): string => endpoints.profile.base() + '/user/mark-as-deleted',
      deletePersonalData: (): string => endpoints.profile.base() + '/user/delete-person-data',
      update: (): string => endpoints.profile.base() + '/user/update',
      updateUserInfo: (): string => endpoints.profile.base() + '/user/info/update',
      filter: (): string => endpoints.profile.base() + '/users/filter?limit=10&offset=0'
    },
    education: {
      create: (): string => endpoints.profile.base() + '/education/create',
      update: (): string => endpoints.profile.base() + '/education/update',
      getById: (id: number): string => endpoints.profile.base() + `/education/${id}`
    },
    career: {
      create: (): string => endpoints.profile.base() + '/career/create',
      update: (): string => endpoints.profile.base() + '/career/update',
      getById: (id: number): string => endpoints.profile.base() + `/career/${id}`
    },
    docs: {
      create: (): string => endpoints.profile.base() + '/doc/create',
      update: (): string => endpoints.profile.base() + '/doc/update',
      getById: (id: number): string => endpoints.profile.base() + `/docs/${id}`
    },
    file: {
      upload: (): string => endpoints.profile.base() + '/file/upload',
      bind: (): string => endpoints.profile.base() + '/file/bind'
    }
  },
  data: {
    base: (): string => getBaseUrl(Service.Data),
    element: (id: number): string => endpoints.data.base() + `/element/${id}`,
    catalog: {
      get: (type: tCatalogs): string => endpoints.data.base() + `/catalog/get/${type}`,
      search: (type: tCatalogs): string => endpoints.data.base() + `/catalog/search/${type}`
    }
  },
  competition: {
    baseApi: (): string => `${getBaseUrl(Service.Projects2)}/api/v1`,
    base: (): string => `${getBaseUrl(Service.Project)}`,
    startScreen: (id: string): string => endpoints.competition.base() + `/start-screen/${id}`,
    project: {
      createProject: (): string => endpoints.competition.baseApi() + '/project',
      id: (id: string): string => endpoints.competition.baseApi() + `/project/${id}`
    },
    nomination: {
      createNomination: (): string => endpoints.competition.baseApi() + '/nomination'
    },
    stage: {
      createStage: (): string => endpoints.competition.baseApi() + '/stage'
    },
    task: {
      createTask: (): string => endpoints.competition.baseApi() + '/task'
    },
    participant: {
      base: (): string => endpoints.competition.baseApi() + '/participant',
      start: (): string => endpoints.competition.baseApi() + '/participant/start',
      roadmap: (nominationId?: string): string => {
        return nominationId ? endpoints.competition.baseApi() + `/participant/roadmap?nominationId=${nominationId}` :
          endpoints.competition.baseApi() + '/participant/roadmap'
      }
    },
    participantData: {
      base: (): string => endpoints.competition.baseApi() + '/participant/data',
      main: (): string => endpoints.competition.participantData.base() + '/main',
      contacts: (): string => endpoints.competition.participantData.base() + '/contacts',
      careers: (): string => endpoints.competition.participantData.base() + '/careers',
      documents: (): string => endpoints.competition.participantData.base() + '/documents',
      schooleducation: (): string => endpoints.competition.participantData.base() + '/schooleducation',
      highereducation: (): string => endpoints.competition.participantData.base() + '/highereducation',
      other: (): string => endpoints.competition.participantData.base() + '/other',
      upload: (): string => endpoints.competition.participantData.base() + '/upload/document'
    },
    queue: {
      participants: {
        movenextstage: (): string => endpoints.competition.baseApi() + '/queue/participants/movenextstage'
      }
    },
    publication: {
      base: (): string => endpoints.competition.baseApi() + '/publication',
      id: (id: string): string => endpoints.competition.publication.base() + `/${id}`
    }
  },
  dadata: {
    base: (): string => getBaseUrl(Service.Dadata),
    search: (): string => endpoints.dadata.base() + '/search'
  },
  examination: {
    base: (): string => getBaseUrl(Service.Examination),
    review: {
      base: (): string => endpoints.examination.base() + '/review',
      id: (id: number): string => endpoints.examination.base() + `/review/${id}`,
      expert: {
        add: (id: number): string => endpoints.examination.review.id(id) + '/experts:add',
        remove: (id: number): string => endpoints.examination.review.id(id) + '/experts:remove'
      }
    },
    internal: {
      base: (): string => endpoints.examination.base() + '/internal',
      activities: {
        base: (): string => endpoints.examination.internal.base() + '/activities',
        test: (id: string): string => endpoints.examination.internal.activities.base() + `/test/${id}`
      }
    }
  },
  web: {
    base: (): string => getBaseUrl(),
    account: {
      base: (): string => endpoints.web.base() + '/account',
      main: (): string => endpoints.web.account.base() + '/main',
      competences: (): string => endpoints.web.account.base() + '/competences',
      projects: (): string => endpoints.web.account.base() + '/projects',
      learn: (): string => endpoints.web.account.base() + '/learn',
      internship: (): string => endpoints.web.account.base() + '/internship',
      more: (): string => endpoints.web.account.base() + '/more'
    }
  },
  testing: {
    base: (): string => getBaseUrl(Service.ApiTesting),
    admin: {
      base: (): string => endpoints.testing.base() + '/admin',
      tests: {
        base: (): string => endpoints.testing.admin.base() + '/tests',
        id: (id: string): string => endpoints.testing.admin.tests.base() + `/${id}`,
        status: (id: string): string => endpoints.testing.admin.tests.id(id) + '/status'
      }
    }
  },
  invite: {
    base: (): string => `${getBaseUrl(Service.Invite)}/api/v1`,
    invite: (): string => endpoints.invite.base() + '/invite',
    id: (id: string): string => endpoints.invite.invite() + `/${id}`,
    upload: (): string => endpoints.invite.invite() + '/upload'
  },
  progress: {
    base: (): string => getBaseUrl(Service.Progress),
    baseApi: (): string => `${endpoints.progress.base()}/api/v1`,
    competence: {
      base: (): string => endpoints.progress.baseApi() + '/competence',
    }
  },
  cms: {
    base: (): string => getBaseUrl(Service.Cms),
    upload: (): string => endpoints.cms.base() + '/upload'
  }
}
