import { Elysia, t } from 'elysia';
import { db } from '../db';
import { userTable } from '../db/schema';
import { eq } from 'drizzle-orm';
import { lucia } from '../auth';

export const authRoute = new Elysia({ prefix: '/api/auth' })
    .post('/register', async ({ body, set }) => {
        const { email, password, name } = body;
        
        // Simple validation
        if (!email || !password || !name) {
            set.status = 400;
            return { error: 'Missing required fields' };
        }

        const existingUser = await db.select().from(userTable).where(eq(userTable.email, email)).limit(1);
        if (existingUser.length > 0) {
            set.status = 400;
            return { error: 'Email already in use' };
        }

        const userId = crypto.randomUUID();
        const passwordHash = await Bun.password.hash(password);

        await db.insert(userTable).values({
            id: userId,
            email,
            name,
            passwordHash
        });

        const session = await lucia.createSession(userId, {});
        const sessionCookie = lucia.createSessionCookie(session.id);
        set.headers['Set-Cookie'] = sessionCookie.serialize();

        return { message: 'Registered successfully', user: { id: userId, email, name } };
    }, {
        body: t.Object({
            email: t.String(),
            password: t.String(),
            name: t.String()
        })
    })
    .post('/login', async ({ body, set }) => {
        const { email, password } = body;
        
        const existingUser = await db.select().from(userTable).where(eq(userTable.email, email)).limit(1);
        if (existingUser.length === 0) {
            set.status = 400;
            return { error: 'Invalid email or password' };
        }
        
        const user = existingUser[0];
        const validPassword = await Bun.password.verify(password, user.passwordHash);
        
        if (!validPassword) {
            set.status = 400;
            return { error: 'Invalid email or password' };
        }

        const session = await lucia.createSession(user.id, {});
        const sessionCookie = lucia.createSessionCookie(session.id);
        set.headers['Set-Cookie'] = sessionCookie.serialize();

        return { message: 'Logged in successfully', user: { id: user.id, email: user.email, name: user.name } };
    }, {
        body: t.Object({
            email: t.String(),
            password: t.String()
        })
    })
    .post('/logout', async ({ request, set }) => {
        const cookieHeader = request.headers.get("Cookie") ?? "";
        const sessionId = lucia.readSessionCookie(cookieHeader);
        if (!sessionId) {
            set.status = 401;
            return { error: 'Unauthorized' };
        }
        
        await lucia.invalidateSession(sessionId);
        const sessionCookie = lucia.createBlankSessionCookie();
        set.headers['Set-Cookie'] = sessionCookie.serialize();
        
        return { message: 'Logged out successfully' };
    })
    .get('/me', async ({ request, set }) => {
        const cookieHeader = request.headers.get("Cookie") ?? "";
        const sessionId = lucia.readSessionCookie(cookieHeader);
        if (!sessionId) {
            return { user: null };
        }
        
        const { session, user } = await lucia.validateSession(sessionId);
        if (!session) {
            const sessionCookie = lucia.createBlankSessionCookie();
            set.headers['Set-Cookie'] = sessionCookie.serialize();
            return { user: null };
        }
        
        return { user };
    });
