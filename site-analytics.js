if(['derapastryhouse.com','www.derapastryhouse.com'].includes(location.hostname)){
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','G-KQT6NMKCEZ',{anonymize_ip:true});const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=G-KQT6NMKCEZ';document.head.append(s);
}
// Record intent, not completed orders. Never attach contact details or free text.
if(typeof window.gtag==='function')document.addEventListener('click',function(e){
 const a=e.target.closest?.('a[href]');if(!a)return;
 const href=a.getAttribute('href')||'';let action;
 if(/^tel:/i.test(href))action='phone';else if(/^mailto:/i.test(href))action='email';else if(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href))action='whatsapp';else if(/^https:\/\/(www\.)?grubhub\.com\//i.test(href))action='grubhub';else if(/^(?:\.\/|\/)?plan-(cake|catering|office|event|meeting)(?:\.html)?(?:[?#]|$)/i.test(href))action='plan_'+href.match(/plan-(cake|catering|office|event|meeting)/i)[1].toLowerCase();
 if(action)try{window.gtag('event','order_contact_intent',{action_type:action,page_path:location.pathname})}catch{}
});
