import { functionExecuteTool } from '@/tools/function'
import { requestTool as httpRequest } from '@/tools/http'
import type { ToolConfig } from '@/tools/types'

// Desktop build exports a curated subset of tools that are fully supported without the cloud backend.
export const tools: Record<string, ToolConfig> = {
  function_execute: functionExecuteTool,
  http_request: httpRequest,
}
