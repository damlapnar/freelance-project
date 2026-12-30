(()=>{
  if(document.getElementById('dera-connect'))return;
  const paths={
    Call:'M7 3H4a1 1 0 0 0-1 1c0 9.39 7.61 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a16 16 0 0 1-7-7l2-2-2-5Z',
    Text:'M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-1-2V6a2 2 0 0 1 2-2ZM7 9h10M7 13h6',
    WhatsApp:'M3 21l1.4-4.6A9 9 0 1 1 8 20ZM8.4 7.7c-2 2 1.6 7.9 6.1 8.7 1.3.2 2.4-.5 2.5-1.9l-2.8-1.4-1.1 1.1a9 9 0 0 1-3.4-3.4l1-1.2-1.2-2.5Z',
    Email:'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3 7l9 7 9-7',
    Open:'M21 11.5a9 8.5 0 0 1-9 8.5 11 11 0 0 1-4-.9L3 21l1.4-5.1A8.5 8.5 0 0 1 3 11.5a9 8.5 0 0 1 18 0ZM8 11.5h.3m3.55 0h.3m3.55 0h.3',
    Close:'M6 6l12 12M6 18L18 6'
  };
  const icon=name=>'<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
  const links=[['Call','tel:+12019239776'],['Text','sms:+12019239776'],['WhatsApp','https://wa.me/12019239776'],['Email','mailto:deragroupllc@gmail.com']];
  const host=document.createElement('div');
  host.id='dera-connect';
  const root=host.attachShadow({mode:'open'});
  root.innerHTML='<style>:host{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom));z-index:60;color:#123f34;font:16px Arial,sans-serif}:host([hidden]),[hidden]{display:none!important}button,a{color:inherit;cursor:pointer;box-sizing:border-box;display:flex;align-items:center;justify-content:center}button{width:54px;height:54px;background:#113e34;color:#fffbef;border:1.5px solid #d3b881;box-shadow:0 3px 16px #09291c30,inset 0 0 0 3px #113e34;border-radius:50%}button svg{width:27px;height:27px}button:hover{background:#205b4d}a{min-height:48px;justify-content:flex-start;gap:13px;text-decoration:none;padding:0 14px;border-radius:12px}a:hover,a:focus-visible{background:#e7ecdf}:focus-visible{outline:3px solid #b67b37;outline-offset:2px}nav{position:absolute;bottom:65px;right:0;width:184px;max-height:calc(100dvh - 126px - env(safe-area-inset-bottom));overflow:auto;background:#fffcf4;border:1px solid #c5ad7b;box-shadow:0 8px 32px #0c32232b;padding:8px;border-radius:20px} @media(prefers-reduced-motion:no-preference){nav{animation:up .18s ease-out}@keyframes up{from{opacity:0;transform:translateY(8px)}}}</style><button type="button" title="Contact D’era" aria-label="Contact D’era" aria-expanded="false" aria-controls="options">'+icon('Open')+'</button><nav aria-label="Contact options" id="options" hidden>'+links.map(([name,url])=>'<a href="'+url+'" '+(name==='WhatsApp'?'target="_blank" rel="noopener noreferrer"':'')+'>'+icon(name)+name+'</a>').join('')+'</nav>';
  document.documentElement.append(host);
  const button=root.querySelector('button'),menu=root.querySelector('nav');
  function toggle(open){
    menu.hidden=!open;button.setAttribute('aria-expanded',String(open));
    button.innerHTML=icon(open?'Close':'Open');
    button.setAttribute('aria-label',open?'Close contact options':'Contact D’era');
  }
  button.onclick=()=>toggle(menu.hidden);
  menu.onclick=()=>toggle(false);
  document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!e.composedPath().includes(host))toggle(false)},true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){toggle(false);button.focus({preventScroll:true})}});
  document.addEventListener('focusin',e=>{if(e.target!==host&&!menu.hidden)toggle(false)});
  let pending=false;
  function place(){
    pending=false;
    const mobile=matchMedia('(max-width:800px)').matches;
    host.hidden=!!document.querySelector('dialog[open],#toggle[aria-expanded="true"],#dera-cart-sidebar.open,#dera-checkout-modal.open,#lightbox.open') || mobile&&document.activeElement.matches('input,textarea,select');
    if(host.hidden){toggle(false);return}
    if(!menu.hidden)return;
    const h=innerHeight,w=document.documentElement.clientWidth;

    const base=h-parseFloat(getComputedStyle(host).bottom);
    const blocks=[];
    const protectCopy=mobile&&!!document.querySelector('.dh-price,main.j');
    for(const x of document.querySelectorAll('a,button,input,textarea,select,summary,.toc,.prices,.quick-home h2,.quick-home>small,.dh-contact-row,.dh-block:not(.dh-rose) .dh-content'+(protectCopy?',main p,main h2,main h1':''))){
      const r=x.getBoundingClientRect();
      if(!r.width||!r.height||r.bottom<0||r.top>h||r.right<0||r.left>w)continue;
      const cs=getComputedStyle(x);
      if(cs.visibility==='hidden'||cs.opacity==='0'||cs.pointerEvents==='none'||x.closest('[inert]'))continue;
      blocks.push(r);
    }
    let best=null;
    for(const left of [false,true]){
      let bottom=base;
      const x=left?16:w-70;
      for(let i=0;i<=blocks.length;i++){
        const hits=blocks.filter(r=>r.left<x+59&&r.right>x-5&&r.top<bottom+5&&r.bottom>bottom-59);
        if(!hits.length)break;
        bottom=Math.min(...hits.map(r=>r.top))-18;
      }
      if(bottom<72)continue;
      const score=base-bottom+(left?165:0);
      if(!best||score<best.score)best={left,bottom,score};
    }
    if((protectCopy||document.querySelector(".quick-home"))&&(!best||base-best.bottom>165)){host.hidden=true;return}
    const left=best?.left||false;
    const bottom=best?.bottom||base;
    host.style.left=left?'16px':'auto';
    host.style.right=left?'auto':'max(16px,env(safe-area-inset-right))';
    host.style.transform='translateY(-'+Math.ceil(base-bottom)+'px)';
    menu.style.left=left?'0':'auto';menu.style.right=left?'auto':'0';
    const above=bottom>=300||bottom>h/2;
    menu.style.top=above?'auto':'65px';menu.style.bottom=above?'65px':'auto';
    menu.style.maxHeight=Math.max(50,(above?bottom-90:h-bottom-40))+'px';
  }
  function sync(){if(!pending){pending=true;requestAnimationFrame(place)}}
  for(const evt of ['scroll','resize','load','pageshow'])window.addEventListener(evt,sync,{passive:true});
  for(const evt of ['focusin','focusout','click','toggle'])document.addEventListener(evt,sync,true);
  document.fonts.ready.then(place);new ResizeObserver(sync).observe(document.body);
  place();
})();

