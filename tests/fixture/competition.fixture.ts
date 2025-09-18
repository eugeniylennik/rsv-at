import { ProjectRequest, ProjectResponse } from '@utils/models/competition/project'
import { NominationRequest, NominationResponse } from '@utils/models/competition/nomination'
import { tStageCreate, tStage } from '@utils/models/competition/stage'
import { tTaskCreate, tTask } from '@utils/models/competition/task'
import { APIRequestContext, Fixtures } from '@playwright/test'
import { getAuthAPIContext } from '@utils/api/client/context'
import { UsersContextFixture, UsersFixture } from '@fixture/user.fixture'
import { Competition, Project } from '@utils/api/services/competition/project'
import { ProjectBuilderReq } from '@utils/api/bodies/competition/project'
import { Nomination } from '@utils/api/services/competition/nomination'
import { NominationBuilderReq } from '@utils/api/bodies/competition/nomination'
import { Stage } from '@utils/api/services/competition/stage'
import { StageBuilderReq } from '@utils/api/bodies/competition/stage'
import { Task } from '@utils/api/services/competition/task'
import { TaskBuilderReq } from '@utils/api/bodies/competition/task/task'
import { TaskDataCareerSettings } from '@utils/api/bodies/competition/task/taskSettings/career'
import { TaskDataDocumentsSettings } from '@utils/api/bodies/competition/task/taskSettings/documents'
import { TaskDataOtherSettings } from '@utils/api/bodies/competition/task/taskSettings/other'
import { TaskDataMainSettings } from '@utils/api/bodies/competition/task/taskSettings/main'
import { TaskDataContactsSettings } from '@utils/api/bodies/competition/task/taskSettings/contacts'
import { TaskDataEducationSettings } from '@utils/api/bodies/competition/task/taskSettings/education'
import { PublicationRequest, PublicationResponse } from '@utils/models/competition/publication'
import Publication from '@utils/api/services/competition/publication'
import { PublicationBuilderReq } from '@utils/api/bodies/competition/publication'

export interface CompetitionFixture {
  contextAdminApi: APIRequestContext
  competition: {
    project: ProjectResponse
    nomination: NominationResponse
    stage: tStage
    task: tTask
  }
  publication: PublicationResponse
  competitionData: {
    project: ProjectRequest
    nomination: NominationRequest
    stage: tStageCreate
    task: tTaskCreate
  }
}

export interface ProjectFixture {
  projectService: Project
  createProject: (_: ProjectRequest) => Promise<ProjectResponse>
  createFullProject: (_: Competition) => Promise<Competition>
  deleteProject: (id: string) => Promise<ProjectResponse>
  projectData: ProjectRequest
  project: ProjectResponse
}

export interface NominationFixture {
  nominationService: Nomination
  createNomination: (_: NominationRequest) => Promise<NominationResponse>
  nominationData: NominationRequest
  nomination: NominationResponse
}

export interface StageFixture {
  stageService: Stage
  createStage: (_: tStageCreate) => Promise<tStage>
  stageData: tStageCreate
  stage: tStage
}

export interface TaskFixture {
  taskService: Task
  createTask: (_: tTaskCreate) => Promise<tTask>
  taskData: tTaskCreate
  task: tTask
}

export interface PublicationFixture {
  publicationService: Publication
  createPublication: (_: PublicationRequest) => Promise<PublicationResponse>
  deletePublication: (id: string) => Promise<PublicationResponse>
  publicationData: PublicationRequest
  publication: PublicationResponse
}

export const competitionFixture: Fixtures<
  CompetitionFixture &
  UsersFixture &
  ProjectFixture &
  NominationFixture &
  StageFixture &
  TaskFixture &
  UsersContextFixture &
  PublicationFixture
> = {
  contextAdminApi: async ({ admin }, use) => {
    const context = await getAuthAPIContext(admin)
    await use(context)
  },
  projectService: async ({ contextAdminApi }, use) => {
    await use(new Project(contextAdminApi))
  },
  nominationService: async ({ contextAdminApi }, use) => {
    await use(new Nomination(contextAdminApi))
  },
  stageService: async ({ contextAdminApi }, use) => {
    await use(new Stage(contextAdminApi))
  },
  taskService: async ({ contextAdminApi }, use) => {
    await use(new Task(contextAdminApi))
  },
  publicationService: async ({ contextAdminApi }, use) => {
    await use(new Publication(contextAdminApi))
  },
  competitionData: async ({ projectData, nominationData, stageData, taskData }, use) => {
    const project = await ProjectBuilderReq.project({ ...projectData })
    const nomination = NominationBuilderReq.nomination({ ...nominationData })
    const stage = await StageBuilderReq.stage({ ...stageData })
    const task = TaskBuilderReq.task({ ...taskData })
    await use({
      project: project,
      nomination: nomination,
      stage: stage,
      task: task
    })
  },
  createProject: async ({ projectService }, use) => {
    const project = async (project: ProjectRequest): Promise<ProjectResponse> => {
      return await projectService.createProject(project)
    }
    await use(project)
  },
  createFullProject: async ({ projectService }, use) => {
    const competition = async (_: Competition): Promise<Competition> => {
      return await projectService.createFullProject({
        project: _.project,
        nomination: _.nomination,
        stage: _.stage,
        task: _.task
      })
    }
    await use(competition)
  },
  createNomination: async ({ nominationService }, use) => {
    const nomination = async (nomination: NominationRequest): Promise<NominationResponse> => {
      return await nominationService.createNomination(nomination)
    }
    await use(nomination)
  },
  createStage: async ({ stageService }, use) => {
    const stage = async (stage: tStageCreate): Promise<tStage> => {
      return await stageService.createStage(stage)
    }
    await use(stage)
  },
  createTask: async ({ taskService }, use) => {
    const task = async (task: tTaskCreate): Promise<tTask> => {
      return await taskService.createTask(task)
    }
    await use(task)
  },
  deleteProject: async ({ projectService }, use) => {
    const project = async (id: string): Promise<ProjectResponse> => {
      return await projectService.deleteProject(id)
    }
    await use(project)
  },
  competition: async ({ competitionData, projectService, deleteProject }, use) => {
    competitionData.task = {
      ...competitionData.task,
      taskSettings: (
        competitionData.task?.taskSettings?.main ||
        competitionData.task?.taskSettings?.contacts ||
        competitionData.task?.taskSettings?.education ||
        competitionData.task?.taskSettings?.career ||
        competitionData.task?.taskSettings?.documents ||
        competitionData.task?.taskSettings?.other ||
        competitionData.task?.taskSettings?.additionally
      ) ? competitionData.task.taskSettings
        : {
          main: TaskDataMainSettings.main(),
          contacts: TaskDataContactsSettings.contacts(),
          education: TaskDataEducationSettings.education(),
          career: TaskDataCareerSettings.career(),
          documents: {
            passport: TaskDataDocumentsSettings.passport(),
            birthCertificate: TaskDataDocumentsSettings.birthCertificate(),
            foreignPassport: TaskDataDocumentsSettings.foreignPassport(),
            identityDocument: TaskDataDocumentsSettings.identityDocument(),
            inn: TaskDataDocumentsSettings.inn(),
            residence: TaskDataDocumentsSettings.residence(),
            workPermit: TaskDataDocumentsSettings.workPermit(),
            snils: TaskDataDocumentsSettings.snils()
          },
          other: TaskDataOtherSettings.other()
        }
    }
    const competition = await projectService.createFullProject(competitionData)
    await use({
      project: competition.project,
      nomination: competition.nomination,
      stage: competition.stage,
      task: competition.task
    })
    await deleteProject(competition.project.id)
  },
  projectData: async ({}, use) => {
    await use(await ProjectBuilderReq.project())
  },
  nominationData: async ({}, use) => {
    await use(NominationBuilderReq.nomination())
  },
  stageData: async ({}, use) => {
    await use(await StageBuilderReq.stage())
  },
  taskData: async ({}, use) => {
    await use(TaskBuilderReq.task())
  },
  project: async ({ competitionData, createProject, deleteProject }, use) => {
    const project = await createProject(competitionData.project)
    await use(project)
    await deleteProject(project.id)
  },
  nomination: async ({ project, competitionData, createNomination }, use) => {
    competitionData.nomination.projectId = project.id
    const nomination = await createNomination(competitionData.nomination)
    await use(nomination)
  },
  stage: async ({ nomination, competitionData, createStage }, use) => {
    competitionData.stage.nominationId = nomination.id
    const stage = await createStage(competitionData.stage)
    await use(stage)
  },
  task: async ({ stage, competitionData, createTask }, use) => {
    competitionData.task.stageId = stage.id
    const task = await createTask(competitionData.task)
    await use(task)
  },
  publication: async ({ publicationData, createPublication, deletePublication }, use) => {
    const publication = await createPublication(publicationData)
    await use(publication)
    await deletePublication(publication.id)
  },
  publicationData: async ({ contextAdminApi, competition }, use) => {
    await use(await PublicationBuilderReq.publications(contextAdminApi, { project_id: competition.project.id }))
  },
  createPublication: async ({ publicationService }, use) => {
    const publication = async (publication: PublicationRequest): Promise<PublicationResponse> => {
      return await publicationService.createPublication(publication)
    }
    await use(publication)
  },
  deletePublication: async ({ publicationService }, use) => {
    const deletePublication = async (id: string): Promise<PublicationResponse> => {
      return await publicationService.deletePublication(id)
    }
    await use(deletePublication)
  }
}
