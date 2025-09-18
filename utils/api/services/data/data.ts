import { APIClient } from '@utils/api/client/client'
import { APIRequestContext, APIResponse } from '@playwright/test'
import { endpoints } from '@utils/consts/endpoints'
import { getDefaultAPIContext } from '@utils/api/client/context'
import { executeReq } from '@utils/api/base'

export class Data implements APIClient {

  constructor(public context: APIRequestContext) {
  }

  async getCatalog(type: tCatalogs): Promise<tDataResp> {
    const action = (): Promise<APIResponse> => this.context.get(endpoints.data.catalog.get(type))
    return executeReq<tDataResp>(`Getting catalog with type - ${type}`, action)
  }

  async getCatalogs(type: tCatalogs[]): Promise<Map<string, tCatalog[]>> {
    const catalogs = new Map<string, tCatalog[]>
    for (const t of type) {
      const catalog = await this.getCatalog(t)
      catalogs.set(t, catalog.data)
    }
    return catalogs
  }

  async search(type: tCatalogs, value: string): Promise<tDataResp> {
    const action = (): Promise<APIResponse> => this.context.get(endpoints.data.catalog.search(type), {
      params: { q: value }
    })
    return executeReq<tDataResp>(`Searching catalog with type - ${type}`, action)
  }

  async getIdFromSearch(type: tCatalogs, value: string): Promise<tCatalog> {
    const data = await this.search(type, value)
    return data.data[0]
  }
}

export const getIdFromCatalog = (catalog: tCatalog[] | undefined, field: string): number => {
  const item = catalog?.find(item => item.field_value === field || item.field_name === field)
  if (!item) {
    throw new Error(`Field value '${field}' not exist in catalog - ${catalog}`)
  }
  return item.id
}

export const getCatalog = (catalog: tCatalog[] | undefined, field: string): tCatalog => {
  const item = catalog?.find(item => item.field_value === field || item.field_name === field)
  if (!item) {
    throw new Error(`Field value '${field}' not exist in catalog - ${catalog}`)
  }
  return item
}

export const getCatalogs = async (type: tCatalogs[]): Promise<Map<string, tCatalog[]>> => {
  const context = await getDefaultAPIContext()
  const data = new Data(context)
  const catalogs = new Map<string, tCatalog[]>
  for (const t of type) {
    const catalog = await data.getCatalog(t)
    catalogs.set(t, catalog.data)
  }
  return catalogs
}

interface tDataResp {
  data: tCatalog[]
}

export interface tCatalog {
  type: string
  is_deleted: boolean
  meta: object
  id: number
  field_name: string
  field_value: string
  sort_order: number
}

export type tCatalogs =
  | 'spk_project_type'
  | 'projects_thematic_directions'
  | 'stage_history'
  | 'user_status'
  | 'key_skills'
  | 'job_status'
  | 'industries'
  | 'interests'
  | 'education_level'
  | 'form_of_study'
  | 'academic_degree'
  | 'educational_institutions'
  | 'education_specialities'
  | 'position_level'
  | 'workers_number'
  | 'docs'
  | 'marital_status'
  | 'languages'
  | 'level_language'
  | 'centres_competition'
  | 'possibility'
  | 'project_season_age'
  | 'course_areas'
