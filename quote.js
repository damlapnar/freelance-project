const get=id=>document.getElementById(id),args=new URLSearchParams(location.search),date=get('date'),pickup=get('pickup'),box=get('box'),count=get('count');
date.min=pickup.min=new Date().toLocaleDateString('sv-SE',{timeZone:'America/New_York'});
if(args.get('date')>=date.min)date.value=args.get('date');
for(const id of ['occasion','box'])if([...get(id).options].some(o=>o.value===args.get(id)))get(id).value=args.get(id);
const fulfil=get('fulfil'),town=get('town');
function showService(){
 const delivery=fulfil.value!=='pickup';
 get('town-row').hidden=!delivery;
 town.required=delivery;
 town.disabled=!delivery;
 get('when-label').textContent=delivery?'Requested delivery date':'Pickup date';
 get('time-label').textContent=(delivery?'Delivery':'Pickup')+' time (optional, ET)';
}
fulfil.addEventListener('change',showService);
window.addEventListener('pageshow',showService);
showService();
const occasionPanel=get('occasion').closest('details');
if(get('occasion').value && occasionPanel){
 const tag=document.createElement('span');
 tag.textContent=get('occasion').value+' · ';
 occasionPanel.querySelector('summary').prepend(tag);
 get('occasion').addEventListener('change',()=>tag.textContent=get('occasion').value?get('occasion').value+' · ':'');
}
function sync(){pickup.max=date.value;if(!pickup.value||pickup.value>date.value)pickup.value=date.value}
date.onchange=sync;sync();
function suggest(){if(!count.value||count.value===count.dataset.last)count.value=box.selectedOptions[0].dataset.count||'';count.dataset.last=box.selectedOptions[0].dataset.count||''}
suggest();box.onchange=suggest;
if(/^\d{1,6}$/.test(args.get('guests')))count.value=args.get('guests');
if(args.get('item')==='Mini quiches')get('idea').value='Mini quiches — please specify spinach & cheese, mushroom & cheese, or a mix.';
const photoItems=['Red velvet cake bites', 'Lemon curd tartlets', 'Chocolate mousse cups', 'Fruit tartlets', 'Mini strawberry cheesecakes', 'Mini cheesecake assortment'];
photoItems.push('Mini croissant sandwiches','Mini pizza potato bites','Pain au chocolat','Breakfast pastry assortment');
photoItems.push("Chocolate-covered strawberries","Lotus Biscoff cheesecake bites","Banana pudding cups","Chocolate \u00e9clairs","Brownie bites","Herbed cheese tartlets","Tomato, mozzarella & basil skewers","Cheese puff pastry bites","Mini butter croissants","Cheese-filled mini croissants");
if(photoItems.includes(args.get('item')))get('idea').value=args.get('item');
get('quote').addEventListener('invalid',e=>{const panel=e.target.closest('details');if(panel)panel.open=true},true);
get('quote').oninput=()=>get('manual').hidden=true;
get('quote').onsubmit=async e=>{
 e.preventDefault();
 if(get('quote').dataset.uploading==='true')return;
 const selectedFiles=window.referenceFiles?.()||[];
 const photoCode=selectedFiles.length?'DH-'+crypto.randomUUID().slice(0,8).toUpperCase():'';
 let photos=[];const submit=get('quote').querySelector('button[type=submit]');
 try{get('quote').dataset.uploading='true';submit.disabled=true;if(window.uploadReferencePhotos)photos=await window.uploadReferencePhotos()}
 catch{return}
 finally{get('quote').dataset.uploading='false';submit.disabled=false}
 const selection=box.selectedOptions[0].textContent;
 const body=['Hello D’era House,','Could you check availability and pricing?',selection,'Name: '+get('customer').value,'Email: '+get('email').value,'Phone: '+get('phone').value,'Event date: '+date.value,'Occasion: '+get('occasion').value,'Guests: '+count.value,'Service: '+fulfil.selectedOptions[0].textContent+(fulfil.value==='pickup'?'':' in '+town.value.trim()),'Requested date: '+pickup.value+(get('time').value?' at '+get('time').value+' ET':' (time to confirm)'),'Theme / colors: '+(get('theme').value||'Not specified'),'Budget: '+(get('budget').value||'Not specified'),'Allergies / dietary needs: '+(get('allergy').value||'Not specified'),get('idea').value,'Reference photos:',...(photoCode?['Expect photos separately with reference '+photoCode]:[]),...photos.filter(photo=>photo.url.startsWith('https://')).map(photo=>photo.name+' — '+photo.url)].join('\n');

 const status=get('delivery-status');
 get('backup').value=body;
 get('quote').dataset.uploading='true';submit.disabled=true;status.textContent='Sending your request…';
 try{
  await window.sendDeraRequest({kind:'collection',subject:(get("customer").value.startsWith("TEST - DO NOT FULFILL")?"TEST - DO NOT FULFILL - ":"")+selection+' · '+date.value,message:body,
    name:get('customer').value,email:get('email').value,phone:get('phone').value});
  status.textContent='Request sent. We’ll confirm availability and pricing before payment.';
  submit.textContent='Request sent';
  if(selectedFiles.length){try{window.offerPhotoShare(status,selectedFiles,photoCode)}catch{status.append(' Please text photos separately to (201) 923-9776 with reference '+photoCode+'.')}}
  get('manual').hidden=true;
 }catch(error){
  status.textContent=window.deliveryProblem(error);
  get('manual').hidden=false;submit.disabled=false;
 }finally{get('quote').dataset.uploading='false';status.scrollIntoView({block:'center'})}
};
