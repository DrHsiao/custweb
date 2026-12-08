import type { APIRoute } from 'astro';
import db from '../../lib/db';

export const GET: APIRoute = async ({ request }) => {
    try {
        const stmt = db.prepare(`
            SELECT * FROM menus 
            ORDER BY parent_id NULLS FIRST, sort_order ASC
        `);
        const menus = stmt.all();
        return new Response(JSON.stringify(menus), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: (error as Error).message }), { status: 500 });
    }
};

export const POST: APIRoute = async ({ request, locals }) => {
    // Check authentication (ensure user is admin)
    const user = locals.user;
    if (!user || user.role !== 'admin') {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    try {
        const formData = await request.formData();
        const action = formData.get('action');

        if (action === 'create') {
            const title = formData.get('title') as string;
            const link = formData.get('link') as string;
            const parentId = formData.get('parent_id') ? Number(formData.get('parent_id')) : null;
            const sortOrder = Number(formData.get('sort_order')) || 0;
            const isVisible = formData.get('is_visible') === 'on' ? 1 : 0;

            const stmt = db.prepare(`
                INSERT INTO menus (title, link, parent_id, sort_order, is_visible)
                VALUES (?, ?, ?, ?, ?)
            `);
            const info = stmt.run(title, link, parentId, sortOrder, isVisible);

            return new Response(JSON.stringify({ success: true, id: info.lastInsertRowid }), { status: 200 });
        }
        else if (action === 'update') {
            const id = formData.get('id');
            const title = formData.get('title') as string;
            const link = formData.get('link') as string;
            const parentId = formData.get('parent_id') ? Number(formData.get('parent_id')) : null;
            const sortOrder = Number(formData.get('sort_order')) || 0;
            const isVisible = formData.get('is_visible') === 'on' ? 1 : 0;

            const stmt = db.prepare(`
                UPDATE menus 
                SET title = ?, link = ?, parent_id = ?, sort_order = ?, is_visible = ?
                WHERE id = ?
            `);
            stmt.run(title, link, parentId, sortOrder, isVisible, id);

            return new Response(JSON.stringify({ success: true }), { status: 200 });
        }
        else if (action === 'delete') {
            const id = formData.get('id');
            // Check if has children
            const childCheck = db.prepare('SELECT COUNT(*) as count FROM menus WHERE parent_id = ?').get(id) as any;
            if (childCheck.count > 0) {
                return new Response(JSON.stringify({ success: false, message: 'Cannot delete menu with sub-menus' }), { status: 400 });
            }

            const stmt = db.prepare('DELETE FROM menus WHERE id = ?');
            stmt.run(id);
            return new Response(JSON.stringify({ success: true }), { status: 200 });
        }

        return new Response(JSON.stringify({ error: 'Invalid action' }), { status: 400 });

    } catch (error) {
        return new Response(JSON.stringify({ error: (error as Error).message }), { status: 500 });
    }
};
