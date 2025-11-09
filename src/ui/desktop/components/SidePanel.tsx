import type { BlockConfig, SubBlockConfig } from '@/blocks/types'
import type { SerializedBlock } from '@/serializer/types'
import type { NodeStatus } from '@/ui/desktop/types'
import { SubBlockField } from '@/ui/desktop/components/SubBlockField'

type PanelTab = 'inspector' | 'console' | 'copilot'

interface SidePanelProps {
  block: SerializedBlock | null
  blockConfig: BlockConfig | null
  blockStatus: NodeStatus | null
  onChangeLabel: (label: string) => void
  onUpdateParam: (paramId: string, value: any) => void
  activeTab: PanelTab
  onChangeTab: (tab: PanelTab) => void
  statusStyles: Record<NodeStatus, string>
}

const STATUS_LABEL: Record<NodeStatus, string> = {
  idle: 'Idle',
  running: 'Running',
  success: 'Success',
  error: 'Error',
}

export function SidePanel({
  block,
  blockConfig,
  blockStatus,
  onChangeLabel,
  onUpdateParam,
  activeTab,
  onChangeTab,
  statusStyles,
}: SidePanelProps) {
  const effectiveStatus = blockStatus ?? 'idle'
  const docsLink = blockConfig?.docsLink
  const params = block?.config?.params ?? {}

  const shouldRenderSubBlock = (subBlock: SubBlockConfig, currentParams: Record<string, any>) => {
    if (subBlock.hidden) return false

    const { condition } = subBlock
    if (!condition) return true

    const evaluateCondition = (
      cond: any,
      paramMap: Record<string, any>
    ): boolean => {
      if (typeof cond === 'function') {
        try {
          const result = cond()
          return typeof result === 'boolean' ? result : evaluateCondition(result, paramMap)
        } catch (error) {
          console.warn('Failed to evaluate sub-block condition', {
            subBlock: subBlock.id,
            error,
          })
          return false
        }
      }

      if (typeof cond === 'boolean') {
        return cond
      }

      if (!cond || typeof cond !== 'object') {
        return true
      }

      const targetField = cond.field
      const fieldValue = targetField ? paramMap[targetField] : undefined

      let expectedValue = cond.value
      if (typeof expectedValue === 'function') {
        try {
          expectedValue = expectedValue()
        } catch (error) {
          console.warn('Failed to evaluate sub-block condition value', {
            subBlock: subBlock.id,
            error,
          })
          expectedValue = undefined
        }
      }

      let matches = true

      if (expectedValue !== undefined) {
        if (Array.isArray(expectedValue)) {
          matches = expectedValue.includes(fieldValue)
        } else if (Array.isArray(fieldValue)) {
          matches = fieldValue.includes(expectedValue)
        } else {
          matches = fieldValue === expectedValue
        }
      } else if (targetField) {
        matches = Boolean(fieldValue)
      }

      if (cond.not) {
        matches = !matches
      }

      if (cond.and) {
        matches = matches && evaluateCondition(cond.and, paramMap)
      }

      return matches
    }

    return evaluateCondition(condition, currentParams)
  }

  return (
    <aside className='flex w-90 flex-col border-l border-slate-800 bg-slate-950/70 p-4 backdrop-blur'>
      <div className='flex gap-2 text-sm font-medium text-slate-400'>
        {(['inspector', 'console', 'copilot'] as const).map((tab) => (
          <button
            key={tab}
            type='button'
            onClick={() => onChangeTab(tab)}
            className={`rounded-full px-3 py-1 transition ${
              activeTab === tab ? 'bg-slate-800 text-slate-100' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {tab === 'inspector' ? 'Inspector' : tab === 'console' ? 'Notes' : 'Copilot'}
          </button>
        ))}
      </div>

      <div className='mt-4 flex-1 overflow-y-auto text-sm text-slate-200'>
        {activeTab === 'inspector' && block ? (
          <div className='space-y-5 pr-1'>
            <div className='space-y-2'>
              <div className='flex items-center justify-between'>
                <div>
                  <h3 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
                    {blockConfig?.category === 'triggers'
                      ? 'Trigger'
                      : blockConfig?.category === 'tools'
                        ? 'Tool Block'
                        : 'Workflow Block'}
                  </h3>
                  <p className='mt-1 text-base font-semibold text-slate-100'>
                    {block.metadata?.name ?? blockConfig?.name ?? block.id}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] ${statusStyles[effectiveStatus]}`}
                >
                  {STATUS_LABEL[effectiveStatus]}
                </span>
              </div>
              <p className='text-xs text-slate-400'>
                {blockConfig?.description ?? block.metadata?.description ?? 'No description available.'}
              </p>
            </div>

            <div className='space-y-2'>
              <label className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
                Display Name
              </label>
              <input
                value={block.metadata?.name ?? ''}
                onChange={(event) => onChangeLabel(event.target.value)}
                placeholder='Untitled block'
                className='w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none'
              />
            </div>

            <div className='grid grid-cols-2 gap-3 text-xs text-slate-300'>
              <div className='rounded-lg border border-slate-800/60 bg-slate-900/60 p-3'>
                <div className='text-slate-500'>Block Type</div>
                <div className='font-semibold uppercase tracking-wide'>{blockConfig?.type ?? block.id}</div>
              </div>
              <div className='rounded-lg border border-slate-800/60 bg-slate-900/60 p-3'>
                <div className='text-slate-500'>Tool ID</div>
                <div className='font-semibold'>{block.config.tool || '—'}</div>
              </div>
            </div>

            {blockConfig?.bestPractices && (
              <div className='space-y-2 rounded-lg border border-blue-500/20 bg-blue-900/10 p-3 text-xs text-blue-100'>
                <span className='font-semibold uppercase tracking-wide text-blue-300'>Best Practices</span>
                <p className='whitespace-pre-line leading-relaxed text-blue-200/90'>
                  {blockConfig.bestPractices.trim()}
                </p>
              </div>
            )}

            <div className='space-y-2'>
              <h4 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>Inputs</h4>
              <div className='space-y-2 rounded-lg border border-slate-800/60 bg-slate-900/60 p-3'>
                {Object.entries(block.inputs ?? {}).length === 0 && (
                  <p className='text-xs text-slate-500'>This block does not declare any structured inputs.</p>
                )}
                {Object.entries(block.inputs ?? {}).map(([key, value]) => (
                  <div key={key} className='flex items-center justify-between text-xs'>
                    <span className='font-medium text-slate-200'>{key}</span>
                    <span className='rounded-md border border-slate-700/70 px-2 py-0.5 text-[11px] uppercase tracking-wide text-slate-400'>
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className='space-y-2'>
              <h4 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>Outputs</h4>
              <div className='space-y-2 rounded-lg border border-slate-800/60 bg-slate-900/60 p-3'>
                {Object.entries(block.outputs ?? {}).length === 0 && (
                  <p className='text-xs text-slate-500'>
                    Outputs are inferred dynamically when the workflow runs.
                  </p>
                )}
                {Object.entries(block.outputs ?? {}).map(([key, value]) => (
                  <div key={key} className='space-y-1 text-xs text-slate-200'>
                    <div className='font-medium'>{key}</div>
                    <div className='rounded-md border border-slate-800/70 bg-slate-950/60 px-2 py-1 text-[11px] text-slate-400'>
                      {typeof value === 'string' ? value : JSON.stringify(value)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {!!blockConfig?.subBlocks?.length && (
              <div className='space-y-2'>
                <h4 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>Parameters</h4>
                <div className='space-y-2 rounded-lg border border-slate-800/60 bg-slate-900/60 p-3'>
                  <div
                    className='grid gap-3'
                    style={{
                      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    }}
                  >
                    {blockConfig.subBlocks
                      .filter((subBlock) => shouldRenderSubBlock(subBlock, params))
                      .map((subBlock) => (
                        <div
                          key={subBlock.id}
                          className={subBlock.layout === 'half' ? '' : 'col-span-full'}
                        >
                          <SubBlockField
                            blockId={block.id}
                            subBlock={subBlock}
                            value={params[subBlock.id]}
                            onChange={(value) => onUpdateParam(subBlock.id, value)}
                          />
                        </div>
                      ))}
                    {(!blockConfig.subBlocks.some((subBlock) =>
                      shouldRenderSubBlock(subBlock, params)
                    )) && (
                      <p className='text-xs text-slate-500'>
                        No configurable parameters for this block at the moment.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {docsLink && (
              <div className='rounded-lg border border-slate-800/60 bg-slate-900/60 p-3 text-xs'>
                <div className='font-semibold text-slate-100'>Documentation</div>
                <a
                  href={docsLink}
                  target='_blank'
                  rel='noreferrer'
                  className='mt-1 inline-flex items-center gap-1 text-blue-300 hover:text-blue-200'
                >
                  View block docs
                </a>
              </div>
            )}
          </div>
        ) : activeTab === 'inspector' ? (
          <p className='text-sm text-slate-400'>Select a block on the canvas to inspect its configuration.</p>
        ) : null}

        {activeTab === 'console' && (
          <div className='space-y-3 text-sm text-slate-300'>
            <h3 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>Workflow Notes</h3>
            <p>
              Use the workflow console to coordinate outputs with the rest of your team. Notes you add here persist
              between runs when saved via Electron storage.
            </p>
            <textarea
              className='h-40 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none'
              placeholder='Document learnings, model prompts, or next steps for this workflow.'
            />
          </div>
        )}

        {activeTab === 'copilot' && (
          <div className='space-y-3 text-sm text-slate-300'>
            <h3 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>Copilot Preview</h3>
            <p>
              The Copilot experience is coming soon to the desktop app. For now, this space shows suggested next steps
              and best practices while building your workflow.
            </p>
            <ul className='list-disc space-y-2 pl-5 text-xs text-slate-400'>
              <li>Drag blocks from the palette to outline the automation path.</li>
              <li>Connect blocks in the canvas to establish execution order.</li>
              <li>Run the workflow to validate the path and inspect outputs.</li>
            </ul>
          </div>
        )}
      </div>
    </aside>
  )
}

