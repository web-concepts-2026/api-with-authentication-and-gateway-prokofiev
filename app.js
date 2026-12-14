import path from 'node:path';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { authRoutes } from './routes/auth.route.js';
import { productsRoutes } from './routes/products.route.js';

export function buildApp(options = {}) {
    const app = Fastify(options);

    app.register(fastifyStatic, {
        root: path.join(import.meta.dirname, 'public'),
    });

    app.register(authRoutes);
    app.register(productsRoutes, { prefix: '/api' });

    return app;
}
