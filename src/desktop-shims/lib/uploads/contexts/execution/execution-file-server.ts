import type { ExecutionFileMetadata } from './execution-file-helpers'

export async function getExecutionFiles(_executionId: string): Promise<ExecutionFileMetadata[]> {
  return []
}

export async function storeExecutionFiles(
  _executionId: string,
  _files: ExecutionFileMetadata[]
): Promise<void> {}

export async function addExecutionFile(
  _executionId: string,
  _file: ExecutionFileMetadata
): Promise<void> {}

export async function getExpiredFiles(): Promise<ExecutionFileMetadata[]> {
  return []
}

export async function cleanupExpiredFileMetadata(): Promise<number> {
  return 0
}




