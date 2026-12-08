import mysql from 'mysql2/promise';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

// MySQL Config
const mysqlConfig = {
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE, // Verified correct DB
    connectTimeout: 10000,
};

// SQLite Config
const dbPath = path.resolve('data/carousel.db');
const sqlite = new Database(dbPath);

// Mock Translation Service
async function translate(text: string, lang: string): Promise<string> {
    if (!text) return '';
    if (lang === 'zh-tw') return text;
    // Mock translation: Simply append prefix
    return `[${lang.toUpperCase()}] ${text}`;
}

async function sync() {
    console.log('Connecting to MySQL...');
    let connection;
    try {
        connection = await mysql.createConnection(mysqlConfig);
        console.log('Connected to MySQL.');

        // 1. Check Total Count
        const [countRows] = await connection.execute('SELECT COUNT(*) as c FROM titletb');
        console.log('Total news in MySQL:', (countRows as any)[0].c);

        // 2. Fetch recent news (limit 50 for MVP)
        // Note: Joining titletb (header) with newstb (content)
        const query = `
            SELECT t.tid, t.subject, t.posttime, t.kind, n.comment, u.lid 
            FROM titletb t
            LEFT JOIN newstb n ON t.tid = n.tid
            LEFT JOIN usertb u ON n.username = u.username
            ORDER BY t.posttime DESC
            LIMIT 50
        `;

        console.log('Executing fetch query...');
        const [rows] = await connection.execute(query);
        const newsList = rows as any[];
        console.log(`Fetched ${newsList.length} rows from MySQL.`);

        const targetLangs = ['en', 'jp', 'vn', 'id', 'zh-tw'];

        for (const row of newsList) {
            process.stdout.write(`Processing ID: ${row.tid} \r`); // Inline progress

            for (const lang of targetLangs) {
                const translatedTitle = await translate(row.subject, lang);
                // Handle null comment and potential binary/buffer if any (unlikely in simple select)
                const cleanComment = typeof row.comment === 'string' ? row.comment : '';

                // Simple summary generation
                const translatedSummary = await translate(cleanComment.substring(0, 100) + (cleanComment.length > 100 ? '...' : ''), lang);
                const translatedContent = await translate(cleanComment, lang);

                // Upsert to SQLite
                const stmt = sqlite.prepare(`
                    INSERT INTO news_localized (original_id, lang_code, title, content, summary, publish_date, category, department_id)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(original_id, lang_code) DO UPDATE SET
                    title = excluded.title,
                    content = excluded.content,
                    summary = excluded.summary,
                    publish_date = excluded.publish_date
                `);

                stmt.run(
                    row.tid,
                    lang,
                    translatedTitle,
                    translatedContent,
                    translatedSummary,
                    row.posttime || new Date().toISOString(), // Fallback date
                    String(row.kind),
                    row.lid || '000' // Default Dept
                );
            }
        }
        console.log('\nSync completed successfully.');

    } catch (e) {
        console.error('Sync failed:', e);
    } finally {
        if (connection) await connection.end();
    }
}

sync();
