import { APIRequestContext } from '@playwright/test'
import Examination from '@utils/api/services/examination/examination'

export interface ExaminationFixture {
  contextAdminApi: APIRequestContext
  examination: Examination
}
