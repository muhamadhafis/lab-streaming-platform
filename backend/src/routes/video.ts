import { Elysia, t } from 'elysia';
import { db } from '../db';
import { videoTable, moduleTable } from '../db/schema';
import { eq } from 'drizzle-orm';
import { lucia } from '../auth';
import { processVideoToHLS } from '../utils/ffmpeg';
import { mkdir, appendFile, rename } from 'fs/promises';
import path from 'path';

// Middleware to get user
const authMiddleware = async ({ request, set }: any) => {
    const cookieHeader = request.headers.get("Cookie") ?? "";
    const sessionId = lucia.readSessionCookie(cookieHeader);
    if (!sessionId) {
        set.status = 401;
        throw new Error('Unauthorized');
    }
    const { session, user } = await lucia.validateSession(sessionId);
    if (!session) {
        set.status = 401;
        throw new Error('Unauthorized');
    }
    return { user };
};

export const videoRoute = new Elysia({ prefix: '/api/videos' })
    .derive(authMiddleware)
    .post('/upload', async ({ body, user, set }) => {
        const { moduleId, title, file } = body as { moduleId: string, title: string, file: File };
        
        if (!file || !moduleId || !title) {
            set.status = 400;
            return { error: 'Missing required fields' };
        }

        // Verify module ownership
        const mod = await db.select().from(moduleTable).where(eq(moduleTable.id, moduleId)).limit(1);
        if (mod.length === 0 || mod[0].userId !== user.id) {
            set.status = 403;
            return { error: 'Forbidden' };
        }

        // Save raw file temporarily
        const tempDir = path.join(process.cwd(), 'storage', 'temp');
        await mkdir(tempDir, { recursive: true });
        
        const fileExt = file.name.split('.').pop();
        const tempPath = path.join(tempDir, `${crypto.randomUUID()}.${fileExt}`);
        await Bun.write(tempPath, file);

        // Insert DB record
        const [newVideo] = await db.insert(videoTable).values({
            moduleId,
            title,
            status: 'processing'
        }).returning();

        // Process HLS asynchronously
        processVideoToHLS(newVideo.id, tempPath);

        return { message: 'Upload started, processing video', video: newVideo };
    })
    .post('/upload-chunk', async ({ body, user, set }) => {
        try {
            const { moduleId, title, chunkIndex, totalChunks, uploadId, fileName, chunk } = body as any;
        
        if (!chunk || !moduleId || !uploadId) {
            set.status = 400;
            return { error: 'Missing required fields' };
        }

        // Verify module ownership
        const mod = await db.select().from(moduleTable).where(eq(moduleTable.id, moduleId)).limit(1);
        if (mod.length === 0 || mod[0].userId !== user.id) {
            set.status = 403;
            return { error: 'Forbidden' };
        }

        const tempDir = path.join(process.cwd(), 'storage', 'temp');
        await mkdir(tempDir, { recursive: true });
        
        const tempPath = path.join(tempDir, `${uploadId}.tmp`);

        // Append chunk
        const buffer = await chunk.arrayBuffer();
        await appendFile(tempPath, Buffer.from(buffer));

        if (Number(chunkIndex) === Number(totalChunks) - 1) {
            const fileExt = fileName.split('.').pop();
            const finalPath = path.join(tempDir, `${uploadId}.${fileExt}`);
            await rename(tempPath, finalPath);

            const [newVideo] = await db.insert(videoTable).values({
                moduleId,
                title,
                status: 'processing'
            }).returning();

            processVideoToHLS(newVideo.id, finalPath);

            return { message: 'Upload complete', video: newVideo };
        }

        return { message: `Chunk ${chunkIndex} uploaded` };
        } catch (e: any) {
            console.error("Chunk upload error:", e);
            set.status = 500;
            return { error: 'Internal Server Error', details: e.message };
        }
    });
