/* One submission per action. Do not retry automatically after an ambiguous response. */
window.sendDeraRequest = async function(request) {
 const form = new FormData();
 for (const [key,value] of Object.entries({
  name:request.name,email:request.email,phone:request.phone||'',
  _subject:request.subject,message:request.message,_gotcha:''
 })) form.append(key,value);
 for (const [i,file] of (request.files||[]).entries()) form.append('reference_'+(i+1),file,file.name);
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),30000);
 try {
  const res=await fetch('https://formspree.io/f/xrblplgz',{
   method:'POST',headers:{Accept:'application/json'},body:form,signal:controller.signal
  });
  const data=await res.json();
  if(!res.ok||data.ok!==true)throw Error('Delivery unconfirmed');
  window.gtag?.('event','generate_lead',{form_type:request.kind||'event'});
  return true;
 } finally {clearTimeout(timeout)}
};
