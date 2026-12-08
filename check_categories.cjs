const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.resolve('data/carousel.db');
const db = new Database(dbPath);

try {
    const counts = db.prepare(`
        SELECT category, COUNT(*) as count 
        FROM news_localized 
        WHERE lang_code = 'zh-tw' 
        GROUP BY category
    `).all();

    console.log('Category Counts (zh-tw):');
    console.table(counts);

    const total = db.prepare('SELECT COUNT(*) as c FROM news_localized WHERE lang_code = "zh-tw"').get();
    console.log('Total items:', total.c);

} catch (e) {
    console.error(e);
}
