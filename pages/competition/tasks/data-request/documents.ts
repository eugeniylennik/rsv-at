import { test } from '@fixture/fixtures'
import { Base, FieldAction, tNavItems } from '@pages/competition/tasks/data-request/base'
import { Locator, Page } from '@playwright/test'
import { monthMap, tMonth } from '@utils/consts/date'
import Nomination from '@pages/competition/nomination.page'
import path from 'path'
import { Parent } from '@utils/consts/attributes'

export default class Documents extends Base {

  navItem: tNavItems = 'Documents'
  private readonly documents = this.page.getByTestId('dataRequestFormDocuments')

  private readonly documentSelectors = {
    passport: this.documents.getByTestId('passport'),
    inn: this.documents.getByTestId('inn'),
    residence: this.documents.getByTestId('residence'),
    snils: this.documents.getByTestId('snils'),
    birthCertificate: this.documents.getByTestId('birthСert'),
    workPermit: this.documents.getByTestId('workPermit'),
    foreignPassport: this.documents.getByTestId('foreignPassport'),
    identityDocument: this.documents.getByTestId('identity')
  } as const

  protected readonly selectors = {
    ...super.getBaseSelectors(),
    series: this.page.getByTestId('series'),
    number: this.page.getByTestId('number'),
    dateOfIssue: this.page.getByTestId('dateOfIssue'),
    issuedBy: this.page.getByTestId('issuedBy'),
    departmentCode: this.page.getByTestId('departmentCode')
  }

  constructor(public page: Page) {
    super(page)
  }

  async typeSeries(series: string, docType?: Locator): Promise<void> {
    await test.step(`Type series: ${series}`, async () => {
      await this.typeInputField(
        this.selectors.series,
        series,
        { context: docType }
      )
    })
  }

  async typeNumber(number: string, docType?: Locator): Promise<void> {
    await test.step(`Type number: ${number}`, async () => {
      await this.typeInputField(
        this.selectors.number,
        number,
        { context: docType }
      )
    })
  }

  async typeIssuer(issuer: string, docType?: Locator): Promise<void> {
    await test.step(`Type issuer: ${issuer}`, async () => {
      await this.typeInputField(
        this.selectors.issuedBy,
        issuer,
        { context: docType }
      )
    })
  }

  async typeIssuerCode(issuerCode: string, docType?: Locator): Promise<void> {
    await test.step(`Type issuer code: ${issuerCode}`, async () => {
      await this.typeInputField(
        this.selectors.departmentCode,
        issuerCode,
        { context: docType }
      )
    })
  }

  async uploadDoc(value: boolean, options: { context?: Locator } = {}): Promise<void> {
    await test.step('Upload document file', async () => {
      try {
        const filePath = path.join('tmp', 'logo.png')
        const fileChooserPromise = this.page.waitForEvent('filechooser')

        const uploadButton = options.context
          ? options.context.getByTestId('supportingDoc').locator(Parent)
          : this.page.getByTestId('supportingDoc').locator(Parent)

        await this.clickElement(uploadButton)
        const fileChooser = await fileChooserPromise
        await fileChooser.setFiles(filePath)
      } catch (error) {
        throw new Error(
          `Ошибка загрузки документа${options.context ? ' в контексте' : ''}:\n` +
          `${error instanceof Error ? error.message : String(error)}`
        )
      }
    })
  }

  async fillDate(date: {
                   day: number,
                   month: tMonth,
                   year: number
                 },
  docType: Locator
  ): Promise<void> {
    await test.step(`Select date: ${date.day} ${date.month} ${date.year}`, async () => {
      const monthNumber = monthMap[date.month]
      const value = new Date(date.year, monthNumber!, date.day)

      await this.clickElement(this.selectors.dateOfIssue, { context: docType })

      await this.clickElement(this.calendar.yearButton)
      await this.clickElement(this.calendar.yearItem(date.year))

      await this.clickElement(this.calendar.monthButton)
      await this.clickElement(this.calendar.monthItem(date.month))

      await this.clickElement(this.calendar.dayItem(value))
    })
  }

  private readonly fieldActions = {
    series: {
      fill: async (value: string, docType: Locator): Promise<void> => this.typeSeries(value, docType),
      actual: (docType: Locator): Promise<string> => this.getElementText(
        this.selectors.series,
        {
          type: 'inputValue',
          context: docType
        }
      ),
      field: 'Series'
    },
    number: {
      fill: async (value: string, docType: Locator): Promise<void> => this.typeNumber(value, docType),
      actual: (docType: Locator): Promise<string> => this.getElementText(
        this.selectors.number,
        {
          type: 'inputValue',
          context: docType
        }
      ),
      field: 'Number'
    },
    dateOfIssue: {
      fill: async (value: {
        day: number,
        month: tMonth,
        year: number
      }, docType: Locator): Promise<void> => this.fillDate(value, docType),
      actual: (docType: Locator): Promise<string> => this.getElementText(
        this.selectors.dateOfIssue,
        {
          context: docType
        }
      ),
      field: 'Date Of Issue'
    },
    issuer: {
      fill: async (value: string, docType: Locator): Promise<void> => this.typeIssuer(value, docType),
      actual: (docType: Locator): Promise<string> => this.getElementText(
        this.selectors.issuedBy,
        {
          type: 'inputValue',
          context: docType
        }
      ),
      field: 'Issuer'
    },
    departmentCode: {
      fill: async (value: string, docType: Locator): Promise<void> => this.typeIssuerCode(value, docType),
      actual: (docType: Locator): Promise<string> => this.getElementText(
        this.selectors.departmentCode,
        {
          type: 'inputValue',
          context: docType
        }
      ),
      field: 'Issuer Code'
    },
    documents: {
      fill: async (value: boolean, context?: Locator): Promise<void> =>
        this.uploadDoc(value, { context }),
      actual: (docType: Locator): Promise<void> => Promise.resolve(),
      field: 'Documents'
    }
  }

  async fillFormDataRequest(
    data: Partial<DocsFormDataRequest> | DocsFormDataRequest,
    options: {
      submit?: boolean,
      waitRoadmap?: boolean
    }
  ): Promise<void> {
    const {
      submit = true,
      waitRoadmap = true
    } = options
    await this.clickNavItem()

    await test.step('Fill form data request', async () => {
      for (const [docType, docData] of Object.entries(data)) {
        if (!docData || typeof docData !== 'object') continue

        const documentSelector = this.documentSelectors[docType as keyof typeof this.documentSelectors]
        if (!documentSelector) {
          throw new Error(`Unsupported document type: ${docType}`)
        }

        for (const [fieldName, fieldValue] of Object.entries(docData)) {
          const fieldAction = this.fieldActions[fieldName as keyof typeof this.fieldActions]

          if (fieldValue === undefined || !fieldAction) continue

          try {
            if (Array.isArray(fieldValue) && fieldValue.length === 0) continue
            await fieldAction.fill.call(this, fieldValue as never, documentSelector)
          } catch (error) {
            throw new Error(
              `Ошибка заполнения документа ${docType}` +
              `\nОшибка заполнения поля ${fieldName}:` +
              `\nЗначение: ${JSON.stringify(fieldValue)}` +
              `\nОшибка: ${error instanceof Error ? error.message : String(error)}`
            )
          }
        }
      }
    })

    if (submit && waitRoadmap) {
      await test.step('Submit form data request', async () => {
        await this.clickBtnNext()
        await new Nomination(this.page).waitRoadmapIsLoaded()
      })
    }
  }

  async verifyFormDataRequest(expected: Partial<DocsFormDataRequest>): Promise<void> {
    await test.step('Verify form data request', async () => {
      for (const [docType, docData] of Object.entries(expected)) {
        if (!docData || typeof docData !== 'object') continue

        const documentSelector = this.documentSelectors[docType as keyof typeof this.documentSelectors]
        if (!documentSelector) {
          throw new Error(`Unsupported document type: ${docType}`)
        }

        await test.step(`Verify ${docType}`, async () => {
          const fieldMap = new Map<string, FieldAction>()
          for (const [fieldName] of Object.entries(docData)) {
            const mapping = this.fieldActions[fieldName as keyof typeof this.fieldActions]

            if (mapping?.actual) {
              fieldMap.set(fieldName, {
                actual: () => mapping.actual(documentSelector),
                field: `${docType} ${mapping.field}`
              })
            }
          }

          await this.verifyFields(docData, fieldMap)
        })
      }
    })
  }
}

interface DateOfIssue {
  day: number
  month: tMonth
  year: number
}

interface Passport {
  series: string
  number: string
  dateOfIssue: DateOfIssue | string
  issuer: string
  departmentCode: string
  documents: boolean
}

interface BirthCertificate {
  dateOfIssue: DateOfIssue | string
  issuer: string
  number: string
  series: string
  documents: boolean
}

interface ForeignPassport {
  dateOfIssue: DateOfIssue | string
  departmentCode: string
  issuer: string
  number: string
  series: string
  documents: boolean
}

interface IdentityDocument {
  dateOfIssue: DateOfIssue | string
  departmentCode: string
  documentType: string
  issuer: string
  number: string
  series: string
  documents: boolean
}

interface Inn {
  issuer: string
  number: string
  documents: boolean
}

interface Residence {
  dateOfIssue: DateOfIssue | string
  issuer: string
  number: string
  series: string
  documents: boolean
}

interface Snils {
  number: string
  documents: boolean
}

interface WorkPermit {
  dateOfIssue: DateOfIssue | string
  identityDocumentNumber: string
  number: string
  series: string
  documents: boolean
}

export interface DocsFormDataRequest {
  passport: Partial<Passport>
  birthCertificate: Partial<BirthCertificate>
  foreignPassport: Partial<ForeignPassport>
  identityDocument: Partial<IdentityDocument>
  inn: Partial<Inn>
  residence: Partial<Residence>
  snils: Partial<Snils>
  workPermit: Partial<WorkPermit>
}
