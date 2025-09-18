import * as crypto from 'crypto'
import base64url from 'base64url'

export function convertObjectToQueryParams(params: Record<string, unknown>): string {
  return Object.keys(params).map((key) => `${key}=${params[key]}`).join('&')
}

export function encodeBase64Uri(code_verifier: string): string {
  const base64 = crypto.createHash('sha256')
    .update(code_verifier)
    .digest('base64')
  return base64url.fromBase64(base64)
}
