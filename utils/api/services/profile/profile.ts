import { APIClient } from '@utils/api/client/client'
import { APIRequestContext, APIResponse } from '@playwright/test'
import { endpoints } from '@utils/consts/endpoints'
import { tRoles } from '@utils/models/identity.types'
import { tUser, tUserResp } from '@utils/models/profile/user'
import Education from '@utils/api/services/profile/education'
import Career from '@utils/api/services/profile/career'
import Docs from '@utils/api/services/profile/docs'
import File from '@utils/api/services/profile/file'
import { executeReq } from '@utils/api/base'

export class Profile implements APIClient {

  education: Education
  career: Career
  docs: Docs
  file: File

  constructor(public context: APIRequestContext) {
    this.education = new Education(context)
    this.career = new Career(context)
    this.docs = new Docs(context)
    this.file = new File(context)
  }

  async getUserProfileById(userId?: number): Promise<tUserResp> {
    if (!userId) {
      throw new Error('UserId is undefined')
    }
    const action = (): Promise<APIResponse> => this.context.get(endpoints.profile.user.userId(userId))
    return executeReq<tUserResp>(`Getting user profile userId=${userId}`, action)
  }

  async markAsDeleted(userId: number): Promise<APIResponse> {
    const action = (): Promise<APIResponse> => this.context.post(endpoints.profile.user.markAsDeleted(), {
      data: { userId: userId }
    })
    return executeReq<APIResponse>(`Mark as deleted user profile userId=${userId}`, action)
  }

  async deletePersonalData(userIds: number[], markDelete = true): Promise<tResponse<[]>> {
    if (markDelete) {
      for (const userId of userIds) {
        await this.markAsDeleted(userId)
      }
    }
    const action = (): Promise<APIResponse> => this.context.post(endpoints.profile.user.deletePersonalData(), {
      data: { ids: userIds }
    })
    return executeReq<tResponse<[]>>(`Deleting personal user profile userIds=${userIds}`, action)
  }

  async updateUserRoles(userId: number, roles: tRoles[]): Promise<APIResponse> {
    const action = (): Promise<APIResponse> => this.context.post(endpoints.profile.user.update(), {
      data: {
        user_id: userId,
        roles: roles
      }
    })
    return executeReq<APIResponse>(`Updating user roles for userId=${userId}`, action)
  }

  async updateUserProfile(user: tUser): Promise<APIResponse> {
    const action = (): Promise<APIResponse> => this.context.post(endpoints.profile.user.update(), {
      data: transformUserId(user)
    })
    return executeReq<APIResponse>(`Updating user profile for userId=${user.userId}`, action)
  }

  async getUserIdByFilter(emailOrPhone?: string, isDraft = false): Promise<number> {
    const action = (): Promise<APIResponse> => this.context.post(endpoints.profile.user.filter(), {
      data: {
        fields: ['userId'],
        filters: [
          { name: 'draft', value: isDraft },
          { name: 'emailOrTel', value: emailOrPhone },
          { name: 'showDeleted', value: true }
        ]
      }
    })
    return executeReq<tResponse<{ users: tUser[] }>>('Getting user data using filter method', action, {
      validateInput: () => {
        if (!emailOrPhone) {
          throw new Error('Email or Phone is undefined')
        }
      },
      validateResponse: (response) => {
        if (response.data.users.length === 0) {
          throw new Error('Users not found')
        }
      }
    }).then(response => response.data.users[0].userId!)
  }

  async updateUserInfoProfile(user: tUser): Promise<void> {
    const action = (): Promise<APIResponse> => this.context.post(endpoints.profile.user.updateUserInfo(), {
      data: user
    })
    return executeReq<void>('Updating user info profile', action)
  }
}

function transformUserId(user: tUser): Omit<tUser, 'userId'> & { user_id: number } {
  const { userId, ...rest } = user
  return {
    user_id: userId!,
    ...rest
  }
}

export interface tResponse<T> {
  status: string
  message: string
  data: T
}
