export interface tReview {
  activityId: string
  activityType: tActivityType
  createdAt: string
  endAt: string
  expertCount: number
  hint: null
  id: number
  isAnonymous: boolean
  name: string
  reviewHours: number
  reviewScores: Partial<tReviewScore>[]
  startAt: string
  updatedAt: string
  usersFilter: null
}

export type tReviewCreate = Partial<tReview>

export interface tReviewScore {
  criterias: Partial<tReviewCriterias>[]
  id: number
  maxScore: string
  minScore: string
  name: string
  relations: Partial<tReviewRelations>[]
  scoreType: number
}

export interface tReviewCriterias {
  id: number
  name: string
  scores: number[]
  weight: number
}

export interface tReviewRelations {
  id: number
  name: string
}

type tActivityType =
  | 'task'
  | 'survey'
  | 'test'
