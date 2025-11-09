import Database from 'better-sqlite3';
import type { SerializedWorkflow } from '@/serializer/types';

export interface ExecutionLog {
  id: string;
  workflowId: string;
  executionId: string;
  status: 'success' | 'error' | 'cancelled';
  logs?: any[];
  startedAt: number;
  endedAt?: number;
  durationMs?: number;
}

export interface WorkflowListItem {
  id: string;
  name: string;
  description?: string;
  updatedAt: number;
}

export class WorkflowDB {
  private db: Database.Database;

  constructor(dbPath: string) {
    this.db = new Database(dbPath);
    this.initSchema();
  }

  private initSchema() {
    // Enable WAL mode for better concurrency
    this.db.pragma('journal_mode = WAL');

    // Create workflows table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS workflows (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        data TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS execution_logs (
        id TEXT PRIMARY KEY,
        workflow_id TEXT NOT NULL,
        execution_id TEXT NOT NULL,
        status TEXT NOT NULL,
        logs TEXT,
        started_at INTEGER NOT NULL,
        ended_at INTEGER,
        duration_ms INTEGER,
        FOREIGN KEY (workflow_id) REFERENCES workflows(id)
          ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_execution_workflow 
        ON execution_logs(workflow_id);
      
      CREATE INDEX IF NOT EXISTS idx_execution_started 
        ON execution_logs(started_at DESC);
      
      CREATE INDEX IF NOT EXISTS idx_workflows_updated 
        ON workflows(updated_at DESC);

      -- Copilot chats table
      CREATE TABLE IF NOT EXISTS copilot_chats (
        id TEXT PRIMARY KEY,
        workflow_id TEXT,
        title TEXT,
        model TEXT NOT NULL,
        messages TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        FOREIGN KEY (workflow_id) REFERENCES workflows(id)
          ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_copilot_chats_workflow 
        ON copilot_chats(workflow_id);
      
      CREATE INDEX IF NOT EXISTS idx_copilot_chats_updated 
        ON copilot_chats(updated_at DESC);
    `);
  }

  /**
   * Save or update a workflow
   */
  saveWorkflow(workflow: SerializedWorkflow & { name?: string }): void {
    const stmt = this.db.prepare(`
      INSERT INTO workflows (id, name, description, data, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        description = excluded.description,
        data = excluded.data,
        updated_at = excluded.updated_at
    `);

    // Extract name from workflow object or from starter block metadata
    const workflowName = workflow.name || 
      workflow.blocks?.find(
        (block: SerializedWorkflow['blocks'][number]) => block.metadata?.id === 'starter'
      )?.metadata?.name || 
      'Untitled Workflow';

    const workflowRecord = workflow as unknown as Record<string, unknown>
    const workflowDescription =
      typeof workflowRecord.description === 'string'
        ? (workflowRecord.description as string)
        : '';

    const now = Date.now();
    stmt.run(
      workflow.id,
      workflowName,
      workflowDescription,
      JSON.stringify(workflow),
      now,
      now
    );
  }

  /**
   * Get a workflow by ID
   */
  getWorkflow(id: string): (SerializedWorkflow & { name?: string }) | null {
    const row = this.db
      .prepare('SELECT data, name FROM workflows WHERE id = ?')
      .get(id) as { data: string; name: string } | undefined;

    if (!row) {
      return null;
    }

    try {
      const workflow = JSON.parse(row.data) as SerializedWorkflow;
      // Attach the stored name to the workflow object
      return { ...workflow, name: row.name };
    } catch (error) {
      console.error('Error parsing workflow data:', error);
      return null;
    }
  }

  /**
   * Update workflow name
   */
  updateWorkflowName(id: string, name: string): void {
    const stmt = this.db.prepare(`
      UPDATE workflows 
      SET name = ?, updated_at = ? 
      WHERE id = ?
    `);
    stmt.run(name, Date.now(), id);
  }

  /**
   * List all workflows
   */
  listWorkflows(): WorkflowListItem[] {
    return this.db
      .prepare(
        `
        SELECT id, name, description, updated_at 
        FROM workflows 
        ORDER BY updated_at DESC
      `
      )
      .all() as WorkflowListItem[];
  }

  /**
   * Delete a workflow
   */
  deleteWorkflow(id: string): void {
    this.db.prepare('DELETE FROM workflows WHERE id = ?').run(id);
  }

  /**
   * Save an execution log
   */
  saveExecutionLog(log: ExecutionLog): void {
    const stmt = this.db.prepare(`
      INSERT INTO execution_logs 
      (id, workflow_id, execution_id, status, logs, started_at, ended_at, duration_ms)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      log.id,
      log.workflowId,
      log.executionId,
      log.status,
      log.logs ? JSON.stringify(log.logs) : null,
      log.startedAt,
      log.endedAt || null,
      log.durationMs || null
    );
  }

  /**
   * Get execution logs for a workflow
   */
  getExecutionLogs(workflowId: string, limit: number = 100): ExecutionLog[] {
    const rows = this.db
      .prepare(
        `
        SELECT * FROM execution_logs 
        WHERE workflow_id = ? 
        ORDER BY started_at DESC 
        LIMIT ?
      `
      )
      .all(workflowId, limit) as any[];

    return rows.map((row) => ({
      id: row.id,
      workflowId: row.workflow_id,
      executionId: row.execution_id,
      status: row.status as 'success' | 'error' | 'cancelled',
      logs: row.logs ? JSON.parse(row.logs) : [],
      startedAt: row.started_at,
      endedAt: row.ended_at,
      durationMs: row.duration_ms,
    }));
  }

  /**
   * Get settings
   */
  getSettings(): Record<string, any> {
    const rows = this.db.prepare('SELECT key, value FROM settings').all() as Array<{
      key: string;
      value: string;
    }>;

    const settings: Record<string, any> = {};
    for (const row of rows) {
      try {
        settings[row.key] = JSON.parse(row.value);
      } catch {
        settings[row.key] = row.value;
      }
    }

    return settings;
  }

  /**
   * Update settings
   */
  updateSettings(settings: Record<string, any>): void {
    const stmt = this.db.prepare(`
      INSERT INTO settings (key, value, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET
        value = excluded.value,
        updated_at = excluded.updated_at
    `);

    const now = Date.now();
    for (const [key, value] of Object.entries(settings)) {
      stmt.run(key, JSON.stringify(value), now);
    }
  }

  /**
   * Get all workflows as SerializedWorkflow objects
   */
  getAllWorkflows(): SerializedWorkflow[] {
    const rows = this.db
      .prepare('SELECT data FROM workflows ORDER BY updated_at DESC')
      .all() as Array<{ data: string }>;

    return rows
      .map((row) => {
        try {
          return JSON.parse(row.data) as SerializedWorkflow;
        } catch (error) {
          console.error('Error parsing workflow data:', error);
          return null;
        }
      })
      .filter((w): w is SerializedWorkflow => w !== null);
  }

  /**
   * Save a copilot chat
   */
  saveCopilotChat(chat: {
    id: string;
    workflowId: string | null;
    title: string | null;
    model: string;
    messages: any[];
    createdAt: number;
    updatedAt: number;
  }): void {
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
      chat.workflowId,
      chat.title,
      chat.model,
      JSON.stringify(chat.messages),
      chat.createdAt,
      chat.updatedAt
    );
  }

  /**
   * Get copilot chats for a workflow
   */
  getCopilotChats(workflowId: string): any[] {
    const rows = this.db
      .prepare(
        `
        SELECT * FROM copilot_chats 
        WHERE workflow_id = ? 
        ORDER BY updated_at DESC
      `
      )
      .all(workflowId) as any[];

    return rows.map((row) => ({
      id: row.id,
      workflowId: row.workflow_id,
      title: row.title,
      model: row.model,
      messages: JSON.parse(row.messages),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  /**
   * Get a copilot chat by ID
   */
  getCopilotChat(chatId: string): any | null {
    const row = this.db
      .prepare('SELECT * FROM copilot_chats WHERE id = ?')
      .get(chatId) as any;

    if (!row) {
      return null;
    }

    return {
      id: row.id,
      workflowId: row.workflow_id,
      title: row.title,
      model: row.model,
      messages: JSON.parse(row.messages),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  /**
   * Delete a copilot chat
   */
  deleteCopilotChat(chatId: string): void {
    this.db.prepare('DELETE FROM copilot_chats WHERE id = ?').run(chatId);
  }

  /**
   * Update copilot chat title
   */
  updateCopilotChatTitle(chatId: string, title: string): void {
    this.db
      .prepare('UPDATE copilot_chats SET title = ?, updated_at = ? WHERE id = ?')
      .run(title, Date.now(), chatId);
  }

  /**
   * Close the database connection
   */
  close(): void {
    this.db.close();
  }
}


