import { describe, test, beforeAll, afterAll } from 'bun:test';
import { Database } from 'bun:sqlite';
import fs from 'fs';
import path from 'path';

// Types expected by the benchmark reporter
interface BenchResult {
  name: string;
  suite: string;
  ops: number;
  meanMs: number;
  minMs: number;
  maxMs: number;
}

const DB_PATH = ':memory:';

describe('Database Benchmarks', () => {
  let db: Database.Database;
  const results: BenchResult[] = [];

  beforeAll(() => {
    db = new Database(DB_PATH);
    db.exec('PRAGMA journal_mode = WAL');
    db.exec('PRAGMA synchronous = NORMAL');
    db.exec(`
      CREATE TABLE users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE,
        password_hash TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
      CREATE TABLE conversations (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        extra TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
      CREATE TABLE messages (
        id TEXT PRIMARY KEY,
        conversation_id TEXT NOT NULL,
        type TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );
      CREATE INDEX idx_messages_conv ON messages(conversation_id);
    `);

    // Setup data
    const insertUser = db.prepare('INSERT INTO users (id, username, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?)');
    const insertConv = db.prepare('INSERT INTO conversations (id, user_id, name, type, extra, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
    const insertMsg = db.prepare('INSERT INTO messages (id, conversation_id, type, content, created_at) VALUES (?, ?, ?, ?, ?)');
    
    db.transaction(() => {
      insertUser.run('u1', 'bench_user', 'hash', Date.now(), Date.now());
      for (let i = 0; i < 100; i++) {
        insertConv.run(`c${i}`, 'u1', `Conv ${i}`, 'chat', '{}', Date.now(), Date.now());
        for (let j = 0; j < 100; j++) {
          insertMsg.run(`m${i}_${j}`, `c${i}`, 'text', 'Hello World', Date.now());
        }
      }
    })();
  });

  afterAll(() => {
    db.close();
    const resultFile = path.resolve('scripts/benchmark-results/db-bench-latest.json');
    const dir = path.dirname(resultFile);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(resultFile, JSON.stringify(results, null, 2));
  });

  function runBench(name: string, suite: string, iters: number, fn: () => void) {
    const times: number[] = [];
    
    // Warmup
    for(let i=0; i<iters*0.1; i++) fn();

    for (let i = 0; i < iters; i++) {
      const start = performance.now();
      fn();
      const end = performance.now();
      times.push(end - start);
    }

    const totalMs = times.reduce((a, b) => a + b, 0);
    const meanMs = totalMs / times.length;
    const ops = 1000 / meanMs;
    const minMs = Math.min(...times);
    const maxMs = Math.max(...times);

    results.push({ name, suite, ops, meanMs, minMs, maxMs });
  }

  test('Select Single Message', () => {
    const stmt = db.prepare('SELECT * FROM messages WHERE id = ?');
    runBench('Select Single Message', 'Database (SQLite)', 10000, () => {
      stmt.get('m50_50');
    });
  });

  test('Select Conversation Messages', () => {
    const stmt = db.prepare('SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC LIMIT 100');
    runBench('Select Conversation Messages (100 msgs)', 'Database (SQLite)', 5000, () => {
      stmt.all('c50');
    });
  });

  test('Insert Message', () => {
    const stmt = db.prepare('INSERT INTO messages (id, conversation_id, type, content, created_at) VALUES (?, ?, ?, ?, ?)');
    let idCounter = 0;
    
    // Must benchmark within a transaction for realistic bulk insert speeds,
    // or bench it as auto-commit single inserts (which is what we do here to test worst-case latency).
    runBench('Insert Single Message', 'Database (SQLite)', 5000, () => {
      stmt.run(`new_${idCounter++}`, 'c1', 'text', 'Bench content', Date.now());
    });
  });
});
