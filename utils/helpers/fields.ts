export function removeUndefinedAndEmptyFields<T>(obj: T): T | undefined {
  if (Array.isArray(obj)) {
    const cleanedArray = obj
      .map(item => removeUndefinedAndEmptyFields(item))
      .filter(item => item !== undefined && item !== null)

    return cleanedArray.length > 0 ? cleanedArray as T : undefined
  } else if (obj && typeof obj === 'object') {
    const cleanedObj = Object.entries(obj).reduce((acc, [key, value]) => {
      const cleanedValue = removeUndefinedAndEmptyFields(value)
      if (cleanedValue !== undefined && cleanedValue !== null) {
        (acc as Record<string, unknown>)[key] = cleanedValue
      }
      return acc
    }, {} as Record<string, unknown>)

    return Object.keys(cleanedObj).length > 0 ? cleanedObj as T : undefined
  }
  return obj
}

export function convertObjectToString<T extends Record<string, any>>(obj: T): Record<string, string> {
  return Object.entries(obj).reduce<Record<string, string>>((acc, [key, value]) => {
    if (value != null) {
      if (typeof value === 'object') {
        throw new Error(`Cannot convert object at key: ${key}. Objects are not allowed in params.`)
      }
      acc[key] = String(value)
    }
    return acc
  }, {})
}
