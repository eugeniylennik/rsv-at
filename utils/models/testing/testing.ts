interface Test {
  allow_answer_update?: boolean
  allow_pause?: boolean
  allow_question_select?: boolean
  allowed_user_ids?: string[]
  authorization_required?: boolean
  calc_webhook_url?: string
  chapters?: Chapter[]
  completion_message?: string
  cover?: null
  created_at?: string
  created_by?: string
  deleted_at?: string
  description?: string
  description_short?: string
  feedback_email?: null
  groups?: []
  hide_chapters: boolean
  hide_results: boolean
  hide_scores: boolean
  id?: string
  instruction?: string
  is_editable?: boolean
  limit_type: string
  mobile_deny?: boolean
  results?: []
  results_template?: null
  rubric?: null
  show_correct_answers?: string
  show_in_catalog: boolean
  status?: string
  template?: null
  test_attachments?: []
  time_limit: number
  title: string
  updated_at?: string
  updated_by?: string
  visually_impaired: string
}

interface TestResp {
  data: Test
}

interface Chapter {
  questions?: Question[]
  description?: string
  instruction?: string
  number: number
  questions_limit: number
  show_all_questions: boolean
  shuffle_questions: boolean
  time_limit: number
  title: string
}

interface Question {
  answers?: Answer[]
  allow_no_answer?: boolean
  allow_own_answer?: boolean
  allow_skip?: boolean
  answer_max_size?: number
  answer_min_size?: number
  answer_type: AnswerType
  answer_variable?: null
  catalog_key?: null
  check_required: boolean
  description: string
  field_key?: null
  group_id?: null
  is_distribute?: null
  is_suggest?: boolean
  max_points?: null
  min_points?: null
  number: number
  question_variable?: string
  score: number
  shuffle_answers: boolean
  statements?: null
  time_limit: number
}

interface Answer {}

type AnswerType =
  | 'questionnaire'
