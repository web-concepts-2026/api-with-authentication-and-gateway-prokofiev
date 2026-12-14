import { validateJwt } from '../middleware/auth.middleware.js';
import { getProductsHandler } from '../controllers/products.controller.js';

export async function productsRoutes(fastify) {
    fastify.addHook('onRequest', validateJwt);

    fastify.get('/products', getProductsHandler);
}
