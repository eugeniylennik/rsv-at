import { APIRequestContext, APIResponse } from '@playwright/test'

export class API {

  constructor(protected context: APIRequestContext) {}

  async get(
    endpoint: string,
    options: ApiRequestOptions = {}
  ): Promise<APIResponse> {
    const { queryParams, headers } = options
    const url = this.appendQueryParams(endpoint, queryParams)
    return this.context.get(url, { headers })
  }

  async post<T, D = any>(
    endpoint: string,
    data?: D,
    options: ApiRequestOptions = {}
  ): Promise<APIResponse> {
    const { headers } = options
    return this.context.post(endpoint, { data, headers })
  }

  async put<T, D = any>(
    endpoint: string,
    data?: D,
    options: ApiRequestOptions = {}
  ): Promise<APIResponse> {
    const { headers } = options
    return this.context.put(endpoint, { data, headers })
  }

  async delete(
    endpoint: string,
    options: ApiRequestOptions = {}
  ): Promise<APIResponse> {
    const { headers } = options
    return this.context.delete(endpoint, { headers })
  }

  private appendQueryParams(url: string, params?: Record<string, string | number | boolean>): string {
    if (!params) return url

    const queryString = Object.entries(params)
      .filter(([_, value]) => value !== undefined && value !== null)
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
      .join('&')

    return queryString ? `${url}${url.includes('?') ? '&' : '?'}${queryString}` : url
  }
}

export interface ApiRequestOptions {
  queryParams?: Record<string, string | number | boolean>
  headers?: Record<string, string>
}
