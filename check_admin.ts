import db from './src/lib/db.ts';

function check() {
    console.log('Checking for admin user...');
    try {
        const user = db.prepare('SELECT * FROM usertb WHERE username = ?').get('admin');
        console.log('Admin User:', user);

        const count = db.prepare('SELECT count(*) as c FROM usertb').get() as any;
        console.log('Total users:', count.c);

        const allUsers = db.prepare('SELECT username FROM usertb LIMIT 5').all();
        console.log('First 5 users:', allUsers);
    } catch (e) {
        console.error('Error:', e);
    }
}

check();
