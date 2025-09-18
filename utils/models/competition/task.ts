import { tEmailTemplateDatas } from '@utils/models/competition/stage'
import { tCatalogs } from '@utils/api/services/data/data'

export interface Task {
  id: string
  name: string
  dateStart: string
  dateEnd: string
  description?: string | null
  buttonText?: string | null
  settings: tTaskSettings & tTaskSettingsDataRequest
  scoresQuantity?: number
  scoresExcluded?: boolean
  x?: number
  y?: number
  emailTemplateDatas?: tEmailTemplateDatas | null
  isTeamwork?: boolean
  stageId: string
}

export interface tTaskCreate extends Partial<Omit<Task, 'id' & 'settings'>> {
  taskSettings?: tTaskSettings & tTaskSettingsDataRequest
}

export type tTask = Task

export interface tTaskSettings {
  type?: number
  interface?: number
  isCheckable?: boolean
  visibleScore?: boolean
  visibleCriteria?: boolean
  visibleComments?: boolean
}

export interface tTaskSettingsDataRequest {
  main?: tTaskSettingsDataRequestMain
  contacts?: tTaskSettingsDataRequestContacts
  career?: tTaskSettingsDataRequestCareer
  documents?: tTaskSettingsDataRequestDocuments
  education?: tTaskSettingsDataRequestEducation
  other?: tTaskSettingsDataRequestOther
  bankDetails?: tTaskSettingsDataRequestBankDetails
  additionally?: tTaskSettingsDataRequestAdditionally[]
}

export interface tTaskSettingsDataRequestMain {
  surname?: isRequired
  name?: isRequired
  patronymic?: isRequired
  birthdate?: isRequired
  gender?: isRequired
  address?: isRequired
  userStatus?: isRequired
  about?: isRequired
  avatar?: isRequired
  avatarOfficial?: isRequired
  keySkills?: isRequired
  jobStatus?: isRequired
  salaryLevel?: isRequired
  industriesIds?: isRequired
}

export interface tTaskSettingsDataRequestContacts {
  placeOfBirth?: isRequired
  regAddress?: isRequired
  phone?: isRequired
  telegram?: isRequired
  vk?: isRequired
  zen?: isRequired
  ok?: isRequired
  tikTok?: isRequired
  email?: isRequired
  youTube?: isRequired
  rutube?: isRequired
  yappy?: isRequired
  tenchat?: isRequired
}

export interface tTaskSettingsDataRequestCareer {
  allowMultiple?: boolean
  startDate?: isRequired
  finishDate?: isRequired
  position?: isRequired
  organisation?: isRequired
  region?: isRequired
  employerSite?: isRequired
  positionLevelId?: isRequired
  workersNumberId?: isRequired
  responsibilities?: isRequired
  isGovernmentWorker?: isRequired
}

export interface tTaskSettingsDataRequestOther {
  allowMultipleLanguages?: boolean
  maritalStatus?: isRequired
  children?: isRequired
  citizenShip?: isRequired
  foreignLanguage?: isRequired
  isSocial?: isRequired
  socialActivity?: isRequired
  isVolunteer?: isRequired
  volunteerActivity?: isRequired
  centerCompetition?: isRequired
  sourceInformation?: isRequired
}

export interface tTaskSettingsDataRequestEducation {
  withoutEducation?: boolean
  schoolEducation?: tTaskSettingsDataRequestSchoolEducation
  higherEducation?: tTaskSettingsDataRequestHigherEducation
}

export interface tTaskSettingsDataRequestSchoolEducation {
  allowMultiple?: boolean
  educationLevelId?: isRequired
  institutionName?: isRequired
  startDate?: isRequired
  finishDate?: isRequired
  city?: isRequired
  classroom?: isRequired
  supportingDoc?: isRequired
}

export interface tTaskSettingsDataRequestHigherEducation {
  allowMultiple?: boolean
  allowNotUniversityFromCatalog?: boolean
  allowNotFromSpecialityCatalog?: boolean
  educationLevelId?: isRequired
  institutionId?: isRequired
  startDate?: isRequired
  finishDate?: isRequired
  city?: isRequired
  course?: isRequired
  faculty?: isRequired
  educationFormId?: isRequired
  educationalProgram?: isRequired
  specialityId?: isRequired
  skill?: isRequired
  academicDegreeId?: isRequired
  supportingDoc?: isRequired
}

export interface tTaskSettingsDataRequestDocuments {
  identityDocument?: tTaskSettingsDataRequestIdentityDocument
  passport?: tTaskSettingsDataRequestPassport
  residence?: tTaskSettingsDataRequestResidence
  foreignPassport?: tTaskSettingsDataRequestForeignPassport
  inn?: tTaskSettingsDataRequestInn
  snils?: tTaskSettingsDataRequestSnils
  birthCertificate?: tTaskSettingsDataRequestBirthCertificate
  workPermit?: tTaskSettingsDataRequestWorkPermit
}

export interface tTaskSettingsDataRequestIdentityDocument {
  supportingDoc?: isRequired
  series?: isRequired
  number?: isRequired
  issuedBy?: isRequired
  dateOfIssue?: isRequired
  documentinterface?: isRequired
  departmentCode?: isRequired
}

export interface tTaskSettingsDataRequestPassport {
  supportingDoc?: isRequired
  series?: isRequired
  number?: isRequired
  issuedBy?: isRequired
  dateOfIssue?: isRequired
  departmentCode?: isRequired
}

export interface tTaskSettingsDataRequestResidence {
  supportingDoc?: isRequired
  series?: isRequired
  number?: isRequired
  issuedBy?: isRequired
  dateOfIssue?: isRequired
}

export interface tTaskSettingsDataRequestForeignPassport {
  supportingDoc?: isRequired
  series?: isRequired
  number?: isRequired
  issuedBy?: isRequired
  dateOfIssue?: isRequired
  departmentCode?: isRequired
}

export interface tTaskSettingsDataRequestInn {
  supportingDoc?: isRequired
  number?: isRequired
  issuedBy?: isRequired
}

export interface tTaskSettingsDataRequestSnils {
  supportingDoc?: isRequired
  number?: isRequired
}

export interface tTaskSettingsDataRequestBirthCertificate {
  supportingDoc?: isRequired
  series?: isRequired
  number?: isRequired
  issuedBy?: isRequired
  dateOfIssue?: isRequired
}

export interface tTaskSettingsDataRequestWorkPermit {
  supportingDoc?: isRequired
  series?: isRequired
  number?: isRequired
  dateOfIssue?: isRequired
  identityDocumentNumber?: isRequired
}

export interface tTaskSettingsDataRequestBankDetails {
  accountNumber?: isRequired
  bankName?: isRequired
  corrAccount?: isRequired
  bic?: isRequired
  inn?: isRequired
  kpp?: isRequired
}

export interface tTaskSettingsDataRequestAdditionally {
  id?: string
  type: number
  name: string
  isRequired: boolean
  maxLength?: number
  catalogName?: tCatalogs
  buttonText?: string
  text?: string
}

interface isRequired {
  isRequiered: boolean
}
