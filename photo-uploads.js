(()=>{
const input=document.getElementById('reference-photos');if(!input)return;
const list=document.getElementById('reference-previews'),status=document.getElementById('photo-status'),entries=[];let busy=false;
function render(){
 list.replaceChildren();
 for(const entry of entries){const row=document.createElement('div'),img=document.createElement('img'),name=document.createElement('span'),remove=document.createElement('button');row.className='reference-preview';img.src=entry.preview;img.alt='Selected reference '+entry.file.name;img.onerror=()=>{img.hidden=true};name.textContent=entry.file.name;remove.type='button';remove.textContent='Remove';remove.disabled=busy;remove.setAttribute('aria-label','Remove '+entry.file.name);remove.onclick=()=>{URL.revokeObjectURL(entry.preview);entries.splice(entries.indexOf(entry),1);render();input.dispatchEvent(new Event('input',{bubbles:true}))};row.append(img,name,remove);list.appendChild(row)}
 input.disabled=busy
}
input.addEventListener('change',()=>{
 const errors=[];
 for(const file of input.files){
  if(entries.length>=3){errors.push('You can add up to 3 reference photos.');break}
  if(file.size>5*1024*1024){errors.push(file.name+' is larger than 5 MB.');continue}
  if(!/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)){errors.push('Use JPEG, PNG, WebP or HEIC photos.');continue}
  if(entries.some(e=>e.file.name===file.name&&e.file.size===file.size&&e.file.lastModified===file.lastModified))continue;
  entries.push({file,preview:URL.createObjectURL(file),})
 }
 input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));status.textContent=errors.join(' ')||entries.length+' photo(s) ready to upload with your request.';render()
});
window.getReferencePhotoNames=()=>entries.map(e=>e.file.name);

window.referenceFiles=()=>entries.map(e=>e.file);
window.uploadReferencePhotos=async()=>entries.map(e=>({name:e.file.name,url:'attached'}));
})();

(()=>{
 const field=document.querySelector('.reference-photos');
 if(!field)return;
 const box=document.createElement('div');
 const label=document.createElement('label');
 label.textContent='Or paste a link to your inspiration (optional)';
 const url=document.createElement('input');
 url.type='url';url.placeholder='https://…';url.maxLength=600;url.pattern='https://.+';url.id='inspiration-link';
 label.append(url);box.append(label);
 const hint=document.createElement('p');
 hint.textContent='If you have trouble attaching a photo, share a link instead or text it to (201) 923-9776 with your name and event date.';
 box.append(hint);field.append(box);
 const original=window.uploadReferencePhotos;
 window.uploadReferencePhotos=async()=>{
  const list=await original();
  if(url.value)list.push({name:'Inspiration link',url:url.value});
  return list;
 };
})();
