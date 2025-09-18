import { tTaskSettingsDataRequestAdditionally } from '@utils/models/competition/task'
import { CATALOGS } from '@fixture/data.fixture'
import { Helpers } from '@utils/helpers'

export const TaskDataAdditionallySettings: Data = {
  additionally: () => [
    TaskDataAdditionallySettings.string(),
    TaskDataAdditionallySettings.text(),
    TaskDataAdditionallySettings.address(),
    TaskDataAdditionallySettings.city(),
    TaskDataAdditionallySettings.catalog(),
    TaskDataAdditionallySettings.catalogSearch(),
    TaskDataAdditionallySettings.date(),
    TaskDataAdditionallySettings.boolean(),
    TaskDataAdditionallySettings.checkbox(),
    TaskDataAdditionallySettings.catalogMultiSelect(),
    TaskDataAdditionallySettings.document(),
    TaskDataAdditionallySettings.agreement()
  ],
  string: () => fields({ type: 1, name: 'String', isRequired: false, maxLength: 50 }),
  text: () => fields({ type: 2, name: 'Text', isRequired: false }),
  address: () => fields({ type: 3, name: 'Address', isRequired: false }),
  city: () => fields({ type: 4, name: 'City', isRequired: false }),
  catalog: () => fields({ type: 5, name: 'Catalog', isRequired: false, catalogName: CATALOGS.SPK_PROJECT_TYPE }),
  catalogSearch: () => fields({
    type: 6,
    name: 'Catalog search',
    isRequired: false,
    catalogName: CATALOGS.SPK_PROJECT_TYPE
  }),
  date: () => fields({ type: 7, name: 'Date', isRequired: false }),
  boolean: () => fields({ type: 8, name: 'Boolean', isRequired: false }),
  checkbox: () => fields({ type: 9, name: 'Checkbox', isRequired: false }),
  catalogMultiSelect: () => fields({
    type: 10,
    name: 'Catalog multi select',
    isRequired: false,
    catalogName: CATALOGS.SPK_PROJECT_TYPE
  }),
  // html: () => {},
  document: () => fields({ type: 12, name: 'Document', isRequired: false }),
  agreement: () => fields({ type: 15, name: 'Agreement', isRequired: false, buttonText: 'Agree' })
}

interface Data {
  additionally: () => tTaskSettingsDataRequestAdditionally[]
  string: () => tTaskSettingsDataRequestAdditionally
  text: () => tTaskSettingsDataRequestAdditionally
  address: () => tTaskSettingsDataRequestAdditionally
  city: () => tTaskSettingsDataRequestAdditionally
  catalog: () => tTaskSettingsDataRequestAdditionally
  catalogSearch: () => tTaskSettingsDataRequestAdditionally
  date: () => tTaskSettingsDataRequestAdditionally
  boolean: () => tTaskSettingsDataRequestAdditionally
  checkbox: () => tTaskSettingsDataRequestAdditionally
  catalogMultiSelect: () => tTaskSettingsDataRequestAdditionally
  // html: () => tTaskSettingsDataRequestAdditionally
  document: () => tTaskSettingsDataRequestAdditionally
  agreement: () => tTaskSettingsDataRequestAdditionally
}

const fields = ({
  type,
  name,
  isRequired,
  maxLength,
  catalogName,
  buttonText,
  text
}: tTaskSettingsDataRequestAdditionally): tTaskSettingsDataRequestAdditionally => ({
  type,
  id: Helpers.generateUUIDv4(),
  name,
  isRequired,
  ...(maxLength ? { maxLength } : {}),
  ...(catalogName ? { catalogName } : {}),
  ...(buttonText ? { buttonText } : {}),
  ...(text ? { text } : {})
})

