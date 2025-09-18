import { tTaskCreate } from '@utils/models/competition/task'
import { removeUndefinedAndEmptyFields } from '@utils/helpers/fields'
import { Helpers } from '@utils/helpers/helpers'

export const TaskBuilderReq: Data = {
  task: (data?: tTaskCreate) => {
    const task = {
      name: data?.name ?? 'Task_AUTO_Data',
      dateStart: data?.dateStart ?? dateStart,
      dateEnd: data?.dateEnd ?? dateEnd,
      buttonText: data?.buttonText ?? 'Start',
      description: data?.description ?? 'Description',
      taskSettings: {
        type: data?.taskSettings?.type ?? 1,
        visibleComments: data?.taskSettings?.visibleComments ?? false,
        isCheckable: data?.taskSettings?.isCheckable ?? false,
        visibleScore: data?.taskSettings?.visibleScore ?? false,
        visibleCriteria: data?.taskSettings?.visibleCriteria ?? false,
        main: data?.taskSettings?.main,
        contacts: data?.taskSettings?.contacts,
        education: data?.taskSettings?.education,
        career: data?.taskSettings?.career,
        documents: {
          passport: data?.taskSettings?.documents?.passport,
          birthCertificate: data?.taskSettings?.documents?.birthCertificate,
          foreignPassport: data?.taskSettings?.documents?.foreignPassport,
          identityDocument: data?.taskSettings?.documents?.identityDocument,
          inn: data?.taskSettings?.documents?.inn,
          residence: data?.taskSettings?.documents?.residence,
          snils: data?.taskSettings?.documents?.snils,
          workPermit: data?.taskSettings?.documents?.workPermit
        },
        other: data?.taskSettings?.other,
        additionally: data?.taskSettings?.additionally
      },
      scoresQuantity: data?.scoresQuantity ?? 0,
      scoresExcluded: data?.scoresExcluded ?? true,
      stageId: data?.stageId,
      x: data?.x ?? 0,
      y: data?.y ?? 0
    }
    return removeUndefinedAndEmptyFields(task) as tTaskCreate
  }
}

interface Data {
  task: (_?: tTaskCreate) => tTaskCreate
}

const { dateStart, dateEnd } = Helpers.generateDates('task')
