export interface Stage {
  id: string
  name: string
  dateStart: string
  dateEnd: string
  isDatesHidden: boolean
  participantStatus: number
  description: string
  isStageWithOneTask: boolean
  isStageWithEducation: boolean
  autoPass: boolean
  tasksToCompleteStage: number
  tasksRandomCount: number
  x: number
  y: number
  emailTemplateDatas: tEmailTemplateDatas
  with_assessment: boolean
  finalMessage: string
  finalButtonText: string
  finalButtonLink: string
  isTeamwork: boolean
  nominationId: string
}

export type tStageCreate = Partial<Stage>
export type tStage = Stage

export interface tEmailTemplateData {
  enabled: boolean
  test: string
  subject: string
}

export type tEmailTemplateDatas = Record<string, tEmailTemplateData>
