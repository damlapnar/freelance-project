const el=id=>document.getElementById(id),form=el('event-form'),story=el('story'),params=new URLSearchParams(location.search),checks=[...document.querySelectorAll('#products input')],auto={},manual=new Set(),autoProducts=new Set();
const labels={customer:'Full name',email:'Email',phone:'Phone',event:'Occasion',date:'Event date',guests:'Guest count',budget:'Budget',theme:'Theme & colors',tiers:'Cake size or tiers',venue:'Venue / city',service:'Service request',allergies:'Dietary needs'};
const mode=params.get('type')==='wedding'?'wedding':(form.dataset.mode||'event');
const configurations={
 cake:{title:'Plan your cake',occasion:'',kind:'Custom cake'},
 wedding:{title:'Plan your wedding',occasion:'Wedding',kind:'Wedding'},
 event:{title:'Plan your event',occasion:'',kind:'Private event'},
 catering:{title:'Plan your catering',occasion:'',kind:'Catering'},
 office:{title:'Plan your office order',occasion:'Corporate event',kind:'Office order',date:'First order date',guests:'Team size'},
 meeting:{title:'Plan your meeting',occasion:'Corporate event',kind:'Meeting',date:'Meeting date',guests:'Participant count'}
};
const config={...(configurations[mode]||configurations.event)},details=[...document.querySelectorAll('[data-detail]')];
if(mode==='cake'){
 const category=(window.cakeCategories||[]).find(c=>c.id===params.get('category'));
 if(category){config.occasion=category.occasion;config.kind='Custom cake · '+category.title;document.querySelector('.planner-heading small').textContent=category.title}
 const categoryField=el('cake-category');if(categoryField)categoryField.value=category?.title||'Custom cake';
 document.querySelector('.planner-heading p').textContent='Choose a flavor or ask us to recommend one. Add a cake message if you like.';
 story.placeholder='We need a '+(category?.occasion.toLowerCase()||'celebration')+' cake for 20 guests on June 12, 2027. Vanilla sponge with strawberry filling, ivory and sage green decorations, and a personal message. Our budget is $150 total.';
 const cakeCheck=checks.find(c=>c.value===(category?.id==='wedding'?'Wedding cake':'Celebration cake'));if(cakeCheck)cakeCheck.checked=true
}
el('planner-title').textContent=config.title;document.title=config.title+' | D’era House';
if(config.occasion){el('event').value=config.occasion;auto.event=config.occasion}
if(mode==='event')story.placeholder='We are planning a birthday for 40 guests on June 12, 2027. We would like a celebration cake, red velvet bites and pink chocolate-covered strawberries. Our total budget is $800.';
labels['event-time']=mode==='meeting'?'Meeting start time (Eastern)':'Event time (Eastern)';
form.querySelector('button[type=submit]').textContent=mode==='cake'?'Send my cake request':'Send my '+config.kind.toLowerCase()+' request';
if(config.date)labels.date=config.date;if(config.guests)labels.guests=config.guests;
for(const field of details)labels[field.id]=field.dataset.title;
document.querySelectorAll('.planner-types a').forEach(a=>{const href=a.getAttribute('href');if((mode==='wedding'&&href.includes('type=wedding'))||(mode==='event'&&href.includes('type=event'))||(['office','meeting','catering','cake'].includes(mode)&&href==='plan-'+mode+'.html'))a.setAttribute('aria-current','page')});
const today=new Date().toLocaleDateString('sv-SE',{timeZone:'America/New_York'});el('date').min=el('fulfillment-date').min=today;
function serviceFields(){const delivery=['delivery','setup'].includes(el('service').value);el('address-label').hidden=!delivery;el('address').required=delivery;el('fulfillment-date').max=el('date').value}
const questions={customer:'What is your name?',email:'Which email should we reply to?',phone:'What is your phone number?',event:'What are you celebrating?',date:'What is the event date?',guests:'How many guests are you expecting?',venue:'Where is the event? You can write TBD.',budget:'What is your budget? You can write unsure.',allergies:'Any allergies or dietary needs? Write none or unsure if appropriate.',service:'Would you like pickup, delivery, or setup?',address:'What is the delivery address? You can write TBD.'};
for(const field of details)if(field.required)questions[field.id]=field.dataset.question||('What is your '+field.dataset.title.toLowerCase()+'?');
if(mode==='cake'){questions.event='What occasion is the cake for?';questions.date='What date is the celebration?';questions.guests='How many people should the cake serve?'}
if(mode==='office'){questions.date='When would you like the first office order?';questions.guests='How many team members is this for?';questions.venue='Where is the office? You can write TBD.';questions.event='What type of office occasion is this?'}
if(mode==='meeting'){questions.date='What is the meeting date?';questions.guests='How many participants are attending?';questions.venue='Where will the meeting take place?';questions.event='What kind of occasion is this?'}
function missing(){
 const list=[];
 for(const [id,question] of Object.entries(questions)){const field=el(id);if(field.required&&(!field.value.trim()||!field.validity.valid))list.push([id,question])}
 checks[0].setCustomValidity(checks.some(c=>c.checked)?'':'Please choose at least one item.');if(!checks.some(c=>c.checked))list.push(['products','Which products or services would you like?']);
 return list
}
function updateCakeSummary(){
 const box=el('cake-live-summary');if(!box)return;box.replaceChildren();const dl=document.createElement('dl');
 const pairs=[['Occasion',el('event').value],['Servings requested',el('guests').value],...details.filter(f=>f.type!=='hidden').map(f=>[f.dataset.title,f.value]),['Cake size or tiers',el('tiers')?.value],['Colors / theme',el('theme').value],['Reference photos',(window.getReferencePhotoNames?.()||[]).join(', ')]];
 for(const [name,value] of pairs){if(!value)continue;const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=name;dd.textContent=value;dl.append(dt,dd)}if(window.getSelectedCakeExtras){
 const fees=window.getSelectedCakeExtras();
 for(const [name,amount] of fees.lines){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=name+' fee';dd.textContent='$'+amount.toFixed(2);dl.append(dt,dd)}
 const total=el('cake-extras-total');if(total)total.textContent='Selected extras: $'+fees.total.toFixed(2)
}box.appendChild(dl)
}
function renderQuestions(){
 checks[0].setCustomValidity('');serviceFields();updateCakeSummary();
}
function fillFromStory(){
 const result=parseEventStory(story.value),applied=[];
 for(const [id,value] of Object.entries(result.fields)){
  if(!el(id)||manual.has(id))continue;
  if(!el(id).value||auto[id]===el(id).value){el(id).value=value;auto[id]=value;const panel=el(id).closest('details');if(panel)panel.open=true;applied.push(labels[id]||id)}
 }
 for(const id of Object.keys(auto)){if(!(id==='event'&&config.occasion)&&!(id in result.fields)&&!manual.has(id)&&el(id).value===auto[id]){el(id).value='';delete auto[id]}}
 for(const check of checks){if(manual.has('product:'+check.value))continue;if(result.products.includes(check.value)){check.checked=true;autoProducts.add(check.value)}else if(autoProducts.has(check.value)){check.checked=false;autoProducts.delete(check.value)}}
 if(result.products.length)applied.push('Product selection');
 el('fill-status').textContent=(applied.length?'Found '+applied.join(', ')+'. Please check these details.':'Add clear details such as “100 guests on June 12, 2027” or fill the fields below.')+(result.uncertain.length?' Some details are ambiguous and have been left for you to confirm.':'');
 el('reviewed').checked=false;el('email-backup').hidden=true;renderQuestions()
}
el('apply').onclick=fillFromStory;
let debounce;story.addEventListener('input',()=>{clearTimeout(debounce);debounce=setTimeout(fillFromStory,650)});
form.addEventListener('input',e=>{if(form.dataset.sending==='true')return;if(e.target.id!=='reviewed'){manual.add(e.target.closest('#products')?'product:'+e.target.value:e.target.id);el('reviewed').checked=false;el('email-backup').hidden=true;form.querySelector('button[type=submit]').disabled=false}renderQuestions()});
form.addEventListener('change',renderQuestions);
form.onsubmit=async e=>{
 e.preventDefault();renderQuestions();const list=missing();
 if(list.length){const id=list[0][0],field=id==='products'?checks[0]:el(id);field.scrollIntoView({block:'center',behavior:'smooth'});field.focus({preventScroll:true});field.reportValidity();return}
 if(!el('reviewed').checked){el('reviewed').focus();el('reviewed').reportValidity();return}
 if(!form.checkValidity()){form.reportValidity();return}
 const selectedFiles=window.referenceFiles?.()||[];
 const photoCode=selectedFiles.length?'DH-'+crypto.randomUUID().slice(0,8).toUpperCase():'';
 let photos=[];
 if(form.dataset.uploading==='true'||form.dataset.sending==='true')return;
 const submit=form.querySelector('button[type=submit]');
 try{form.dataset.uploading='true';submit.disabled=true;if(window.uploadReferencePhotos)photos=await window.uploadReferencePhotos()}
 catch{return}
 finally{form.dataset.uploading='false';submit.disabled=false}
 if(!el('reviewed').checked)return;
 const products=checks.filter(c=>c.checked).map(c=>c.value).join(', ');
 const service=el('service').selectedOptions[0].textContent;
 const lines=['Hello D’era House,','Please review my '+config.kind.toLowerCase()+' request and prepare a quote.','',...['customer','email','phone','event','date','guests','venue','budget','theme','tiers','allergies'].filter(id=>el(id)).map(id=>(labels[id]||id)+': '+(el(id).value||'Not specified')),...details.map(field=>field.dataset.title+': '+(field.value||'Not specified')),'Products: '+products,'Event time (Eastern): '+(el('event-time').value||'Not specified'),'Flavors / fillings / decoration: '+(el('flavors').value||'See original description'),'Service requested: '+service,'Address: '+(el('address').value||'Not specified'),'Preferred pickup / delivery date: '+(el('fulfillment-date').value||'Not specified'),'Preferred pickup / delivery time (Eastern): '+(el('fulfillment-time').value||'Not specified'),'Other details / links: '+(el('extra').value||'Not specified'),'',...(window.getSelectedCakeExtras?['Selected add-ons (excludes base cake, other custom work, tax and delivery):',...window.getSelectedCakeExtras().lines.map(([name,amount])=>name+': $'+amount.toFixed(2)),'Selected add-on subtotal: $'+window.getSelectedCakeExtras().total.toFixed(2)]:[]),'Original description / speech transcript:',story.value||'Not provided','','Reference photos:',...(photoCode?['Expect photos separately with reference '+photoCode]:[]),...photos.filter(photo=>photo.url.startsWith('https://')).map(photo=>photo.name+' — '+photo.url)];
 const body=lines.join('\n');el('request-copy').value=body;
 const backup=el('email-backup'),status=backup.querySelector('p');backup.hidden=false;
 form.dataset.sending='true';submit.disabled=true;status.textContent='Sending your request…';status.setAttribute('role','status');status.setAttribute('aria-live','polite');el('request-copy').hidden=true;
 try{
  await window.sendDeraRequest({kind:mode,message:body,subject:config.kind+' request · '+el('date').value,email:el('email').value,name:el('customer').value,phone:el('phone').value});
  status.textContent='Request sent. We’ll review availability and confirm your quote before payment. Your order is confirmed after our approval and payment.';
  submit.textContent='Request sent';
  if(selectedFiles.length){try{window.offerPhotoShare(status,selectedFiles,photoCode)}catch{status.append(' Please text photos separately to (201) 923-9776 with reference '+photoCode+'.')}}
  
 }catch(error){
  status.replaceChildren(document.createTextNode(window.deliveryProblem(error)+' Your details are below. You can email them to '));
  const link=document.createElement('a');link.href='mailto:deragroupllc@gmail.com?subject='+encodeURIComponent(config.kind+' request')+'&body='+encodeURIComponent(body);link.textContent='deragroupllc@gmail.com';status.append(link,document.createTextNode(' or text us at (201) 923-9776.'));
  if(photos.length)status.append(' Attach your photos to the email manually.');
  el('request-copy').hidden=false;submit.disabled=false;
 }finally{form.dataset.sending='false';backup.scrollIntoView({block:'center',behavior:'smooth'})}
};
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let recognition,listening=false,base='',hadError=false;
function stopVoice(){if(recognition&&listening)recognition.stop()}
if(!Recognition){el('speak').disabled=true;el('speak').textContent='Voice unavailable';el('speech-status').textContent='This browser does not offer voice input here. Type your ideas or use your keyboard microphone.'}
else el('speak').onclick=()=>{
 if(listening){stopVoice();return}
 base=story.value.trim();hadError=false;recognition=new Recognition();recognition.lang=el('speech-language').value;recognition.continuous=true;recognition.interimResults=true;
 recognition.onstart=()=>{listening=true;el('speak').textContent='Stop speaking';el('speak').setAttribute('aria-pressed','true');el('speech-language').disabled=true;el('speech-status').textContent='Listening. Speak naturally, then press Stop speaking.'};
 recognition.onresult=e=>{let final='',interim='';for(let i=0;i<e.results.length;i++){if(e.results[i].isFinal)final+=e.results[i][0].transcript+' ';else interim+=e.results[i][0].transcript+' '}
  story.value=(base+(base&&final?'\n':'')+final.trim()).slice(0,6000);
  if(final.trim())fillFromStory();el('speech-status').textContent=interim?'Hearing “'+interim.trim()+'”':'Your words have been added. You can keep speaking or press Stop.'};
 recognition.onerror=e=>{hadError=true;el('speech-status').textContent=e.error==='not-allowed'?'Microphone access was not allowed. You can type or use keyboard dictation.':e.error==='no-speech'?'No speech was detected. Try again or type your ideas.':'Voice input could not finish. Your completed words are kept; you can type or try again.'};
 recognition.onend=()=>{listening=false;el('speak').textContent='Start speaking';el('speak').setAttribute('aria-pressed','false');el('speech-language').disabled=false;if(!hadError)el('speech-status').textContent='Voice input stopped. Review your words and the details below.'};
 try{recognition.start()}catch(e){el('speech-status').textContent='Voice input is unavailable right now. Please type or use keyboard dictation.'}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice()});
window.addEventListener('pagehide',stopVoice);renderQuestions();

