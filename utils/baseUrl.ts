export function getBaseUrl(service?: tServices): string {
  const { ENV: env, PORT: port, LOCAL: isLocal } = process.env

  if (isLocal === 'true') {
    if (!port) {
      throw new Error('PORT variable in .env is not set')
    }
    return `http://localhost:${port}`
  }

  if (!env) {
    throw new Error('ENV variable in .env is not set')
  }

  const domain = `rsv-${env}.bizml.ru`
  return `https://${service ? `${service}.` : ''}${domain}`
}

export const enum Service {
  Identity = 'identity',
  Profile = 'profile',
  Projects2 = 'projects2',
  Data = 'data',
  Project = 'project',
  Dadata = 'dadata',
  Examination = 'examination',
  ApiTesting = 'api.testing',
  Invite = 'invite',
  Progress = 'progress',
  Cms = 'cms'
}

export type tServices = `${Service}`
