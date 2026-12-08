import type { APIRoute } from 'astro';
import fs from 'fs';
import path from 'path';

export const POST: APIRoute = async ({ request, locals }) => {
    // 1. Auth Check
    const user = locals.user;
    if (!user) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    try {
        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return new Response(JSON.stringify({ error: 'No file uploaded' }), { status: 400 });
        }

        // 2. Determine Folder path: public/upload/{username}
        const username = user.username || 'unknown';
        const uploadDir = path.join(process.cwd(), 'public', 'upload', username);

        // Ensure directory
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }

        // 3. Save File
        // Sanitize filename to prevent directory traversal or weird chars
        const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
        const uniqueName = `${Date.now()}-${safeName}`;
        const filePath = path.join(uploadDir, uniqueName);

        const buffer = await file.arrayBuffer();
        fs.writeFileSync(filePath, Buffer.from(buffer));

        // 4. Return URL
        // URL should be /upload/{username}/{filename}
        const fileUrl = `/upload/${username}/${uniqueName}`;

        return new Response(JSON.stringify({
            success: true,
            url: fileUrl
        }), { status: 200 });

    } catch (e: any) {
        console.error('Upload error:', e);
        return new Response(JSON.stringify({ error: e.message }), { status: 500 });
    }
};
