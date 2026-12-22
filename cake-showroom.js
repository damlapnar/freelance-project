
const cakeOverview=document.getElementById('cake-overview'),cakePanels=[...document.querySelectorAll('[data-cake]')],cakeTabs=[...document.querySelectorAll('[data-cake-tab]')];
function showCakeCategory(){let id=location.hash.slice(1);if(!cakePanels.some(p=>p.dataset.cake===id))id='all';cakeOverview.hidden=id!=='all';cakePanels.forEach(p=>p.hidden=p.dataset.cake!==id);cakeTabs.forEach(a=>{if(a.dataset.cakeTab===id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})}
document.querySelectorAll('.cake-category-tabs a,.cake-category-card').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();history.pushState(null,'',a.getAttribute('href'));showCakeCategory();document.querySelector('.cake-browse-bar').scrollIntoView({block:'start'})}));
window.addEventListener('hashchange',showCakeCategory);
for(const category of window.cakeCategories){
 const gallery=document.querySelector('[data-gallery="'+category.id+'"]');
 if(category.cover&&!category.photos.length){const img=document.createElement('img');img.src=category.cover;img.alt=category.title+' presentation inspiration';img.loading='lazy';gallery.replaceChildren(img)}
 if(category.photos.length){gallery.replaceChildren();for(const photo of category.photos){const img=document.createElement('img');img.src=photo.src;img.alt=photo.alt||category.title+' design';img.loading='lazy';gallery.appendChild(img)}}
 if(category.cover){const card=document.querySelector('.cake-category-card[href="#'+category.id+'"]');const place=card.querySelector('.cake-photo-pending');if(place){const img=document.createElement('img');img.src=category.cover;img.alt=category.title;img.loading='lazy';place.replaceWith(img)}}
}
showCakeCategory();

const cakeViewer=document.getElementById('cake-viewer'),viewerImage=document.getElementById('cake-viewer-image');
function openCakePhoto(img){viewerImage.src=img.getAttribute('src');viewerImage.alt=img.alt;cakeViewer.showModal()}
document.querySelectorAll('.cake-gallery img').forEach(img=>{img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','View '+img.alt);img.addEventListener('click',()=>openCakePhoto(img));img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openCakePhoto(img)}})});
document.getElementById('close-cake-viewer').onclick=()=>cakeViewer.close();
