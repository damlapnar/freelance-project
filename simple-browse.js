document.querySelectorAll('.photo-card').forEach(card=>{
 const paragraphs=[...card.querySelectorAll('p')];if(!paragraphs.length)return;
 const details=document.createElement('details');details.className='product-details';details.innerHTML='<summary>Details</summary>';
 paragraphs[0].before(details);paragraphs.forEach(p=>details.append(p));
});
document.querySelectorAll('.cake-detail-heading p,.cake-brief').forEach(node=>{
 const d=document.createElement('details');d.className='product-details';d.innerHTML='<summary>Design details</summary>';node.before(d);d.append(node);
});
if(!location.pathname.endsWith('/plan.html') && !location.pathname.endsWith('/plan')){
 const link=document.createElement('a');
 link.href='plan.html';link.className='order-fab';
 link.setAttribute('aria-label','Order now — choose your order type');
 link.innerHTML='<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 7h14l1 14H4L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/></svg><span>Order<br>Now</span>';
 document.body.append(link);document.body.classList.add('has-order-fab');
}

document.querySelectorAll('.split p').forEach(node=>{
 const details=document.createElement('details');details.className='product-details';details.innerHTML='<summary>Learn more</summary>';node.before(details);details.append(node);
});

document.querySelectorAll('.menu-card-body > p').forEach(p=>{
 const d=document.createElement('details');d.className='product-details';d.innerHTML='<summary>Details</summary>';p.before(d);d.append(p);
});
