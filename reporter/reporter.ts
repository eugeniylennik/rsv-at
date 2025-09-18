import { FullConfig } from '@playwright/test'
import {
  Reporter,
  Suite,
  TestCase,
  TestResult,
  TestStep
} from '@playwright/test/reporter'
import { ConfigComposer, Client, StrategyFactory, IStrategy, Utils, Additions, Attachment } from 'testit-js-commons'
import { Converter } from './converter'
import { MetadataMessage } from './labels'
import { AttachmentsApi, AttachmentsApiApiKeys, RequestDetailedFile } from 'testit-api-client'
import { readFileSync } from 'fs'
import { basename } from 'path'
import { testit } from 'testit-adapter-playwright'

const stepAttachRegexp = /^stepattach_(\w{8}-\w{4}-\w{4}-\w{4}-\w{12})_/i

export interface ReporterOptions {
  detail?: boolean
  outputFolder?: string
  suiteTitle?: boolean
  environmentInfo?: Record<string, string>
}

export async function TestItMetaInfo(meta?: {
  workItemIds?: string[]
  namespace?: string
  classname?: string
}): Promise<void> {
  if (!meta) return
  const { workItemIds, classname, namespace } = meta
  if (workItemIds?.length) {
    await testit.workItemIds(workItemIds)
  }
  if (namespace) {
    await testit.namespace(namespace)
  }
  if (classname) {
    await testit.classname(classname)
  }
}

export default class TmsReporter implements Reporter {

  config!: FullConfig
  suite!: Suite
  resultsDir!: string
  options: ReporterOptions
  strategy: IStrategy
  private readonly additions: Additions
  private testCache = new Array<TestCase>()
  private stepCache = new Map<TestStep, TestCase>()
  private attachmentSteps = new Map<Attachment, TestStep>()
  private globalStartTime = new Date()
  private loadTestPromises = new Array<Promise<void>>()

  constructor(options: ReporterOptions) {
    this.options = { suiteTitle: true, detail: true, ...options }
    const config = new ConfigComposer().compose()
    const client = new Client(config)
    this.strategy = StrategyFactory.create(client, config)
    this.additions = new Additions(client)
  }

  onBegin(config: FullConfig, suite: Suite): void {
    this.config = config
    this.suite = suite
  }

  onTestBegin(test: TestCase): void {
    this.testCache.push(test)
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    this.loadTestPromises.push(
      this.loadTest(test, result)
    )
  }

  onStepBegin(test: TestCase, _result: TestResult, step: TestStep): void {
    if (!this.testCache.includes(test)) {
      return
    }
    if (step.category !== 'test.step') {
      return
    }
    if (this.stepCache.get(step)) {
      return
    }
    this.stepCache.set(step, test)
  }

  async onEnd(): Promise<void> {
    await Promise.all(this.loadTestPromises)
    this.addSkippedResults()
  }

  addSkippedResults(): void {
    const unprocessedCases = this.suite
      .allTests()
      .filter((testCase: TestCase) => !this.testCache.includes(testCase))

    unprocessedCases.forEach((testCase: TestCase) => {
      this.onTestEnd(testCase, {
        status: 'skipped',
        attachments: [],
        duration: 0,
        errors: [],
        parallelIndex: 0,
        workerIndex: 0,
        retry: 0,
        steps: [],
        stderr: [],
        stdout: [],
        startTime: this.globalStartTime
      })
    })
  }

  printsToStdio(): boolean {
    return false
  }

  private async getAutotestData(
    test: TestCase,
    result: TestResult
  ): Promise<MetadataMessage> {
    const autotestData: MetadataMessage = {
      externalId: Utils.getHash(test.title),
      displayName: formatTitlePath(test.titlePath()),
      addAttachments: []
    }
    for (const attachment of result.attachments) {
      if (!attachment.body) {
        continue
      }
      if (attachment.contentType === 'application/vnd.tms.metadata+json') {
        const metadata: MetadataMessage = JSON.parse(attachment.body.toString())
        if (metadata.externalId) autotestData.externalId = metadata.externalId
        if (metadata.displayName) autotestData.displayName = metadata.displayName
        if (metadata.title) autotestData.title = metadata.title
        if (metadata.description) autotestData.description = metadata.description
        if (metadata.labels) autotestData.labels = metadata.labels
        if (metadata.links) autotestData.links = metadata.links
        if (metadata.namespace) autotestData.namespace = metadata.namespace
        if (metadata.classname) autotestData.classname = metadata.classname
        if (metadata.addLinks) autotestData.addLinks = metadata.addLinks
        if (metadata.addMessage) autotestData.addMessage = metadata.addMessage
        if (metadata.params) autotestData.params = metadata.params
        if (metadata.workItemIds) autotestData.workItemIds = metadata.workItemIds
        continue
      }
      if (attachment.name.match(stepAttachRegexp)) {
        const step = [...this.stepCache.keys()].find((step: TestStep) => step.title === attachment.name)
        if (step) {
          this.stepCache.delete(step)
        }
        await this.additions.addAttachments(attachment.body, attachment.name.replace(stepAttachRegexp, '')).then((ids) => {
          if (step?.parent) {
            this.attachmentSteps.set(ids[0], step.parent)
            return
          }
          autotestData.addAttachments?.push(...ids)
        })
      }
    }
    return autotestData
  }

  private async loadTest(test: TestCase, result: TestResult): Promise<void> {
    if (result.status != 'passed' && (result.retry < test.retries)) return

    const autotest = Converter.convertTestCaseToAutotestPost(await this.getAutotestData(test, result))
    const steps = [...this.stepCache.keys()].filter((step: TestStep) => this.stepCache.get(step) === test)

    autotest.steps = Converter.convertTestStepsToShortSteps(steps)

    await this.strategy.loadAutotest(
      autotest,
      Converter.convertStatus(result.status, test.expectedStatus) == 'Passed')

    const autotestResult = Converter.convertAutotestPostToAutotestResult(
      await this.getAutotestData(test, result),
      test,
      result)

    autotestResult.stepResults = Converter.convertTestStepsToSteps(steps, this.attachmentSteps)

    if (result.status != 'passed') {
      const attachmentsApi = new AttachmentsApi(process.env.TMS_URL)
      attachmentsApi.setApiKey(
        AttachmentsApiApiKeys['Bearer or PrivateToken'],
        'PrivateToken ' + process.env.TMS_PRIVATE_TOKEN)
      const screenPath = result.attachments.find(i => i.name === 'screenshot')?.path
      if (screenPath) {
        const file: RequestDetailedFile = {
          value: readFileSync(screenPath),
          options: {
            filename: basename(screenPath)
          }
        }
        const attachment = await attachmentsApi.apiV2AttachmentsPost(file)
        autotestResult.attachments = [attachment.body]
      }
    }
    await this.strategy.loadTestRun([autotestResult])
  }
}

function formatTitlePath(titlePathArray: string[]): string {
  const relevantParts = titlePathArray.slice(3)
  return relevantParts.join(' > ')
}

export * from './labels'
