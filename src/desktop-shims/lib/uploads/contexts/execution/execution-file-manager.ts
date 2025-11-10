import type { UserFile } from '@/executor/types'
import { generateExecutionFileKey, generateFileId } from './execution-file-helpers'

interface UploadContext {
  workspaceId: string
  workflowId: string
  executionId: string
}

const inMemoryFiles = new Map<string, UserFile>()

export async function uploadExecutionFile(
  context: UploadContext,
  buffer: Buffer,
  fileName: string,
  mimeType?: string,
  _isAsync?: boolean
): Promise<UserFile> {
  const key = generateExecutionFileKey(context, fileName)
  const file: UserFile = {
    id: generateFileId(),
    name: fileName,
    url: '',
    size: buffer.length,
    type: mimeType ?? 'application/octet-stream',
    key,
    uploadedAt: new Date().toISOString(),
    expiresAt: '',
  }
  inMemoryFiles.set(key, file)
  return file
}

export async function downloadExecutionFile(_userFile: UserFile): Promise<Buffer> {
  return Buffer.from('')
}

export async function generateExecutionFileDownloadUrl(userFile: UserFile): Promise<string> {
  return `file://${userFile.key}`
}

export async function deleteExecutionFile(userFile: UserFile): Promise<void> {
  inMemoryFiles.delete(userFile.key)
}




