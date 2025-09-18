export interface tDocs {
  id?: number
  creating?: boolean
  dateOfIssue?: string
  files?: string[]
  foreignDocTypeId?: number
  issuer?: string
  issuerCode?: string
  num?: string
  series?: string
  userId?: number
}

export type tDocType =
  | 'assurance'
  | 'inn'
  | 'pasport'
  | 'foreignpassport'
  | 'laborpermit'
  | 'residentpermit'
  | 'certificate'
