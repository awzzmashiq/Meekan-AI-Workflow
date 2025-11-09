import { Executor } from '@/executor'
import type { SerializedWorkflow } from '@/serializer/types'

interface DesktopWorkflow extends SerializedWorkflow {
  id?: string
  name?: string
  variables?: Record<string, any>
}

interface ExecuteOptions {
  workflow: DesktopWorkflow
  input?: Record<string, any>
  workflows?: Array<DesktopWorkflow & { id: string }>
  environment?: Record<string, string>
}

function buildWorkflowLibrary(
  workflowId: string,
  workflow: DesktopWorkflow,
  additional: Array<DesktopWorkflow & { id: string }> = []
): Record<string, DesktopWorkflow> {
  const library = new Map<string, DesktopWorkflow>()
  const primaryId = workflow.id ?? workflowId
  library.set(primaryId, workflow)

  for (const entry of additional) {
    library.set(entry.id, entry)
  }

  return Object.fromEntries(library.entries())
}

export const workflowExecutorService = {
  async executeWorkflow(workflowId: string, options: ExecuteOptions) {
    const { workflow, input, workflows, environment } = options

    const library = buildWorkflowLibrary(workflowId, workflow, workflows)
    const primaryId = workflow.id ?? workflowId

    const executor = new Executor({
      workflow,
      workflowInput: input || {},
      envVarValues: environment || {},
      workflowVariables: workflow.variables || {},
      contextExtensions: {
        workflowLibrary: library,
      },
    })

    const executionResult = await executor.execute(primaryId)
    const finalResult = 'stream' in executionResult ? executionResult.execution : executionResult

    return {
      success: finalResult.success,
      output: finalResult.output,
      error: finalResult.error,
      metadata: finalResult.metadata,
    }
  },
}

