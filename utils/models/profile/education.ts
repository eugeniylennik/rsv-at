import { tSuggestion } from '@utils/models/dadata/dadata'

export interface tEducation {
  city?: tSuggestion
  courseNumber?: number
  dateEnd?: string
  dateStart?: string
  document?: object
  educationPlace?: string
  educationProgram?: string
  faculty?: string
  foreignDegreeId?: number
  foreignEducationFormId?: number
  foreignLevelId?: number
  foreignOksoId?: number
  foreignPlaceId?: number
  foreignSpecialtyId?: number
  id: number
  isHonorsDegree?: boolean
  isNotUniversityFromCatalog?: boolean
  isNow?: boolean
  qualification?: string
  schoolClass?: number
  specialtySpecial?: object
  userId?: number
}
