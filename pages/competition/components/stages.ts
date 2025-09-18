import { expect, Locator, Page } from '@playwright/test'
import BasicPage from '@pages/Basic'
import { test } from '@fixture/fixtures'

export default class Stages extends BasicPage {

  private readonly stages = this.page.getByTestId('stages')
  private readonly tasks = this.page.getByTestId('stage-tasks')

  private readonly selectors = {
    getStageByStatus: (status: StageStatus): Locator =>
      this.stages.getByTestId(`stage-item-${getStageTestId(status)}`),
    stageName: 'stage-name',
    stageData: 'stage-date',

    getTaskByStatus: (status: StageTaskStatus): Locator =>
      this.tasks.getByTestId(`task-item-${getTaskTestId(status)}`),
    taskName: 'task-name',
    taskStatus: 'task-status',
    taskTimer: 'task-timer'
  }

  constructor(public page: Page) {
    super(page)
  }

  async getStagePassingNow(): Promise<Locator> {
    return this.selectors.getStageByStatus(StageStatus.PassingNow)
      .getByTestId(this.selectors.stageName)
  }

  async getTaskPassingNow(): Promise<Locator> {
    return this.selectors.getTaskByStatus(StageTaskStatus.PassingNow)
      .getByTestId(this.selectors.taskName)
  }

  async getStageNamePassingNow(): Promise<string> {
    return this.getElementText(await this.getStagePassingNow())
  }

  async getTaskNamePassingNow(): Promise<string> {
    return this.getElementText(await this.getTaskPassingNow())
  }

  expectStageNamePassingNow = async (stageName: string): Promise<void> => {
    return test.step('Expect stage name passing now', async () => {
      await expect(this.selectors.getStageByStatus(StageStatus.PassingNow)
        .getByTestId(this.selectors.stageName)).toHaveText(stageName)
    })
  }

  expectTaskNamePassingNow = async (taskName: string): Promise<void> => {
    return test.step('Expect task name passing now', async () => {
      await expect(this.selectors.getTaskByStatus(StageTaskStatus.PassingNow)
        .getByTestId(this.selectors.taskName)).toHaveText(taskName)
    })
  }
}

function getStageTestId(status: StageStatus): string {
  switch (status) {
  case StageStatus.PassingNow:
    return 'passing-now'
  case StageStatus.Passed:
    return 'passed'
  case StageStatus.PassTimeExpired:
    return 'pass-time-expired'
  case StageStatus.NotPassed:
    return 'not-passed'
  case StageStatus.IsNotOpen:
    return 'not-open'
  default:
    return 'unknown-status'
  }
}

function getTaskTestId(status: StageTaskStatus): string {
  switch (status) {
  case StageTaskStatus.PassingNow:
    return 'passing-now'
  case StageTaskStatus.NotPassed:
    return 'not-passed'
  case StageTaskStatus.Passed:
    return 'passed'
  case StageTaskStatus.PassTimeExpired:
    return 'time-expired'
  case StageTaskStatus.NeedCheck:
    return 'need-check'
  case StageTaskStatus.IsNotOpen:
    return 'not-open'
  default:
    return 'unknown-status'
  }
}

export enum StageStatus {
  notSet = 0,
  Passed = 1,				// Пройден
  NotPassed = 2,			// Не пройден
  PassTimeExpired = 3, 	// Время прохождения истекло
  PassingNow = 4, 		// В процессе прохождения
  IsNotOpen = 5, 			// Задание еще не доступно
}

export enum StageTaskStatus {
  notSet = 0,
  Passed = 1, 			// Пройден
  NotPassed = 2, 			// Не пройден
  PassTimeExpired = 3, 	// Время прохождения истекло
  PassingNow = 4, 		// В процессе прохождения
  IsNotOpen = 5, 			// Задание еще не доступно
  NeedCheck = 6,			// Задание на проверке
}
