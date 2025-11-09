import { useMemo, useState } from 'react'
import { Filter, Package, Sparkles, Zap } from 'lucide-react'

import type { BlockConfig } from '@/blocks/types'

interface BlockPaletteProps {
  blocks: BlockConfig[]
  onAddBlock: (block: BlockConfig) => void
}

interface PaletteSection {
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  filter: (block: BlockConfig) => boolean
}

const sections: PaletteSection[] = [
  {
    title: 'Triggers',
    description: 'Kick off a workflow from events, webhooks, chats, or schedules.',
    icon: Zap,
    filter: (block) => block.category === 'triggers',
  },
  {
    title: 'Core Blocks',
    description: 'Orchestrate actions, agents, knowledge, and automation logic.',
    icon: Sparkles,
    filter: (block) => block.category === 'blocks',
  },
  {
    title: 'Tooling',
    description: 'Expose reusable tools that can be nested inside agents and workflows.',
    icon: Package,
    filter: (block) => block.category === 'tools',
  },
]

export function BlockPalette({ blocks, onAddBlock }: BlockPaletteProps) {
  const [query, setQuery] = useState('')

  const filteredBlocks = useMemo(() => {
    if (!query.trim()) return blocks
    const lowered = query.trim().toLowerCase()
    return blocks.filter((block) => {
      return (
        block.name.toLowerCase().includes(lowered) ||
        block.description?.toLowerCase().includes(lowered) ||
        block.type.toLowerCase().includes(lowered)
      )
    })
  }, [blocks, query])

  const renderedSections = useMemo(() => {
    const matches = sections
      .map((section) => ({
        ...section,
        blocks: filteredBlocks
          .filter(section.filter)
          .sort((a, b) => a.name.localeCompare(b.name)),
      }))
      .filter((section) => section.blocks.length > 0)

    const unmatched = filteredBlocks.filter(
      (block) => !sections.some((section) => section.filter(block))
    )

    if (unmatched.length > 0) {
      matches.push({
        title: 'Additional Blocks',
        description: 'Blocks imported from Sim that do not have a desktop-specific category yet.',
        icon: Filter,
        filter: () => true,
        blocks: unmatched.sort((a, b) => a.name.localeCompare(b.name)),
      })
    }

    return matches
  }, [filteredBlocks])

  return (
    <aside className='flex w-72 flex-col border-r border-slate-800 bg-slate-950 p-4'>
      <header className='space-y-2'>
        <h2 className='flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-300'>
          <Sparkles className='h-4 w-4 text-blue-400' />
          Blocks & Tools
        </h2>
        <p className='text-xs text-slate-500'>
          Browse the full Sim catalogue. Click a block to add it to the canvas.
        </p>
        <div className='relative'>
          <input
            className='w-full rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none'
            placeholder='Search blocks…'
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <Filter className='pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-slate-600' />
        </div>
      </header>

      <div className='mt-4 flex-1 space-y-4 overflow-y-auto pr-2'>
        {renderedSections.map((section) => (
          <section
            key={section.title}
            className='space-y-3 rounded-xl border border-slate-800/80 bg-slate-900/50 p-3 shadow-inner shadow-slate-950/20'
          >
            <div className='flex items-start gap-3'>
              <section.icon className='mt-0.5 h-4 w-4 text-blue-300/80' />
              <div>
                <h3 className='text-sm font-semibold text-slate-100'>{section.title}</h3>
                <p className='text-xs text-slate-500'>{section.description}</p>
              </div>
            </div>

            <div className='space-y-2'>
              {section.blocks.map((block) => {
                const Icon = block.icon
                return (
                  <button
                    key={block.type}
                    type='button'
                    onClick={() => onAddBlock(block)}
                    className='group flex w-full items-center justify-between rounded-lg border border-slate-800/60 bg-slate-900/60 px-3 py-2 text-left text-sm text-slate-200 transition hover:border-slate-700 hover:bg-slate-900'
                  >
                    <div className='flex min-w-0 items-center gap-3'>
                      <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-700/60 bg-slate-950/70 text-slate-300'>
                        {Icon ? <Icon className='h-4 w-4' /> : <Sparkles className='h-4 w-4' />}
                      </div>
                      <div className='min-w-0'>
                        <div className='truncate text-xs font-semibold uppercase tracking-wide text-slate-400'>
                          {block.type.replace(/_/g, ' ')}
                        </div>
                        <div className='truncate text-sm font-medium text-slate-100'>
                          {block.name}
                        </div>
                        {block.description && (
                          <div className='truncate text-xs text-slate-500'>{block.description}</div>
                        )}
                      </div>
                    </div>
                    <span className='text-[11px] font-medium text-slate-500 group-hover:text-slate-300'>
                      Add
                    </span>
                  </button>
                )
              })}
            </div>
          </section>
        ))}

        {renderedSections.length === 0 && (
          <div className='rounded-lg border border-slate-800/80 bg-slate-900/60 px-3 py-6 text-center text-xs text-slate-500'>
            No blocks match your search. Try a different keyword.
          </div>
        )}
      </div>
    </aside>
  )
}

