export interface tStartNomination {
  invitationNominationIds: string[]
  nominationIds: string[]
  participantId: string
  participantUserId: number
}

export interface tMoveNextStage {
  nominationId: string
  selectAll: boolean
  userId: number[]
}

export interface tQueue {
  id: string
  queueId: string
  data: {
    participantUserId: number
    nominationId: string
    from: null
    to: null
    adminUserId: number
  }
  success: boolean
}

export interface ParticipantNominationList {
  nominationId: string
  skip: number
  take: number
  total: number
  stages?: ParticipantNominationListStage[]
  participants?: ParticipantNominationListParticipant[]
}

interface ParticipantNominationListStage {
  id: string
  name: string
  tasks?: string[]
}

interface ParticipantNominationListParticipant {
  id: string
  registeredAt: string
  userId: number
  participantStatus?: number
  currentStageId?: string
  currentStageName?: string
  score: ScoreResponse
  stages: Map<string, number>
  tasks?: Map<string, ParticipantTaskInfo>
}

interface ScoreResponse {
  referralScore: []
  totalScore: number
}

interface ParticipantTaskInfo {
  taskStatus: number
  data: string
  score: {
    quantity: number
    excluded: boolean
  }
}
