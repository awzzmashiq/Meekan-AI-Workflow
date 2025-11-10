const schema: Record<string, unknown> = {}

export default schema
export { schema }
export const permissionTypeEnum = {
  values: [] as string[],
  enumValues: [] as string[],
}

const createTable = <T = Record<string, unknown>>() => ({} as T)

export const member = createTable()
export const subscription = createTable()
export const user = createTable()
export const userStats = createTable()
export const organization = createTable()
export const settings = createTable()
export const environment = createTable()
export const docsEmbeddings = createTable()
export const account = createTable()
export const workflow = createTable()
export const workflowExecutionLogs = createTable()
export const workflowExecutionSnapshots = createTable()
export const workflowLogWebhook = createTable()
export const workflowLogWebhookDelivery = createTable()
export const permissions = createTable()
export const workspace = createTable()
export const apiKey = createTable()
export const customTools = createTable()




