import { tTaskSettingsDataRequestCareer } from '@utils/models/competition/task'

export const TaskDataCareerSettings: Data = {
  career: () => ({
    allowMultiple: false,
    startDate: { isRequiered: false },
    finishDate: { isRequiered: false },
    position: { isRequiered: false },
    organisation: { isRequiered: false },
    region: { isRequiered: false },
    employerSite: { isRequiered: false },
    positionLevelId: { isRequiered: false },
    workersNumberId: { isRequiered: false },
    responsibilities: { isRequiered: false },
    isGovernmentWorker: { isRequiered: false }
  }),
  careerRequired: () => ({
    allowMultiple: false,
    startDate: { isRequiered: true },
    finishDate: { isRequiered: true },
    position: { isRequiered: true },
    organisation: { isRequiered: true },
    region: { isRequiered: true },
    employerSite: { isRequiered: true },
    positionLevelId: { isRequiered: true },
    workersNumberId: { isRequiered: true },
    responsibilities: { isRequiered: true },
    isGovernmentWorker: { isRequiered: true }
  })
}

interface Data {
  career: () => tTaskSettingsDataRequestCareer
  careerRequired: () => tTaskSettingsDataRequestCareer
}
