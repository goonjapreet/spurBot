import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';

export type MessageRole = 'user' | 'assistant' | 'system';

export interface MessageRecord {
  id: number;
  conversationId: string;
  role: MessageRole;
  content: string;
  createdAt: string;
}

export interface ConversationSummary {
  id: string;
  createdAt: string;
  lastMessage: string;
  lastActivityAt: string;
}

const defaultDbPath = path.resolve(process.cwd(), 'data', 'chat.db');
const configuredPath = process.env.SQLITE_PATH
  ? path.resolve(process.cwd(), process.env.SQLITE_PATH)
  : defaultDbPath;

fs.mkdirSync(path.dirname(configuredPath), { recursive: true });

type SQLiteDatabase = InstanceType<typeof Database>;

const database = new Database(configuredPath);
database.pragma('journal_mode = WAL');
database.exec(`
  CREATE TABLE IF NOT EXISTS conversations (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id TEXT NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id)
  );
`);

export class ConversationStore {
  #db: SQLiteDatabase;

  constructor(dbInstance: SQLiteDatabase = database) {
    this.#db = dbInstance;
  }

  ensureConversation(conversationId?: string): string {
    const id = conversationId ?? randomUUID();
    this.#db
      .prepare('INSERT OR IGNORE INTO conversations (id) VALUES (?)')
      .run(id);
    return id;
  }

  appendMessage(conversationId: string, role: MessageRole, content: string) {
    this.#db
      .prepare(
        `
        INSERT INTO messages (conversation_id, role, content)
        VALUES (?, ?, ?)
      `,
      )
      .run(conversationId, role, content);
  }

  listMessages(
    conversationId: string,
    limit = 30,
  ): MessageRecord[] {
    const rows = this.#db
      .prepare(
        `
        SELECT id,
               conversation_id as conversationId,
               role,
               content,
               created_at as createdAt
        FROM messages
        WHERE conversation_id = ?
        ORDER BY created_at ASC
        LIMIT ?
      `,
      )
      .all(conversationId, limit);

    return rows as MessageRecord[];
  }

  listConversations(limit = 20): ConversationSummary[] {
    const rows = this.#db
      .prepare(
        `
        SELECT
          c.id,
          c.created_at as createdAt,
          COALESCE(
            (
              SELECT content FROM messages m
              WHERE m.conversation_id = c.id
              ORDER BY m.created_at DESC
              LIMIT 1
            ),
            ''
          ) as lastMessage,
          COALESCE(
            (
              SELECT created_at FROM messages m
              WHERE m.conversation_id = c.id
              ORDER BY m.created_at DESC
              LIMIT 1
            ),
            c.created_at
          ) as lastActivityAt
        FROM conversations c
        ORDER BY lastActivityAt DESC
        LIMIT ?
      `,
      )
      .all(limit);

    return rows as ConversationSummary[];
  }
}

export const store = new ConversationStore();
