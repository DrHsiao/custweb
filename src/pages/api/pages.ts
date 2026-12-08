import type { APIRoute } from 'astro';
import db from '../../lib/db';

export const GET: APIRoute = async ({ request, locals }) => {
    // Check authentication
    const user = locals.user;
    if (!user) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    try {
        const url = new URL(request.url);
        const id = url.searchParams.get('id');
        const view = url.searchParams.get('view'); // 'audit' or 'my'

        if (id) {
            const page = db.prepare('SELECT * FROM pages WHERE id = ?').get(id);
            if (!page) return new Response(JSON.stringify({ error: 'Page not found' }), { status: 404 });

            // Authorization check: Only owner or admin can view detail (unless published? simpler to just allow owner/admin for edit API)
            // For now, assume this API is for "Edit" purpose.
            if (page.owner_id !== user.uid && user.role !== 'admin') {
                return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
            }
            return new Response(JSON.stringify(page), { status: 200 });
        }

        let query = 'SELECT * FROM pages WHERE 1=1';
        const params: any[] = [];

        if (view === 'audit') {
            if (user.role !== 'admin') {
                return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
            }
            // Admin audit view: can verify filtering later
        } else {
            // Default: My pages
            query += ' AND owner_id = ?';
            params.push(user.uid);
        }

        query += ' ORDER BY updated_at DESC';
        const pages = db.prepare(query).all(...params);

        return new Response(JSON.stringify(pages), { status: 200 });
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

        if (action === 'create' || action === 'update') {
            const id = formData.get('id');
            const title = formData.get('title') as string;
            const slug = formData.get('slug') as string;
            const content = formData.get('content') as string;
            const status = formData.get('status') as string || 'draft';
            const expiresAt = formData.get('expires_at') ? String(formData.get('expires_at')) : null;
            const seoTitle = formData.get('seo_title') as string;
            const seoDesc = formData.get('seo_description') as string;

            if (action === 'create') {
                const stmt = db.prepare(`
                    INSERT INTO pages (slug, title, content, owner_id, status, expires_at, seo_title, seo_description)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                `);
                const info = stmt.run(slug, title, content, user.uid, status, expiresAt, seoTitle, seoDesc);
                return new Response(JSON.stringify({ success: true, id: info.lastInsertRowid }), { status: 200 });
            } else {
                // Update
                const page = db.prepare('SELECT owner_id FROM pages WHERE id = ?').get(id) as any;
                if (!page) return new Response(JSON.stringify({ error: 'Page not found' }), { status: 404 });
                if (page.owner_id !== user.uid && user.role !== 'admin') {
                    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
                }

                // Create Revision
                db.prepare('INSERT INTO page_revisions (page_id, content) SELECT id, content FROM pages WHERE id = ?').run(id);

                const stmt = db.prepare(`
                    UPDATE pages 
                    SET title = ?, slug = ?, content = ?, status = ?, expires_at = ?, seo_title = ?, seo_description = ?, updated_at = CURRENT_TIMESTAMP
                    WHERE id = ?
                `);
                stmt.run(title, slug, content, status, expiresAt, seoTitle, seoDesc, id);
                return new Response(JSON.stringify({ success: true }), { status: 200 });
            }
        } else if (action === 'delete') {
            const id = formData.get('id');
            const page = db.prepare('SELECT owner_id FROM pages WHERE id = ?').get(id) as any;
            if (!page) return new Response(JSON.stringify({ error: 'Page not found' }), { status: 404 });
            if (page.owner_id !== user.uid && user.role !== 'admin') {
                return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
            }

            db.prepare('DELETE FROM pages WHERE id = ?').run(id);
            return new Response(JSON.stringify({ success: true }), { status: 200 });
        }

        return new Response(JSON.stringify({ error: 'Invalid action' }), { status: 400 });

    } catch (error) {
        // Handle unique constraint error for slug
        if ((error as Error).message.includes('UNIQUE constraint failed')) {
            return new Response(JSON.stringify({ success: false, message: '網址路徑 (Slug) 已被使用，請更換。' }), { status: 400 });
        }
        return new Response(JSON.stringify({ error: (error as Error).message }), { status: 500 });
    }
};
