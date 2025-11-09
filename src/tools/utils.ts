import { tools } from '@/tools/registry'

import type { TableRow, ToolConfig } from '@/tools/types'

interface RequestParams {
  url: string
  method: string
  headers: Record<string, string>
  body?: string
}

export const transformTable = (table: TableRow[] | null): Record<string, any> => {
  if (!table) return {}

  return table.reduce<Record<string, any>>((acc, row) => {
    if (row.cells?.Key && row.cells?.Value !== undefined) {
      acc[row.cells.Key] = row.cells.Value
    }
    return acc
  }, {})
}

export function formatRequestParams(tool: ToolConfig, params: Record<string, any>): RequestParams {
  const url = typeof tool.request.url === 'function' ? tool.request.url(params) : tool.request.url

  const method =
    typeof tool.request.method === 'function'
      ? tool.request.method(params)
      : params.method || tool.request.method || 'GET'

  const headers = tool.request.headers ? tool.request.headers(params) : {}

  const hasBody = method !== 'GET' && method !== 'HEAD' && !!tool.request.body
  const bodyResult = tool.request.body ? tool.request.body(params) : undefined

  const isPreformatted =
    headers['Content-Type'] === 'application/x-ndjson' ||
    headers['Content-Type'] === 'application/x-www-form-urlencoded'

  const body = hasBody
    ? isPreformatted && typeof bodyResult === 'string'
      ? bodyResult
      : JSON.stringify(bodyResult)
    : undefined

  return { url, method, headers, body }
}

export function validateRequiredParametersAfterMerge(
  toolId: string,
  tool: ToolConfig | undefined,
  params: Record<string, any>
): void {
  if (!tool) {
    throw new Error(`Tool not found: ${toolId}`)
  }

  for (const [paramName, paramConfig] of Object.entries(tool.params)) {
    const isRequired = paramConfig.required && (paramConfig as any).visibility === 'user-or-llm'
    if (!isRequired) {
      continue
    }

    const value = params[paramName]
    if (value === undefined || value === null || value === '') {
      throw new Error(`"${paramName}" is required for ${tool.name || toolId}`)
    }
  }
}

export function getTool(toolId: string): ToolConfig | undefined {
  return tools[toolId]
}

export async function getToolAsync(toolId: string, _workflowId?: string): Promise<ToolConfig | undefined> {
  return getTool(toolId)
}

export function formatRequestForDirectExecution(
  tool: ToolConfig,
  params: Record<string, any>
): Record<string, any> {
  const request = formatRequestParams(tool, params)
  return {
    url: request.url,
    method: request.method,
    headers: request.headers,
    body: request.body,
  }
}

export function mergeToolParams(tool: ToolConfig | undefined, params: Record<string, any>): Record<string, any> {
  if (!tool) return params

  const merged = { ...params }
  for (const [key, config] of Object.entries(tool.params)) {
    if (merged[key] === undefined && config.default !== undefined) {
      merged[key] = config.default
    }
  }
  return merged
}

export function getAllBuiltInTools(): Record<string, ToolConfig> {
  return tools
}

export const EMPTY_REQUEST: RequestParams = {
  url: '',
  method: 'GET',
  headers: {},
}

