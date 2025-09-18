import { APIClient } from '@utils/api/client/client'
import { APIRequestContext, APIResponse, expect } from '@playwright/test'
import { uploadFileWithFormData, UploadFileOptions } from '../../../helpers/file/upload'
import { endpoints } from '@utils/consts/endpoints'
import { executeReq } from '@utils/api/base'

export default class Invite implements APIClient {

  constructor(public context: APIRequestContext) {
  }

  async upload(options: Upload): Promise<tInvite> {
    const {
      nominationId,
      updateDrafts = false,
      updateUsers = false,
      addDraftsToNomination = true,
      addUsersToNomination = true
    } = options

    const queryParams = new URLSearchParams({
      nominationId,
      updateDrafts: String(updateDrafts),
      updateUsers: String(updateUsers),
      addDraftsToNomination: String(addDraftsToNomination),
      addUsersToNomination: String(addUsersToNomination)
    })

    const resp = await uploadFileWithFormData(
      this.context,
      endpoints.invite.upload(),
      {
        filePath: './tmp/draft_users_template.csv',
        fileFieldName: 'csvFile'
      },
      queryParams
    )

    const id = (await resp.json()).id
    const action = (): Promise<APIResponse> => this.context.get(endpoints.invite.id(id))

    return executeReq<tInvite>('Getting status inviting', action, {
      retryCount: 3,
      retryDelay: 3000,
      validateResponse: (resp) => {
        expect(resp.parsingStatus).toBe(3)
        expect(resp.statistics.usersStatistics.completedPercent).toBe(100)
        expect(resp.statistics.nominationStatistics.completedSpk2Percent).toBe(100)
      }
    })
  }
}

interface Upload {
  nominationId: string
  updateDrafts?: boolean
  updateUsers?: boolean
  addDraftsToNomination?: boolean
  addUsersToNomination?: boolean
}

interface tInvite {
  uuid: string
  createdBy: number
  createdAt: string
  filename: string
  quotaId: number
  updateDrafts: boolean
  updateUsers: boolean
  addDraftToNomination: boolean
  addUserToNomination: boolean
  parsingStatus: number
  statistics: {
    total: number
    usersStatistics: UsersStatistics
    nominationStatistics: NominationStatistics
  }
}

interface UsersStatistics {
  completedPercent: number
  validationErrors: number
  draftsCreated: number
  draftsDuplicate: number
  usersDuplicate: number
  draftsUpdated: number
  usersUpdated: number
  moreThenOneAccount: number
}

interface NominationStatistics {
  total: number
  addedToNomination: number
  errorAddingToNomination: number
  uersUpdated: number
  emailSent: number
  spk2Failed: number
  addedToSpk2Nomination: number
  queuedToSpk2Nomination: number
  spk2Total: number
  completedSpk2Percent: number
}
