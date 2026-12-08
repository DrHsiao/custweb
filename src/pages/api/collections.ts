import type { APIRoute } from 'astro';
import db from '../../lib/db';

export const GET: APIRoute = async ({ request, locals }) => {
    const user = locals.user;
    if (!user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });

    try {
        const collections = db.prepare('SELECT * FROM menu_collections WHERE user_id = ? ORDER BY created_at DESC').all(user.uid);
        return new Response(JSON.stringify(collections), { status: 200 });
    } catch (error) {
        return new Response(JSON.stringify({ error: (error as Error).message }), { status: 500 });
    }
};

export const POST: APIRoute = async ({ request, locals }) => {
    const user = locals.user;
    if (!user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });

    try {
        const formData = await request.formData();
        const action = formData.get('action');

        if (action === 'create') {
            const title = formData.get('title') as string;
            const items = formData.get('items') as string; // JSON string

            const stmt = db.prepare('INSERT INTO menu_collections (user_id, title, items) VALUES (?, ?, ?)');
            stmt.run(user.uid, title, items);
            return new Response(JSON.stringify({ success: true }), { status: 200 });
        }
        else if (action === 'update') {
            const id = formData.get('id');
            const title = formData.get('title') as string;
            const items = formData.get('items') as string;

            const stmt = db.prepare('UPDATE menu_collections SET title = ?, items = ? WHERE id = ? AND user_id = ?');
            const info = stmt.run(title, items, id, user.uid);

            if (info.changes === 0) return new Response(JSON.stringify({ error: 'Forbidden or not found' }), { status: 403 });
            return new Response(JSON.stringify({ success: true }), { status: 200 });
        }
        else if (action === 'delete') {
            const id = formData.get('id');
            const stmt = db.prepare('DELETE FROM menu_collections WHERE id = ? AND user_id = ?');
            const info = stmt.run(id, user.uid);

            if (info.changes === 0) return new Response(JSON.stringify({ error: 'Forbidden or not found' }), { status: 403 });
            return new Response(JSON.stringify({ success: true }), { status: 200 });
        }

        return new Response(JSON.stringify({ error: 'Invalid action' }), { status: 400 });

    } catch (error) {
        return new Response(JSON.stringify({ error: (error as Error).message }), { status: 500 });
    }
};
