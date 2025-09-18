import { tTaskSettingsDataRequestContacts } from '@utils/models/competition/task'

export const TaskDataContactsSettings: Data = {
  contacts: () => ({
    placeOfBirth: { isRequiered: false },
    regAddress: { isRequiered: false },
    phone: { isRequiered: false },
    telegram: { isRequiered: false },
    vk: { isRequiered: false },
    zen: { isRequiered: false },
    ok: { isRequiered: false },
    tikTok: { isRequiered: false },
    email: { isRequiered: false },
    youTube: { isRequiered: false },
    rutube: { isRequiered: false },
    yappy: { isRequiered: false },
    tenchat: { isRequiered: false }
  }),
  contactsRequired: () => ({
    placeOfBirth: { isRequiered: true },
    regAddress: { isRequiered: true },
    phone: { isRequiered: true },
    telegram: { isRequiered: true },
    vk: { isRequiered: true },
    zen: { isRequiered: true },
    ok: { isRequiered: true },
    tikTok: { isRequiered: true },
    email: { isRequiered: true },
    youTube: { isRequiered: true },
    rutube: { isRequiered: true },
    yappy: { isRequiered: true },
    tenchat: { isRequiered: true }
  })
}

interface Data {
  contacts: () => tTaskSettingsDataRequestContacts
  contactsRequired: () => tTaskSettingsDataRequestContacts
}
