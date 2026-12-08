import db from './src/lib/db.ts';

function analyze() {
    const types = db.prepare('SELECT DISTINCT posttype, kind FROM titletb').all();

    for (const t of types) {
        const query = 'SELECT subject FROM titletb WHERE posttype = ? AND kind = ? ORDER BY tid DESC LIMIT 5';
        const samples = db.prepare(query).all((t as any).posttype, (t as any).kind);
        console.log(`\n=== Type ${(t as any).posttype} - Kind ${(t as any).kind} ===`);
        samples.forEach((s: any) => console.log(`- ${s.subject}`));
    }
}

analyze();
