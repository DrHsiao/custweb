import db from './src/lib/db.ts';
import hash from 'bcryptjs';

function migrate() {
    console.log('開始遷移資料庫...');
    try {
        // 1. 檢查 usertb 中是否存在欄位
        const columns = db.prepare('PRAGMA table_info(usertb)').all() as any[];
        const hasPassword = columns.some(c => c.name === 'password');
        const hasRole = columns.some(c => c.name === 'role');
        const hasCreatedAt = columns.some(c => c.name === 'created_at');

        if (!hasPassword) {
            console.log('正在新增 password 欄位到 usertb...');
            db.prepare('ALTER TABLE usertb ADD COLUMN password TEXT').run();
        }
        if (!hasRole) {
            console.log('正在新增 role 欄位到 usertb...');
            db.prepare("ALTER TABLE usertb ADD COLUMN role TEXT DEFAULT 'editor'").run();
        }
        if (!hasCreatedAt) {
            console.log('正在新增 created_at 欄位到 usertb...');
            // SQLite 限制：在 ALTER TABLE 中不能使用像 CURRENT_TIMESTAMP 這樣的動態預設值
            // 解決方法：使用 DEFAULT NULL，然後填充或觸發。
            // 或者使用靜態字串，但那是不對的。讓我們依賴應用層的時間戳記或觸發器。
            // 暫時允許 NULL。
            db.prepare("ALTER TABLE usertb ADD COLUMN created_at DATETIME").run();
            // 更新現有資料列
            db.prepare("UPDATE usertb SET created_at = datetime('now') WHERE created_at IS NULL").run();
        }

        // 2. 遷移管理員使用者
        const adminExists = db.prepare('SELECT count(*) as c FROM usertb WHERE username = ?').get('admin') as any;
        if (adminExists.c === 0) {
            console.log('正在遷移管理員使用者...');
            const password = hash.hashSync('admin', 10);
            db.prepare(`
                INSERT INTO usertb (username, realname, lid, password, role)
                VALUES (?, ?, ?, ?, ?)
            `).run('admin', 'Super Admin', '000', password, 'admin');
            console.log('管理員使用者遷移完成。');
        } else {
            console.log('管理員使用者已存在於 usertb 中。');
            // 更新以確保他們擁有密碼/角色
            const password = hash.hashSync('admin', 10);
            db.prepare('UPDATE usertb SET role = ?, password = ? WHERE username = ?')
                .run('admin', password, 'admin');
            console.log('管理員使用者已更新。');
        }

        // 3. 刪除臨時資料表
        console.log('正在刪除臨時 users 資料表...');
        db.prepare('DROP TABLE IF EXISTS users').run();

        console.log('遷移完成。');
    } catch (e) {
        console.error('遷移失敗:', e);
    }
}

migrate();
