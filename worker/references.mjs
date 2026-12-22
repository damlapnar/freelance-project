const LIMIT=5*1024*1024,MAX_BODY=LIMIT+128*1024;
const idPattern=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
export function imageType(bytes){
 if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return 'image/jpeg';
 if([137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v))return 'image/png';
 const ascii=(start,end)=>String.fromCharCode(...bytes.slice(start,end));
 if(ascii(0,4)==='RIFF'&&ascii(8,12)==='WEBP')return 'image/webp';
 if(ascii(4,8)==='ftyp'&&['heic','heix','hevc','hevx','mif1','msf1'].includes(ascii(8,12)))return 'image/heic';
 return null
}
async function boundedBody(request){
 const reader=request.body?.getReader();if(!reader)throw new Error('EMPTY');
 const chunks=[];let length=0;
 while(true){const {value,done}=await reader.read();if(done)break;length+=value.length;if(length>MAX_BODY){await reader.cancel();throw new Error('LARGE')}chunks.push(value)}
 const bytes=new Uint8Array(length);let offset=0;for(const part of chunks){bytes.set(part,offset);offset+=part.length}return bytes
}
export async function referenceResponse(request,env){
 const url=new URL(request.url);if(!url.pathname.startsWith('/api/reference-photos'))return null;
 const user=request.headers.get('oai-authenticated-user-id');
 if(!user)return json({error:'Please sign in to this preview to upload or view reference photos.'},401);
 if(!env.BUCKET)return json({error:'Photo storage is temporarily unavailable. Your form details are kept.'},503);
 if(request.method==='POST'&&url.pathname==='/api/reference-photos'){
  if(request.headers.get('Origin')!==url.origin)return json({error:'Please upload from this website.'},403);
  if(Number(request.headers.get('Content-Length'))>MAX_BODY)return json({error:'Choose a photo under 5 MB.'},413);
  try{
   const bytes=await boundedBody(request),data=await new Response(bytes,{headers:{'Content-Type':request.headers.get('Content-Type')||''}}).formData();
   const file=data.get('photo'),id=String(data.get('uploadId')||'');
   if(!(file instanceof File)||!idPattern.test(id))return json({error:'Choose a valid photo and try again.'},400);
   if(file.size===0||file.size>LIMIT)return json({error:'Choose a photo under 5 MB.'},413);
   const type=imageType(new Uint8Array(await file.slice(0,32).arrayBuffer()));
   if(!type)return json({error:'Use a JPEG, PNG, WebP or HEIC photo.'},415);
   const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(user));
   const owner=[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('');
   const key='references/'+owner+'/'+id;
   const name=String(file.name||'cake-reference').replace(/[\r\n"\\/]/g,'_').slice(0,120);
   if(!await env.BUCKET.head(key))await env.BUCKET.put(key,await file.arrayBuffer(),{httpMetadata:{contentType:type},customMetadata:{name}});
   return json({name,url:url.origin+'/api/reference-photos/'+owner+'/'+id})
  }catch(error){return json({error:error?.message==='LARGE'?'Choose a photo under 5 MB.':'The photo could not be saved. Please try again; your form details are kept.'},error?.message==='LARGE'?413:400)}
 }
 if((request.method==='GET'||request.method==='HEAD')&&/^\/api\/reference-photos\/[a-f0-9]{64}\/[a-f0-9-]{36}$/i.test(url.pathname)){
  const key=url.pathname.replace('/api/reference-photos/','references/');
  const object=await env.BUCKET.get(key);if(!object)return json({error:'This reference photo was not found.'},404);
  const type=object.httpMetadata?.contentType||'application/octet-stream',name=(object.customMetadata?.name||'cake-reference').replace(/[^a-zA-Z0-9._ -]/g,'_');
  return new Response(request.method==='HEAD'?null:object.body,{headers:{'Content-Type':type,'Content-Disposition':(type==='image/heic'?'attachment':'inline')+'; filename="'+name+'"','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
 }
 return json({error:'Not found.'},404)
}
