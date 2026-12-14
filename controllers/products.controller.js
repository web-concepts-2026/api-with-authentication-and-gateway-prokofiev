const FORWARDED_PARAMS = ['page', 'limit', 'search'];
const TIMEOUT_MS = 5000;

function buildExternalUrl(query) {
    const url = new URL('/api/products', process.env.EXTERNAL_API_URL);

    for (const name of FORWARDED_PARAMS) {
        if (query[name] !== undefined) {
            url.searchParams.set(name, query[name]);
        }
    }

    return url;
}

export async function getProductsHandler(request, reply) {
    try {
        const response = await fetch(buildExternalUrl(request.query), {
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });

        if (!response.ok) {
            throw new Error(`External API responded with ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        request.log.error(error);
        return reply.code(502).send({ error: 'Bad gateway: external API is unavailable' });
    }
}
