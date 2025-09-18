export interface ProjectResponse {
  id: string
  alias: string
  name: string
  isCanceled: boolean
  dateStart: string
  dateEnd: string
  projectGroupId: string
  type: number
  thematicDirectionIds: number[]
  supportEmail: string
  website: string
  reportGroupId: number
  greeting: string
  participantMaxNominations: string
  statements: string[]
  logo: string
  isFastRegistrationAllowed: boolean
  supportText: string
  reportTypeIds: number[]
  statusCatalogType: string
  isPartner: boolean
  conversionRatio: number
  conversionTypeId: number
  is_deleted: boolean
}

export type ProjectRequest = Partial<Omit<ProjectResponse, 'id'>>
