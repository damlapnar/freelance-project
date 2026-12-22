// Reuse the existing website's Formspree inbox. No payment or invoice is created here.
window.sendDeraRequest = async function (request) {
 const controller = new AbortController();
 const timeout = setTimeout(() => controller.abort(), 25000);
 try {
  const response = await fetch('https://formspree.io/f/xrblplgz', {
   method: 'POST', signal: controller.signal,
   headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
   body: JSON.stringify({ name: request.name, email: request.email, phone: request.phone, _subject: request.subject, message: request.message, _gotcha: '' }),
  });
  let result; try { result = await response.json(); } catch { throw new Error('The service did not confirm your request.'); }
  if (!response.ok || result.ok !== true) throw new Error('The service did not confirm your request.');
  return true;
 } finally { clearTimeout(timeout); }
};
