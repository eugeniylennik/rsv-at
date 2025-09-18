import { tStageCreate } from '@utils/models/competition/stage'
import { getCatalogs, getIdFromCatalog, tCatalog } from '@utils/api/services/data/data'
import { CATALOGS } from '@fixture/data.fixture'
import { Helpers } from '@utils/helpers/helpers'

const { dateStart, dateEnd } = Helpers.generateDates('stage')

export const StageBuilderReq = {
  catalogs: async (): Promise<Map<string, tCatalog[]>> => {
    return getCatalogs([CATALOGS.STAGE_HISTORY])
  },
  stage: async (data?: tStageCreate): Promise<tStageCreate> => {
    const catalogs = await StageBuilderReq.catalogs()
    const defaultStage: tStageCreate = {
      name: 'Stage_AUTO_' + dateStart,
      dateStart,
      dateEnd,
      participantStatus: getIdFromCatalog(catalogs.get(CATALOGS.STAGE_HISTORY)!, 'party'),
      autoPass: false,
      isDatesHidden: false,
      isStageWithEducation: false,
      isStageWithOneTask: false,
      isTeamwork: false
    }
    const stage = { ...defaultStage, ...data }
    return Object.fromEntries(
      Object.entries(stage).filter(([_, value]) => value !== undefined)
    ) as tStageCreate
  }
} satisfies {
  catalogs: () => Promise<Map<string, tCatalog[]>>
  stage: (_?: tStageCreate) => Promise<tStageCreate>
}
