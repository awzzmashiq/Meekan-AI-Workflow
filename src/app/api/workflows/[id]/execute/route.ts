export async function executeWorkflow(): Promise<never> {
  throw new Error('Server workflow execution is not available in the desktop build.')
}

export function createFilteredResult<T>(result: T): T {
  return result
}



