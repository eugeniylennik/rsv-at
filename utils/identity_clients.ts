import { getBaseUrl } from './baseUrl'
import { Helpers } from '@utils/helpers'

const url = getBaseUrl()

export interface TClientConfig {
  client_id: TClientIds
  redirect_uri: string
  response_type?: string
  scope?: string
  state?: string
  code_challenge?: string
  code_challenge_method?: string
  response_mode?: string
  code_verifier?: string
}

export type TClientIds = 'rsv-web' | 'rsv-portal' | 'rsv-project' | 'egm'

export function identity_clients(params?: TClientConfig): TClientConfig {
  const code_verifier = Helpers.generateCodeVerifier()
  return {
    client_id: params?.client_id ?? 'rsv-web',
    redirect_uri: params?.redirect_uri ?? `${url}/account/oauth`,
    response_type: params?.response_type ?? 'code',
    scope: params?.scope ?? 'openid profile',
    state: params?.state ?? 'abc',
    code_challenge: params?.code_challenge ?? Helpers.challengeFromVerifier(code_verifier),
    code_challenge_method: params?.code_challenge_method ?? 'S256',
    response_mode: params?.response_mode ?? 'query',
    code_verifier: code_verifier
  }
}

export const rsv_portal: TClientConfig = identity_clients({
  client_id: 'rsv-portal',
  redirect_uri: `${url}/web-callback.html`
})

export const rsv_web: TClientConfig = identity_clients({
  client_id: 'rsv-web',
  redirect_uri: `${url}/account/oauth`
})

export const rsv_project: TClientConfig = identity_clients({
  client_id: 'rsv-project',
  redirect_uri: `${getBaseUrl('project')}/oidc-callback.html`
})

export const egm: TClientConfig = identity_clients({
  client_id: 'egm',
  redirect_uri: 'https://egm.fondsmena.ru/ru/accounts/rsv/login/callback/',
})
