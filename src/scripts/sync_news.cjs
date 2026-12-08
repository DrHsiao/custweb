require('dotenv').config();
const mysql = require('mysql2');
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Hardcoded Config (Verified)
const mysqlConfig = {
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    connectTimeout: 20000,
};

// SQLite Config
const dbPath = path.resolve('data/carousel.db');
const sqlite = new Database(dbPath);

function translate(text, lang) {
    if (!text) return '';
    if (lang === 'zh-tw') return text;
    return `[${lang.toUpperCase()}] ${text}`;
}

const targetLangs = ['en', 'jp', 'vn', 'id', 'zh-tw'];

console.log('Starting Sync (Callback Style)...');

const connection = mysql.createConnection(mysqlConfig);

connection.connect(err => {
    if (err) {
        console.error('Connection failed:', err);
        return;
    }
    console.log('Connected to MySQL.');

    // Count
    connection.query('SELECT COUNT(*) as c FROM titletb', (err, rows) => {
        if (err) {
            console.error('Count query failed:', err);
            connection.end();
            return;
        }
        console.log('Total News:', rows[0].c);

        // Fetch Data
        const query = `
            SELECT t.tid, t.subject, t.posttime, t.kind, t.hits, n.comment, u.lid, n.username 
            FROM titletb t
            LEFT JOIN newstb n ON t.tid = n.tid
            LEFT JOIN usertb u ON n.username = u.username
            ORDER BY t.posttime DESC
            LIMIT 5000
        `;

        connection.query(query, (err, rows) => {
            if (err) {
                console.error('Fetch failed:', err);
                connection.end();
                return;
            }
            console.log(`Fetched ${rows.length} rows.`);

            // Process synchronously to ensure completion before closing
            try {
                sqlite.exec(`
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
                        PRIMARY KEY (original_id, lang_code)
                    );
                `);

                const insertStmt = sqlite.prepare(`
                    INSERT INTO news_localized (original_id, lang_code, title, content, summary, publish_date, category, department_id, author, view_count)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(original_id, lang_code) DO UPDATE SET
                    title = excluded.title,
                    content = excluded.content,
                    summary = excluded.summary,
                    publish_date = excluded.publish_date,
                    view_count = excluded.view_count
                `);

                const insertMany = sqlite.transaction((items) => {
                    for (const row of items) {
                        for (const lang of targetLangs) {
                            const translatedTitle = translate(row.subject, lang);
                            const cleanComment = row.comment || '';
                            const translatedSummary = translate(cleanComment.substring(0, 100), lang);
                            const translatedContent = translate(cleanComment, lang);

                            insertStmt.run(
                                row.tid,
                                lang,
                                translatedTitle,
                                translatedContent,
                                translatedSummary,
                                (row.posttime instanceof Date ? row.posttime.toISOString() : String(row.posttime)),
                                String(row.kind),
                                row.lid || '000',
                                row.username || 'unknown',
                                row.hits || 0
                            );
                        }
                    }
                });

                insertMany(rows);
                console.log('Inserted all rows into SQLite.');

            } catch (e) {
                console.error('SQLite Error:', e);
            }

            connection.end();
            console.log('Connection closed. Done.');
        });
    });
});
