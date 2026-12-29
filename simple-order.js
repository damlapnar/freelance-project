// Keep the short path visible; retain optional detail controls and their values.
const planner=document.getElementById('event-form');
if(planner){
 const mode=planner.dataset.mode;
 const fields=planner.querySelector('.planner-fields');
 const story=document.querySelector('.story-panel');
 const optional=document.createElement('details');optional.className='optional-order';
 optional.innerHTML='<summary>More options <span>Phone, budget, timing and special requests</span></summary><div class="optional-order-body"></div>';
 const advanced=optional.querySelector('div');
 const selected=new Set();
 function group(title,ids){
  const section=document.createElement('section');section.className='quick-group';
  const heading=document.createElement('h2');heading.textContent=title;section.append(heading);
  const grid=document.createElement('div');grid.className='field-grid';section.append(grid);
  for(const id of ids){const field=document.getElementById(id)||advanced.querySelector("#"+id);if(!field)continue;
   const node=field.matches('fieldset')?field:field.closest('label');if(!node||selected.has(node))continue;
   selected.add(node);grid.append(node);
  }
  return section;
 }
 const selection=group(mode==='cake'?'Your cake':'Your selection',mode==='cake'?['event','cake-size','cake-flavor','cake-filling','cake-message']:['event','guests','products']);
 const logistics=group('Date & arrangements',mode==='cake'?['date','guests','service','address','allergies']:['date','service','address','allergies']);
 const contact=group('Your contact details',['customer','email']);
 // Collect remaining fields before removing their old layout.
 for(const label of [...fields.querySelectorAll('label')]){
  if(label.closest('fieldset')||selected.has(label))continue;
  for(const input of label.querySelectorAll('input,select,textarea'))input.required=false;
  advanced.append(label);
 }
 const products=document.getElementById('products');
 if(mode==='cake'){products.hidden=true;advanced.append(products)}
 const photos=fields.querySelector('.reference-photos');
 if(photos){
  for(const text of [...photos.querySelectorAll('p')]){if(!text.id)text.remove()}
  const hint=document.createElement('p');hint.textContent='Share up to 3 photos separately after submitting (5 MB each), or include a link below.';photos.prepend(hint);
  const custom=document.createElement('details');
  custom.className='optional-order';
  custom.innerHTML='<summary>Photos, shape &amp; decorations</summary>';
  const accessories=group('Cake details',['cake-shape','icing-color','ribbon','gold-flakes','trim-color','cupcakes','board-message','cake-reference']);
  custom.append(photos,accessories);selection.append(custom);
 }
 if(story){
  const narrative=document.createElement('details');narrative.className='optional-order narrative';
  narrative.innerHTML='<summary>Describe it in your own words <span>Type or speak · optional</span></summary>';
  narrative.append(story);fields.before(narrative);
 }
 fields.replaceChildren(selection,logistics,contact,optional);
 fields.classList.add('quick-fields');
 const review=planner.querySelector('.review-panel');
 const summary=document.getElementById('cake-live-summary');
 if(summary){
  const recap=document.createElement('details');recap.className='optional-order';
  recap.innerHTML='<summary>View your selections</summary>';recap.append(summary);review.prepend(recap);
 }
 for(const h of [...review.querySelectorAll('h2')])h.remove();
 for(const text of [...review.querySelectorAll(':scope > p')]){
  if(text.id==='cake-extras-total')continue;
  text.remove();
 }
 const note=document.createElement('p');note.className='request-note';note.textContent='We review your request and confirm the price before payment.';review.append(note);
 const dietary=document.createElement('p');dietary.className='planner-small';dietary.textContent='Our kitchen handles nuts, dairy, eggs and gluten. We cannot guarantee an allergen-free environment. Delivery and setup require a separate quote.';logistics.append(dietary);
 const intro=document.querySelector('.planner-heading p');if(intro)intro.textContent=({
  office:'For repeat orders, add your company and schedule under More options.',
  meeting:'Tell us the date and headcount. Add a ready-by time under More options.',
  catering:'Choose your items and guest count. We’ll confirm availability and send a quote.',
  event:'Choose your cake, individual desserts or both. We’ll check your date before payment.'
 })[mode]||'Tell us how many guests you expect and when you need your order.';
 planner.addEventListener('invalid',e=>{
  for(let node=e.target.parentElement;node;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
 },true);
 for(const field of advanced.querySelectorAll('input,textarea,select')){
  const label=field.closest('label');
  if(label?.firstChild?.nodeType===3)label.firstChild.textContent=label.firstChild.textContent.replace(/ *\(optional\)/i,'');
 }
 if(mode==='cake')optional.querySelector('summary span').textContent='Phone, budget, timing and other notes';
 
 const old=document.querySelector('.planner-types + p');if(old)old.remove();
 planner.addEventListener('submit',()=>{
  for(const field of planner.querySelectorAll(':invalid')){
   let parent=field.parentElement;while(parent&&parent!==planner){if(parent.tagName==='DETAILS')parent.open=true;parent=parent.parentElement}
  }
 },true);
}
