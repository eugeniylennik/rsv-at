import { ProjectResponse } from '@utils/models/competition/project'

export interface PublicationResponse {
  id: string
  name: string
  createdAt: string
  createdBy: number
  updatedBy: number
  title: string
  description: string
  target_audience: string
  preview: string
  big_image: string
  hash_tags: string[]
  possibilities: number[]
  ages: number[]
  thematic_direction: number[]
  text: string
  show_participant_count: boolean
  site_link: string
  is_draft: boolean
  project: ProjectResponse
  is_deleted: boolean
  registration_is_open: boolean
  quantity: number
  project_type: number
  registration_date_start: string
  registration_date_end: string
  implementation_type: number
  sort_order: number
  social_networks_info: SocialNetworksInfo
  template: string
  is_url_access: boolean
  foreign_competence_ids: number[]
  foreign_course_area_ids: number[]
  drugoe_delo: boolean
  about_project: ProjectItem[]
  for_whom: ProjectItem[]
  experts: ProjectItem[]
  how_to_participate: ParticipationStep[]
  success_stories: SuccessStory[]
}

export interface ProjectItem {
  id: string
  image: string
  title: string
  description: string
  additional: string
}

export interface ParticipationStep {
  id: string
  text: string
}

export interface SuccessStory {
  id: string
  successStoryId: number
}

export interface PublicationRequest {
  name?: string
  title: string
  description?: string
  target_audience?: string
  preview?: string
  big_image?: string
  hash_tags?: string[]
  possibilities?: number[]
  ages?: number[]
  thematic_direction?: number[]
  text?: string
  show_participant_count: boolean
  site_link?: string
  is_draft: boolean
  project_id?: string
  quantity?: number
  project_type?: number
  registration_date_start?: string
  registration_date_end?: string
  implementation_type: number
  social_networks_info?: SocialNetworksInfo
  template?: string
  is_url_access: boolean
  foreign_competence_ids?: number[]
  foreign_course_area_ids?: number[]
}

export interface SocialNetworksInfo {
  telegram?: string
  vk?: string
  zen?: string
  ok?: string
  tikTok?: string
  youTube?: string
  rutube?: string
  yappy?: string
  tenchat?: string
}
