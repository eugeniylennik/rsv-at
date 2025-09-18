import { tRoles } from '@utils/models/identity.types'
import { tSuggestion } from '@utils/models/dadata/dadata'

export interface tUser {
  roles?: tRoles[]
  userId?: number
  dateOfBirth?: string
  email?: string
  isTelConfirmed?: boolean
  isEmailConfirmed?: boolean
  name?: string
  patronymic?: string
  regEmail?: string
  surname?: string
  tel?: string
  gender?: boolean
  foreignStatusId?: number
  isPatronymic?: boolean
  address?: tSuggestion
  about?: string
  activity?: number[]
  interests?: tData[]
  keySkills?: tData[]
  foreignJobStatusId?: number
  salaryLevel?: number
  placeOfBirth?: tSuggestion
  regAddress?: tSuggestion
  ok?: string
  vk?: string
  yt?: string
  rutube?: string
  telegram?: string
  tiktok?: string
  yappy?: string
  zen?: string
  tenchat?: string
  children?: string
  foreignMaritalStatusId?: number
  isSocial?: boolean
  isVolunteer?: boolean
  maidenSurname?: string
  socialActivity?: string
  userLanguages?: [{
    foreignLanguageId?: number
    foreignLanguageLevelId?: number
  }]
  volunteerActivity?: string
  citizenship?: tSuggestion
  centerCompetitionId?: number
  rsvHrSource?: string[]
}

export interface tUserResp {
  data: {
    info: tUser
  }
}

interface tData {
  title: string | null
  rsvDataId: number
}
