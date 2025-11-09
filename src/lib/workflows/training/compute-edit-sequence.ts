export * from '@shared/workflows/training/compute-edit-sequence'

/**
 * Compute what changed in a block between two states
 */
function computeBlockChanges(
  startBlock: any,
  endBlock: any,
  blockId: string,
  startEdges: Array<{
    source: string
    target: string
    sourceHandle?: string | null
    targetHandle?: string | null
  }>,
  endEdges: Array<{
    source: string
    target: string
    sourceHandle?: string | null
    targetHandle?: string | null
  }>
): Record<string, any> | null {
  const changes: Record<string, any> = {}
  let hasChanges = false

  // Check type change
  if (startBlock.type !== endBlock.type) {
    changes.type = endBlock.type
    hasChanges = true
  }

  // Check name change
  if (startBlock.name !== endBlock.name) {
    changes.name = endBlock.name
    hasChanges = true
  }

  // Check trigger mode change (covers entering/exiting trigger mode)
  const startTrigger = Boolean(startBlock?.triggerMode)
  const endTrigger = Boolean(endBlock?.triggerMode)
  if (startTrigger !== endTrigger) {
    changes.triggerMode = endTrigger
    hasChanges = true
  }

  // Check advanced mode change
  const startAdvanced = Boolean(startBlock?.advancedMode)
  const endAdvanced = Boolean(endBlock?.advancedMode)
  if (startAdvanced !== endAdvanced) {
    changes.advancedMode = endAdvanced
    hasChanges = true
  }

  // Check input value changes - only include changed fields
  const startInputs = extractInputValues(startBlock)
  const endInputs = extractInputValues(endBlock)

  const changedInputs = computeInputDelta(startInputs, endInputs)
  if (Object.keys(changedInputs).length > 0) {
    changes.inputs = changedInputs
    hasChanges = true
  }

  // Check connection changes
  const startConnections = extractConnections(blockId, startEdges)
  const endConnections = extractConnections(blockId, endEdges)

  if (JSON.stringify(startConnections) !== JSON.stringify(endConnections)) {
    changes.connections = endConnections
    hasChanges = true
  }

  return hasChanges ? changes : null
}

/**
 * Compute delta between two input objects
 * Only returns fields that actually changed or were added
 */
function computeInputDelta(
  startInputs: Record<string, any>,
  endInputs: Record<string, any>
): Record<string, any> {
  const delta: Record<string, any> = {}

  for (const key in endInputs) {
    if (
      !(key in startInputs) ||
      JSON.stringify(startInputs[key]) !== JSON.stringify(endInputs[key])
    ) {
      delta[key] = endInputs[key]
    }
  }

  return delta
}

/**
 * Format edit operations into a human-readable description
 */
export function formatEditSequence(operations: EditOperation[]): string[] {
  return operations.map((op) => {
    switch (op.operation_type) {
      case 'add':
        return `Add block "${op.params?.name || op.block_id}" (${op.params?.type || 'unknown'})`
      case 'delete':
        return `Delete block "${op.block_id}"`
      case 'insert_into_subflow':
        return `Insert "${op.params?.name || op.block_id}" into subflow "${op.params?.subflowId}"`
      case 'extract_from_subflow':
        return `Extract "${op.block_id}" from subflow "${op.params?.subflowId}"`
      case 'edit': {
        const changes: string[] = []
        if (op.params?.type) changes.push(`type to ${op.params.type}`)
        if (op.params?.name) changes.push(`name to "${op.params.name}"`)
        if (op.params?.triggerMode !== undefined)
          changes.push(`trigger mode to ${op.params.triggerMode}`)
        if (op.params?.advancedMode !== undefined)
          changes.push(`advanced mode to ${op.params.advancedMode}`)
        if (op.params?.inputs) {
          const inputKeys = Object.keys(op.params.inputs)
          if (inputKeys.length > 0) {
            changes.push(`inputs (${inputKeys.join(', ')})`)
          }
        }
        if (op.params?.connections) changes.push('connections')
        return `Edit block "${op.block_id}": ${changes.join(', ')}`
      }
      default:
        return `Unknown operation: ${op.operation_type}`
    }
  })
}
