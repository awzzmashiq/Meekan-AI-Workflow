import type { SerializedWorkflow } from '@/serializer/types'

/**
 * Desktop variant reuses the shared implementation from the web build.
 * We duplicate the logic here to avoid pulling in server-only dependencies.
 */
export class BlockPathCalculator {
  static findAllPathNodes(
    edges: Array<{ source: string; target: string }>,
    targetNodeId: string
  ): string[] {
    const nodeDistances = new Map<string, number>()
    const visited = new Set<string>()
    const queue: [string, number][] = [[targetNodeId, 0]]
    const pathNodes = new Set<string>()

    const reverseAdjList: Record<string, string[]> = {}
    for (const edge of edges) {
      if (!reverseAdjList[edge.target]) {
        reverseAdjList[edge.target] = []
      }
      reverseAdjList[edge.target].push(edge.source)
    }

    while (queue.length > 0) {
      const [currentNodeId, distance] = queue.shift()!

      if (visited.has(currentNodeId)) {
        const currentDistance = nodeDistances.get(currentNodeId) || Number.POSITIVE_INFINITY
        if (distance < currentDistance) {
          nodeDistances.set(currentNodeId, distance)
        }
        continue
      }

      visited.add(currentNodeId)
      nodeDistances.set(currentNodeId, distance)

      if (currentNodeId !== targetNodeId) {
        pathNodes.add(currentNodeId)
      }

      const incomingNodeIds = reverseAdjList[currentNodeId] || []
      for (const sourceId of incomingNodeIds) {
        queue.push([sourceId, distance + 1])
      }
    }

    return Array.from(pathNodes)
  }

  static calculateAccessibleBlocksForWorkflow(
    workflow: SerializedWorkflow
  ): Map<string, Set<string>> {
    const accessibleMap = new Map<string, Set<string>>()

    for (const block of workflow.blocks) {
      const accessibleBlocks = new Set<string>()

      const pathNodes = BlockPathCalculator.findAllPathNodes(workflow.connections, block.id)
      pathNodes.forEach((nodeId) => accessibleBlocks.add(nodeId))

      const starterBlock = workflow.blocks.find((b) => b.metadata?.id === 'starter')
      if (starterBlock && starterBlock.id !== block.id) {
        accessibleBlocks.add(starterBlock.id)
      }

      accessibleMap.set(block.id, accessibleBlocks)
    }

    return accessibleMap
  }

  static getAccessibleBlockNames(
    blockId: string,
    workflow: SerializedWorkflow,
    accessibleBlocksMap: Map<string, Set<string>>
  ): string[] {
    const accessibleBlockIds = accessibleBlocksMap.get(blockId) || new Set<string>()
    const names: string[] = []

    const blockById = new Map(workflow.blocks.map((block) => [block.id, block]))

    for (const accessibleBlockId of accessibleBlockIds) {
      const block = blockById.get(accessibleBlockId)
      if (block) {
        if (block.metadata?.name) {
          names.push(block.metadata.name)
          names.push(block.metadata.name.toLowerCase().replace(/\s+/g, ''))
        }
        names.push(accessibleBlockId)
      }
    }

    names.push('start')

    return [...new Set(names)]
  }
}

