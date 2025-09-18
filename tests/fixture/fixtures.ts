import {
  BrowserContext,
  Fixtures,
  mergeTests,
  Page,
  PlaywrightTestArgs,
  PlaywrightTestOptions,
  test as base
} from '@playwright/test'
import {
  usersContextFixture,
  UsersContextFixture,
  usersFixture,
  UsersFixture
} from '@fixture/user.fixture'
import {
  CompetitionFixture,
  competitionFixture,
  NominationFixture,
  ProjectFixture,
  StageFixture, TaskFixture
} from '@fixture/competition.fixture'
import LoginPage from '@pages/identity/login.page'
import Header from '@components/header'
import Portal from '@pages/portal/portal'
import RegistrationPage from '@pages/identity/registration.page'
import ConfirmPage from '@pages/identity/confirm.page'
import { profileFixture, ProfileFixture } from '@fixture/profile.fixture'
import { RecoveryPage } from '@pages/identity/recovery.page'
import StartScreen from '@pages/competition/startScreen.page'
import Tabs from '@pages/competition/components/tabs'
import Nomination from '@pages/competition/nomination.page'
import MainData from '@pages/competition/tasks/data-request/main'
import ContactsData from '@pages/competition/tasks/data-request/contacts'
import SchoolEducation from '@pages/competition/tasks/data-request/school'
import HigherEducation from '@pages/competition/tasks/data-request/higher'
import Career from '@pages/competition/tasks/data-request/career'
import { dataFixture, DataFixture } from '@fixture/data.fixture'
import Documents from '@pages/competition/tasks/data-request/documents'
import Other from '@pages/competition/tasks/data-request/other'
import Hints from '@pages/competition/components/hints'
import Confirm from '@pages/competition/components/confirm'
import Stages from '@pages/competition/components/stages'
import Main from '@pages/web/account/main.page'
import { testingFixture, TestingFixture } from '@fixture/testing.fixture'
import Referral from '@pages/competition/components/referral'
import { inviteFixture, InviteFixture } from './invite.fixture'

export interface PagesFixture {
  page: Page
  context: BrowserContext
  Identity: {
    Login: LoginPage
    Registration: RegistrationPage
    Confirm: ConfirmPage
    Recovery: RecoveryPage
  }
  Portal: Portal
  Project: CompetitionProjectPagesFixture
  Account: {
    Main: Main
  }
}

interface CompetitionProjectPagesFixture {
  StartScreen: StartScreen
  Nomination: Nomination
  nomination: {
    Stage: Stages
    Task: {
      DataRequest: {
        Main: MainData
        Contacts: ContactsData
        School: SchoolEducation
        Higher: HigherEducation
        Career: Career
        Docs: Documents
        Other: Other
        Confirm: Confirm
      }
    }
    Tabs: Tabs
    Hints: Hints
    Referral: Referral
  }
}

export interface ComponentsFixture {
  Header: Header
}

export const pagesFixture: Fixtures<PagesFixture & ComponentsFixture> = {
  page: async ({ page }, use) => {
    await use(page)
    await page.close()
  },
  context: async ({ context }, use) => {
    await use(context)
    await context.close()
  },
  Identity: async ({ page }, use) => {
    await use({
      Login: new LoginPage(page),
      Registration: new RegistrationPage(page),
      Recovery: new RecoveryPage(page),
      Confirm: new ConfirmPage(page)
    })
  },
  Header: async ({ page }, use) => {
    await use(new Header(page))
  },
  Portal: async ({ page }, use) => {
    await use(new Portal(page))
  },
  Account: async ({ page }, use) => {
    await use({
      Main: new Main(page)
    })
  },
  Project: async ({ page }, use) => {
    await use({
      StartScreen: new StartScreen(page),
      Nomination: new Nomination(page),
      nomination: {
        Stage: new Stages(page),
        Task: {
          DataRequest: {
            Main: new MainData(page),
            Contacts: new ContactsData(page),
            School: new SchoolEducation(page),
            Higher: new HigherEducation(page),
            Career: new Career(page),
            Docs: new Documents(page),
            Other: new Other(page),
            Confirm: new Confirm(page)
          }
        },
        Tabs: new Tabs(page),
        Hints: new Hints(page),
        Referral: new Referral(page)
      }
    })
  }
}

export const combineFixtures = (...args: Fixtures[]): Fixtures =>
  args.reduce((acc, fixture) => ({ ...acc, ...fixture }), {})

type Fixture =
  PlaywrightTestArgs &
  PlaywrightTestOptions &
  UsersFixture &
  CompetitionFixture &
  PagesFixture &
  ProfileFixture &
  UsersContextFixture &
  ComponentsFixture &
  DataFixture &
  ProjectFixture &
  NominationFixture &
  StageFixture &
  TaskFixture &
  TestingFixture &
  InviteFixture

export const fixture = base.extend<Fixture>(
  combineFixtures(
    usersFixture,
    competitionFixture,
    pagesFixture,
    profileFixture,
    usersContextFixture,
    dataFixture,
    testingFixture,
    inviteFixture
  )
)

export const test = mergeTests(fixture)
