import type { ExecutionContext } from '@/executor/types'

import { tools } from '@/tools/registry'
import {
  formatRequestParams,
  getTool,
  getToolAsync,
  mergeToolParams,
  validateRequiredParametersAfterMerge,
} from '@/tools/utils'
import type { ToolConfig, ToolResponse } from '@/tools/types'

export { tools, getTool, getToolAsync }

const DEFAULT_TRANSFORM = async (response: Response) => ({
  success: true,
  output: await response.json(),
})

function ensureTool(toolId: string): ToolConfig {
  const tool = tools[toolId]
  if (!tool) {
    throw new Error(`Tool not found: ${toolId}`)
  }
  return tool
}

export async function executeTool(
  toolId: string,
  params: Record<string, any>,
  _skipProxy = false,
  _skipPostProcess = false,
  executionContext?: ExecutionContext
): Promise<ToolResponse> {
  try {
    const tool = ensureTool(toolId)

    const mergedParams = mergeToolParams(tool, params)
    validateRequiredParametersAfterMerge(toolId, tool, mergedParams)

    if (tool.execute) {
      return tool.execute(mergedParams, executionContext)
    }

    const request = formatRequestParams(tool, mergedParams)
    if (!request.url) {
      return {
        success: false,
        output: {},
        error: `${toolId} cannot be executed in desktop mode without a local handler`,
      }
    }

    const response = await fetch(request.url, {
      method: request.method,
      headers: request.headers,
      body: request.body,
    })

    const transform = tool.transformResponse ?? DEFAULT_TRANSFORM
    return await transform(response, mergedParams)
  } catch (error: any) {
    return {
      success: false,
      output: {},
      error: error?.message || String(error),
    }
  }
}

export async function executeToolWithContext(
  toolId: string,
  params: Record<string, any>,
  context: ExecutionContext
): Promise<ToolResponse> {
  return executeTool(toolId, params, false, false, context)
}




