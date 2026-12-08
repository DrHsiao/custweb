const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.resolve('data/carousel.db');
const db = new Database(dbPath);

try {
    const count = db.prepare('SELECT COUNT(*) as c FROM news_localized').get();
    console.log(`目前資料庫共有 ${count.c} 筆新聞資料。`);

    const rows = db.prepare('SELECT title, lang_code, publish_date FROM news_localized LIMIT 5').all();
    console.log('部分資料預覽：');
    rows.forEach(r => console.log(`[${r.lang_code}] ${r.publish_date}: ${r.title}`));
} catch (e) {
    console.error(e);
}
