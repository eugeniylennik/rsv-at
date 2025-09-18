import { tSuggestion } from '@utils/models/dadata/dadata'

export interface tCareer {
  dateEnd?: string
  dateStart?: string
  foreignPositionLevelId?: number
  foreignWorkersNumberId?: number
  id: number
  organisation?: string
  position?: string
  region?: tSuggestion
  responsibilities?: string
  website?: string
  isUntilNow?: boolean
  userId?: number
}
