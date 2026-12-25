(() => {
  'use strict';
  const countdown = document.getElementById('countdown');
  const deadline = Date.now() + 6000;
  function tick() {
    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      window.close();
      // Browsers can prevent closing a tab opened by the customer.
      setTimeout(() => window.location.replace('index.html'), 150);
      return;
    }
    const seconds = Math.ceil(remaining / 1000);
    countdown.textContent = `Closing in ${seconds} second${seconds === 1 ? '' : 's'}…`;
    setTimeout(tick, remaining - (seconds - 1) * 1000);
  }
  tick();

  const key='framework-download';
  let data;
  try { data=JSON.parse(sessionStorage.getItem(key) || 'null'); sessionStorage.removeItem(key); } catch { data=null; }
  let url;
  try { url=new URL(data?.url); } catch { url=null; }
  if (!url || url.origin !== 'https://ynfjdxfvhxayqlmfxecj.supabase.co' || !url.pathname.startsWith('/storage/v1/object/sign/')) {
    return;
  }
  const frame = document.createElement('iframe');
  frame.hidden = true;
  frame.title = 'Product download';
  frame.src = url.href;
  document.body.append(frame);
})();
