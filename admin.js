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
    pdf.addEventListener('click', async () => { pdf.disabled=true; $('order-status').textContent='Preparing sent email PDF…'; try { const result=await request('/sent-pdf', {method:'POST',body:JSON.stringify({payment_id:order.id})}); const bytes=Uint8Array.from(atob(result.pdf), char=>char.charCodeAt(0)); const url=URL.createObjectURL(new Blob([bytes], {type:'application/pdf'})); const link=document.createElement('a'); link.href=url; link.download=`${order.id}-sent-email.pdf`; link.click(); setTimeout(()=>URL.revokeObjectURL(url), 1000); $('order-status').textContent='Sent email PDF downloaded.'; } catch(err) { $('order-status').textContent=err.message; } finally { pdf.disabled=false; } });
    td.append(button, document.createTextNode(' '), pdf); $('orders').append(tr);
  }
  async function load(append=false) { $('order-status').textContent='Loading paid orders…'; try { const data=await request(`/orders${append && cursor ? `?after=${encodeURIComponent(cursor)}` : ''}`); if(!append) $('orders').replaceChildren(); data.orders.forEach(render); cursor=data.next_cursor || null; $('more').hidden=!cursor; $('order-status').textContent=data.orders.length ? '' : 'No paid orders found.'; } catch(err) { $('order-status').textContent=err.message; } }
  $('login-form').addEventListener('submit',async event=>{event.preventDefault(); const button=event.target.querySelector('button'); button.disabled=true; $('login-status').textContent='Signing in…'; try { const result=await request('/login',{method:'POST',body:JSON.stringify({username:$('username').value,password:$('password').value})}); token=result.token; $('password').value=''; $('login-status').textContent=''; $('login-panel').hidden=true; $('orders-panel').hidden=false; await load(); } catch(err) { $('login-status').textContent=err.message === 'Failed to fetch' ? 'The secure order service is not connected yet.' : err.message; } finally { button.disabled=false; } });
  $('refresh').addEventListener('click',()=>load()); $('more').addEventListener('click',()=>load(true)); $('sign-out').addEventListener('click',()=>{token='';cursor=null;$('orders').replaceChildren();$('orders-panel').hidden=true;$('login-panel').hidden=false;});
})();
