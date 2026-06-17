import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import { staticPlugin } from '@elysiajs/static';
import { authRoute } from './src/routes/auth';
import { moduleRoute } from './src/routes/module';
import { videoRoute } from './src/routes/video';

const port = process.env.PORT || 3000;
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

const app = new Elysia({
    serve: {
        maxRequestBodySize: 3 * 1024 * 1024 * 1024 // 3GB
    }
})
    .use(cors({
        origin: true, // Allow any origin, reflecting the request origin (fixes devtunnels issues)
        credentials: true
    }))
    // Serve HLS files
    .use(staticPlugin({
        assets: 'storage',
        prefix: '/storage'
    }))
    .get('/', () => 'Welcome to LMS Streaming API')
    .use(authRoute)
    .use(moduleRoute)
    .use(videoRoute)
    .listen(port);

console.log(
    `🦊 Backend is running at ${app.server?.hostname}:${app.server?.port}`
);