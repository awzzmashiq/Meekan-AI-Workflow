import { useMemo } from 'react'

import type { SubBlockConfig } from '@/blocks/types'

interface SubBlockFieldProps {
  blockId: string
  subBlock: SubBlockConfig
  value: any
  onChange: (value: any) => void
}

interface DropdownOption {
  id: string
  label: string
}

const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean'

const normalizeValue = (value: any) => {
  if (value === undefined || value === null) {
    return ''
  }
  return value
}

const getDropdownOptions = (subBlock: SubBlockConfig): DropdownOption[] => {
  const { options } = subBlock
  if (!options) return []

  try {
    const resolved = typeof options === 'function' ? options() : options
    return resolved.map((option) => ({
      id: option.id,
      label: option.label,
    }))
  } catch (error) {
    console.warn('Failed to resolve dropdown options', {
      subBlock: subBlock.id,
      error,
    })
    return []
  }
}

const describeUnsupportedField = (type: string) => (
  <div className='rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200'>
    <p className='font-medium text-amber-100'>Unsupported field</p>
    <p className='mt-1 text-amber-200/90'>
      This desktop build does not yet support editing “{type}” parameters. Save your workflow in the
      hosted app to configure this value.
    </p>
  </div>
)

export function SubBlockField({ blockId, subBlock, value, onChange }: SubBlockFieldProps) {
  const normalizedValue = normalizeValue(value)
  const label = subBlock.title ?? subBlock.id
  const description = subBlock.description
  const isRequired = subBlock.required

  const options = useMemo(() => {
    if (subBlock.type === 'dropdown' || subBlock.type === 'combobox') {
      return getDropdownOptions(subBlock)
    }
    return []
  }, [subBlock])

  const handleChange = (next: any) => {
    if (subBlock.type === 'slider') {
      const numberValue = typeof next === 'number' ? next : Number(next)
      onChange(Number.isNaN(numberValue) ? 0 : numberValue)
      return
    }

    if (subBlock.type === 'switch') {
      onChange(Boolean(next))
      return
    }

    onChange(next)
  }

  return (
    <div className='space-y-2 text-xs text-slate-300'>
      <div className='flex items-center justify-between'>
        <div className='flex flex-col'>
          <span className='font-semibold text-slate-100'>
            {label}
            {isRequired && <span className='ml-1 text-rose-300'>*</span>}
          </span>
          {description && <span className='mt-1 text-[11px] text-slate-500'>{description}</span>}
        </div>
        <span className='rounded-md border border-slate-700/70 px-2 py-0.5 text-[10px] uppercase tracking-wide text-slate-500'>
          {subBlock.type}
        </span>
      </div>

      {(() => {
        switch (subBlock.type) {
          case 'short-input':
            return (
              <input
                type={subBlock.password ? 'password' : 'text'}
                className='w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none'
                placeholder={subBlock.placeholder}
                value={normalizedValue}
                onChange={(event) => handleChange(event.target.value)}
              />
            )
          case 'long-input':
            return (
              <textarea
                className='h-28 w-full resize-y rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none'
                rows={subBlock.rows ?? 4}
                placeholder={subBlock.placeholder}
                value={normalizedValue}
                onChange={(event) => handleChange(event.target.value)}
              />
            )
          case 'dropdown':
            return (
              <select
                className='w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none'
                value={normalizedValue || ''}
                onChange={(event) => handleChange(event.target.value)}
              >
                <option value=''>{subBlock.placeholder ?? 'Select an option'}</option>
                {options.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            )
          case 'combobox':
            return (
              <div className='space-y-1'>
                <input
                  list={`${blockId}-${subBlock.id}-options`}
                  className='w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none'
                  placeholder={subBlock.placeholder ?? 'Type or select...'}
                  value={normalizedValue}
                  onChange={(event) => handleChange(event.target.value)}
                />
                {options.length > 0 && (
                  <datalist id={`${blockId}-${subBlock.id}-options`}>
                    {options.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </datalist>
                )}
              </div>
            )
          case 'switch':
            return (
              <label className='flex items-center gap-2 text-sm'>
                <input
                  type='checkbox'
                  className='h-4 w-4 rounded border-slate-700 bg-slate-900 text-blue-500 focus:ring-blue-500'
                  checked={isBoolean(normalizedValue) ? normalizedValue : Boolean(normalizedValue)}
                  onChange={(event) => handleChange(event.target.checked)}
                />
                <span>{subBlock.placeholder ?? 'Enable'}</span>
              </label>
            )
          case 'slider': {
            const min = subBlock.min ?? 0
            const max = subBlock.max ?? 1
            const step = subBlock.step ?? 0.01
            const valueToUse = typeof normalizedValue === 'number' ? normalizedValue : Number(normalizedValue) || min
            return (
              <div className='space-y-2'>
                <input
                  type='range'
                  min={min}
                  max={max}
                  step={step}
                  value={valueToUse}
                  onChange={(event) => handleChange(Number(event.target.value))}
                  className='w-full'
                />
                <div className='flex items-center justify-between text-[11px] text-slate-400'>
                  <span>{min}</span>
                  <span className='font-semibold text-slate-200'>{valueToUse.toFixed(2)}</span>
                  <span>{max}</span>
                </div>
              </div>
            )
          }
          case 'code':
            return (
              <textarea
                className='h-40 w-full resize-y rounded-md border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-slate-100 focus:border-blue-500 focus:outline-none'
                placeholder={subBlock.placeholder ?? 'Enter code...'}
                value={normalizedValue}
                onChange={(event) => handleChange(event.target.value)}
              />
            )
          case 'table':
          case 'tool-input':
          case 'variables-input':
          case 'file-selector':
          case 'folder-selector':
          case 'project-selector':
          case 'channel-selector':
          case 'knowledge-base-selector':
          case 'knowledge-tag-filters':
          case 'document-selector':
          case 'document-tag-entry':
          case 'webhook-config':
          case 'trigger-config':
          case 'input-mapping':
          case 'schedule-config':
          case 'file-upload':
          case 'mcp-dynamic-args':
          case 'mcp-server-selector':
          case 'mcp-tool-selector':
          case 'condition-input':
          case 'eval-input':
          case 'time-input':
          case 'oauth-input':
            return describeUnsupportedField(subBlock.type)
          default:
            return describeUnsupportedField(subBlock.type)
        }
      })()}
    </div>
  )
}





