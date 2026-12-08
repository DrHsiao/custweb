const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.resolve('data/carousel.db');
const db = new Database(dbPath);

try {
    console.log('Dropping news_localized table to force schema update...');
    db.exec('DROP TABLE IF EXISTS news_localized');
    console.log('Table dropped. It will be recreated by the app or sync script.');
} catch (e) {
    console.error(e);
}
