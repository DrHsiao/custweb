import type { APIRoute } from 'astro';
import db from '../../lib/db';

// 建立或更新
export const POST: APIRoute = async ({ request, locals }) => {
    if (!locals.user) return new Response(JSON.stringify({ error: '未授權' }), { status: 401 });

    try {
        const data = await request.json();

        // 簡易驗證
        if (!data.title) return new Response(JSON.stringify({ error: '必須填寫標題' }), { status: 400 });

        if (data.id) {
            // 更新
            const stmt = db.prepare(`
                UPDATE carousel_items 
                SET title = @title, summary = @summary, type = @type, image = @image, 
                    duration = @duration, "order" = @order, content = @content
                WHERE id = @id
            `);
            stmt.run(data);
        } else {
            // 建立
            const stmt = db.prepare(`
                INSERT INTO carousel_items (title, summary, type, image, duration, "order", content)
                VALUES (@title, @summary, @type, @image, @duration, @order, @content)
            `);
            stmt.run(data);
        }

        return new Response(JSON.stringify({ success: true }), { status: 200 });

    } catch (e: any) {
        console.error(e);
        return new Response(JSON.stringify({ error: e.message }), { status: 500 });
    }
};

// 刪除
export const DELETE: APIRoute = async ({ request, locals }) => {
    if (!locals.user) return new Response(JSON.stringify({ error: '未授權' }), { status: 401 });

    try {
        const url = new URL(request.url);
        const id = url.searchParams.get('id');

        if (!id) return new Response(JSON.stringify({ error: '必須提供 ID' }), { status: 400 });

        db.prepare('DELETE FROM carousel_items WHERE id = ?').run(id);

        return new Response(JSON.stringify({ success: true }), { status: 200 });

    } catch (e: any) {
        console.error(e);
        return new Response(JSON.stringify({ error: e.message }), { status: 500 });
    }
};
