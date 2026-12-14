import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPayload, signToken, verifyToken, TOKEN_TTL_SECONDS } from '../utils/jwt.util.js';

const SECRET = 'test-secret';
const NOW = 1_800_000_000;

function toBase64Url(object) {
    return Buffer.from(JSON.stringify(object)).toString('base64url');
}

test('createPayload sets login, iat and exp 15 minutes later', () => {
    const payload = createPayload('admin', NOW);

    assert.deepEqual(payload, { login: 'admin', iat: NOW, exp: NOW + 900 });
});

test('signToken returns a JWT with three parts', () => {
    const token = signToken(createPayload('admin', NOW), SECRET);

    assert.equal(token.split('.').length, 3);
});

test('signToken gives the same token for the same input', () => {
    const payload = createPayload('admin', NOW);

    assert.equal(signToken(payload, SECRET), signToken(payload, SECRET));
});

test('verifyToken returns the payload of a valid token', () => {
    const payload = createPayload('admin', NOW);
    const token = signToken(payload, SECRET);

    assert.deepEqual(verifyToken(token, SECRET, NOW + 60), payload);
});

test('verifyToken rejects a token signed with another secret', () => {
    const token = signToken(createPayload('admin', NOW), 'other-secret');

    assert.equal(verifyToken(token, SECRET, NOW), null);
});

test('verifyToken rejects a token once exp has passed', () => {
    const token = signToken(createPayload('admin', NOW), SECRET);

    assert.notEqual(verifyToken(token, SECRET, NOW + TOKEN_TTL_SECONDS - 1), null);
    assert.equal(verifyToken(token, SECRET, NOW + TOKEN_TTL_SECONDS), null);
});

test('verifyToken rejects a token with a changed payload', () => {
    const [header, , signature] = signToken(createPayload('admin', NOW), SECRET).split('.');
    const fakeBody = toBase64Url(createPayload('hacker', NOW));

    assert.equal(verifyToken(`${header}.${fakeBody}.${signature}`, SECRET, NOW), null);
});

test('verifyToken rejects an unsigned token (alg: none)', () => {
    const header = toBase64Url({ alg: 'none', typ: 'JWT' });
    const body = toBase64Url(createPayload('admin', NOW));

    assert.equal(verifyToken(`${header}.${body}.`, SECRET, NOW), null);
});

test('verifyToken rejects malformed tokens', () => {
    for (const bad of ['', 'abc', 'a.b.c', undefined, null]) {
        assert.equal(verifyToken(bad, SECRET, NOW), null);
    }
});
