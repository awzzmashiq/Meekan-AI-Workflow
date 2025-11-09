const { contextBridge, ipcRenderer } = require('electron');

const hasElectronAPI =
  Object.prototype.hasOwnProperty.call(globalThis, 'electronAPI') ||
  Object.prototype.hasOwnProperty.call(globalThis.window ?? {}, 'electronAPI')

if (!hasElectronAPI) {
  contextBridge.exposeInMainWorld('electronAPI', {
    // Workflow operations
    executeWorkflow: (workflow, input) =>
      ipcRenderer.invoke('execute-workflow', workflow, input),

    saveWorkflow: (workflow) =>
      ipcRenderer.invoke('save-workflow', workflow),

    loadWorkflow: (id) =>
      ipcRenderer.invoke('load-workflow', id),

    listWorkflows: () =>
      ipcRenderer.invoke('list-workflows'),

    deleteWorkflow: (id) =>
      ipcRenderer.invoke('delete-workflow', id),

    renameWorkflow: (id, name) =>
      ipcRenderer.invoke('rename-workflow', id, name),

    // Execution logs
    saveExecutionLog: (log) =>
      ipcRenderer.invoke('save-execution-log', log),

    getExecutionLogs: (workflowId, limit) =>
      ipcRenderer.invoke('get-execution-logs', workflowId, limit),

    // File operations
    openFileDialog: () =>
      ipcRenderer.invoke('open-file-dialog'),

    saveFileDialog: (data, defaultPath) =>
      ipcRenderer.invoke('save-file-dialog', data, defaultPath),

    // System operations
    showNotification: (title, body) =>
      ipcRenderer.invoke('show-notification', title, body),

    // Settings
    getSettings: () =>
      ipcRenderer.invoke('get-settings'),

    updateSettings: (settings) =>
      ipcRenderer.invoke('update-settings', settings),

    // Copilot operations
    copilot: {
      sendMessage: (params) =>
        ipcRenderer.invoke('copilot-send-message', params),
      createChat: (params) =>
        ipcRenderer.invoke('copilot-create-chat', params),
      getChats: (params) =>
        ipcRenderer.invoke('copilot-get-chats', params),
      getChat: (params) =>
        ipcRenderer.invoke('copilot-get-chat', params),
      saveChat: (params) =>
        ipcRenderer.invoke('copilot-save-chat', params),
      deleteChat: (params) =>
        ipcRenderer.invoke('copilot-delete-chat', params),
      updateChatTitle: (params) =>
        ipcRenderer.invoke('copilot-update-chat-title', params),
    },

    // Platform info
    platform: process.platform,
    version: process.versions.electron,
  })
}

if (!globalThis.window?.electron) {
  globalThis.window = globalThis.window ?? {}
  globalThis.window.electron = {
    ipcRenderer: {
      invoke: (channel, ...args) => ipcRenderer.invoke(channel, ...args),
      on: (channel, callback) => ipcRenderer.on(channel, callback),
      removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel),
    },
  }
}
















