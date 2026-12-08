import type { APIRoute } from 'astro';
import db from '../../lib/db';

export const POST: APIRoute = async ({ request, locals }) => {
    if (!locals.user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });

    try {
        const data = await request.json();

        // Validation
        if (!data.original_id || !data.lang_code || !data.title) {
            return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400 });
        }

        // Upsert (Update existing translation or Create if somehow missing)
        const stmt = db.prepare(`
            INSERT INTO news_localized (original_id, lang_code, title, content, summary, publish_date, category, department_id)
            VALUES (@original_id, @lang_code, @title, @content, @summary, @publish_date, @category, @department_id)
            ON CONFLICT(original_id, lang_code) DO UPDATE SET
            title = excluded.title,
            content = excluded.content,
            summary = excluded.summary,
            publish_date = excluded.publish_date
        `);

        stmt.run({
            original_id: data.original_id,
            lang_code: data.lang_code,
            title: data.title,
            content: data.content || '',
            summary: data.summary || '',
            publish_date: data.publish_date,
            category: data.category || 'General',
            department_id: data.department_id || '000'
        });

        return new Response(JSON.stringify({ success: true }), { status: 200 });

    } catch (e: any) {
        console.error('Update error:', e);
        return new Response(JSON.stringify({ error: e.message }), { status: 500 });
    }
};
