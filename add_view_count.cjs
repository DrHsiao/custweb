const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.resolve('data/carousel.db');
const db = new Database(dbPath);

try {
    console.log('Adding view_count column...');
    db.exec('ALTER TABLE news_localized ADD COLUMN view_count INTEGER DEFAULT 0');
    console.log('Column added successfully.');
} catch (e) {
    if (e.message.includes('duplicate column name')) {
        console.log('Column already exists.');
    } else {
        console.error('Migration failed:', e);
    }
}
