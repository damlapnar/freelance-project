
const groups=[...document.querySelectorAll('[data-group]')],tabs=[...document.querySelectorAll('[data-category]')],search=document.getElementById('product-search'),status=document.getElementById('product-results');
const aliases={'photo-menu':'sweets','savory-menu':'savory','breakfast-menu':'breakfast','planner':'boxes'};
let selected='sweets';
function resolve(hash){hash=decodeURIComponent(hash.replace(/^#/,''));if(hash==='all'||groups.some(g=>g.dataset.group===hash))return hash;if(aliases[hash])return aliases[hash];const item=document.getElementById(hash);return item?.closest('[data-group]')?.dataset.group||'sweets'}
function render(){
 const term=search.value.trim().toLowerCase();let count=0;
 for(const group of groups){
  const match=selected==='all'||group.dataset.group===selected;group.hidden=!match;
  for(const card of group.querySelectorAll('article')){
   card.hidden=!!term&&!card.textContent.toLowerCase().includes(term);if(match&&!card.hidden)count++
  }
  if(term&&![...group.querySelectorAll('article')].some(c=>!c.hidden))group.hidden=true;
 }
 for(const tab of tabs){if(tab.dataset.category===selected)tab.setAttribute('aria-current','true');else tab.removeAttribute('aria-current')}
 status.textContent=term?(count?count+' matching selections':'No matches. Try another product name.'):'';
}
tabs.forEach(tab=>tab.addEventListener('click',e=>{e.preventDefault();selected=tab.dataset.category;search.value='';history.pushState(null,'','#'+selected);render();document.querySelector('.browse-bar').scrollIntoView({block:'start'})}));
search.addEventListener('input',()=>{if(search.value.trim())selected='all';render()});
window.addEventListener('hashchange',()=>{selected=resolve(location.hash);search.value='';render()});
selected=resolve(location.hash);render();
if(location.hash&&!['all','sweets','savory','breakfast','boxes'].includes(location.hash.slice(1))){const target=document.getElementById(location.hash.slice(1));if(target)target.scrollIntoView({block:'start'})}
