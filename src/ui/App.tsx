import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Connection, XYPosition } from 'reactflow'

import { getAllBlocks, getBlock } from '@/blocks/registry'
import type { BlockConfig, BlockOutput, ParamType } from '@/blocks/types'
import { BlockPalette } from '@/ui/desktop/components/BlockPalette'
import { ControlBar } from '@/ui/desktop/components/ControlBar'
import { ConsolePanel } from '@/ui/desktop/components/ConsolePanel'
import { SidePanel } from '@/ui/desktop/components/SidePanel'
import type { NodeStatus } from '@/ui/desktop/types'
import WorkflowCanvas from '@/ui/components/WorkflowCanvas'
import WorkflowEditor from '@/ui/components/WorkflowEditor'
import type { SerializedBlock, SerializedWorkflow } from '@/serializer/types'

import 'reactflow/dist/style.css'

const STATUS_BG: Record<NodeStatus, string> = {
  idle: 'bg-slate-800',
  running: 'bg-blue-600',
  success: 'bg-emerald-600',
  error: 'bg-red-600',
}

const createBlockId = (type: string) => `${type}-${Math.random().toString(36).slice(2, 9)}`

const randomPosition = (): XYPosition => ({
  x: Math.round(Math.random() * 480 - 160),
  y: Math.round(Math.random() * 360 - 120),
})

const createSerializedBlock = (blockConfig: BlockConfig, position: XYPosition): SerializedBlock => {
  const params = (blockConfig.subBlocks ?? []).reduce<Record<string, any>>((acc, subblock) => {
    let initialValue: any = subblock.defaultValue ?? ''
    if (subblock.value !== undefined) {
      try {
        initialValue =
          typeof subblock.value === 'function'
            ? subblock.value(acc as Record<string, any>)
            : subblock.value
      } catch (error) {
        console.warn('Failed to evaluate subblock default value', {
          block: blockConfig.type,
          subBlock: subblock.id,
          error,
        })
      }
    }

    acc[subblock.id] = initialValue ?? ''
    return acc
  }, {})

  const inputs = Object.fromEntries(
    Object.entries(blockConfig.inputs ?? {}).map(([key, config]) => [key, config.type as ParamType])
  ) as Record<string, ParamType>

  const outputs = Object.fromEntries(
    Object.entries(blockConfig.outputs ?? {})
      .filter(([key]) => key !== 'visualization')
      .map(([key, definition]) => {
        if (typeof definition === 'string') {
          return [key, definition]
        }
        if (definition && typeof definition === 'object' && 'type' in definition) {
          return [key, definition.type]
        }
        return [key, 'any']
      })
  ) as Record<string, BlockOutput>

  return {
    id: createBlockId(blockConfig.type),
    position,
    config: {
      tool: blockConfig.tools?.access?.[0] ?? '',
      params,
    },
    inputs,
    outputs,
    metadata: {
      id: blockConfig.type,
      name: blockConfig.name,
      description: blockConfig.description,
      category: blockConfig.category,
      color: blockConfig.bgColor,
    },
    enabled: true,
  }
}

const INITIAL_WORKFLOW: SerializedWorkflow = {
  id: 'workflow-local',
  version: '1.0.0',
  blocks: [],
  connections: [],
  loops: {},
}

export default function App() {
  const [workflow, setWorkflow] = useState<SerializedWorkflow>(INITIAL_WORKFLOW)
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null)
  const [logs, setLogs] = useState<string[]>([
    'Workflow ready. Add Sim blocks from the palette to begin designing.',
  ])
  const [activePanelTab, setActivePanelTab] = useState<'inspector' | 'console' | 'copilot'>(
    'inspector'
  )
  const [isRunning, setIsRunning] = useState(false)
  const [statuses, setStatuses] = useState<Record<string, NodeStatus>>({})

  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([])

  const allBlocks = useMemo(() => getAllBlocks().sort((a, b) => a.name.localeCompare(b.name)), [])

  const pushLog = useCallback((message: string) => {
    const timestamp = new Date().toLocaleTimeString()
    setLogs((current) => [...current, `[${timestamp}] ${message}`])
  }, [])

  const selectedBlock = useMemo(
    () => workflow.blocks.find((block) => block.id === selectedBlockId) ?? null,
    [workflow, selectedBlockId]
  )

  const selectedBlockConfig = useMemo(
    () => (selectedBlock?.metadata?.id ? getBlock(selectedBlock.metadata.id) ?? null : null),
    [selectedBlock]
  )

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout)
      timersRef.current = []
    }
  }, [])

  const handleAddBlock = useCallback(
    (blockConfig: BlockConfig) => {
      const newBlock = createSerializedBlock(blockConfig, randomPosition())
      setWorkflow((current) => ({
        ...current,
        blocks: [...current.blocks, newBlock],
      }))
      setStatuses((current) => ({ ...current, [newBlock.id]: 'idle' }))
      setSelectedBlockId(newBlock.id)
      pushLog(`Added block “${blockConfig.name}”.`)
    },
    [pushLog]
  )

  const handleConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) {
        return
      }

      const source = connection.source
      const target = connection.target
      setWorkflow((current) => {
        const exists = current.connections.some(
          (edge) =>
            edge.source === source &&
            edge.target === target &&
            edge.sourceHandle === connection.sourceHandle &&
            edge.targetHandle === connection.targetHandle
        )

        if (exists) {
          return current
        }

        const nextConnections = [
          ...current.connections,
          {
            source,
            target,
            sourceHandle: connection.sourceHandle ?? undefined,
            targetHandle: connection.targetHandle ?? undefined,
          },
        ]

        return {
          ...current,
          connections: nextConnections,
        }
      })

      pushLog(`Connected ${connection.source} → ${connection.target}.`)
    },
    [pushLog]
  )

  const handleUpdateBlockPosition = useCallback((blockId: string, position: XYPosition) => {
    setWorkflow((current) => ({
      ...current,
      blocks: current.blocks.map((block) =>
        block.id === blockId
          ? {
              ...block,
              position,
            }
          : block
      ),
    }))
  }, [])

  const handleRenameBlock = useCallback((name: string) => {
    if (!selectedBlockId) return
    setWorkflow((current) => ({
      ...current,
      blocks: current.blocks.map((block) =>
        block.id === selectedBlockId
          ? {
              ...block,
              metadata: {
                id: block.metadata?.id ?? block.id,
                ...block.metadata,
                name: name || block.metadata?.name,
              },
            }
          : block
      ),
    }))
  }, [selectedBlockId])

  const handleUpdateBlockParam = useCallback(
    (blockId: string, paramId: string, value: any) => {
      setWorkflow((current) => ({
        ...current,
        blocks: current.blocks.map((block) => {
          if (block.id !== blockId) return block

          const params = {
            ...(block.config?.params ?? {}),
            [paramId]: value,
          }

          return {
            ...block,
            config: {
              ...block.config,
              params,
            },
            metadata: block.metadata
              ? { ...block.metadata, id: block.metadata.id ?? block.id }
              : { id: block.id },
          }
        }),
      }))
    },
    []
  )

  const resetStatuses = useCallback(() => {
    setStatuses((current) =>
      Object.fromEntries(Object.keys(current).map((blockId) => [blockId, 'idle'] as const))
    )
  }, [])

  const handleRunWorkflow = useCallback(() => {
    if (workflow.blocks.length === 0) {
      pushLog('No blocks available to run.')
      return
    }

    timersRef.current.forEach(clearTimeout)
    timersRef.current = []

    setIsRunning(true)
    setActivePanelTab('console')
    resetStatuses()
    pushLog('Workflow execution started.')

    workflow.blocks.forEach((block, index) => {
      const startTimer = setTimeout(() => {
        setStatuses((current) => ({ ...current, [block.id]: 'running' }))
        pushLog(`Executing ${block.metadata?.name ?? block.id}...`)
      }, index * 450)

      const finishTimer = setTimeout(() => {
        setStatuses((current) => ({ ...current, [block.id]: 'success' }))
        pushLog(`${block.metadata?.name ?? block.id} completed successfully.`)
        if (index === workflow.blocks.length - 1) {
          setIsRunning(false)
          pushLog('Workflow execution finished.')
        }
      }, index * 450 + 380)

      timersRef.current.push(startTimer, finishTimer)
    })
  }, [pushLog, resetStatuses, workflow.blocks])

  const handleResetWorkflow = useCallback(() => {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
    setIsRunning(false)
    resetStatuses()
    pushLog('Workflow state reset.')
  }, [pushLog, resetStatuses])

  return (
    <div className='flex h-screen overflow-hidden bg-slate-950 text-slate-100'>
      <BlockPalette blocks={allBlocks} onAddBlock={handleAddBlock} />

      <div className='flex flex-1 flex-col border-x border-slate-800 bg-slate-950/60 backdrop-blur'>
        <ControlBar
          isRunning={isRunning}
          onRun={handleRunWorkflow}
          onReset={handleResetWorkflow}
          blockCount={workflow.blocks.length}
        />

        <div className='grid flex-1 grid-cols-[2fr_1fr] gap-4 p-4'>
          <div className='flex flex-col rounded-2xl border border-slate-800/70 bg-slate-950/70'>
            <WorkflowCanvas
              workflow={workflow}
              selectedBlockId={selectedBlockId}
              onSelectBlock={(id) => {
                setSelectedBlockId(id)
                setActivePanelTab('inspector')
              }}
              onConnect={handleConnect}
              onUpdateBlockPosition={handleUpdateBlockPosition}
              statuses={statuses}
            />
          </div>

          <div className='hidden rounded-2xl border border-slate-800/70 bg-slate-950/70 p-4 lg:flex'>
            <WorkflowEditor workflow={workflow} selectedBlockId={selectedBlockId} />
          </div>
        </div>

        <ConsolePanel
          logs={logs}
          isRunning={isRunning}
          onSelect={() => setActivePanelTab('console')}
          active={activePanelTab === 'console'}
        />
      </div>

      <SidePanel
        block={selectedBlock}
        blockConfig={selectedBlockConfig}
        blockStatus={selectedBlockId ? statuses[selectedBlockId] ?? 'idle' : null}
        onChangeLabel={handleRenameBlock}
        onUpdateParam={(paramId, value) => {
          if (!selectedBlockId) return
          handleUpdateBlockParam(selectedBlockId, paramId, value)
        }}
        activeTab={activePanelTab}
        onChangeTab={setActivePanelTab}
        statusStyles={STATUS_BG}
      />
    </div>
  )
}

