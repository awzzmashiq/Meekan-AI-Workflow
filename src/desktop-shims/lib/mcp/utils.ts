export const MCP_CONSTANTS = {
  DEFAULT_TIMEOUT_MS: 5_000,
}

export const MCP_CLIENT_CONSTANTS = {
  DEFAULT_RETRY_LIMIT: 0,
}

export function createMcpErrorResponse(message: string, status = 500) {
  return { success: false, status, error: message }
}

export function createMcpSuccessResponse<T>(data: T, status = 200) {
  return { success: true, status, data }
}

export function validateStringParam(value: unknown, _name: string): string {
  return typeof value === 'string' ? value : ''
}

export function validateRequiredFields(
  _params: Record<string, unknown>,
  _fields: string[]
): { isValid: boolean; missing: string[] } {
  return { isValid: true, missing: [] }
}

export function categorizeError(error: unknown): { message: string; status: number } {
  if (error instanceof Error) {
    return { message: error.message, status: 500 }
  }
  return { message: String(error), status: 500 }
}

export function createMcpToolId(serverId: string, toolName: string): string {
  return `${serverId}:${toolName}`
}

export function parseMcpToolId(toolId: string): { serverId: string; toolName: string } {
  const [serverId, toolName] = toolId.split(':')
  return { serverId: serverId ?? '', toolName: toolName ?? '' }
}




