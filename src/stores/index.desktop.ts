'use client'

import { useEffect } from 'react'
import { createLogger } from '@/utils/logger'
import { useExecutionStore } from '@/stores/execution/store'
import { useConsoleStore } from '@/stores/panel/console/store'
import { useVariablesStore } from '@/stores/panel/variables/store'
import { useEnvironmentStore } from '@/stores/settings/environment/store'
import { useWorkflowRegistry } from '@/stores/workflows/registry/store'
import { useSubBlockStore } from '@/stores/workflows/subblock/store'
import { useWorkflowStore } from '@/stores/workflows/workflow/store'

const logger = createLogger('Stores')

let appFullyInitialized = false
let dataInitialized = false

async function initializeApplication(): Promise<void> {
  if (typeof window === 'undefined' || appFullyInitialized) return

  try {
    await useEnvironmentStore.getState().loadEnvironmentVariables?.()
    dataInitialized = true
  } catch (error) {
    logger.warn('Environment initialization failed (desktop shim)', { error })
    dataInitialized = false
  } finally {
    appFullyInitialized = true
  }
}

export function isAppInitialized(): boolean {
  return appFullyInitialized
}

export function isDataInitialized(): boolean {
  return dataInitialized
}

export function useAppInitialization() {
  useEffect(() => {
    initializeApplication()
  }, [])
}

export async function reinitializeAfterLogin(): Promise<void> {
  dataInitialized = false
  appFullyInitialized = false
  resetAllStores()
  await initializeApplication()
}

export function useLoginInitialization() {
  useEffect(() => {
    reinitializeAfterLogin()
  }, [])
}

if (typeof window !== 'undefined') {
  initializeApplication()
}

export {
  useWorkflowStore,
  useWorkflowRegistry,
  useEnvironmentStore,
  useExecutionStore,
  useConsoleStore,
  useVariablesStore,
  useSubBlockStore,
}

export const resetAllStores = () => {
  useWorkflowRegistry.setState({
    workflows: {},
    activeWorkflowId: null,
    isLoading: false,
    error: null,
  })
  useWorkflowStore.getState().clear()
  useSubBlockStore.getState().clear()
  useEnvironmentStore.setState({
    variables: {},
    isLoading: false,
    error: null,
  })
  useExecutionStore.getState().reset()
  useConsoleStore.setState({ entries: [], isOpen: false })
  useVariablesStore.setState({ variables: {} })
}

export const logAllStores = () => {
  return {
    workflow: useWorkflowStore.getState(),
    workflowRegistry: useWorkflowRegistry.getState(),
    environment: useEnvironmentStore.getState(),
    execution: useExecutionStore.getState(),
    console: useConsoleStore.getState(),
    variables: useVariablesStore.getState(),
    subBlock: useSubBlockStore.getState(),
  }
}

