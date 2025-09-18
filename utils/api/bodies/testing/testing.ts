import { Helpers } from '@utils/helpers/helpers'

const { dateStart } = Helpers.generateDates('project')

const QUESTION_DEFAULT = {
  answer_type: 'questionnaire',
  answer_min_size: 1,
  answer_max_size: 100,
  score: 0,
  time_limit: 0,
  shuffle_answers: false,
  number: 0,
  description: 'Question_AUTO_' + dateStart,
  check_required: false,
  allow_skip: false,
  allow_no_answer: false
} as const satisfies Question

const CHAPTER_DEFAULT = {
  number: 0,
  questions_limit: 0,
  show_all_questions: true,
  shuffle_questions: false,
  time_limit: 0,
  title: 'Chapter_AUTO_' + dateStart,
  questions: [QUESTION_DEFAULT]
} as const satisfies Chapter

const TEST_DEFAULT = {
  hide_chapters: false,
  hide_results: false,
  hide_scores: false,
  limit_type: 'none',
  show_in_catalog: false,
  time_limit: 0,
  title: 'Test_AUTO_' + dateStart,
  visually_impaired: 'forbidden',
  chapters: [CHAPTER_DEFAULT]
} as const satisfies Test

export const TestingBuilderReq = {
  test: (data: Partial<Test> = {}): Test => ({ ...TEST_DEFAULT, ...data })
} as const
