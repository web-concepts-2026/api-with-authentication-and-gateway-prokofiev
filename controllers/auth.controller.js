import { createPayload, signToken } from '../utils/jwt.util.js';

function isValidCredentials(login, password) {
    return typeof login === 'string'
    && typeof password === 'string'
    && login === process.env.AUTH_LOGIN
    && password === process.env.AUTH_PASSWORD;
}

export async function loginHandler(request, reply) {
    const { login, password } = request.body ?? {};

    if (!isValidCredentials(login, password)) {
        return reply.code(401).send({ error: 'Invalid login or password' });
    }

    const now = Math.floor(Date.now() / 1000);
    const token = signToken(createPayload(login, now), process.env.JWT_SECRET);

    return { token };
}
