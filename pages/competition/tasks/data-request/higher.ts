import { test } from '@fixture/fixtures'
import { Base, FieldAction, tNavItems } from '@pages/competition/tasks/data-request/base'
import { Page } from '@playwright/test'
import { tCatalog } from '@utils/api/services/data/data'
import Nomination from '@pages/competition/nomination.page'

export default class HigherEducation extends Base {

  navItem: tNavItems = 'Higher'
  private readonly higher = this.page.getByTestId('dataRequestFormEducationHigher')

  protected readonly selectors = {
    ...super.getBaseSelectors(),
    educationLevel: this.higher.getByTestId('educationLevelId'),
    institutionId: this.higher.getByTestId('institutionId'),
    hasNotUniversityFromCatalog: this.higher.getByTestId('isNotUniversityFromCatalog'),
    city: this.higher.getByTestId('city'),
    course: this.higher.getByTestId('course'),
    faculty: this.higher.getByTestId('faculty'),
    formOfStudy: this.higher.getByTestId('formOfStudy'),
    inputEducationalProgram: this.higher.getByTestId('educationalProgram'),
    speciality: this.higher.getByTestId('specialityId'),
    qualification: this.higher.getByTestId('skill'),
    academicDegree: this.higher.getByTestId('academicDegreeId'),
    honorDegree: this.higher.getByTestId('isHonorDegree'),
    btnAddEducation: this.higher.getByTestId('btnAddEducation'),
    hasNoEducation: this.higher.getByTestId('hasNoEducation')
  }

  constructor(public page: Page) {
    super(page)
  }

  async selectEducationLevel(
    option: string,
    catalog = 'educationLevelId'
  ): Promise<void> {
    await this.selectOption(
      this.selectors.educationLevel,
      option,
      catalog
    )
  }

  async fillNameEducational(
    name: string,
    catalog = 'institutionId'
  ): Promise<void> {
    await test.step(`Fill name educational: ${name}`, async () => {
      await this.selectOption(
        this.selectors.institutionId,
        name,
        catalog,
        { isSearch: true }
      )
    })
  }

  async fillCity(
    city: string,
    catalog = 'city'
  ): Promise<void> {
    await test.step(`Fill city: ${city}`, async () => {
      await this.selectOption(
        this.selectors.city,
        city,
        catalog,
        { isSearch: true }
      )
    })
  }

  async selectCourseNumber(
    course?: number,
    catalog = 'course'
  ): Promise<void> {
    if (!course) {
      throw new Error('CourseNumber is undefined')
    }
    await test.step(`Select course number: ${course}`, async () => {
      await this.selectOption(
        this.selectors.course,
        course,
        catalog
      )
    })
  }

  async typeFaculty(faculty: string): Promise<void> {
    await test.step(`Type faculty: ${faculty}`, async () => {
      await this.typeInputField(this.selectors.faculty, faculty)
    })
  }

  async selectFormStudy(
    formStudy: string,
    catalog = 'formOfStudy'
  ): Promise<void> {
    await test.step(`Select form study: ${formStudy}`, async () => {
      await this.selectOption(
        this.selectors.formOfStudy,
        formStudy,
        catalog
      )
    })
  }

  async typeEducationProgram(name: string): Promise<void> {
    await test.step(`Type education program: ${name}`, async () => {
      await this.typeInputField(this.selectors.inputEducationalProgram, name)
    })
  }

  async selectSpecialty(
    specialty: string,
    catalog = 'specialityId'
  ): Promise<void> {
    await test.step(`Select specialty: ${specialty}`, async () => {
      await this.selectOption(
        this.selectors.speciality,
        specialty,
        catalog,
        { isSearch: true }
      )
    })
  }

  async typeQualification(qualification: string): Promise<void> {
    await test.step(`Type qualification: ${qualification}`, async () => {
      await this.typeInputField(this.selectors.qualification, qualification)
    })
  }

  async selectAcademicDegree(
    academic: string,
    catalog = 'academicDegreeId'
  ): Promise<void> {
    await test.step(`Select academic degree: ${academic}`, async () => {
      await this.selectOption(
        this.selectors.academicDegree,
        academic,
        catalog
      )
    })
  }

  private readonly fieldActions = {
    educationLevel: {
      fill: async (value: tCatalog): Promise<void> => this.selectEducationLevel(value.field_value),
      actual: async (): Promise<string> => this.getElementText(this.selectors.educationLevel),
      field: 'Education Level'
    },
    nameEducational: {
      fill: async (value: tCatalog): Promise<void> => this.fillNameEducational(value.field_value),
      actual: (): Promise<string> => this.getElementText(this.selectors.institutionId),
      field: 'Name Educational'
    },
    dateStart: {
      fill: async (value: { month: string; year: number }): Promise<void> => this.setDateStart(value),
      actual: async (): Promise<{ month: string; year: number }> => {
        const month = await this.getElementText(this.selectors.dateStartMonth)
        const year = parseInt(await this.getElementText(this.selectors.dateStartYear), 10)
        return { month, year }
      },
      field: 'Date Start'
    },
    dateEnd: {
      fill: async (value: { month: string; year: number }): Promise<void> => this.setDateEnd(value),
      actual: async (): Promise<{ month: string; year: number }> => {
        const month = await this.getElementText(this.selectors.dateEndMonth)
        const year = parseInt(await this.getElementText(this.selectors.dateEndYear), 10)
        return { month, year }
      },
      field: 'Date End'
    },
    city: {
      fill: async (value: string): Promise<void> => this.fillCity(value),
      actual: (): Promise<string> => this.getElementText(this.selectors.city),
      field: 'City'
    },
    courseNumber: {
      fill: async (value: number): Promise<void> => this.selectCourseNumber(value),
      actual: async (): Promise<number> => parseInt(await this.getElementText(this.selectors.course), 10),
      field: 'Course Number'
    },
    faculty: {
      fill: async (value: tCatalog): Promise<void> => this.typeFaculty(value.field_value),
      actual: (): Promise<string> => this.getElementText(
        this.selectors.faculty,
        { type: 'inputValue' }
      ),
      field: 'Faculty'
    },
    formStudy: {
      fill: async (value: tCatalog): Promise<void> => this.selectFormStudy(value.field_value),
      actual: (): Promise<string> => this.getElementText(this.selectors.formOfStudy),
      field: 'Form Study'
    },
    nameEducationProgram: {
      fill: async (value: tCatalog): Promise<void> => this.typeEducationProgram(value.field_value),
      actual: (): Promise<string> => this.getElementText(
        this.selectors.inputEducationalProgram,
        { type: 'inputValue' }
      ),
      field: 'Name Education Program'
    },
    specialty: {
      fill: async (value: tCatalog): Promise<void> => this.selectSpecialty(value.field_value),
      actual: (): Promise<string> => this.getElementText(this.selectors.speciality),
      field: 'Specialty'
    },
    qualification: {
      fill: async (value: string): Promise<void> => this.typeQualification(value),
      actual: (): Promise<string> => this.getElementText(
        this.selectors.qualification,
        { type: 'inputValue' }
      ),
      field: 'Qualification'
    },
    academicDegree: {
      fill: async (value: tCatalog): Promise<void> => this.selectAcademicDegree(value.field_value),
      actual: (): Promise<string> => this.getElementText(this.selectors.academicDegree),
      field: 'Academic Degree'
    },
    documents: {
      fill: async (): Promise<void> => this.uploadDocument(),
      actual: (): Promise<void> => Promise.resolve(),
      field: 'Documents'
    }
  }

  async fillFormDataRequest(
    data: Partial<HigherFormDataRequest> | HigherFormDataRequest,
    options: {
      submit?: boolean,
      waitRoadmap?: boolean
    }): Promise<void> {
    const {
      submit = true,
      waitRoadmap = true
    } = options
    await this.clickNavItem()

    await test.step('Fill form data request', async () => {
      for (const [key, value] of Object.entries(data)) {
        const field = this.fieldActions[key as keyof typeof this.fieldActions]

        if (value === undefined || !field) continue

        try {
          if (Array.isArray(value) && value.length === 0) continue
          await field.fill(value as never)
        } catch (error) {
          throw new Error(
            `Ошибка заполнения поля ${field.field}:` +
            `\nЗначение: ${JSON.stringify(value)}` +
            `\nОшибка: ${error instanceof Error ? error.message : String(error)}`
          )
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

  async verifyFormDataRequest(expected: Partial<HigherFormDataRequest> | HigherFormDataRequest): Promise<void> {
    await test.step('Verify form data request', async () => {
      const fieldMap = new Map<string, FieldAction>()
      for (const [key, mapping] of Object.entries(this.fieldActions)) {
        if (mapping.actual) {
          fieldMap.set(key, {
            actual: mapping.actual,
            field: mapping.field
          })
        }
      }
      await this.verifyFields(expected, fieldMap)
    })
  }
}

export interface HigherFormDataRequest {
  educationLevel: tCatalog
  nameEducational: tCatalog
  dateStart: { month: string, year: number }
  dateEnd: { month: string, year: number }
  city: string
  courseNumber: number
  faculty: tCatalog
  formStudy: tCatalog
  nameEducationProgram: tCatalog
  specialty: tCatalog
  qualification: string
  academicDegree: tCatalog
  documents: boolean
}
