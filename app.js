import path from 'node:path';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';

export function buildApp(options = {}) {
    const app = Fastify(options);

    app.register(fastifyStatic, {
        root: path.join(import.meta.dirname, 'public'),
    });

    return app;
}
