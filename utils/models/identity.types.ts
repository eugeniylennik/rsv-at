export interface tUserCredits {
  Email?: string
  Phone?: string
  Password?: string
  Roles?: tRoles[]
}

export type tRoles
  = 'ROLE_USER'
  | 'ROLE_ADMIN'
  | 'ROLE_HEAD_OFFICE_MANAGER'
  | 'ROLE_USER_ADMIN_READ_ONLY'
  | 'ROLE_EXPERT'
  | 'ROLE_PROJECT_HEAD'
  | 'ROLE_PROJECT_MANAGER'
  | 'ROLE_LISTENER'
  | 'ROLE_TESTING_ADMIN'
  | 'ROLE_PRESS_ADMIN'
  | 'ROLE_CLUBS_ADMIN'
  | 'ROLE_CURATOR'
  | 'ROLE_LEADERS_ADMIN'
  | 'ROLE_CASHBACK_ADMIN'
  | 'ROLE_PROJECT_ADMIN'
  | 'ROLE_PROJECT_ADMIN_READ_ONLY'
  | 'ROLE_EDUCATION_ADMIN'
  | 'ROLE_USER_ADMIN_READ_ONLY_NO_CONTACTS'
  | 'ROLE_LISTENER_NO_CONTACTS'
  | 'ROLE_VACANCY_ADMIN'
  | 'ROLE_EDUCATION_ADMIN_LIMIT'
  | 'ROLE_TESTING_ADMIN_LIMIT'

export interface tToken {
  access_token: string
  expires_at: number
  id_token: string
  profile: tProfile
  scope: string
  session_state: string
  token_type: string
}

export interface tProfile {
  user_email: string
  user_id: number
  user_name: string
  user_phone: string
  user_surname: string
  roles: tRoles[]
}

export interface tRegistration {
  FirstName: string
  LastName: string
  Patronymic: string
  NoPatronymic: boolean
  City: string
  SelectedDate: number
  SelectedMonth: number
  SelectedYear: number
  Email?: string
  Phone?: string
  IsPhone: boolean | string
  Password: string
  ConfirmPassword: string
  IsUserAgreementAccepted: boolean
  IsPersonalDataProcessingPolicyAccepted: boolean
  AgreedToReceiveNews?: boolean
}
