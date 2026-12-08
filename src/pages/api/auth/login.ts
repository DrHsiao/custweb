import type { APIRoute } from 'astro';
import db from '../../../lib/db';
import hash from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

export const POST: APIRoute = async ({ request, cookies }) => {
    try {
        const data = await request.json();
        const { username, password } = data;
        console.log('Login attempt for:', `"${username}"`); // Quote to see whitespace

        if (!username || !password) {
            return new Response(JSON.stringify({ error: '請輸入帳號和密碼' }), { status: 400 });
        }

        // 尋找使用者
        let user;
        try {
            user = db.prepare('SELECT * FROM usertb WHERE username = ?').get(username) as any;
        } catch (dbError) {
            console.error('Login DB Error:', dbError);
            return new Response(JSON.stringify({ error: '資料庫錯誤' }), { status: 500 });
        }

        if (!user) {
            console.log('User not found');
            return new Response(JSON.stringify({ error: '找不到使用者' }), { status: 401 });
        }

        // 驗證密碼
        let valid = false;
        
        // 1. 嘗試本地雜湊驗證
        if (user.password && user.password.startsWith('$2')) {
             valid = await hash.compare(password, user.password);
        }

        // 2. 若本地驗證失敗，嘗試 SMTP 驗證 (cc.cust.edu.tw)
        if (!valid) {
            console.log('Local auth failed, trying SMTP...');
            try {
                const nodemailer = await import('nodemailer');
                const transporter = nodemailer.createTransport({
                    host: 'cc.cust.edu.tw',
                    port: 25, // 學校通常內部用 25，外部可能 465/587。先試 25，若失敗可改 port。
                    secure: false, // Port 25 usually not secure default, relies on STARTTLS or internal trust
                    ignoreTLS: true, // 有些舊學校主機憑證過期或自簽，忽略錯誤較能通
                    auth: {
                        user: username,
                        pass: password
                    },
                    tls: {
                        rejectUnauthorized: false
                    }
                });

                await transporter.verify();
                console.log('SMTP auth successful');
                valid = true;
            } catch (smtpError) {
                console.error('SMTP Auth Error:', smtpError);
                // valid remains false
            }
        }
        
        console.log('Password valid:', valid);

        if (!valid) {
            return new Response(JSON.stringify({ error: '密碼錯誤 (Local & SMTP failed)' }), { status: 401 });
        }

        // 建立 Session
        const sessionId = uuidv4();
        const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7); // 7 days

        db.prepare('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)').run(
            sessionId,
            user.uid,
            expiresAt.toISOString()
        );

        // 設定 Cookie
        cookies.set('session_id', sessionId, {
            path: '/',
            httpOnly: true,
            secure: import.meta.env.PROD,
            sameSite: 'lax',
            expires: expiresAt
        });

        return new Response(JSON.stringify({ success: true, redirect: '/admin' }), { status: 200 });

    } catch (e: any) {
        console.error(e);
        return new Response(JSON.stringify({ error: '系統錯誤: ' + (e.message || String(e)) }), { status: 500 });
    }
};
