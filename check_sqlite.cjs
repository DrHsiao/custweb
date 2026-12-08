const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.resolve('data/carousel.db');
const db = new Database(dbPath);

try {
    const row = db.prepare('SELECT COUNT(*) as count FROM news_localized').get();
    console.log('Total localized news:', row.count);

    if (row.count > 0) {
        const sample = db.prepare('SELECT * FROM news_localized LIMIT 1').get();
        console.log('Sample:', sample);
    }
} catch (e) {
    console.error('Error:', e.message);
}
