type QueryResult<T = unknown> = Promise<T>

interface DesktopDb {
  select: (...args: any[]) => QueryResult<any>
  insert: (...args: any[]) => QueryResult<any>
  update: (...args: any[]) => QueryResult<any>
  delete: (...args: any[]) => QueryResult<any>
  transaction: <T = unknown>(fn: (tx: any) => T | Promise<T>) => Promise<T>
}

const noopAsync = async (): Promise<any> => ({})

export const db: DesktopDb = {
  select: noopAsync,
  insert: noopAsync,
  update: noopAsync,
  delete: noopAsync,
  transaction: async (fn) => fn({}) as any,
}

export const workflow = {}
export const workflowBlocks = {}
export const workflowDeploymentVersion = {}
export const workflowEdges = {}
export const workflowSubflows = {}

export default db




