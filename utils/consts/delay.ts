export const delay = async (ms: number): Promise<unknown> => new Promise(resolve => setTimeout(resolve, ms))
