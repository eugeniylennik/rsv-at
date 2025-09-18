export interface tDadata {
  status: string
  data: tData
}

interface tData {
  suggestions: tSuggestion[]
}

export interface tSuggestion {
  value: string
  unrestricted_value: string
  data: tSuggestionData
}

interface tSuggestionData {
  city_type_full: string
  city_with_type: string
  country: string
  country_iso_code: string
  fias_id: string
  region: string
}
