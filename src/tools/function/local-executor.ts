import { DEFAULT_EXECUTION_TIMEOUT_MS } from '@/lib/execution/constants'
import { CodeLanguage, DEFAULT_CODE_LANGUAGE, isValidCodeLanguage } from '@/lib/execution/languages'
import { createLogger } from '@/utils/logger'

import type { CodeExecutionInput } from '@/tools/function/types'
import type { ToolResponse } from '@/tools/types'

const logger = createLogger('LocalFunctionExecutor')

type VmModule = typeof import('node:vm')

let vmModulePromise: Promise<VmModule> | null = null

async function loadVmModule(): Promise<VmModule> {
  if (typeof window !== 'undefined') {
    throw new Error('Local code execution is not available in the renderer process.')
  }

  if (!vmModulePromise) {
    vmModulePromise = import('node:vm')
  }

  return vmModulePromise
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function getNestedValue(obj: any, path: string): any {
  if (!obj || !path) return undefined

  return path.split('.').reduce((current, key) => {
    if (current && typeof current === 'object') {
      return current[key]
    }
    return undefined
  }, obj)
}

function resolveWorkflowVariables(
  code: string,
  workflowVariables: Record<string, any>,
  contextVariables: Record<string, any>
): string {
  let resolvedCode = code

  const variableMatches = resolvedCode.match(/<variable\.([^>]+)>/g) || []

  for (const match of variableMatches) {
    const variableName = match.slice('<variable.'.length, -1).trim()

    const foundVariable = Object.values(workflowVariables).find((variable: any) => {
      const name = (variable?.name ?? '').replace(/\s+/g, '')
      return name === variableName
    })

    if (foundVariable) {
      let variableValue = foundVariable.value

      try {
        const type = (foundVariable.type === 'string' ? 'plain' : foundVariable.type) ?? 'plain'
        if (type === 'number') {
          variableValue = Number(variableValue)
        } else if (type === 'boolean') {
          variableValue = variableValue === 'true' || variableValue === true
        } else if (type === 'json' && typeof variableValue === 'string') {
          variableValue = JSON.parse(variableValue)
        }
      } catch (error) {
        logger.warn('Failed to parse workflow variable', { variableName, error })
      }

      const safeVarName = `__variable_${variableName.replace(/[^a-zA-Z0-9_]/g, '_')}`
      contextVariables[safeVarName] = variableValue
      resolvedCode = resolvedCode.replace(new RegExp(escapeRegExp(match), 'g'), safeVarName)
    } else {
      resolvedCode = resolvedCode.replace(new RegExp(escapeRegExp(match), 'g'), '')
    }
  }

  return resolvedCode
}

function resolveEnvironmentVariables(
  code: string,
  params: Record<string, any>,
  envVars: Record<string, string>,
  contextVariables: Record<string, any>
): string {
  let resolvedCode = code

  const envVarMatches = resolvedCode.match(/\{\{([^}]+)\}\}/g) || []
  for (const match of envVarMatches) {
    const varName = match.slice(2, -2).trim()
    const varValue = envVars[varName] ?? params[varName] ?? ''
    const safeVarName = `__var_${varName.replace(/[^a-zA-Z0-9_]/g, '_')}`
    contextVariables[safeVarName] = varValue
    resolvedCode = resolvedCode.replace(new RegExp(escapeRegExp(match), 'g'), safeVarName)
  }

  return resolvedCode
}

function resolveTagVariables(
  code: string,
  params: Record<string, any>,
  blockData: Record<string, any>,
  blockNameMapping: Record<string, string>,
  contextVariables: Record<string, any>
): string {
  let resolvedCode = code

  const tagMatches = resolvedCode.match(/<([a-zA-Z_][a-zA-Z0-9_.]*[a-zA-Z0-9_])>/g) || []

  for (const match of tagMatches) {
    const tagName = match.slice(1, -1).trim()

    let tagValue =
      getNestedValue(params, tagName) ??
      getNestedValue(blockData, tagName) ??
      undefined

    if (!tagValue && tagName.includes('.')) {
      const [maybeBlockName, ...rest] = tagName.split('.')
      const normalizedBlock = maybeBlockName.replace(/\s+/g, '').toLowerCase()

      const blockEntry = Object.entries(blockNameMapping).find(([name]) => {
        return name.replace(/\s+/g, '').toLowerCase() === normalizedBlock
      })

      if (blockEntry) {
        const blockId = blockEntry[1]
        const remainingPath = rest.join('.')
        tagValue = getNestedValue(blockData, `${blockId}.${remainingPath}`)
      }
    }

    if (
      typeof tagValue === 'string' &&
      tagValue.length > 100 &&
      (tagValue.startsWith('{') || tagValue.startsWith('['))
    ) {
      try {
        tagValue = JSON.parse(tagValue)
      } catch {
        // keep as string
      }
    }

    const safeVarName = `__tag_${tagName.replace(/[^a-zA-Z0-9_]/g, '_')}`
    contextVariables[safeVarName] = tagValue
    resolvedCode = resolvedCode.replace(new RegExp(escapeRegExp(match), 'g'), safeVarName)
  }

  return resolvedCode
}

function resolveCodeVariables(
  code: string,
  params: Record<string, any>,
  envVars: Record<string, string>,
  blockData: Record<string, any>,
  blockNameMapping: Record<string, string>,
  workflowVariables: Record<string, any>
): { resolvedCode: string; contextVariables: Record<string, any> } {
  let resolvedCode = code
  const contextVariables: Record<string, any> = {}

  resolvedCode = resolveWorkflowVariables(resolvedCode, workflowVariables, contextVariables)
  resolvedCode = resolveEnvironmentVariables(resolvedCode, params, envVars, contextVariables)
  resolvedCode = resolveTagVariables(resolvedCode, params, blockData, blockNameMapping, contextVariables)

  return { resolvedCode, contextVariables }
}

function indent(code: string, spaces = 4): string {
  const pad = ' '.repeat(spaces)
  return code
    .split('\n')
    .map((line) => `${pad}${line}`)
    .join('\n')
}

export async function executeFunctionLocally(
  params: CodeExecutionInput
): Promise<ToolResponse<{ result: any; stdout: string }>> {
  let vm: VmModule
  try {
    vm = await loadVmModule()
  } catch (error: any) {
    const message =
      error?.message ??
      'Local code execution is only supported in the desktop runtime. Please run this workflow from the packaged desktop app.'
    return {
      success: false,
      output: { result: null, stdout: '' },
      error: message,
    }
  }

  const { Script, createContext } = vm

  const codeContent = Array.isArray(params.code)
    ? params.code.map((entry) => entry.content).join('\n')
    : params.code

  const language = params.language ?? DEFAULT_CODE_LANGUAGE

  if (!isValidCodeLanguage(language) || language !== CodeLanguage.JavaScript) {
    return {
      success: false,
      output: { result: null, stdout: '' },
      error: 'Desktop execution currently supports only JavaScript code.',
    }
  }

  const timeout = params.timeout ?? DEFAULT_EXECUTION_TIMEOUT_MS
  const envVars = params.envVars ?? {}
  const workflowVariables = params.workflowVariables ?? {}
  const blockData = params.blockData ?? {}
  const blockNameMapping = params.blockNameMapping ?? {}

  const executionParams: Record<string, any> = { ...params }
  delete executionParams.code
  delete executionParams.language
  delete executionParams.useLocalVM
  delete executionParams.timeout
  delete executionParams.memoryLimit
  delete executionParams.envVars
  delete executionParams.workflowVariables
  delete executionParams.blockData
  delete executionParams.blockNameMapping
  delete executionParams.isCustomTool
  delete executionParams._context

  const { resolvedCode, contextVariables } = resolveCodeVariables(
    codeContent,
    executionParams,
    envVars,
    blockData,
    blockNameMapping,
    workflowVariables
  )

  const stdoutChunks: string[] = []

  const consoleProxy = {
    log: (...args: any[]) => {
      const line = args.map((arg) => (typeof arg === 'object' ? JSON.stringify(arg) : String(arg))).join(' ')
      stdoutChunks.push(`${line}\n`)
    },
    error: (...args: any[]) => {
      const line = args.map((arg) => (typeof arg === 'object' ? JSON.stringify(arg) : String(arg))).join(' ')
      stdoutChunks.push(`ERROR: ${line}\n`)
    },
  }

  const context = createContext({
    console: consoleProxy,
    params: executionParams,
    environmentVariables: envVars,
    fetch: typeof fetch === 'function' ? fetch.bind(globalThis) : undefined,
    Buffer,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    URL,
  })

  Object.entries(contextVariables).forEach(([name, value]) => {
    ;(context as any)[name] = value
  })

  const wrappedCode = [`(async () => {`, '  try {', indent(resolvedCode, 4), '  } catch (error) {', '    console.error(error);', '    throw error;', '  }', '})()'].join('\n')

  try {
    const script = new Script(wrappedCode, { filename: 'user-function.js' })
    const result = await script.runInContext(context, {
      timeout,
      breakOnSigint: true,
    })

    return {
      success: true,
      output: {
        result,
        stdout: stdoutChunks.join(''),
      },
    }
  } catch (error: any) {
    const message = error instanceof Error ? error.message : String(error)
    return {
      success: false,
      output: {
        result: null,
        stdout: stdoutChunks.join(''),
      },
      error: message,
    }
  }
}

