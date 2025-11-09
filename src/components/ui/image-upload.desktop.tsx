'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface ImageUploadProps {
  onUpload?: (url: string | null) => void
  title?: string
  description?: string
  className?: string
  disabled?: boolean
  hideHeader?: boolean
  value?: string | null
}

export function ImageUpload({
  onUpload,
  title = 'Image',
  description = 'Select an image to upload',
  className,
  disabled,
  hideHeader,
  value,
}: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(value ?? null)

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) {
      setPreview(null)
      onUpload?.(null)
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null
      setPreview(result)
      onUpload?.(result)
    }
    reader.readAsDataURL(file)
  }

  return (
    <div
      className={cn(
        hideHeader ? 'w-full space-y-4' : 'w-full max-w-md space-y-6 rounded-xl border p-6',
        className
      )}
    >
      {!hideHeader && (
        <div className='space-y-2'>
          <h3 className='font-medium text-lg'>{title}</h3>
          <p className='text-muted-foreground text-sm'>{description}</p>
        </div>
      )}

      <Input type='file' accept='image/*' onChange={handleChange} disabled={disabled} />

      {preview && (
        <div className='flex flex-col gap-2'>
          <img src={preview} alt='Preview' className='h-32 w-full rounded object-cover' />
          <Button variant='ghost' size='sm' onClick={() => setPreview(null)} disabled={disabled}>
            Remove
          </Button>
        </div>
      )}
    </div>
  )}




