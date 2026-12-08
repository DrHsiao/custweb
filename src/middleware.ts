import { defineMiddleware } from 'astro:middleware';
import db from './lib/db';

export const onRequest = defineMiddleware(async (context, next) => {
    const { url, cookies, locals, redirect } = context;

    const sessionId = cookies.get('session_id')?.value;

    // Try to load user from session if cookie exists (Global hydration)
    if (sessionId) {
        try {
            const session = db.prepare(`
                SELECT s.*, u.username, u.realname, u.role, u.password 
                FROM sessions s
                JOIN usertb u ON s.user_id = u.uid
                WHERE s.id = ? AND s.expires_at > datetime('now')
            `).get(sessionId) as any;

            if (session) {
                locals.user = {
                    id: session.user_id,
                    username: session.username,
                    name: session.realname,
                    role: session.role
                };
            }
        } catch (e) {
            console.error('Middleware Session Error:', e);
        }
    }

    // Protect /admin routes
    if (url.pathname.startsWith('/admin')) {
        // Whitelist login page
        if (url.pathname === '/admin/login') {
            if (locals.user) return redirect('/admin'); // Already logged in
            return next();
        }

        if (!locals.user) {
            return redirect('/admin/login');
        }
    }

    return next();
});
