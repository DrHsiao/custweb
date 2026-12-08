import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';

// 確保資料目錄存在
const dbDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}
const dbPath = path.resolve(dbDir, 'carousel.db');
console.log('[SQLite] 已連接到資料庫:', dbPath);

// 建立 SQLite 實例
const db = new Database(dbPath);

// 如果 carousel_items 資料表不存在則初始化
function init() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS carousel_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      image TEXT,
      link TEXT,
      summary TEXT,
      duration INTEGER DEFAULT 8000,
      "order" INTEGER DEFAULT 0,
      type TEXT DEFAULT 'image',
      content TEXT
    );



    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at DATETIME NOT NULL,
      FOREIGN KEY (user_id) REFERENCES usertb(uid) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS news_localized (
        original_id INTEGER,
        lang_code TEXT NOT NULL,
        title TEXT NOT NULL,
        content TEXT,
        summary TEXT,
        publish_date DATETIME,
        category TEXT,
        department_id TEXT,
        author TEXT,
        view_count INTEGER DEFAULT 0,
        PRIMARY KEY (original_id, lang_code)
    );

    CREATE TABLE IF NOT EXISTS menus (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        link TEXT NOT NULL,
        parent_id INTEGER,
        sort_order INTEGER DEFAULT 0,
        is_visible BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    
    
    CREATE INDEX IF NOT EXISTS idx_menus_parent_sort ON menus(parent_id, sort_order);

    CREATE TABLE IF NOT EXISTS pages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        content TEXT,
        owner_id INTEGER NOT NULL,
        status TEXT DEFAULT 'draft', -- published, draft, archived
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        expires_at DATETIME,
        views INTEGER DEFAULT 0,
        seo_title TEXT,
        seo_description TEXT
    );

    CREATE TABLE IF NOT EXISTS page_revisions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        page_id INTEGER NOT NULL,
        content TEXT,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (page_id) REFERENCES pages(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS menu_collections (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        items TEXT, -- JSON string
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

init();

export default db;
