import { tReviewCreate, tReviewScore } from '@utils/models/examination/review'
import { Helpers } from '@utils/helpers/helpers'

const { dateStart, dateEnd } = Helpers.generateDates('activity')

export const ReviewBuilderReq = {
  defaultReviewScorePoint: (data?: tReviewScore): Partial<tReviewScore> => ({
    scoreType: 1,
    minScore: data?.minScore ?? '1',
    maxScore: data?.maxScore ?? '10',
    name: data?.name ?? `Score_AUTO_${dateStart}`
  }),
  review: (data?: tReviewCreate): tReviewCreate => {
    const {
      activityId,
      activityType = 'task',
      name = `Review_AUTO_${dateStart}`,
      isAnonymous = false,
      startAt = dateStart,
      endAt = dateEnd,
      reviewHours = 1,
      usersFilter = null
    } = data || {}

    return {
      activityId,
      activityType,
      name,
      isAnonymous,
      startAt,
      endAt,
      reviewHours,
      usersFilter
    }
  }
} satisfies {
  defaultReviewScorePoint: (_?: tReviewScore) => Partial<tReviewScore>
  review: (_?: tReviewCreate) => tReviewCreate
}
