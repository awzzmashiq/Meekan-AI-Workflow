export type FileInfo = {
  key: string
  url: string
  size: number
  mimeType: string
}

export type CustomStorageConfig = Record<string, unknown>

export async function uploadFile(
  key: string,
  _buffer: Buffer,
  _config?: CustomStorageConfig
): Promise<FileInfo> {
  return {
    key,
    url: `file://${key}`,
    size: 0,
    mimeType: 'application/octet-stream',
  }
}

export async function downloadFile(_key: string, _config?: CustomStorageConfig): Promise<Buffer> {
  return Buffer.from('')
}

export async function deleteFile(_key: string): Promise<void> {}

export function getStorageProvider(): 'blob' | 's3' | 'local' {
  return 'local'
}

export function isUsingCloudStorage(): boolean {
  return false
}

export function getServePathPrefix(): string {
  return ''
}




