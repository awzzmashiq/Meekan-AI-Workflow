const { app, BrowserWindow, ipcMain, dialog, Notification } = require('electron');
const path = require('path');

// Database will be initialized after build
let WorkflowDB;
try {
  // Try to load from built dist folder
  WorkflowDB = require('../dist/services/database').WorkflowDB;
} catch (error) {
  // Fallback: use better-sqlite3 directly if not built yet
  console.warn('Database module not found in dist, using direct SQLite');
  const Database = require('better-sqlite3');
  
  // Simple WorkflowDB class for development
  class SimpleWorkflowDB {
    constructor(dbPath) {
      this.db = new Database(dbPath);
      this.initSchema();
    }
    
    initSchema() {
      this.db.exec(`
        CREATE TABLE IF NOT EXISTS workflows (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          description TEXT,
          data TEXT NOT NULL,
          created_at INTEGER NOT NULL,
          updated_at INTEGER NOT NULL
        );
        
        CREATE TABLE IF NOT EXISTS copilot_chats (
          id TEXT PRIMARY KEY,
          workflow_id TEXT,
          title TEXT,
          model TEXT NOT NULL,
          messages TEXT NOT NULL,
          created_at INTEGER NOT NULL,
          updated_at INTEGER NOT NULL
        );
        
        CREATE INDEX IF NOT EXISTS idx_copilot_chats_workflow 
          ON copilot_chats(workflow_id);
        CREATE INDEX IF NOT EXISTS idx_copilot_chats_updated 
          ON copilot_chats(updated_at DESC);
      `);
    }
    
    saveWorkflow(workflow) {
      const stmt = this.db.prepare(`
        INSERT INTO workflows (id, name, description, data, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          name = excluded.name,
          description = excluded.description,
          data = excluded.data,
          updated_at = excluded.updated_at
      `);
      const now = Date.now();
      stmt.run(
        workflow.id || `workflow-${now}`,
        workflow.blocks?.find(b => b.metadata?.id === 'starter')?.metadata?.name || 'Untitled',
        '',
        JSON.stringify(workflow),
        now,
        now
      );
    }
    
    listWorkflows() {
      return this.db.prepare('SELECT id, name, description, updated_at FROM workflows ORDER BY updated_at DESC').all();
    }
    
    getWorkflow(id) {
      const row = this.db.prepare('SELECT data FROM workflows WHERE id = ?').get(id);
      return row ? JSON.parse(row.data) : null;
    }
    
    deleteWorkflow(id) {
      this.db.prepare('DELETE FROM workflows WHERE id = ?').run(id);
    }
    
    // Copilot chat methods
    saveCopilotChat(chat) {
      const stmt = this.db.prepare(`
        INSERT INTO copilot_chats (id, workflow_id, title, model, messages, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          workflow_id = excluded.workflow_id,
          title = excluded.title,
          model = excluded.model,
          messages = excluded.messages,
          updated_at = excluded.updated_at
      `);
      stmt.run(
        chat.id,
        chat.workflowId || null,
        chat.title || null,
        chat.model || 'claude-3.5-sonnet',
        JSON.stringify(chat.messages || []),
        chat.createdAt || Date.now(),
        chat.updatedAt || Date.now()
      );
    }
    
    getCopilotChats(workflowId) {
      const rows = this.db
        .prepare('SELECT * FROM copilot_chats WHERE workflow_id = ? ORDER BY updated_at DESC')
        .all(workflowId);
      return rows.map((row) => ({
        id: row.id,
        workflowId: row.workflow_id,
        title: row.title,
        model: row.model,
        messages: JSON.parse(row.messages || '[]'),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));
    }
    
    getCopilotChat(chatId) {
      const row = this.db
        .prepare('SELECT * FROM copilot_chats WHERE id = ?')
        .get(chatId);
      if (!row) return null;
      return {
        id: row.id,
        workflowId: row.workflow_id,
        title: row.title,
        model: row.model,
        messages: JSON.parse(row.messages || '[]'),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    }
    
    deleteCopilotChat(chatId) {
      this.db.prepare('DELETE FROM copilot_chats WHERE id = ?').run(chatId);
    }
    
    updateCopilotChatTitle(chatId, title) {
      this.db
        .prepare('UPDATE copilot_chats SET title = ?, updated_at = ? WHERE id = ?')
        .run(title, Date.now(), chatId);
    }
  }
  
  WorkflowDB = SimpleWorkflowDB;
}

let mainWindow;
let workflowDB;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
    },
    icon: path.join(__dirname, '../assets/icon.png'),
    title: 'Meekan AI Desktop',
  });

  // Initialize database
  const userDataPath = app.getPath('userData');
  const dbPath = path.join(userDataPath, 'meekan.db');
  workflowDB = new WorkflowDB(dbPath);

  // Load the app
  // Default to development mode if NODE_ENV is not explicitly set to 'production'
  const isDev = process.env.NODE_ENV !== 'production';
  
  if (isDev) {
    // Wait for Vite dev server to be ready, then load
    let devServerTimeout;
    const checkServer = setInterval(() => {
      const http = require('http');
      const req = http.get('http://localhost:5173', (res) => {
        if (res.statusCode === 200) {
          clearInterval(checkServer);
          clearTimeout(devServerTimeout);
          mainWindow.loadURL('http://localhost:5173');
          mainWindow.webContents.openDevTools();
        }
      });
      req.on('error', () => {
        // Server not ready yet, continue waiting
      });
      req.end();
    }, 500);
    
    // Timeout after 30 seconds
    devServerTimeout = setTimeout(() => {
      clearInterval(checkServer);
      console.error('Vite dev server did not start in time');
    }, 30000);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers - Workflow Operations

// IPC Handlers - Workflow Operations
ipcMain.handle('execute-workflow', async (event, workflow, input) => {
  try {
    // Import executor dynamically to handle ESM
    // Try dist first (production), then fallback to source (development)
    const fs = require('fs');
    const path = require('path');
    
    let executorModule;
    const distPath = path.join(__dirname, '../dist/core/executor/index.js');
    
    // Try dist first (if built)
    if (fs.existsSync(distPath)) {
      try {
        executorModule = await import(distPath);
      } catch (error) {
        console.error('[Electron IPC] Failed to import executor from dist:', error.message);
        throw error;
      }
    } else {
      // In development, we need to build first
      console.error('[Electron IPC] dist folder not found. Please run: npm run build');
      throw new Error('Executor module not found. Please build the project first: npm run build');
    }
    
    const { Executor } = executorModule;
    const executor = new Executor({
      workflow,
      envVarValues: {},
      workflowInput: input || {},
      workflowVariables: {},
      contextExtensions: {
        executionId: `exec-${Date.now()}`,
        workspaceId: 'desktop-workspace',
      },
    });
    const executionId = `exec-${Date.now()}`;
    const result = await executor.execute(executionId);
    return result;
  } catch (error) {
    console.error('Error executing workflow:', error);
    throw error;
  }
});

ipcMain.handle('save-workflow', async (event, workflow) => {
  try {
    workflowDB.saveWorkflow(workflow);
    return { success: true };
  } catch (error) {
    console.error('Error saving workflow:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('load-workflow', async (event, id) => {
  try {
    const workflow = workflowDB.getWorkflow(id);
    return workflow;
  } catch (error) {
    console.error('Error loading workflow:', error);
    return null;
  }
});

ipcMain.handle('list-workflows', async () => {
  try {
    return workflowDB.listWorkflows();
  } catch (error) {
    console.error('Error listing workflows:', error);
    return [];
  }
});

ipcMain.handle('delete-workflow', async (event, id) => {
  try {
    workflowDB.deleteWorkflow(id);
    return { success: true };
  } catch (error) {
    console.error('Error deleting workflow:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('rename-workflow', async (event, id, name) => {
  try {
    workflowDB.updateWorkflowName(id, name);
    return { success: true };
  } catch (error) {
    console.error('Error renaming workflow:', error);
    return { success: false, error: error.message };
  }
});

// IPC Handlers - Execution Logs
ipcMain.handle('save-execution-log', async (event, log) => {
  try {
    workflowDB.saveExecutionLog(log);
    return { success: true };
  } catch (error) {
    console.error('Error saving execution log:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('get-execution-logs', async (event, workflowId, limit = 100) => {
  try {
    return workflowDB.getExecutionLogs(workflowId, limit);
  } catch (error) {
    console.error('Error getting execution logs:', error);
    return [];
  }
});

// IPC Handlers - File Operations
ipcMain.handle('open-file-dialog', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'JSON Files', extensions: ['json'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });

  if (result.canceled) {
    return null;
  }

  const fs = require('fs').promises;
  const filePath = result.filePaths[0];
  const content = await fs.readFile(filePath, 'utf-8');
  return { filePath, content };
});

ipcMain.handle('save-file-dialog', async (event, data, defaultPath) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    defaultPath: defaultPath || 'workflow.json',
    filters: [
      { name: 'JSON Files', extensions: ['json'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });

  if (result.canceled) {
    return { success: false };
  }

  const fs = require('fs').promises;
  await fs.writeFile(result.filePath, data, 'utf-8');
  return { success: true, filePath: result.filePath };
});

// IPC Handlers - System Operations
ipcMain.handle('show-notification', async (event, title, body) => {
  if (Notification.isSupported()) {
    new Notification({ title, body }).show();
  }
  return { success: true };
});

// IPC Handlers - Settings
ipcMain.handle('get-settings', async () => {
  try {
    return workflowDB.getSettings();
  } catch (error) {
    console.error('Error getting settings:', error);
    return {};
  }
});

ipcMain.handle('update-settings', async (event, settings) => {
  try {
    workflowDB.updateSettings(settings);
    return { success: true };
  } catch (error) {
    console.error('Error updating settings:', error);
    return { success: false, error: error.message };
  }
});

// IPC Handlers - Copilot Operations
// Note: Actual AI integration will be added in Phase 4
// For now, these handlers provide the structure and basic chat persistence

ipcMain.handle('copilot-send-message', async (event, params) => {
  try {
    const { message, workflowId, chatId, model, mode, stream, contexts, fileAttachments } = params;
    
    console.log('[Electron IPC] copilot-send-message received', {
      workflowId,
      chatId,
      model,
      mode,
      messageLength: message?.length,
      messagePreview: message?.substring(0, 100),
      contextCount: contexts?.length || 0,
      fileAttachmentCount: fileAttachments?.length || 0,
      stream: stream !== false,
    });

    // Import AI handler dynamically (ESM)
    // Try dist first (production), then fallback to source (development)
    console.log('[Electron IPC] Importing AI handler');
    const fs = require('fs');
    const path = require('path');
    
    let aiHandlerModule;
    const distPath = path.join(__dirname, '../dist/core/services/copilot/ai-handler.js');
    const srcPath = path.join(__dirname, '../src/core/services/copilot/ai-handler.ts');
    
    // Try dist first (if built)
    if (fs.existsSync(distPath)) {
      try {
        console.log('[Electron IPC] Trying dist path:', distPath);
        aiHandlerModule = await import(distPath);
        console.log('[Electron IPC] Successfully imported from dist');
      } catch (error) {
        console.error('[Electron IPC] Failed to import from dist:', error.message);
        throw error;
      }
    } else {
      // In development, we need to build first or use a TS runner
      // For now, require the user to build: npm run build
      console.error('[Electron IPC] dist folder not found. Please run: npm run build');
      throw new Error('AI handler module not found. Please build the project first: npm run build');
    }
    
    const { handleCopilotMessage, streamToSSE } = aiHandlerModule;
    console.log('[Electron IPC] AI handler imported successfully');
    
    // Get provider config from environment or params
    const providerConfig = params.providerConfig || {
      provider: process.env.COPILOT_PROVIDER || 'anthropic',
      model: model || process.env.COPILOT_MODEL || 'claude-3-5-sonnet-20241022',
      apiKey: process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY || '',
    };
    
    console.log('[Electron IPC] Provider config', {
      provider: providerConfig.provider,
      model: providerConfig.model,
      hasApiKey: !!providerConfig.apiKey,
    });

    // Create conversation history from chat
    let conversationHistory = [];
    if (chatId) {
      console.log('[Electron IPC] Loading conversation history', { chatId });
      const chat = workflowDB.getCopilotChat(chatId);
      if (chat && chat.messages) {
        conversationHistory = chat.messages.map(msg => ({
          role: msg.role,
          content: msg.content,
        }));
        console.log('[Electron IPC] Conversation history loaded', {
          chatId,
          messageCount: conversationHistory.length,
        });
      } else {
        console.log('[Electron IPC] No chat found or no messages', { chatId });
      }
    } else {
      console.log('[Electron IPC] No chatId provided, using empty conversation history');
    }

    // Get workflow loading function
    const getWorkflow = async (wfId) => {
      console.log('[Electron IPC] getWorkflow called', { workflowId: wfId });
      try {
        const loaded = workflowDB.getWorkflow(wfId);
        if (loaded) {
          console.log('[Electron IPC] Workflow loaded', {
            workflowId: wfId,
            blockCount: loaded.blocks?.length || 0,
          });
          return loaded;
        } else {
          console.log('[Electron IPC] Workflow not found', { workflowId: wfId });
          return null;
        }
      } catch (error) {
        console.error('[Electron IPC] Error loading workflow', { error, workflowId: wfId });
        return null;
      }
    };

    // Generate streaming response
    console.log('[Electron IPC] Calling handleCopilotMessage', {
      messageLength: message?.length,
      workflowId,
      chatId,
      model: providerConfig.model,
      mode: mode || 'agent',
      conversationHistoryLength: conversationHistory.length,
      contextCount: params.contexts?.length || 0,
    });
    
    // Track workflow updates from tool calls
    let lastWorkflowUpdate = null;
    
    const streamGenerator = handleCopilotMessage(message, {
      workflowId,
      chatId,
      model: providerConfig.model,
      mode: mode || 'agent',
      conversationHistory,
      providerConfig,
      contexts: params.contexts,
      getWorkflow,
    });
    
    console.log('[Electron IPC] Stream generator created');

    // Wrapper to track workflow updates
    async function* trackWorkflowUpdates(generator) {
      for await (const chunk of generator) {
        // Track workflow updates from tool results
        // workflowState can be at chunk.data.workflowState or chunk.data.result?.workflowState
        const workflowState = chunk.data?.workflowState || chunk.data?.result?.workflowState;
        if (chunk.type === 'tool_result' && chunk.toolName === 'edit_workflow' && workflowState) {
          lastWorkflowUpdate = workflowState;
          console.log('[Electron IPC] Workflow update detected in tool result', {
            workflowId,
            toolName: chunk.toolName,
            blockCount: lastWorkflowUpdate.blocks?.length || 0,
          });
        }
        yield chunk;
      }
      
      // Save workflow if it was updated
      if (lastWorkflowUpdate) {
        try {
          console.log('[Electron IPC] Saving workflow after tool execution', {
            workflowId,
            blockCount: lastWorkflowUpdate.blocks?.length || 0,
          });
          workflowDB.saveWorkflow(lastWorkflowUpdate);
          console.log('[Electron IPC] Workflow saved successfully');
        } catch (saveError) {
          console.error('[Electron IPC] Error saving workflow after tool execution', {
            error: saveError,
            workflowId,
          });
        }
      }
    }

    if (stream !== false) {
      // Return streaming response
      console.log('[Electron IPC] Creating SSE stream');
      const sseStream = await streamToSSE(trackWorkflowUpdates(streamGenerator));
      console.log('[Electron IPC] SSE stream created, returning to renderer');
      return {
        success: true,
        stream: sseStream,
      };
    } else {
      // Collect all chunks for non-streaming
      console.log('[Electron IPC] Collecting all chunks (non-streaming mode)');
      const chunks = [];
      for await (const chunk of trackWorkflowUpdates(streamGenerator)) {
        chunks.push(chunk);
        console.log('[Electron IPC] Chunk received', { type: chunk.type });
      }
      console.log('[Electron IPC] All chunks collected', { chunkCount: chunks.length });
      return {
        success: true,
        chunks,
      };
    }
  } catch (error) {
    console.error('[Electron IPC] Error sending copilot message:', {
      error: error.message,
      stack: error.stack,
      workflowId: params?.workflowId,
      chatId: params?.chatId,
    });
    return { 
      success: false, 
      error: error.message || 'Failed to send message' 
    };
  }
});

ipcMain.handle('copilot-create-chat', async (event, params) => {
  try {
    const { workflowId } = params;
    const chatId = `chat-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    
    const chat = {
      id: chatId,
      workflowId: workflowId || null,
      title: null,
      model: 'claude-3.5-sonnet',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    
    workflowDB.saveCopilotChat(chat);
    return { success: true, chat };
  } catch (error) {
    console.error('Error creating copilot chat:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('copilot-get-chats', async (event, params) => {
  try {
    const { workflowId } = params;
    if (!workflowId) {
      return { success: true, chats: [] };
    }
    
    const chats = workflowDB.getCopilotChats(workflowId);
    return { success: true, chats };
  } catch (error) {
    console.error('Error getting copilot chats:', error);
    return { success: false, error: error.message, chats: [] };
  }
});

ipcMain.handle('copilot-get-chat', async (event, params) => {
  try {
    const { chatId } = params;
    const chat = workflowDB.getCopilotChat(chatId);
    return { success: true, chat };
  } catch (error) {
    console.error('Error getting copilot chat:', error);
    return { success: false, error: error.message, chat: null };
  }
});

ipcMain.handle('copilot-save-chat', async (event, params) => {
  try {
    const { chat } = params;
    workflowDB.saveCopilotChat(chat);
    return { success: true };
  } catch (error) {
    console.error('Error saving copilot chat:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('copilot-delete-chat', async (event, params) => {
  try {
    const { chatId } = params;
    workflowDB.deleteCopilotChat(chatId);
    return { success: true };
  } catch (error) {
    console.error('Error deleting copilot chat:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('copilot-update-chat-title', async (event, params) => {
  try {
    const { chatId, title } = params;
    workflowDB.updateCopilotChatTitle(chatId, title);
    return { success: true };
  } catch (error) {
    console.error('Error updating copilot chat title:', error);
    return { success: false, error: error.message };
  }
});





