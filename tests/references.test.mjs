import {referenceResponse} from '../worker/references.mjs';
import assert from 'node:assert/strict';
const objects=new Map();let writes=0;
const bucket={head:async key=>objects.get(key),put:async(key,body,metadata)=>{writes++;objects.set(key,{bytes:body,...metadata})},get:async key=>{let v=objects.get(key);return v?{...v,body:v.bytes}:null}};
const env={BUCKET:bucket},origin='https://test.invalid',user={'oai-authenticated-user-id':'local-test-owner'};
const png=Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aB9kAAAAASUVORK5CYII=','base64'));
function post(photo=new File([png],'reference.png',{type:'image/png'}),headers={...user,Origin:origin}){let body=new FormData();body.append('photo',photo);body.append('uploadId','b7052b74-0886-4d6e-bb28-02f5baf1f593');return new Request(origin+'/api/reference-photos',{method:'POST',headers,body})}
assert.equal((await referenceResponse(post(undefined,{}),env)).status,401);
assert.equal((await referenceResponse(post(undefined,{...user,Origin:'https://other.invalid'}),env)).status,403);
assert.equal((await referenceResponse(post(new File(['<svg></svg>'],'bad.svg')),env)).status,415);
const result=await referenceResponse(post(),env);assert.equal(result.status,200);const photo=await result.json();assert(photo.url.startsWith(origin+'/api/reference-photos/'));
await referenceResponse(post(),env);assert.equal(writes,1);
const read=await referenceResponse(new Request(photo.url,{headers:user}),env);assert.equal(read.status,200);assert.equal(read.headers.get('Content-Type'),'image/png');assert.deepEqual(new Uint8Array(await read.arrayBuffer()),png);
assert.equal((await referenceResponse(new Request(photo.url),env)).status,401);
console.log('Upload authorization, origin checks, file validation, storage, idempotency and photo retrieval passed.');
