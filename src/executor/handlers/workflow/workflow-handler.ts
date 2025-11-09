import { createLogger } from '@/utils/logger'
import { Executor } from '@/executor'
import { BlockType } from '@/executor/consts'
import type { BlockHandler, ExecutionContext } from '@/executor/types'
import type { SerializedBlock } from '@/serializer/types'

const logger = createLogger('WorkflowBlockHandler')

export class WorkflowBlockHandler implements BlockHandler {
  canHandle(block: SerializedBlock): boolean {
    const id = block.metadata?.id
    return id === BlockType.WORKFLOW || id === 'workflow_input'
  }

  async execute(
    block: SerializedBlock,
    inputs: Record<string, any>,
    context: ExecutionContext
  ): Promise<Record<string, any>> {
    const workflowId = inputs.workflowId

    if (!workflowId || typeof workflowId !== 'string') {
      throw new Error('Workflow block requires a workflow ID')
    }

    const workflowLibrary = context.workflowLibrary
    if (!workflowLibrary || !workflowLibrary[workflowId]) {
      throw new Error(
        `Child workflow ${workflowId} not available. Save the workflow locally before executing.`
      )
    }

    const childWorkflow = workflowLibrary[workflowId]
    const childInput = this.extractChildInput(inputs)
    const childVariables = (childWorkflow as any).variables || {}

    logger.info(`Executing child workflow ${workflowId}`)

    const executor = new Executor({
      workflow: childWorkflow,
      workflowInput: childInput,
      envVarValues: context.environmentVariables,
      workflowVariables: childVariables,
      contextExtensions: {
        isChildExecution: true,
        workflowLibrary,
      },
    })

    const executionResult = await executor.execute(workflowId)
    const finalResult = 'stream' in executionResult ? executionResult.execution : executionResult

    return {
      success: finalResult.success,
      childWorkflowName: (childWorkflow as any).name || workflowId,
      result: finalResult.output,
      error: finalResult.error,
    }
  }

  private extractChildInput(rawInputs: Record<string, any>): Record<string, any> {
    if (!rawInputs) return {}

    if (rawInputs.inputMapping !== undefined && rawInputs.inputMapping !== null) {
      const normalized = this.safeParse(rawInputs.inputMapping)
      if (normalized && typeof normalized === 'object' && !Array.isArray(normalized)) {
        return normalized as Record<string, any>
      }
    }

    if (rawInputs.input !== undefined) {
      return rawInputs.input
    }

    return {}
  }

  private safeParse(value: unknown): unknown {
    if (typeof value !== 'string') return value
    try {
      return JSON.parse(value)
    } catch {
      return value
    }
  }
}

