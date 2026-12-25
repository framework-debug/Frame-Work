(() => {
  'use strict';
  const endpoint = 'https://ynfjdxfvhxayqlmfxecj.supabase.co/functions/v1/framework-admin';
  const $ = id => document.getElementById(id);
  const reports = 'https://framework-assist-billing.whop.site/api/reports';
  let token = '', data, view = 'subscriptions', state = '', limit = 25;
  let session = new AbortController();
  const notice = message => $('order-status').textContent = message;

  async function request(path, options = {}) {
    const current = session;
    const response = await fetch(path ? endpoint + path : reports, {
      ...options, signal: current.signal, redirect: 'error', cache: 'no-store',
      headers: { ...(options.body && {'Content-Type':'application/json'}), ...(token && {Authorization:'Bearer ' + token}) }
    });
    const result = await response.json().catch(() => null);
    current.signal.throwIfAborted();
    if (token && response.status === 401) {
      signOut();
      $('login-status').textContent = 'Your session expired. Please sign in again.';
      throw new DOMException('Session expired', 'AbortError');
    }
    if (!response.ok || !result) throw new Error(result?.error || 'Service unavailable. Try again.');
    return result;
  }

  function deliveryActions(td, order) {
    const current = session;
    const status = message => {
      if (current === session && td.isConnected) $('profile-status').textContent = message;
    };
    const button = document.createElement('button'); button.className='send'; button.textContent='Send email';
    button.addEventListener('click', async () => { if (!confirm('Send a delivery email for '+order.id+' to '+order.customer+'?')) return; button.disabled=true; status('Sending delivery email…'); try { const result = await request('/send', {method:'POST',body:JSON.stringify({payment_id:order.id})}); status(result.archived ? `Delivery email sent for ${order.id} and saved to Sent.` : `Delivery email sent for ${order.id}, but could not be saved to Sent. Do not resend solely for this reason.`); } catch (err) { status(err.message); } finally { button.disabled=false; } });
    const pdf = document.createElement('button'); pdf.className='secondary'; pdf.textContent='Download sent email PDF';
    pdf.addEventListener('click', async () => {
      pdf.disabled=true; status('Preparing sent email PDF…');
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
        status('Sent email PDF downloaded.');
      } catch(err) { status(err.message); }
      finally { if(container) container.remove(); pdf.disabled=false; }
    });
    td.append(button, document.createTextNode(' '), pdf);
  }

  function el(tag, text, cls) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  function action(label, handler) {
    const button = el('button', label);
    button.onclick = handler;
    return button;
  }
  const readable = value => value?.replaceAll('_', ' ').replace(/^./, c => c.toUpperCase()) || '—';
  const badge = value => el('span', readable(value), 'badge ' + value.toLowerCase().replaceAll(' ', '_'));
  const date = value => value ? new Date(value).toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric'}) : '—';
  const time = value => value ? new Date(value).toLocaleString() : '—';
  const money = value => value ? Number(value.amount).toLocaleString('en-US', {style:'currency',currency:value.currency}) : '—';
  const product = order => order.items.map(i => (i.quantity > 1 ? i.quantity + ' × ' : '') + i.name).join(', ');
  const end = m => m.ends || m.periodEnd;
  const renewal = m => ['active','trialing'].includes(m.state);
  const views = {
    subscriptions: {
      columns: ['Subscriber','Plan','Status','Monthly price','Started','Period end','Details'],
      search: 'Email, username, plan or ID',
      sorts: ['Newest first','Period ending soon','Oldest first'],
      caption: 'Assist memberships only. Period end is the scheduled renewal for active plans. Dates use your local time.',
      fields: m => [m.customer,m.username,m.name,m.code,m.id,m.member,m.user],
      cells: m => [pair(m.customer,m.id),m.name,badge(m.state),money(m.price),date(m.started),date(end(m)),action('View profile',()=>profile(m))]
    },
    orders: {
      columns: ['Customer','Product','Payment','Total','Paid on','Details'],
      search: 'Customer, product or payment ID',
      sorts: ['Newest first','Oldest first'],
      caption: 'Whop payment history includes renewals and refunds. Totals show the original charge. Times are local.',
      fields: o => [o.customer,o.id,o.membership,o.reason,...o.items.flatMap(i=>[i.code,i.name])],
      cells: o => [pair(o.customer,o.id),product(o),badge(o.status),pair(money(o.total),Number(o.refund?.amount)>0 ? money(o.refund)+' refunded' : ''),time(o.paid_at),action('View order',()=>details(o))]
    },
    sales: {
      columns: ['Product','Units sold','Orders','Last sale','Details'],
      search: 'Product name or code',
      sorts: ['Most units','Latest sale','Product name'],
      caption: 'Product sales exclude Assist plans, fully refunded payments and reversed charges. Units exclude refunded quantities.',
      fields: p => [p.name,p.code],
      cells: p => [pair(p.name,p.code),bar(p.units),p.orders,date(p.last),action('View orders',()=>switchView('orders',p.code))]
    }
  };
  function pair(title, subtitle) {
    const box = el('span',title || '—');
    if (subtitle) box.append(el('small',subtitle));
    return box;
  }
  function bar(units) {
    const box = el('span'), track = el('span',null,'bar'), fill = el('i');
    fill.style.width = 100 * units / Math.max(1,...data.sales.map(p=>p.units)) + '%';
    track.append(fill);
    box.append(track,String(units));
    return box;
  }
  function summary() {
    const {subscriptions,orders} = data;
    const counts = [
      ['Active plans',subscriptions.filter(m=>m.state==='active').length],
      ['Past due',subscriptions.filter(m=>m.state==='past_due').length],
      ['Canceling',subscriptions.filter(m=>m.state==='canceling').length],
      ['Paid orders',orders.filter(o=>o.paid).length],
      ['Refunds & reversals',orders.filter(o=>['Refunded','Partial refund','Reversed'].includes(o.status)).length]
    ];
    $('stats').replaceChildren(...counts.map(([label,n])=>{
      const item = el('div');
      item.append(el('p',label),el('strong',n.toLocaleString()));
      return item;
    }));
  }
  function switchView(next, query='', preserve=false) {
    view = next;
    const config = views[view], subscriptions = view==='subscriptions';
    const filter = preserve ? $('filter').value : '';
    const sort = preserve ? $('sort').selectedIndex : 0;
    if (!preserve) state = '';
    document.querySelectorAll('[data-view]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.view===view));
    $('search').placeholder = config.search;
    $('search').value = query;
    $('sort').replaceChildren(...config.sorts.map(label=>new Option(label)));
    $('sort').selectedIndex = sort;
    const options = subscriptions ? data.plans.map(p=>new Option(p.name,p.code))
      : view==='orders' ? [...new Set(data.orders.map(o=>o.status))].map(s=>new Option(s,s))
      : [new Option('Sold','sold'),new Option('No sales','none')];
    $('filter').replaceChildren(new Option(subscriptions?'All plans':view==='orders'?'All payment statuses':'All products',''),...options);
    if (options.some(o=>o.value===filter)) $('filter').value = filter;
    $('filters').hidden = !subscriptions;
    if (subscriptions) {
      const states = ['',...new Set(data.subscriptions.map(m=>m.state))];
      if (!states.includes(state)) state='';
      $('filters').replaceChildren(...states.map(s=>{
        const count = data.subscriptions.filter(m=>!s || m.state===s).length;
        const btn = action((s?readable(s):'All')+' · '+count,()=>{state=s; draw()});
        btn.dataset.state=s;
        return btn;
      }));
    }
    const header = el('tr');
    header.append(...config.columns.map(c=>el('th',c)));
    $('columns').replaceChildren(header);
    $('caption').textContent=config.caption;
    draw();
  }
  function draw(more=false) {
    if (!more) limit=25;
    const q = $('search').value.trim().toLowerCase(), filter=$('filter').value;
    const config=views[view], sort=$('sort').selectedIndex;
    for (const btn of $('filters').children) btn.setAttribute('aria-pressed',btn.dataset.state===state);
    const rows=data[view].filter(r=>{
      if (view==='subscriptions' && state && r.state!==state) return false;
      const key = view==='subscriptions'?r.code:view==='orders'?r.status:r.units?'sold':'none';
      return (!filter || filter===key) && config.fields(r).join(' ').toLowerCase().includes(q);
    });
    const stamp = v => Date.parse(v) || 0;
    const upcoming = m => stamp(end(m)) >= stamp(data.asOf) ? stamp(end(m)) : Infinity;
    rows.sort((a,b)=>{
      if (view==='sales') return sort===2?a.name.localeCompare(b.name):sort===1?stamp(b.last)-stamp(a.last):b.units-a.units;
      if (view==='subscriptions' && sort===1) return upcoming(a)-upcoming(b);
      return (sort?1:-1)*(stamp(a.started || a.paid_at)-stamp(b.started || b.paid_at));
    });
    $('orders').replaceChildren(...rows.slice(0,limit).map(row=>{
      const tr=el('tr');
      config.cells(row).forEach((value,i)=>{
        const td=tr.insertCell();
        td.dataset.label=config.columns[i];
        td.append(value ?? '—');
      });
      return tr;
    }));
    $('results').textContent=Math.min(limit,rows.length)+' of '+rows.length;
    $('more').hidden=rows.length<=limit;
    $('empty').hidden=!!rows.length;
    $('empty').querySelector('h2').textContent='No '+view+' found';
    $('empty').querySelector('p').textContent=data[view].length?'Try a different search or filter.':'Refresh to check for new activity.';
  }
  function panel(title, buyer, identity) {
    $('detail-title').textContent=title;
    $('buyer').textContent=buyer || 'Unknown customer';
    $('identity').textContent=identity;
    $('memberships').replaceChildren();
    $('profile-status').textContent='';
    if (!$('profile').open) $('profile').showModal();
    $('profile').scrollTop=0;
    $('close-profile').focus();
  }
  function record(title, status, fields) {
    const block=el('section',null,'record');
    const row=el('div',null,'split');
    row.append(el('h3',title),badge(status));
    block.append(row);
    for (const [key,value] of fields) {
      const line=el('div',null,'split');
      line.append(el('small',key),el('p',value || '—'));
      block.append(line);
    }
    $('memberships').append(block);
    return block;
  }
  function profile(m) {
    panel('Assist / Subscriber',m.customer,[m.username && '@'+m.username,m.member,m.user].filter(Boolean).join(' · '));
    const related=data.subscriptions.filter(other=>other!==m && ((m.member && other.member===m.member) || (m.user && other.user===m.user)));
    for (const plan of [m,...related]) {
      const block=record(plan.name,plan.state,[
        ['Membership',plan.id],['Monthly price',money(plan.price)],['Started',time(plan.started)],
        ['Period start',time(plan.periodStart)],[renewal(plan)?'Next renewal':'Period end',time(end(plan))],
        ['Latest action',readable(plan.action)],['Action date',time(plan.actionAt)],
        ...(plan.canceled?[['Canceled',time(plan.canceled)]]:[])
      ]);
      const history=data.orders.filter(o=>o.membership===plan.id);
      block.append(el('h4','Payment history ('+history.length+')'));
      for (const o of history) {
        const line=el('div',null,'split');
        line.append(action(date(o.paid_at)+' · '+money(o.total),()=>details(o)),badge(o.status));
        block.append(line);
      }
    }
  }
  function details(o) {
    panel('Orders / Payment',o.customer,o.id);
    const block=record(money(o.total),o.status,[
      ['Paid on',time(o.paid_at)],['Refunded',money(o.refund)],['Reason',readable(o.reason)],
      ['Source',readable(o.source)],...o.items.map(i=>[i.code,i.quantity+' × '+i.name]),
      ...(o.membership?[['Membership',o.membership]]:[])
    ]);
    const plan=data.subscriptions.find(m=>m.id===o.membership);
    if (plan) block.append(action('View subscription',()=>profile(plan)));
    if (o.delivery) {
      block.append(el('h4','Delivery'));
      deliveryActions(block,{...o,product:product(o)});
    }
  }
  function signOut() {
    session.abort();
    session=new AbortController();
    token='';
    data=null;
    state='';
    $('profile').close();
    for (const id of ['memberships','buyer','identity','profile-status','orders','stats','filters','sync','results','order-status']) $(id).replaceChildren();
    $('search').value='';
    $('login-form').reset();
    for (const id of ['sign-out','orders-panel','stats','report','reports']) $(id).hidden=true;
    $('login-panel').hidden=false;
    $('refresh').disabled=false;
    $('username').focus();
  }
  async function load() {
    const current=session;
    $('refresh').disabled=true;
    notice('Loading Whop reports…');
    try {
      const result=await request('');
      if (!['subscriptions','plans','sales','orders'].every(key=>Array.isArray(result[key]))) throw new Error('Incomplete report.');
      const preserve=!!data;
      data=result;
      summary();
      switchView(preserve?view:'subscriptions',$('search').value,preserve);
      $('sync').textContent='Updated '+time(data.asOf);
      for (const id of ['stats','reports','report']) $(id).hidden=false;
      notice('');
    } catch (error) {
      if (!current.signal.aborted) notice((data?'Refresh failed. Showing the previous report. ':'Could not load reports. ')+error.message+' Try Refresh.');
    } finally {
      if (current===session) $('refresh').disabled=false;
    }
  }
  $('login-form').onsubmit=async event=>{
    event.preventDefault();
    const button=event.target.querySelector('button');
    button.disabled=true;
    $('login-status').textContent='Signing in…';
    try {
      const result=await request('/login',{method:'POST',body:JSON.stringify({username:$('username').value.trim(),password:$('password').value})});
      if (!result.token) throw new Error('Sign-in failed.');
      token=result.token;
      $('password').value='';
      $('login-status').textContent='';
      $('login-panel').hidden=true;
      $('orders-panel').hidden=$('sign-out').hidden=false;
      await load();
    } catch (err) { $('login-status').textContent=err.message; }
    finally { button.disabled=false; }
  };
  document.querySelectorAll('[data-view]').forEach(btn=>btn.onclick=()=>switchView(btn.dataset.view));
  $('search').oninput=$('filter').onchange=$('sort').onchange=()=>draw();
  $('more').onclick=()=>{limit+=25;draw(true)};
  $('refresh').onclick=load;
  $('sign-out').onclick=signOut;
  $('close-profile').onclick=()=>$('profile').close();
  window.addEventListener('pagehide',signOut);
})();
