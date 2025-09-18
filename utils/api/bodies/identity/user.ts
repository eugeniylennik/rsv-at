import { tRegistration } from '@utils/models/identity.types'
import { Cities } from '@utils/api/services/data/dadata'
import { Helpers } from '@utils/helpers/helpers'

const STRING = {
  LAST_NAME: 'Фамилия',
  FIRST_NAME: 'Имя',
  PATRONYMIC: 'Отчество',
  TRUE: 'True',
  FALSE: 'False',
  PASSWORD: 'Qwerty12345!'
} as const

const DEFAULT_DATE = {
  day: 1,
  month: 1,
  year: 1970
}

export const UserBody = {
  user: (
    isEmail = true,
    data?: Partial<tRegistration>
  ): tRegistration => {
    const contactDetails = isEmail
      ? {
        Email: Helpers.generateEmail(),
        Phone: '',
        IsPhone: STRING.FALSE,
        AgreedToReceiveNews: isEmail
      }
      : {
        Email: '',
        Phone: Helpers.generatePhoneNumber(),
        IsPhone: STRING.TRUE,
        AgreedToReceiveNews: isEmail
      }
    return {
      FirstName: STRING.FIRST_NAME,
      LastName: STRING.LAST_NAME,
      Patronymic: STRING.PATRONYMIC,
      NoPatronymic: false,
      City: Cities.Moscow,
      SelectedDate: DEFAULT_DATE.day,
      SelectedMonth: DEFAULT_DATE.month,
      SelectedYear: DEFAULT_DATE.year,
      Password: STRING.PASSWORD,
      ConfirmPassword: STRING.PASSWORD,
      IsUserAgreementAccepted: true,
      IsPersonalDataProcessingPolicyAccepted: true,
      ...contactDetails,
      ...data
    }
  }
} satisfies {
  user: (
    isEmail: boolean,
    data?: Partial<tRegistration>
  ) => tRegistration
}
