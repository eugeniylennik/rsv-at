import { Client } from '@utils/api/client/client'
import { APIRequestContext, APIResponse } from '@playwright/test'
import { executeReq } from '@utils/api/base';
import { endpoints } from '@utils/consts/endpoints';
import { PublicationRequest, PublicationResponse } from '@utils/models/competition/publication';

export default class Publication extends Client {

  constructor(public context: APIRequestContext) {
    super(context)
  }

  async createPublication(data: PublicationRequest): Promise<PublicationResponse> {
    const action = (): Promise<APIResponse> => this.post(
      endpoints.competition.publication.base(),
      data
    )
    return executeReq<PublicationResponse>('Creating publication', action)
  }

  async deletePublication(id: string): Promise<PublicationResponse> {
    const action = (): Promise<APIResponse> => this.delete(endpoints.competition.publication.id(id))
    return executeReq<PublicationResponse>('Deleting publication', action)
  }
}
