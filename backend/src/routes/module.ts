import { Elysia, t } from 'elysia';
import { db } from '../db';
import { moduleTable, videoTable } from '../db/schema';
import { eq } from 'drizzle-orm';
import { lucia } from '../auth';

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

export const moduleRoute = new Elysia({ prefix: '/api/modules' })
    .derive(authMiddleware)
    .get('/', async () => {
        const modules = await db.select().from(moduleTable);
        return { modules };
    })
    .post('/', async ({ body, user }) => {
        const { title, description } = body;
        const [newModule] = await db.insert(moduleTable).values({
            title,
            description,
            userId: user.id
        }).returning();
        
        return { message: 'Module created', module: newModule };
    }, {
        body: t.Object({
            title: t.String(),
            description: t.String()
        })
    })
    .get('/:id', async ({ params: { id }, set }) => {
        const mod = await db.select().from(moduleTable).where(eq(moduleTable.id, id)).limit(1);
        if (mod.length === 0) {
            set.status = 404;
            return { error: 'Module not found' };
        }
        
        const videos = await db.select().from(videoTable).where(eq(videoTable.moduleId, id));
        
        return { module: mod[0], videos };
    })
    .delete('/:id', async ({ params: { id }, user, set }) => {
        const mod = await db.select().from(moduleTable).where(eq(moduleTable.id, id)).limit(1);
        if (mod.length === 0) {
            set.status = 404;
            return { error: 'Module not found' };
        }
        if (mod[0].userId !== user.id) {
            set.status = 403;
            return { error: 'Forbidden' };
        }
        
        await db.delete(moduleTable).where(eq(moduleTable.id, id));
        return { message: 'Module deleted' };
    });
