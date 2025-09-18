import {
  tTaskSettingsDataRequestBirthCertificate,
  tTaskSettingsDataRequestForeignPassport,
  tTaskSettingsDataRequestIdentityDocument,
  tTaskSettingsDataRequestInn,
  tTaskSettingsDataRequestPassport,
  tTaskSettingsDataRequestResidence,
  tTaskSettingsDataRequestSnils,
  tTaskSettingsDataRequestWorkPermit
} from '@utils/models/competition/task'

export const TaskDataDocumentsSettings: Data = {
  passport: () => ({
    supportingDoc: { isRequiered: false },
    series: { isRequiered: false },
    number: { isRequiered: false },
    issuedBy: { isRequiered: false },
    dateOfIssue: { isRequiered: false },
    departmentCode: { isRequiered: false }
  }),
  passportRequired: () => ({
    supportingDoc: { isRequiered: true },
    series: { isRequiered: true },
    number: { isRequiered: true },
    issuedBy: { isRequiered: true },
    dateOfIssue: { isRequiered: true },
    departmentCode: { isRequiered: true }
  }),
  birthCertificate: () => ({
    dateOfIssue: { isRequiered: false },
    issuedBy: { isRequiered: false },
    number: { isRequiered: false },
    series: { isRequiered: false },
    supportingDoc: { isRequiered: false }
  }),
  foreignPassport: () => ({
    dateOfIssue: { isRequiered: false },
    departmentCode: { isRequiered: false },
    issuedBy: { isRequiered: false },
    number: { isRequiered: false },
    series: { isRequiered: false },
    supportingDoc: { isRequiered: false }
  }),
  identityDocument: () => ({
    dateOfIssue: { isRequiered: false },
    departmentCode: { isRequiered: false },
    documentinterface: { isRequiered: false },
    issuedBy: { isRequiered: false },
    number: { isRequiered: false },
    series: { isRequiered: false },
    supportingDoc: { isRequiered: false }
  }),
  inn: () => ({
    issuedBy: { isRequiered: false },
    number: { isRequiered: false },
    supportingDoc: { isRequiered: false }
  }),
  residence: () => ({
    dateOfIssue: { isRequiered: false },
    issuedBy: { isRequiered: false },
    number: { isRequiered: false },
    series: { isRequiered: false },
    supportingDoc: { isRequiered: false }
  }),
  snils: () => ({
    number: { isRequiered: false },
    supportingDoc: { isRequiered: false }
  }),
  workPermit: () => ({
    dateOfIssue: { isRequiered: false },
    identityDocumentNumber: { isRequiered: false },
    number: { isRequiered: false },
    series: { isRequiered: false },
    supportingDoc: { isRequiered: false }
  })
}

interface Data {
  passport: () => tTaskSettingsDataRequestPassport
  passportRequired: () => tTaskSettingsDataRequestPassport
  birthCertificate: () => tTaskSettingsDataRequestBirthCertificate
  foreignPassport: () => tTaskSettingsDataRequestForeignPassport
  identityDocument: () => tTaskSettingsDataRequestIdentityDocument
  inn: () => tTaskSettingsDataRequestInn
  residence: () => tTaskSettingsDataRequestResidence
  snils: () => tTaskSettingsDataRequestSnils
  workPermit: () => tTaskSettingsDataRequestWorkPermit
}
