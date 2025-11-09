import { memo, useMemo } from 'react'
import type { Connection, Edge, Node, XYPosition } from 'reactflow'
import ReactFlow, { Background, Controls, MiniMap } from 'reactflow'

import type {
  SerializedBlock,
  SerializedConnection,
  SerializedWorkflow,
} from '@/serializer/types'
import type { NodeStatus } from '@/ui/desktop/types'

import WorkflowBlockNode from './WorkflowBlockNode'
import type { WorkflowBlockNodeData } from './WorkflowBlockNode'

interface WorkflowCanvasProps {
  workflow: SerializedWorkflow | null
  selectedBlockId?: string | null
  onSelectBlock?: (blockId: string | null) => void
  onConnect?: (connection: Connection) => void
  onUpdateBlockPosition?: (blockId: string, position: XYPosition) => void
  statuses?: Record<string, NodeStatus>
}

const nodeTypes = {
  workflowBlock: WorkflowBlockNode,
}

export const WorkflowCanvas = memo<WorkflowCanvasProps>(
  ({ workflow, selectedBlockId, onSelectBlock, onConnect, onUpdateBlockPosition, statuses }) => {
    const { nodes, edges } = useMemo(() => {
      if (!workflow) {
        return { nodes: [] as Node<WorkflowBlockNodeData>[], edges: [] as Edge[] }
      }

      const baseNodes: Node<WorkflowBlockNodeData>[] = workflow.blocks.map((block: SerializedBlock) => ({
        id: block.id,
        type: 'workflowBlock',
        position: block.position ?? { x: 0, y: 0 },
        data: {
          block,
          status: statuses?.[block.id] ?? 'idle',
          isSelected: block.id === selectedBlockId,
        },
        draggable: true,
        selectable: true,
        style: { opacity: block.enabled === false ? 0.5 : 1 },
      }))

      const baseEdges: Edge[] = workflow.connections.map((connection: SerializedConnection, index: number) => ({
        id: `${connection.source}-${connection.target}-${index}`,
        source: connection.source,
        target: connection.target,
        sourceHandle: connection.sourceHandle,
        targetHandle: connection.targetHandle,
        type: 'smoothstep',
        animated: connection.condition?.type === 'if' || connection.condition?.type === 'else if',
        label: connection.condition?.type?.toUpperCase(),
        labelBgPadding: [6, 4],
        labelBgBorderRadius: 6,
        labelStyle: {
          fill: '#e2e8f0',
          fontSize: 10,
          textTransform: 'uppercase',
          letterSpacing: 0.8,
        },
        style: {
          strokeWidth: 2,
          stroke:
            connection.condition?.type === 'else'
              ? 'rgba(251, 191, 36, 0.9)'
              : 'rgba(129, 140, 248, 0.9)',
        },
      }))

      return { nodes: baseNodes, edges: baseEdges }
    }, [workflow, selectedBlockId, statuses])

    if (!workflow) {
      return (
        <div
          style={{
            borderRadius: 16,
            border: '1px solid rgba(255,255,255,0.05)',
            backgroundColor: 'rgba(15,23,42,0.55)',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'rgba(148, 163, 184, 0.9)',
            fontSize: 14,
          }}
        >
          No workflow loaded. Select or create one to begin.
        </div>
      )
    }

    return (
      <div
        style={{
          borderRadius: 18,
          border: '1px solid rgba(148, 163, 184, 0.12)',
          background: 'radial-gradient(circle at 20% 20%, rgba(59,130,246,0.06), rgba(15,23,42,0.85))',
          position: 'relative',
          height: '100%',
          overflow: 'hidden',
        }}
      >
        <ReactFlow
          nodes={nodes.map((node) => ({
            ...node,
            selected: node.id === selectedBlockId,
          }))}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.25, includeHiddenNodes: true }}
          minZoom={0.2}
          maxZoom={1.5}
          defaultEdgeOptions={{ type: 'smoothstep' }}
          proOptions={{ hideAttribution: true }}
          panOnDrag
          panOnScroll
          nodesDraggable
          nodesConnectable
          onConnect={onConnect}
          onNodeClick={(_, node) => onSelectBlock?.(node.id)}
          onPaneClick={() => onSelectBlock?.(null)}
          onNodeDragStop={(_, node) => {
            if (node.position && onUpdateBlockPosition) {
              onUpdateBlockPosition(node.id, node.position)
            }
          }}
          style={{ background: 'transparent' }}
        >
          <MiniMap
            style={{
              backgroundColor: 'rgba(15,23,42,0.88)',
              borderRadius: 10,
              border: '1px solid rgba(148,163,184,0.14)',
            }}
            nodeColor={(node) => (statuses?.[node.id as string] === 'error' ? '#f87171' : '#6366f1')}
          />
          <Controls
            style={{
              backgroundColor: 'rgba(15,23,42,0.85)',
              borderRadius: 12,
              border: '1px solid rgba(148,163,184,0.14)',
              boxShadow: '0 12px 32px rgba(15,23,42,0.4)',
            }}
          />
          <Background
            gap={36}
            size={2}
            color="rgba(148, 163, 184, 0.3)"
            style={{ backgroundColor: 'transparent' }}
          />
        </ReactFlow>
      </div>
    )
  }
)

WorkflowCanvas.displayName = 'WorkflowCanvas'

export default WorkflowCanvas
