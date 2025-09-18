import { NominationRequest } from '@utils/models/competition/nomination'
import { Helpers } from '@utils/helpers/helpers'

export const NominationBuilderReq = {
  nomination: (data: NominationRequest = {}): NominationRequest => ({
    name: data.name ?? `Nomination_AUTO_${Helpers.getDateNowISO()}`,
    description: data.description ?? '<p>Description</p>',
    ...Object.entries({
      availableReferralProgram: data.availableReferralProgram ?? true,
      isByInvitation: data.isByInvitation,
      isRating: data.isRating,
      isTeamwork: data.isTeamwork,
      projectId: data.projectId,
      ratingCount: data.ratingCount,
      referralReward: data.referralReward ?? 20,
      teamMaxSize: data.teamMaxSize,
      teamMinSize: data.teamMinSize,
      adminName: data.adminName
    }).reduce((acc, [key, value]) =>
      value !== undefined ? { ...acc, [key]: value } : acc,
      {} as NominationRequest)
  }),
  nominations: (data: NominationRequest = {}, count: number): NominationRequest[] => {
    return Array.from({ length: count }, () => NominationBuilderReq.nomination(data))
  }
}
