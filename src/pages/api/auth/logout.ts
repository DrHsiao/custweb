import type { APIRoute } from 'astro';
import db from '../../../lib/db';

export const POST: APIRoute = async ({ cookies, redirect }) => {
    const sessionId = cookies.get('session_id')?.value;

    if (sessionId) {
        db.prepare('DELETE FROM sessions WHERE id = ?').run(sessionId);
        cookies.delete('session_id', { path: '/' });
    }

    return redirect('/admin/login');
};
