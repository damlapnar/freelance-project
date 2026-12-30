const scenes=[...document.querySelectorAll('.scene')],buttons=[...document.querySelectorAll('.toc [aria-pressed]')],stage=document.querySelector('.landing'),play=document.querySelector('#play');
let idx=0,timer,running=!matchMedia('(prefers-reduced-motion: reduce)').matches,start;
function run(on){clearInterval(timer);running=on;play.textContent=on?'Ⅱ':'▶';play.setAttribute('aria-label',on?'Pause slideshow':'Play slideshow');if(on&&!document.hidden)timer=setInterval(()=>go(idx+1,false),7800)}
function go(i,manual=true){if(manual)run(false);idx=(i+scenes.length)%scenes.length;scenes.forEach((s,j)=>{s.classList.toggle('active',idx===j);s.inert=idx!==j;buttons[j].setAttribute('aria-pressed',String(idx===j))})}
const destinations=['cakes.html','corporate-partnerships.html','catering.html','weddings.html','collections.html'];
let previousButton=-1,previousTime=0;
buttons.forEach((b,i)=>{
 b.title='Click to preview. Double-click or double-tap to open.';
 b.style.touchAction='manipulation';
 b.onclick=e=>{
  const now=performance.now();
  if(e.detail!==0&&previousButton===i&&now-previousTime<600){previousButton=-1;location.href=destinations[i];return}
  previousButton=i;previousTime=now;go(i)
 };
 b.ondblclick=()=>{location.href=destinations[i]};
 b.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();location.href=destinations[i]}})
});play.onclick=()=>run(!running);
stage.addEventListener('focusin',e=>{if(e.target!==play)run(false)});
stage.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(idx+(e.key==='ArrowLeft'?-1:1));buttons[idx].focus()}});
stage.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
stage.addEventListener('touchend',e=>{if(!start)return;let dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(dy))go(idx+(dx<0?1:-1));start=null},{passive:true});
document.addEventListener('visibilitychange',()=>run(running));run(running);
if(document.querySelector('#date'))document.querySelector('#date').min=new Date().toLocaleDateString('sv-SE',{timeZone:'America/New_York'});
