'use client'

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import {
  type CopilotActions as FullCopilotActions,
  type CopilotChat,
  type CopilotMessage,
  type CopilotState as FullCopilotState,
} from '@/stores/copilot/types'
import { createLogger } from '@/utils/logger'

const logger = createLogger('CopilotStoreDesktop')

type DesktopCopilotState = Partial<FullCopilotState>
type DesktopCopilotActions = Partial<FullCopilotActions> & {
  setMessages?: (messages: CopilotMessage[]) => void
}

type DesktopCopilotStore = DesktopCopilotState & DesktopCopilotActions

type PlanTodosInput = Parameters<NonNullable<FullCopilotActions['setPlanTodos']>>[0]

const initialState: DesktopCopilotState = {
  chats: [],
  isLoadingChats: false,
  isSendingMessage: false,
  currentChat: null,
  error: null,
  workflowId: null,
  messages: [],
  planTodos: [],
  showPlanTodos: false,
}

export const useCopilotStore = create<DesktopCopilotStore>()(
  devtools((set, get) => ({
    ...initialState,
    async loadChats(force?: boolean) {
      logger.info('Copilot chats requested (desktop shim)', { force })
      set({ chats: [], isLoadingChats: false })
    },
    async selectChat(chat: CopilotChat) {
      const chats = (get().chats ?? []) as CopilotChat[]
      const existing = chats.find((c) => c.id === chat.id) || chat
      set({ currentChat: existing })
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
    async createNewChat() {
      const newChat: CopilotChat = {
        id: `local-chat-${Date.now()}`,
        title: 'New Chat',
        model: 'gpt-5-fast',
        messages: [],
        messageCount: 0,
        previewYaml: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      const existingChats = get().chats ?? []
      set({
        chats: [newChat, ...existingChats],
        currentChat: newChat,
      })
      return
    },
    validateCurrentChat() {
      logger.info('validateCurrentChat noop for desktop')
      return true
    },
    areChatsFresh() {
      return false
    },
    setMessages(messages: CopilotMessage[]) {
      set({ messages })
    },
    setPlanTodos(todos: PlanTodosInput) {
      set({ planTodos: todos, showPlanTodos: true })
    },
    updatePlanTodoStatus(id: string, status: 'executing' | 'completed') {
      set((state: DesktopCopilotStore) => {
        const currentTodos = (state.planTodos ?? []) as PlanTodosInput
        const updated = currentTodos.map((todo: PlanTodosInput[number]) =>
          todo.id === id ? { ...todo, completed: status === 'completed', executing: status === 'executing' } : todo
        ) as PlanTodosInput
        return { planTodos: updated }
      })
    },
    closePlanTodos() {
      set({ showPlanTodos: false })
    },
  }))
)

export {}

