export async function startWorkflowStreaming(): Promise<void> {
  throw new Error('Workflow streaming is not available in the desktop renderer')
}

export function stopWorkflowStreaming(): void {
  // no-op in desktop renderer
}

