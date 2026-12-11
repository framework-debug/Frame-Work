(() => {
  'use strict';
  const endpoint = 'https://ynfjdxfvhxayqlmfxecj.supabase.co/functions/v1/framework-admin';
  const $ = id => document.getElementById(id);
  let token = '', cursor = null;
  async function request(path, options = {}) {
    const response = await fetch(`${endpoint}${path}`, { ...options, headers: {'Content-Type':'application/json', ...(token ? {Authorization:`Bearer ${token}`} : {}), ...options.headers} });
    let data; try { data = await response.json(); } catch { throw new Error('The portal service is not available yet.'); }
    if (!response.ok) throw new Error(data.error || 'The request could not be completed.');
    return data;
  }
  function cell(row, value) { const td = row.insertCell(); td.textContent = value || '—'; return td; }
  function render(order) {
    const tr = document.createElement('tr');
    cell(tr, order.id); cell(tr, order.product); cell(tr, order.customer); cell(tr, order.paid_at ? new Date(order.paid_at).toLocaleString() : '');
    const td = tr.insertCell(); const button = document.createElement('button'); button.className='send'; button.textContent='Send email';
    button.addEventListener('click', async () => { button.disabled=true; $('order-status').textContent='Sending delivery email…'; try { const result = await request('/send', {method:'POST',body:JSON.stringify({payment_id:order.id})}); $('order-status').textContent=result.archived ? `Delivery email sent for ${order.id} and saved to Sent.` : `Delivery email sent for ${order.id}, but could not be saved to Sent. Do not resend solely for this reason.`; } catch (err) { $('order-status').textContent=err.message; } finally { button.disabled=false; } });
    const pdf = document.createElement('button'); pdf.className='secondary'; pdf.textContent='Download sent email PDF';
    pdf.addEventListener('click', async () => {
      pdf.disabled=true; $('order-status').textContent='Preparing sent email PDF…';
      let container;
      try {
        const result=await request('/sent-pdf', {method:'POST',body:JSON.stringify({payment_id:order.id})});
        const parsed=new DOMParser().parseFromString(result.html, 'text/html');
        const clean=DOMPurify.sanitize(parsed.body.innerHTML, {FORBID_TAGS:['style','img','svg','iframe','object','embed','form','input','button','link']});
        container=document.createElement('div');
        container.style.cssText='position:fixed;left:-10000px;top:0;width:794px;background:white;color:#242632;font-family:Arial,sans-serif;';
        const header=document.createElement('div'); header.style.cssText='padding:32px 44px 24px;';
        const title=document.createElement('div'); title.style.cssText='font-size:21px;font-weight:bold;margin-bottom:12px;'; title.textContent=result.subject;
        const from=document.createElement('div'); from.style.cssText='font-size:13px;margin-bottom:6px;'; from.textContent=`From:  ${result.from}`;
        const to=document.createElement('div'); to.style.cssText='font-size:13px;'; to.textContent=`To:  ${result.to}`;
        header.append(title,from,to);
        const body=document.createElement('div'); body.style.cssText='margin:0 44px 40px;background:#e9e9e5;'; body.innerHTML=clean;
        body.querySelectorAll('[style]').forEach(element=>{ if (/url\s*\(|@import|expression\s*\(/i.test(element.getAttribute('style'))) element.removeAttribute('style'); });
        container.append(header,body); document.body.append(container);
        const productName=String(order.product || 'product').trim().replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'product';
        await html2pdf().set({margin:0,filename:`mail_${productName}_fullfilled.pdf`,image:{type:'jpeg',quality:0.95},html2canvas:{scale:2,scrollX:0,scrollY:0},jsPDF:{unit:'mm',format:'a4',orientation:'portrait'},pagebreak:{mode:['css','legacy']}}).from(container).save();
        $('order-status').textContent='Sent email PDF downloaded.';
      } catch(err) { $('order-status').textContent=err.message; }
      finally { if(container) container.remove(); pdf.disabled=false; }
    });
    td.append(button, document.createTextNode(' '), pdf); $('orders').append(tr);
  }
  async function load(append=false) { $('order-status').textContent='Loading paid orders…'; try { const data=await request(`/orders${append && cursor ? `?after=${encodeURIComponent(cursor)}` : ''}`); if(!append) $('orders').replaceChildren(); data.orders.forEach(render); cursor=data.next_cursor || null; $('more').hidden=!cursor; $('order-status').textContent=data.orders.length ? '' : 'No paid orders found.'; } catch(err) { $('order-status').textContent=err.message; } }
  $('login-form').addEventListener('submit',async event=>{event.preventDefault(); const button=event.target.querySelector('button'); button.disabled=true; $('login-status').textContent='Signing in…'; try { const result=await request('/login',{method:'POST',body:JSON.stringify({username:$('username').value,password:$('password').value})}); token=result.token; $('password').value=''; $('login-status').textContent=''; $('login-panel').hidden=true; $('orders-panel').hidden=false; await load(); } catch(err) { $('login-status').textContent=err.message === 'Failed to fetch' ? 'The secure order service is not connected yet.' : err.message; } finally { button.disabled=false; } });
  $('refresh').addEventListener('click',()=>load()); $('more').addEventListener('click',()=>load(true)); $('sign-out').addEventListener('click',()=>{token='';cursor=null;$('orders').replaceChildren();$('orders-panel').hidden=true;$('login-panel').hidden=false;});
})();
