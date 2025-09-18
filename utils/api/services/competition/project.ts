import { APIRequestContext, APIResponse } from '@playwright/test'
import { endpoints } from '@utils/consts/endpoints'
import { executeReq } from '@utils/api/base'
import { Nomination } from '@utils/api/services/competition/nomination'
import { Stage } from '@utils/api/services/competition/stage'
import { Task } from '@utils/api/services/competition/task'
import { ProjectBuilderReq } from '@utils/api/bodies/competition/project'
import { NominationBuilderReq } from '@utils/api/bodies/competition/nomination'
import { StageBuilderReq } from '@utils/api/bodies/competition/stage'
import { TaskBuilderReq } from '@utils/api/bodies/competition/task/task'
import { NominationRequest, NominationResponse } from '@utils/models/competition/nomination'
import { tStageCreate, tStage } from '@utils/models/competition/stage'
import { tTaskCreate, tTask } from '@utils/models/competition/task'
import { ProjectRequest, ProjectResponse } from '@utils/models/competition/project'
import { Client } from '@utils/api/client/client'

export class Project extends Client {

  nomination: Nomination
  stage: Stage
  task: Task

  constructor(public context: APIRequestContext) {
    super(context)
    this.nomination = new Nomination(context)
    this.stage = new Stage(context)
    this.task = new Task(context)
  }

  async createProject(data: ProjectRequest): Promise<ProjectResponse> {
    const action = (): Promise<APIResponse> => this.post(endpoints.competition.project.createProject(), data)
    return executeReq<ProjectResponse>('Creating project', action)
  }

  async getProjectById(id: string): Promise<ProjectResponse> {
    const action = (): Promise<APIResponse> => this.get(endpoints.competition.project.id(id))
    return executeReq<ProjectResponse>(`Getting project by id - ${id}`, action)
  }

  async deleteProject(id: string): Promise<ProjectResponse> {
    const action = (): Promise<APIResponse> => this.delete(endpoints.competition.project.id(id))
    return executeReq<ProjectResponse>(`Delete project by id - ${id}`, action)
  }

  async createFullProject(
    data?: {
      project?: ProjectRequest,
      nomination?: NominationRequest,
      stage?: tStageCreate
      task?: tTaskCreate
    }
  ): Promise<Competition> {
    try {
      const projectData = await ProjectBuilderReq.project(data?.project || {})
      const project = await this.createProject(projectData)

      const nominationData = NominationBuilderReq.nomination({
        ...data?.nomination,
        projectId: project.id
      })
      const nomination = await this.nomination.createNomination(nominationData)

      const stageData = await StageBuilderReq.stage({
        ...data?.stage,
        nominationId: nomination.id
      })
      const stage = await this.stage.createStage(stageData)

      const taskData = TaskBuilderReq.task({
        ...data?.task,
        stageId: stage.id
      })
      const task = await this.task.createTask(taskData)

      return { project, nomination, stage, task } as Competition
    } catch (e) {
      throw new Error(`Failed to create full project: ${e}`)
    }
  }
}

export interface Competition {
  project: ProjectResponse
  nomination: NominationResponse
  stage: tStage
  task: tTask
}
