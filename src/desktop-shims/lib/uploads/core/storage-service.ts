import type { FileInfo } from './storage-client'

export interface UploadFileOptions {
  key: string
  buffer: Buffer
}

export interface DownloadFileOptions {
  key: string
}

export interface DeleteFileOptions {
  key: string
}

export interface GeneratePresignedUrlOptions {
  key: string
}

export interface PresignedUrlResponse {
  url: string
  fields?: Record<string, string>
}

export async function uploadFile(options: UploadFileOptions): Promise<FileInfo> {
  return {
    key: options.key,
    url: `file://${options.key}`,
    size: options.buffer.length,
    mimeType: 'application/octet-stream',
  }
}

export async function downloadFile(_options: DownloadFileOptions): Promise<Buffer> {
  return Buffer.from('')
}

export async function deleteFile(_options: DeleteFileOptions): Promise<void> {}

export async function generatePresignedUploadUrl(
  options: GeneratePresignedUrlOptions
): Promise<PresignedUrlResponse> {
  return { url: `file://${options.key}` }
}

export async function generateBatchPresignedUploadUrls(
  options: GeneratePresignedUrlOptions[]
): Promise<PresignedUrlResponse[]> {
  return options.map((opt) => ({ url: `file://${opt.key}` }))
}

export async function generatePresignedDownloadUrl(
  options: GeneratePresignedUrlOptions
): Promise<PresignedUrlResponse> {
  return { url: `file://${options.key}` }
}

export function hasCloudStorage(): boolean {
  return false
}

export function getStorageProviderName(): 'Azure Blob' | 'S3' | 'Local' {
  return 'Local'
}




