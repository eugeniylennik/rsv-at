import { APIClient } from '@utils/api/client/client'
import { APIRequestContext, APIResponse, expect } from '@playwright/test'
import { endpoints } from '@utils/consts/endpoints'
import { ParticipantNominationList, tStartNomination } from '@utils/models/competition/participant'
import { executeReq } from '@utils/api/base'

export class Participant implements APIClient {

  constructor(public context: APIRequestContext) {
  }

  async startNominationAsParticipant(nominationIds: string[]): Promise<tStartNomination> {
    const action = (): Promise<APIResponse> => this.context.post(endpoints.competition.participant.start(), {
      data: nominationIds
    })
    return executeReq<tStartNomination>('Starting nomination as participant', action, {
      validateInput: () => {
        if (!Array.isArray(nominationIds) || nominationIds.length === 0) {
          throw new Error('At least one nomination ID is required to start nomination')
        }
      }
    })
  }

  async getNominationParticipants(filter?: FilterNominationParticipant): Promise<ParticipantNominationList> {
    const query = new URLSearchParams()
    if (filter?.nominationId) {
      query.append('nominationId', filter.nominationId)
    }
    if (filter?.userId) {
      query.append('userId', filter.userId)
    }
    const action = (): Promise<APIResponse> => this.context.get(
      `${endpoints.competition.participant.base()}?${query.toString()}`
    )
    return executeReq<ParticipantNominationList>('Get list participants of nomination', action, {
      retryCount: 3,
      retryDelay: 3000,
      validateResponse: (response: ParticipantNominationList) => {
        expect(response.participants?.length).toBeGreaterThan(0)
      }
    })
  }
}

interface FilterNominationParticipant {
  nominationId?: string
  userId?: string
}
