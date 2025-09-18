import { tTaskSettingsDataRequestEducation } from '@utils/models/competition/task'

export const TaskDataEducationSettings: Data = {
  education: () => ({
    withoutEducation: false,
    schoolEducation: {
      allowMultiple: false,
      educationLevelId: { isRequiered: false },
      institutionName: { isRequiered: false },
      startDate: { isRequiered: false },
      finishDate: { isRequiered: false },
      city: { isRequiered: false },
      classroom: { isRequiered: false },
      supportingDoc: { isRequiered: false }
    },
    higherEducation: {
      allowMultiple: false,
      allowNotUniversityFromCatalog: false,
      allowNotFromSpecialityCatalog: false,
      educationLevelId: { isRequiered: false },
      institutionId: { isRequiered: false },
      startDate: { isRequiered: false },
      finishDate: { isRequiered: false },
      city: { isRequiered: false },
      course: { isRequiered: false },
      faculty: { isRequiered: false },
      educationFormId: { isRequiered: false },
      educationalProgram: { isRequiered: false },
      specialityId: { isRequiered: false },
      skill: { isRequiered: false },
      academicDegreeId: { isRequiered: false },
      supportingDoc: { isRequiered: false }
    }
  })
}

interface Data {
  education: () => tTaskSettingsDataRequestEducation
}
