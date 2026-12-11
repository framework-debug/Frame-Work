(() => {
  'use strict';
  const key='framework-download';
  let data;
  try { data=JSON.parse(sessionStorage.getItem(key) || 'null'); sessionStorage.removeItem(key); } catch { data=null; }
  const notice=document.getElementById('notice');
  let url;
  try { url=new URL(data?.url); } catch { url=null; }
  if (!url || url.origin !== 'https://ynfjdxfvhxayqlmfxecj.supabase.co' || !url.pathname.startsWith('/storage/v1/object/sign/')) {
    notice.textContent='Your download link is not available in this browser session. Please use the link in your email or contact support.';
    return;
  }
  document.getElementById('product-name').textContent=data.product || 'Your digital product';
  document.getElementById('email-address').textContent=data.email || '';
  document.getElementById('download-link').href=url.href;
  document.getElementById('download-card').hidden=false;
  document.getElementById('mail-card').hidden=false;
  if (data.archived === false) notice.textContent='The email was sent, but a copy could not be saved to the Sent folder. Do not resend solely for this reason.';
  const frame=document.createElement('iframe'); frame.hidden=true; frame.title='Product download'; frame.src=url.href; document.body.append(frame);
})();
