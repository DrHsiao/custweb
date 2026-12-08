const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.resolve('data/carousel.db');
const db = new Database(dbPath);

try {
    console.log('Initializing menus table...');
    db.exec(`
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
    `);

    // Seed some initial data if empty
    const count = db.prepare('SELECT COUNT(*) as count FROM menus').get();
    if (count.count === 0) {
        console.log('Seeding initial menus...');
        const insert = db.prepare('INSERT INTO menus (title, link, parent_id, sort_order) VALUES (?, ?, ?, ?)');
        const insertMany = db.transaction((items) => {
            for (const item of items) insert.run(item.title, item.link, item.parentId, item.order);
        });

        // Mimic current hardcoded menu
        insertMany([
            { title: '關於中華', link: '#', parentId: null, order: 10 },
            { title: '學術單位', link: '#', parentId: null, order: 20 },
            { title: '行政單位', link: '#', parentId: null, order: 30 },
            { title: '招生資訊', link: '#', parentId: null, order: 40 },
            { title: '新竹校區', link: '#', parentId: null, order: 50 },
            { title: '雲林校區', link: '#', parentId: null, order: 60 }
        ]);

        // Add submenus for 新竹校區 (id: 5 - assumption, but auto-increment starts at 1 usually)
        // Better to select id back but for simple seed this is okay for now or we can do it properly.
        const hcId = db.prepare("SELECT id FROM menus WHERE title='新竹校區'").get().id;
        if (hcId) {
            insertMany([
                { title: '子選單 1', link: '#', parentId: hcId, order: 10 },
                { title: '子選單 2', link: '#', parentId: hcId, order: 20 }
            ]);
        }
        const ylId = db.prepare("SELECT id FROM menus WHERE title='雲林校區'").get().id;
        if (ylId) {
            insertMany([
                { title: '子選單 1', link: '#', parentId: ylId, order: 10 },
                { title: '子選單 2', link: '#', parentId: ylId, order: 20 }
            ]);
        }
    }

    console.log('Menus table initialized successfully.');
} catch (e) {
    console.error('Migration failed:', e);
}
