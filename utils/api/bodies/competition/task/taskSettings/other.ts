import { tTaskSettingsDataRequestOther } from '@utils/models/competition/task'

export const TaskDataOtherSettings: Data = {
  other: () => ({
    allowMultipleLanguages: false,
    maritalStatus: { isRequiered: false },
    children: { isRequiered: false },
    citizenShip: { isRequiered: false },
    foreignLanguage: { isRequiered: false },
    isSocial: { isRequiered: false },
    socialActivity: { isRequiered: false },
    isVolunteer: { isRequiered: false },
    volunteerActivity: { isRequiered: false },
    centerCompetition: { isRequiered: false },
    sourceInformation: { isRequiered: false }
  })
}

interface Data {
  other: () => tTaskSettingsDataRequestOther
}
