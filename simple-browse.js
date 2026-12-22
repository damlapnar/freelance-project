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
