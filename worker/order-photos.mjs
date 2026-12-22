import { imageType } from './references.mjs';

const ROOT = '/api/order-reference-photos';
const MAX_FILE = 5 * 1024 * 1024;
const MAX_BODY = MAX_FILE + 128 * 1024;
const hex = bytes => [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
const token = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const hash = async value => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))));
const json = (value, status = 200) => Response.json(value, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });

// Compare-and-swap bounds concurrent sessions and file reservations across Workers.
async function update(bucket, key, change) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const old = await bucket.get(key);
    const next = change(old ? await old.json() : null);
    if (!next) return null;
    const onlyIf = new Headers(old ? { 'If-Match': old.httpEtag } : { 'If-None-Match': '*' });
    if (await bucket.put(key, JSON.stringify(next), { onlyIf })) return next;
  }
  return null;
}

async function allowance(bucket, key, limit) {
  return !!await update(bucket, key, old => (old?.count || 0) >= limit ? null : { count: (old?.count || 0) + 1 });
}

async function readBody(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error('EMPTY');
  const chunks = []; let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MAX_BODY) { await reader.cancel(); throw new Error('LARGE'); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size); let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return bytes;
}

export async function orderPhotoResponse(request, env) {
  const url = new URL(request.url);
  if (!url.pathname.startsWith(ROOT)) return null;
  if (!env.BUCKET) return json({ error: 'Photo storage is temporarily unavailable. Your form details are kept.' }, 503);
  try {
    // This is a new anonymous customer flow. Existing preview uploads retain their sign-in requirement.
    if (request.method === 'POST') {
      if (request.headers.get('Origin') !== url.origin) return json({ error: 'Please upload from this website.' }, 403);
      if (Number(request.headers.get('Content-Length')) > MAX_BODY) return json({ error: 'Choose a photo under 5 MB.' }, 413);
      if (url.pathname === ROOT + '/session') {
        const ip = request.headers.get('CF-Connecting-IP');
        if (!ip) return json({ error: 'Photo upload is unavailable in this preview. You can still describe your design.' }, 503);
        const now = Date.now();
        const ipKey = await hash(ip);
        if (!await allowance(env.BUCKET, 'order-photo-limits/ip/' + ipKey + '/' + Math.floor(now / 3600000), 5) ||
            !await allowance(env.BUCKET, 'order-photo-limits/day/' + Math.floor(now / 86400000), 100)) {
          return json({ error: 'The photo upload limit has been reached. Please try later or send your reference by text.' }, 429);
        }
        const secret = token(), id = await hash(secret);
        await env.BUCKET.put('order-photo-sessions/' + id, JSON.stringify({ expires: now + 86400000, photos: [] }));
        return json({ token: secret });
      }
      if (url.pathname !== ROOT) return json({ error: 'Not found.' }, 404);
      const secret = request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
      if (!secret) return json({ error: 'Please start the photo upload again.' }, 401);
      const sessionKey = 'order-photo-sessions/' + await hash(secret);
      const session = await env.BUCKET.get(sessionKey);
      if (!session || (await session.json()).expires < Date.now()) return json({ error: 'This upload session expired. Refresh the page and choose your photos again.' }, 401);
      const bytes = await readBody(request);
      const data = await new Response(bytes, { headers: { 'Content-Type': request.headers.get('Content-Type') || '' } }).formData();
      const file = data.get('photo'), id = String(data.get('uploadId') || '');
      if (!(file instanceof File) || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id)) return json({ error: 'Choose a valid photo.' }, 400);
      if (!file.size || file.size > MAX_FILE) return json({ error: 'Choose a photo under 5 MB.' }, 413);
      const type = imageType(new Uint8Array(await file.slice(0, 32).arrayBuffer()));
      if (!type) return json({ error: 'Use a JPEG, PNG, WebP or HEIC photo.' }, 415);
      const reserved = await update(env.BUCKET, sessionKey, old => {
        if (!old || old.expires < Date.now()) return null;
        if (old.photos.some(photo => photo.id === id)) return old;
        if (old.photos.length >= 3) return null;
        return { ...old, photos: [...old.photos, { id, readToken: token() }] };
      });
      if (!reserved) return json({ error: 'Up to three photos can be uploaded with one request.' }, 429);
      const photo = reserved.photos.find(photo => photo.id === id);
      const name = String(file.name || 'cake-reference').replace(/[\r\n"\\/]/g, '_').slice(0, 120);
      const key = 'order-photos/' + photo.readToken;
      const stored = await env.BUCKET.put(key, await file.arrayBuffer(), {
        onlyIf: new Headers({ 'If-None-Match': '*' }),
        httpMetadata: { contentType: type }, customMetadata: { name },
      });
      const saved = stored || await env.BUCKET.head(key);
      return json({ name: saved?.customMetadata?.name || name, url: url.origin + ROOT + '/' + photo.readToken });
    }
    const match = url.pathname.match(/^\/api\/order-reference-photos\/([a-f0-9]{64})$/);
    if ((request.method === 'GET' || request.method === 'HEAD') && match) {
      const object = await env.BUCKET.get('order-photos/' + match[1]);
      if (!object) return json({ error: 'Photo not found.' }, 404);
      const type = object.httpMetadata?.contentType || 'application/octet-stream';
      const name = (object.customMetadata?.name || 'cake-reference').replace(/[^a-zA-Z0-9._ -]/g, '_');
      return new Response(request.method === 'HEAD' ? null : object.body, { headers: {
        'Content-Type': type, 'Content-Disposition': (type === 'image/heic' ? 'attachment' : 'inline') + '; filename="' + name + '"',
        'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer',
      } });
    }
    return json({ error: 'Not found.' }, 404);
  } catch (error) {
    return json({ error: error?.message === 'LARGE' ? 'Choose a photo under 5 MB.' : 'The photo could not be saved. Your form details are kept; please try again.' }, error?.message === 'LARGE' ? 413 : 400);
  }
}
