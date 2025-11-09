'use client'

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { createLogger } from '@/utils/logger'

const logger = createLogger('CopilotStoreDesktop')

interface CopilotChat {
  id: string
  title: string
  updatedAt: string
}

interface CopilotState {
  chats: CopilotChat[]
  isLoadingChats: boolean
  isSendingMessage: boolean
  currentChat: CopilotChat | null
  error: string | null
  workflowId: string | null
}

interface CopilotActions {
  loadChats: (force?: boolean) => Promise<void>
  selectChat: (chatId: string) => void
  deleteChat: (chatId: string) => Promise<void>
  clearError: () => void
  setWorkflowId: (workflowId: string | null) => Promise<void>
  createNewChat: () => void
  validateCurrentChat: () => void
  areChatsFresh: (_workflowId: string) => boolean
}

const initialState: CopilotState = {
  chats: [],
  isLoadingChats: false,
  isSendingMessage: false,
  currentChat: null,
  error: null,
  workflowId: null,
}

export const useCopilotStore = create<CopilotState & CopilotActions>()(
  devtools((set, get) => ({
    ...initialState,
    async loadChats() {
      logger.info('Copilot chats requested (desktop shim) – returning empty list')
      set({ chats: [], isLoadingChats: false })
    },
    selectChat(chatId: string) {
      const chat = get().chats.find((c) => c.id === chatId) || null
      set({ currentChat: chat })
    },
    async deleteChat(chatId: string) {
      logger.warn('deleteChat is not implemented in desktop shim', { chatId })
    },
    clearError() {
      set({ error: null })
    },
    async setWorkflowId(workflowId: string | null) {
      set({ workflowId })
    },
    createNewChat() {
      const newChat: CopilotChat = {
        id: `local-chat-${Date.now()}`,
        title: 'New Chat',
        updatedAt: new Date().toISOString(),
      }
      set({
        chats: [newChat, ...get().chats],
        currentChat: newChat,
      })
    },
    validateCurrentChat() {
      // No-op in desktop shim
    },
    areChatsFresh() {
      return false
    },
  }))
)

