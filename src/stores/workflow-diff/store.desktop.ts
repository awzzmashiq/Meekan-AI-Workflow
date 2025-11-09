'use client'

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { createLogger } from '@/utils/logger'
import type { WorkflowState } from '@/stores/workflows/workflow/types'

const logger = createLogger('WorkflowDiffStoreDesktop')

interface WorkflowDiffState {
  isShowingDiff: boolean
  isDiffReady: boolean
  diffWorkflow: WorkflowState | null
  diffAnalysis: unknown
  diffMetadata: { source: string; timestamp: number } | null
  diffError?: string | null
}

interface WorkflowDiffActions {
  setProposedChanges: (jsonContent: string) => Promise<void>
  mergeProposedChanges: (jsonContent: string) => Promise<void>
  clearDiff: () => void
  getCurrentWorkflowForCanvas: () => WorkflowState
  toggleDiffView: () => void
  acceptChanges: () => Promise<void>
  rejectChanges: () => Promise<void>
}

const initialState: WorkflowDiffState = {
  isShowingDiff: false,
  isDiffReady: false,
  diffWorkflow: null,
  diffAnalysis: null,
  diffMetadata: null,
  diffError: null,
}

export const useWorkflowDiffStore = create<WorkflowDiffState & WorkflowDiffActions>()(
  devtools((set, get) => ({
    ...initialState,
    async setProposedChanges(_jsonContent: string) {
      logger.warn('Workflow diff is not yet implemented in the desktop renderer.')
      set({ diffError: 'Diff preview is not available on desktop yet.' })
    },
    async mergeProposedChanges(jsonContent: string) {
      logger.warn('Workflow diff merge requested but not implemented', { jsonContent })
      set({ diffError: 'Diff merge is not available on desktop yet.' })
    },
    clearDiff() {
      set({ ...initialState })
    },
    getCurrentWorkflowForCanvas() {
      const { diffWorkflow } = get()
      if (!diffWorkflow) {
        throw new Error('No diff workflow available.')
      }
      return diffWorkflow
    },
    toggleDiffView() {
      set((state) => ({ isShowingDiff: !state.isShowingDiff }))
    },
    async acceptChanges() {
      logger.warn('acceptChanges is not available on desktop yet.')
    },
    async rejectChanges() {
      set({ ...initialState })
    },
  }))
)

