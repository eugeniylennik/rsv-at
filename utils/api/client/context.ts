import { APIRequestContext, Page, request } from '@playwright/test'
import { tRegistration, tUserCredits } from '@utils/models/identity.types'
import { getAuthAPIClient } from '@utils/api/client/auth'
import { egm, rsv_portal } from '@utils/identity_clients'
import { endpoints } from '@utils/consts/endpoints'
import { convertObjectToQueryParams } from '@utils/encode'
import { UserBody } from '@utils/api/bodies/identity/user'
import { StatusCodes } from '@utils/consts/codes'
import { convertObjectToString } from '@utils/helpers/fields'

const identity = endpoints.identity.base()

export const getDefaultAPIContext = async (): Promise<APIRequestContext> => {
  return await request.newContext()
}

const BASE_HEADERS: Record<string, string> = {
  accept: '*/*',
  'Content-Type': 'application/json'
} as const

export const getAuthAPIContext = async (user: tUserCredits): Promise<APIRequestContext> => {
  if (!user) throw new Error('Provide "user"')

  const authClient = await getAuthAPIClient()
  const token = await authClient.getAuthToken(user)

  return await request.newContext({
    extraHTTPHeaders: {
      ...BASE_HEADERS,
      Authorization: `Bearer ${token}`
    }
  })
}

export const getAuthWEBContext = async (page: Page, user: tUserCredits): Promise<string> => {
  const resp = await page.request.get(endpoints.identity.connect.authorize(), {
    params: convertObjectToString(rsv_portal)
  })

  const formResp = await page.request.post(resp.url(), {
    form: {
      Email: user.Email ?? '',
      Phone: user.Phone ?? '',
      Password: user.Password ?? ''
    },
    maxRedirects: 0
  })

  const location = formResp.headers()['location']
  if (!location) throw new Error('Location header is missing in the response')

  const callbackResp = await page.request.get(`${identity}${location}`, { maxRedirects: 0 })
  return callbackResp.headers()['location'] ?? ''
}

export const getAuthContextNewUser = async (page: Page, u?: tRegistration | null): Promise<{
  page: Page,
  context: APIRequestContext
}> => {
  const code = process.env.CODE
  if (!code) {
    throw new Error('Environment variable CODE is missing. Please provide CODE in the .env file.')
  }

  const client = egm
  const path = convertObjectToQueryParams(client as unknown as Record<string, unknown>)
  const user = u ?? UserBody.user(true)

  const form = {
    ...Object.fromEntries(
      Object.entries(user)
        .filter(([_, value]) => value != null)
        .map(([key, value]) => [key, String(value)])
    ),
    RedirectUrl: client.redirect_uri,
    ReturnUrl: endpoints.identity.connect.callbackLocation(path)
  }

  const resp = await page.request.post(endpoints.identity.page.registration(path), {
    form,
    maxRedirects: 0
  })

  if (resp.status() !== StatusCodes.redirect) {
    throw new Error(`User registration failed. Status: ${resp.status()}, Error: ${await resp.text()}`)
  }

  const loc = resp.headers()['location']
  if (!loc) throw new Error('Location header is missing in the registration response.')

  await page.request.get(`${identity}${loc}`)

  const callback = await page.request.post(`${identity}${loc}`, {
    form: {
      PhoneOrEmail: user.Email || user.Phone!,
      Email: user.Email || user.Phone!,
      ReturnUrl: form.ReturnUrl,
      Phone: user.Phone!,
      Code: process.env.CODE!
    },
    maxRedirects: 0
  })

  if (callback.status() !== StatusCodes.redirect) {
    throw new Error(`User confirmation failed. Status: ${callback.status()}, Error: ${await callback.text()}`)
  }

  await page.request.get(`${identity}${callback.headers()['location']}`, { maxRedirects: 0 })

  const context = await getAuthAPIContext({
    Email: user.Email,
    Phone: user.Phone,
    Password: user.Password
  })

  return { page, context }
}
