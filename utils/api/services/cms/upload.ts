import { APIRequestContext } from '@playwright/test';
import { APIClient } from '@utils/api/client/client';
import { endpoints } from '@utils/consts/endpoints';
import { uploadFileWithFormData } from '@utils/helpers/file/upload';
import { tResponse } from '../profile/profile';

export class Upload implements APIClient {
  constructor(public context: APIRequestContext) {}

  async upload(filePath?: string): Promise<tResponse<UploadResponse>> {
    const result = await uploadFileWithFormData(
      this.context,
      endpoints.cms.upload(),
      {
        filePath: filePath || './tmp/logo.png',
        fileFieldName: 'file'
      }
    )
    return await result.json() as tResponse<UploadResponse>
  }
}

export interface UploadResponse {
  fileName: string
  fileNameResized: string
}
