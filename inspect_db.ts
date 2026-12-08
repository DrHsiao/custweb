import db from './src/lib/db.ts';
import fs from 'fs';

function inspect() {
    let output = '--- Tables ---\n';
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all();
    output += JSON.stringify(tables.map((t: any) => t.name), null, 2) + '\n';

    for (const t of tables) {
        const tableName = (t as any).name;
        output += `\n--- Schema for ${tableName} ---\n`;
        const prisma = db.prepare(`PRAGMA table_info(${tableName})`).all();
        output += JSON.stringify(prisma, null, 2) + '\n';

        // Optional: Sample data
        try {
            const count = db.prepare(`SELECT count(*) as c FROM ${tableName}`).get() as any;
            output += `Row count: ${count.c}\n`;
            if (count.c > 0) {
                const sample = db.prepare(`SELECT * FROM ${tableName} LIMIT 1`).get();
                output += 'Sample Row: ' + JSON.stringify(sample, null, 2) + '\n';
            }
        } catch (e) {
            output += `Error querying ${tableName}: ${e}\n`;
        }
    }

    fs.writeFileSync('db_schema.txt', output);
    console.log('Schema written to db_schema.txt');
}

inspect();
