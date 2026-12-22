document.querySelectorAll('.photo-card').forEach(card=>{
 const paragraphs=[...card.querySelectorAll('p')];if(!paragraphs.length)return;
 const details=document.createElement('details');details.className='product-details';details.innerHTML='<summary>Details</summary>';
 paragraphs[0].before(details);paragraphs.forEach(p=>details.append(p));
});
document.querySelectorAll('.cake-detail-heading p,.cake-brief').forEach(node=>{
 const d=document.createElement('details');d.className='product-details';d.innerHTML='<summary>Design details</summary>';node.before(d);d.append(node);
});
document.querySelectorAll('.split p').forEach(node=>{
 const details=document.createElement('details');details.className='product-details';details.innerHTML='<summary>Learn more</summary>';node.before(details);details.append(node);
});

document.querySelectorAll('.menu-card-body > p').forEach(p=>{
 const d=document.createElement('details');d.className='product-details';d.innerHTML='<summary>Details</summary>';p.before(d);d.append(p);
});

function basketLink(){
 let count=0;
 try{count=JSON.parse(localStorage.getItem('dera-cart')||'[]').reduce((n,i)=>n+i.qty,0)}catch{}
 for(const link of document.querySelectorAll('header .chip')){
  if(!link.dataset.label){link.dataset.label=link.textContent;link.dataset.to=link.getAttribute('href')}
  link.textContent=count?'Basket ('+count+')':link.dataset.label;
  link.href=count?'products.html#basket':link.dataset.to;
 }
}
window.addEventListener('pageshow',basketLink);
window.addEventListener('storage',basketLink);
window.addEventListener('basket-change',basketLink);
basketLink();

// Preserve hash links and the same selected occasion across screen sizes.
(()=>{
 const tabs=document.querySelector('.cake-category-tabs');
 if(tabs){
  const picker=document.createElement('label');
  picker.className='occasion-picker';picker.textContent='Occasion';
  const control=document.createElement('select');
  const links=[...tabs.querySelectorAll('[data-cake-tab]')];
  for(const link of links)control.add(new Option(link.textContent,link.dataset.cakeTab));
  const sync=()=>{control.value=tabs.querySelector('[aria-current]')?.dataset.cakeTab||'all'};
  control.addEventListener('change',()=>links.find(link=>link.dataset.cakeTab===control.value)?.click());
  sync();new MutationObserver(sync).observe(tabs,{subtree:true,attributes:true,attributeFilter:['aria-current']});
  picker.append(control);tabs.after(picker);tabs.parentNode.classList.add('has-picker');
 }
 const jump=document.getElementById('browse-menu');
 if(jump)jump.addEventListener('change',()=>{
  const heading=document.getElementById(jump.value);
  if(heading){heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'});jump.selectedIndex=0}
 });
 const drawer=document.getElementById('drawer'),toggle=document.getElementById('toggle');
 if(drawer&&toggle){
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!drawer.hidden){toggle.click();toggle.focus()}});
  document.addEventListener('click',e=>{if(!drawer.hidden&&!drawer.contains(e.target)&&!toggle.contains(e.target))toggle.click()});
  matchMedia('(min-width:1051px)').addEventListener('change',e=>{if(e.matches&&!drawer.hidden)toggle.click()});
 }
})();
