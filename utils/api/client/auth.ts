import { APIClient, Client } from '@utils/api/client/client'
import { APIRequestContext, APIResponse, Fixtures, test } from '@playwright/test'
import { getAuthAPIContext, getDefaultAPIContext } from '@utils/api/client/context'
import { tRegistration, tToken, tUserCredits } from '@utils/models/identity.types'
import { endpoints } from '@utils/consts/endpoints'
import { UsersFixture } from '@fixture/user.fixture'
import { egm, rsv_portal, TClientConfig } from '@utils/identity_clients'
import { convertObjectToQueryParams } from '@utils/encode'
import { StatusCodes } from '@utils/consts/codes'
import { convertObjectToString } from '@utils/helpers/fields'

const identity = endpoints.identity.base()

class AuthError extends Error {
  constructor(message: string, public readonly statusCode?: number) {
    super(message)
    this.name = 'AuthError'
  }
}

export class AuthAPIClient implements APIClient {
  private readonly REQUEST_TIMEOUT = 30000

  constructor(public context: APIRequestContext) {
  }

  private getLocationHeader(headers: Record<string, string>): string {
    const location = headers['location']
    if (!location) {
      throw new AuthError('Location header is missing in response')
    }
    return location
  }

  private validateResponse = async (resp: APIResponse, operation: string): Promise<APIResponse> => {
    if (!resp.ok() && resp.status() !== StatusCodes.redirect) {
      throw new AuthError(
        `Failed request to ${operation}. Status: ${resp.status()}, Error: ${await resp.text()}`,
        resp.status()
      )
    }
    return resp
  }

  getAuthTokenApi = async (user: tUserCredits): Promise<APIResponse> => {
    const client = egm
    if ((!user.Email && !user.Phone) || !user.Password) {
      throw new AuthError('Either email or phone and password must be provided.')
    }
    const resp = await this.sendRequestConnectAuthorized(client)

    const formResp = await this.sendRequestLogin(resp.url(), {
      ...(user.Email && user.Phone
        ? { Email: user.Email }
        : user.Email
          ? { Email: user.Email }
          : { Phone: String(user.Phone), IsPhone: 'True' }
      ),
      Password: String(user.Password)
    })
    let loc = this.getLocationHeader(formResp.headers())
    const callbackResp = await this.context.get(`${identity}${loc}`, { maxRedirects: 0 })
    loc = this.getLocationHeader(callbackResp.headers())
    await this.context.get(loc)
    const code = new URL(loc).searchParams.get('code')
    if (!code) {
      throw new AuthError('Failed to get authorization code')
    }
    const tokenFormData: Record<string, string> = {
      client_id: client.client_id,
      code: code,
      redirect_uri: client.redirect_uri,
      code_verifier: client.code_verifier || '',
      grant_type: 'authorization_code'
    }
    return await this.sendRequestToken(tokenFormData)
  }

  createNewUser = async (user: tRegistration): Promise<APIResponse> => {
    const client = rsv_portal
    const path = convertObjectToQueryParams(client as unknown as Record<string, unknown>)
    const code = process.env.CODE
    if (!code) {
      throw new AuthError('Environment variable CODE is missing. Please provide CODE in the .env file')
    }
    if ((!user.Email && !user.Phone) || !user.Password) {
      throw new AuthError('Email or Phone and Password are required for user registration')
    }

    return await test.step('Creating a new user', async () => {
      try {
        const form = this.createRegistrationForm(user, client, path)
        const resp = await this.sendRegistrationRequest(form, path)
        const loc = this.getLocationHeader(resp.headers())

        await this.context.get(`${identity}${loc}`)
        return await this.sendConfirmationRequest(loc, user, form.ReturnUrl)
      } catch (error) {
        console.error('Error during user creation:', error)
        throw error instanceof AuthError ? error : new AuthError(String(error))
      }
    })
  }

  private createRegistrationForm(user: tRegistration, client: TClientConfig, path: string): Record<string, string> {
    const form: Record<string, string> = Object.entries(user).reduce((acc, [key, value]) => {
      if (value != null) {
        acc[key] = String(value)
      }
      return acc
    }, {} as Record<string, string>)

    form.RedirectUrl = client.redirect_uri
    form.ReturnUrl = endpoints.identity.connect.callbackLocation(path)
    return form
  }

  private async sendRegistrationRequest(form: Record<string, string>, path: string): Promise<APIResponse> {
    const resp = await this.context.post(endpoints.identity.page.registration(path), {
      form,
      maxRedirects: 0,
      timeout: this.REQUEST_TIMEOUT
    })
    return this.validateResponse(resp, 'registration')
  }

  private async sendConfirmationRequest(
    loc: string,
    user: tRegistration,
    returnUrl: string
  ): Promise<APIResponse> {
    const confirmationResp = await this.context.post(`${identity}${loc}`, {
      form: {
        PhoneOrEmail: user.Email || user.Phone!,
        Email: user.Email || user.Phone!,
        ReturnUrl: returnUrl,
        Phone: user.Phone!,
        Code: process.env.CODE!
      },
      maxRedirects: 0,
      timeout: this.REQUEST_TIMEOUT
    })
    await this.validateResponse(confirmationResp, 'confirmation')
    return confirmationResp
  }

  getAuthToken = async (user: tUserCredits): Promise<string> => {
    const resp = await this.getAuthTokenApi(user)
    const token: tToken = await resp.json()
    return token.access_token
  }

  async sendRequestConnectAuthorized(client: TClientConfig): Promise<APIResponse> {
    return await test.step('Sending request to /connect/authorized', async () => {
      const resp = await this.context.get(endpoints.identity.connect.authorize(), {
        params: convertObjectToString(client)
      })
      if (!resp.ok() && resp.status() != StatusCodes.redirect) {
        throw new AuthError(`Failed request to /connect/authorize. Error - ${await resp.text()}`, resp.status())
      }
      return resp
    })
  }

  async sendRequestLogin(url: string, formDataUser: Record<string, string>): Promise<APIResponse> {
    return await test.step('Sending request to /Account/Login', async () => {
      const resp = await this.context.post(url, {
        form: formDataUser,
        maxRedirects: 0
      })
      if (!resp.ok() && resp.status() != StatusCodes.redirect) {
        throw new AuthError(`Failed request to /Account/Login. Error - ${await resp.text()}`, resp.status())
      }
      return resp
    })
  }

  async sendRequestConfirmation2fa(url: string, form2fa: Record<string, string>): Promise<APIResponse> {
    return await test.step('Sending request to /Account/LoginWith2Fa', async () => {
      const resp = await this.context.post(url, {
        form: form2fa,
        maxRedirects: 0
      })
      if (!resp.ok() && resp.status() != StatusCodes.redirect) {
        throw new AuthError(`Failed request to /Account/LoginWith2Fa. Error - ${await resp.text()}`, resp.status())
      }
      return resp
    })
  }

  async sendRequestToken(tokenFormData: Record<string, string>): Promise<APIResponse> {
    return await test.step('Sending request to /connect/token', async () => {
      const resp = await this.context.post(endpoints.identity.connect.token(), {
        form: tokenFormData,
        maxRedirects: 0
      })
      if (!resp.ok() && resp.status() != StatusCodes.redirect) {
        throw new AuthError(`Failed request to /connect/token. Error - ${await resp.text()}`, resp.status())
      }
      return resp
    })
  }
}

export const getAuthAPIClient = async (): Promise<AuthAPIClient> => {
  const defaultContext = await getDefaultAPIContext()
  return new AuthAPIClient(defaultContext)
}

export interface AuthFixture {
  contextApi: Client
}

export const authFixture: Fixtures<AuthFixture, UsersFixture> = {
  contextApi: async ({ admin }, use) => {
    const authContext = await getAuthAPIContext(admin)
    const client = new Client(authContext)
    await use(client)
  }
}
