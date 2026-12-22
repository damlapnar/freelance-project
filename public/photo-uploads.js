(()=>{
const input=document.getElementById('reference-photos');if(!input)return;
const list=document.getElementById('reference-previews'),status=document.getElementById('photo-status'),entries=[];let busy=false,uploadToken='';
function render(){
 list.replaceChildren();
 for(const entry of entries){const row=document.createElement('div'),img=document.createElement('img'),name=document.createElement('span'),remove=document.createElement('button');row.className='reference-preview';img.src=entry.preview;img.alt='Selected reference '+entry.file.name;img.onerror=()=>{img.hidden=true};name.textContent=entry.file.name+(entry.saved?' · Uploaded':'');remove.type='button';remove.textContent='Remove';remove.disabled=busy;remove.setAttribute('aria-label','Remove '+entry.file.name);remove.onclick=()=>{URL.revokeObjectURL(entry.preview);entries.splice(entries.indexOf(entry),1);render();input.dispatchEvent(new Event('input',{bubbles:true}))};row.append(img,name,remove);list.appendChild(row)}
 input.disabled=busy
}
input.addEventListener('change',()=>{
 const errors=[];
 for(const file of input.files){
  if(entries.length>=3){errors.push('You can add up to 3 reference photos.');break}
  if(file.size>5*1024*1024){errors.push(file.name+' is larger than 5 MB.');continue}
  if(!/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)){errors.push('Use JPEG, PNG, WebP or HEIC photos.');continue}
  if(entries.some(e=>e.file.name===file.name&&e.file.size===file.size&&e.file.lastModified===file.lastModified))continue;
  entries.push({file,preview:URL.createObjectURL(file),id:crypto.randomUUID(),saved:null})
 }
 input.value='';status.textContent=errors.join(' ')||entries.length+' photo(s) ready to upload with your request.';render()
});
window.getReferencePhotoNames=()=>entries.map(e=>e.file.name);
window.uploadReferencePhotos=async()=>{
 if(busy)throw new Error('Please wait for the photo upload to finish.');
 busy=true;render();
 try{
  if(entries.some(entry=>!entry.saved)&&!uploadToken){
   const session=await fetch('/api/order-reference-photos/session',{method:'POST',headers:{'Accept':'application/json'}});
   const result=await session.json();if(!session.ok||!result.token)throw new Error(result.error||'Could not start photo upload.');uploadToken=result.token;
  }
  for(let i=0;i<entries.length;i++){const entry=entries[i];if(entry.saved)continue;status.textContent='Uploading photo '+(i+1)+' of '+entries.length+'…';
   const data=new FormData();data.append('photo',entry.file);data.append('uploadId',entry.id);
   const response=await fetch('/api/order-reference-photos',{method:'POST',body:data,credentials:'same-origin',headers:{'Accept':'application/json','Authorization':'Bearer '+uploadToken}});
   let result;try{result=await response.json()}catch{throw new Error('The photo upload did not complete. Please try again.')}
   if(!response.ok||!result.url)throw new Error(result.error||'Photo upload failed. Please try again.');
   entry.saved=result
  }
  status.textContent=entries.length?'Photos uploaded. Their links are included in your request.':'';
  return entries.map(e=>e.saved)
 }catch(error){status.textContent=error.message;status.scrollIntoView({block:'center'});throw error}
 finally{busy=false;render()}
};
})();
