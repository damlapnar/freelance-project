import assert from 'node:assert/strict';
import { orderPhotoResponse } from '../worker/order-photos.mjs';
import { referenceResponse } from '../worker/references.mjs';

// Synthetic files and an isolated in-memory R2: no network, real customer data, or uploads.
class Bucket {
  objects = new Map(); sequence = 0;
  async get(key) {
    const value = this.objects.get(key); if (!value) return null;
    return { ...value, body: value.bytes, json: async () => JSON.parse(new TextDecoder().decode(value.bytes)) };
  }
  async head(key) { return this.get(key); }
  async put(key, body, options = {}) {
    const old = this.objects.get(key), conditions = options.onlyIf;
    if (conditions?.get('If-None-Match') === '*' && old) return null;
    if (conditions?.get('If-Match') && conditions.get('If-Match') !== old?.httpEtag) return null;
    const bytes = typeof body === 'string' ? new TextEncoder().encode(body) : new Uint8Array(body);
    const value = { bytes, httpEtag: '"' + ++this.sequence + '"', httpMetadata: options.httpMetadata, customMetadata: options.customMetadata };
    this.objects.set(key, value); return value;
  }
}
const origin = 'https://derapastryhouse.com', root = '/api/order-reference-photos';
const env = { BUCKET: new Bucket() };
const request = (path, options = {}) => new Request(origin + path, options);
const session = ip => orderPhotoResponse(request(root + '/session', { method: 'POST', headers: { Origin: origin, 'CF-Connecting-IP': ip } }), env);
assert.equal(await orderPhotoResponse(request('/other'), env), null);
assert.equal((await orderPhotoResponse(request(root + '/session', { method: 'POST', headers: { Origin: 'https://other.example' } }), env)).status, 403);
assert.equal((await orderPhotoResponse(request(root, { method: 'POST', headers: { Origin: origin } }), env)).status, 401);
const created = await session('192.0.2.1'); assert.equal(created.status, 200);
const { token } = await created.json(); assert.match(token, /^[a-f0-9]{64}$/);
const bytes = new Uint8Array([255, 216, 255, ...Array(40).fill(0)]);
async function upload(id, secret = token, photoBytes = bytes, name = 'reference.jpg') {
  const data = new FormData(); data.append('photo', new File([photoBytes], name, { type: 'image/jpeg' })); data.append('uploadId', id);
  return orderPhotoResponse(request(root, { method: 'POST', headers: { Origin: origin, Authorization: 'Bearer ' + secret }, body: data }), env);
}
assert.equal((await upload(crypto.randomUUID(), '0'.repeat(64))).status, 401);
assert.equal((await upload(crypto.randomUUID(), token, new Uint8Array([1, 2, 3]))).status, 415);
assert.equal((await upload(crypto.randomUUID(), token, new Uint8Array(5 * 1024 * 1024 + 1))).status, 413);
assert.equal((await upload('invalid')).status, 400);
const id = crypto.randomUUID(), first = await upload(id); assert.equal(first.status, 200);
const saved = await first.json(); assert.equal(saved.name, 'reference.jpg');
assert.equal((await (await upload(id)).json()).url, saved.url);
const photo = await orderPhotoResponse(new Request(saved.url), env); assert.equal(photo.status, 200);
assert.equal(photo.headers.get('X-Robots-Tag'), 'noindex, nofollow');
assert.equal(photo.headers.get('Content-Type'), 'image/jpeg');
assert.deepEqual(new Uint8Array(await photo.arrayBuffer()), bytes);
assert.equal((await orderPhotoResponse(request(root + '/' + '1'.repeat(64)), env)).status, 404);
const concurrent = await Promise.all([upload(crypto.randomUUID()), upload(crypto.randomUUID()), upload(crypto.randomUUID())]);
assert.equal(concurrent.filter(r => r.status === 200).length, 2);
assert.equal(concurrent.filter(r => r.status === 429).length, 1);
for (let i = 0; i < 4; i++) assert.equal((await session('192.0.2.1')).status, 200);
assert.equal((await session('192.0.2.1')).status, 429);
assert.equal((await referenceResponse(request('/api/reference-photos'), env)).status, 401);
assert.equal((await orderPhotoResponse(request(root), {})).status, 503);
console.log('Order photo checks passed: anonymous session, origin checks, authorization, size/type limits, private links, concurrency, rate limits, and existing upload protection.');
