import { verifyToken } from '../utils/jwt.util.js';

function extractBearerToken(header) {
    if (typeof header !== 'string') {
        return null;
    }

    const [scheme, token, ...rest] = header.split(' ');

    if (scheme !== 'Bearer' || !token || rest.length > 0) {
        return null;
    }

    return token;
}

export async function validateJwt(request, reply) {
    const token = extractBearerToken(request.headers.authorization);

    if (!token) {
        return reply.code(401).send({ error: 'Missing or invalid Authorization header' });
    }

    const now = Math.floor(Date.now() / 1000);
    const payload = verifyToken(token, process.env.JWT_SECRET, now);

    if (!payload) {
        return reply.code(401).send({ error: 'Invalid or expired token' });
    }

    request.user = payload;
}
