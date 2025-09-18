import { APIRequestContext, APIResponse } from '@playwright/test'
import { APIClient } from '@utils/api/client/client'
import { endpoints } from '@utils/consts/endpoints'
import { tResponse } from '../profile/profile'
import { executeReq } from '@utils/api/base'
import { Competence } from '@utils/models/progress/competence'
import { getDefaultAPIContext } from '@utils/api/client/context'

export interface FilterOptions {
  type?: 'soft' | 'hard'
  isPublished?: 'all' | 'true' | 'false'
  [key: string]: string | undefined
}

const DEFAULT_FILTER: FilterOptions = {
  type: 'soft',
  isPublished: 'all'
}

export const matchesCompetenceName = (competence: Competence, name: string): boolean => {
  const competenceName = competence.name.toLowerCase()
  const searchName = name.toLowerCase()
  return competenceName === searchName || competenceName.includes(searchName)
}

export default class Progress implements APIClient {
  constructor(public context: APIRequestContext) {}

  async getCompetences(filter: FilterOptions = DEFAULT_FILTER): Promise<tResponse<Competence[]>> {
    const params = Object.entries(filter).reduce((acc, [key, value]) => {
      if (value !== undefined) {
        acc[`filter[${key}]`] = value
      }
      return acc
    }, {} as Record<string, string>)
    const action = (): Promise<APIResponse> => this.context.get(
      endpoints.progress.competence.base(),
      { params }
    )
    return executeReq<tResponse<Competence[]>>('Getting competences', action)
  }

  async getCompetenceByName(name: string): Promise<Competence | null> {
    const response = await this.getCompetences()
    if (!response.data) {
      return null
    }
    return response.data.find(comp => matchesCompetenceName(comp, name)) || null
  }

  async getCompetencesByNames(...names: string[]): Promise<Competence[]> {
    const response = await this.getCompetences()
    if (!response.data) {
      return []
    }
    return response.data.filter(comp =>
      names.some(name => matchesCompetenceName(comp, name))
    )
  }
}

export async function getCompetences(filter: FilterOptions = DEFAULT_FILTER): Promise<tResponse<Competence[]>> {
  const context = await getDefaultAPIContext()
  const progress = new Progress(context)
  return progress.getCompetences(filter)
}

export async function getCompetenceByName(name: string): Promise<Competence | null> {
  const context = await getDefaultAPIContext()
  const progress = new Progress(context)
  return progress.getCompetenceByName(name)
}

export async function getCompetencesByNames(...names: string[]): Promise<Competence[]> {
  const context = await getDefaultAPIContext()
  const progress = new Progress(context)
  return progress.getCompetencesByNames(...names)
}

export function getCompetenceId(competences: Competence[], name: string): number {
  const competence = competences.find(comp => matchesCompetenceName(comp, name))

  if (!competence) {
    throw new Error(`Competence with name "${name}" not found`)
  }

  return competence.id
}
