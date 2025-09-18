export interface NominationResponse {
  id: string
  projectId: string
  projectName: string
  name: string
  description: string
  isTriggeringLettersDisabled: boolean
  isAvailable: boolean
  isByInvitation: boolean
  isTeamwork: boolean
  teamMinSize: number
  teamMaxSize: number
  adminName: string
  dateStart: string
  dateEnd: string
  stagesCount: number
  participantsCount: number
  availableReferralProgram: boolean
  sortOrder: number
  referralReward: number
  isRating: boolean
  ratingCount: number
}

export type NominationRequest = Partial<Omit<NominationResponse, 'id'>>
