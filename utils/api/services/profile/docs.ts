import { APIClient } from '@utils/api/client/client'
import { APIRequestContext, APIResponse } from '@playwright/test'
import { endpoints } from '@utils/consts/endpoints'
import { tDocs, tDocType } from '@utils/models/profile/docs'
import { Data } from '@utils/api/services/data/data'
import { tResponse } from '@utils/api/services/profile/profile'
import { executeReq } from '@utils/api/base'

export default class Docs implements APIClient {

  constructor(public context: APIRequestContext) {
  }

  async createDocs(docs: tDocs, type: tDocType): Promise<void> {
    const catalog = await new Data(this.context).getCatalog('docs')
    const doc = catalog.data.find(item => item.field_name === type)
    if (!doc) {
      throw new Error('Document is undefined')
    }
    Object.assign(docs, { foreignDocTypeId: doc.id })

    const action = (): Promise<APIResponse> => this.context.post(endpoints.profile.docs.create(), {
      data: docs
    })
    return executeReq<void>('Create user docs', action)
  }

  async getUserDocs(userId?: number): Promise<tResponse<{ docs: tDocs[] }>> {
    if (!userId) {
      throw new Error('UserId is undefined')
    }
    const action = (): Promise<APIResponse> => this.context.get(endpoints.profile.docs.getById(userId))
    return executeReq<tResponse<{ docs: tDocs[] }>>('Getting user docs', action)
  }

  async getUserDoc(userId?: number, foreignDocTypeId?: number): Promise<tDocs> {
    const resp = await this.getUserDocs(userId)
    const doc = resp.data.docs.find(i => i.foreignDocTypeId == foreignDocTypeId)
    if (!doc) {
      throw new Error('Docs is undefined')
    }
    return doc
  }
}
