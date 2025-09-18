import { tTaskSettingsDataRequestMain } from '@utils/models/competition/task'

export const TaskDataMainSettings: Data = {
  main: () => ({
    surname: { isRequiered: false },
    name: { isRequiered: false },
    patronymic: { isRequiered: false },
    birthdate: { isRequiered: false },
    gender: { isRequiered: false },
    address: { isRequiered: false },
    userStatus: { isRequiered: false },
    about: { isRequiered: false },
    keySkills: { isRequiered: false },
    jobStatus: { isRequiered: false },
    salaryLevel: { isRequiered: false },
    industriesIds: { isRequiered: false }
  }),
  mainRequired: () => ({
    surname: { isRequiered: true },
    name: { isRequiered: true },
    patronymic: { isRequiered: true },
    birthdate: { isRequiered: true },
    gender: { isRequiered: true },
    address: { isRequiered: true },
    userStatus: { isRequiered: true },
    about: { isRequiered: true },
    keySkills: { isRequiered: true },
    jobStatus: { isRequiered: true },
    salaryLevel: { isRequiered: true },
    industriesIds: { isRequiered: true }
  })
}

interface Data {
  main: () => tTaskSettingsDataRequestMain
  mainRequired: () => tTaskSettingsDataRequestMain
}
