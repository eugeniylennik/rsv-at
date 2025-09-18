export interface Competence {
  id: number
  clusterId: number
  name: string
  description: string
  value: string
  isPublish: boolean
  typeId: number
  logo: number
  indicators: Indicator[]
  tags: string[]
  testMaxScore: number
  maxScoreBasicLevel: number
  maxScoreIntermediateLevel: number
  maxScoreAdvancedLevel: number
  minScoreBasicLevel: number
  minScoreIntermediateLevel: number
  minScoreAdvancedLevel: number
}

interface Indicator {
  id: number
  name: string
  value: string
  deleted: boolean
}
