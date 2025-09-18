import * as fs from 'node:fs'
import path from 'path'
import { APIRequestContext, APIResponse } from '@playwright/test'
import FormData from 'form-data'

export async function uploadFileWithFormData(
  context: APIRequestContext,
  url: string,
  options: UploadFileOptions,
  queryParams?: URLSearchParams
): Promise<APIResponse> {
  const {
    filePath,
    fileFieldName = 'file',
    filename: customFilename,
    contentType: customContentType,
    additionalFormFields,
    headers: customHeaders
  } = options

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`)
  }

  const filename = customFilename || path.basename(filePath)
  const contentType = customContentType || getContentTypeByExtension(filename)
  const fileBuffer = fs.readFileSync(filePath)

  const formData = new FormData()
  formData.append(fileFieldName, fileBuffer, { filename, contentType })

  if (additionalFormFields) {
    Object.entries(additionalFormFields).forEach(([key, value]) => {
      formData.append(key, String(value))
    })
  }

  url = queryParams ? `${url}?${queryParams}` : url

  const headers = {
    ...formData.getHeaders(),
    ...customHeaders
  }

  return await context.post(url, {
    headers,
    data: formData.getBuffer()
  })
}

export function getContentTypeByExtension(filename: string): string {
  const extension = path.extname(filename).toLowerCase()
  const contentTypes: Record<string, string> = {
    '.csv': 'text/csv',
    '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    '.xls': 'application/vnd.ms-excel',
    '.pdf': 'application/pdf',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.txt': 'text/plain',
    '.json': 'application/json',
    '.xml': 'application/xml'
  }

  return contentTypes[extension] || 'application/octet-stream'
}

export interface UploadFileOptions {
  filePath: string
  fileFieldName?: string
  contentType?: string
  filename?: string
  additionalFormFields?: Record<string, string | boolean | number>
  headers?: Record<string, string>
}
