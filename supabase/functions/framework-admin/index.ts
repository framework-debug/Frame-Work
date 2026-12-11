import { createClient } from 'npm:@supabase/supabase-js@2';
import nodemailer from 'npm:nodemailer@6';
import { ImapFlow } from 'npm:imapflow@1';
import { simpleParser } from 'npm:mailparser@3';
import { PDFDocument, StandardFonts } from 'npm:pdf-lib@1';

// The gateway is open only so Supabase Auth can handle login. Every order
// operation independently validates the user's Supabase JWT and admin email.
const origin = 'https://www.frameworks.sbs';
const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'authorization, content-type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Vary': 'Origin', 'Cache-Control': 'no-store' };
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const env = (name: string) => { const value = Deno.env.get(name); if (!value) throw new Error(`Missing server configuration: ${name}`); return value; };
async function sendAndArchive(to: string, subject: string, html: string, text: string, paymentId?: string): Promise<boolean> {
  const credentials = { user: 'work@frameworks.sbs', pass: env('FRAMEWORK_SMTP_PASSWORD') };
  const composer = nodemailer.createTransport({ streamTransport: true, buffer: true, newline: 'windows' });
  const message = await composer.sendMail({ from: 'FrameWork INC <work@frameworks.sbs>', to, subject, html, text, ...(paymentId ? { headers: { 'X-Framework-Payment-Id': paymentId } } : {}) });
  const mailer = nodemailer.createTransport({ host: 'smtp.hostinger.com', port: 465, secure: true, connectionTimeout: 10000, greetingTimeout: 10000, auth: credentials });
  await mailer.sendMail({ envelope: message.envelope, raw: message.message });
  const imap = new ImapFlow({ host: 'imap.hostinger.com', port: 993, secure: true, auth: credentials, logger: false, connectionTimeout: 10000 });
  try {
    await imap.connect();
    const boxes = await imap.list();
    const sent = boxes.find(box => box.specialUse === '\\Sent');
    if (!sent) throw new Error('Sent mailbox not found');
    await imap.append(sent.path, message.message, ['\\Seen']);
    return true;
  } catch (err) {
    console.error('Email accepted by SMTP but Sent archive failed:', err instanceof Error ? err.message : 'unknown');
    return false;
  } finally { try { await imap.logout(); } catch { imap.close(); } }
}
const productFiles: Record<string, {name:string; path:string}> = {"plan_0SschysoWWKaQ": {"name": "Essential UI Kit", "path": "Zips/EssentialUIKitFrameWorks.zip"}, "plan_UsiRLjRr2amnZ": {"name": "Launch Blocks", "path": "Zips/LaunchBlocksFrameWorks.zip"}, "plan_s95wpMd9lNqIE": {"name": "Mono Icon Set", "path": "Zips/MonoIconSetFrameWorks.zip"}, "plan_P2YFZtotEJprh": {"name": "Studio Landing Kit", "path": "Zips/Studio Landing KitFrameWorks.zip"}, "plan_isG3WAlRcMb9P": {"name": "Motion Primitives", "path": "Zips/Motion PrimitivesFrameWorks.zip"}, "plan_Wdf084jE7qvJ8": {"name": "Wireframe Library", "path": "Zips/Wireframe LibraryFrameWorks.zip"}, "plan_6oY4YT7llrirm": {"name": "Dashboard System", "path": "Zips/Dashboard SystemFrameWorks.zip"}, "plan_BdRwyMM2JnWQR": {"name": "Type Pairing Guide", "path": "Zips/TypePairingGuide FrameWorks.zip"}, "plan_564CZFUZnUOEq": {"name": "Form Field Kit", "path": "Zips/Form Field KitFrameWorks.zip"}, "plan_pGPQbTAZw5E6U": {"name": "API Starter", "path": "Zips/API StarterFrameWorks.zip"}, "plan_aX12G4Ki1thXW": {"name": "Texture Studies", "path": "Zips/Texture StudiesFrameWorks.zip"}, "plan_5tFXbuR6VcItr": {"name": "Navigation Patterns", "path": "Zips/Navigation PatternsFrameWorks.zip"}, "plan_tGg5CGUKlTzhJ": {"name": "Data Viz Toolkit", "path": "Zips/Data Viz ToolkitFrameWorks.zip"}, "plan_Qgc0PP1xiYKBa": {"name": "Portfolio Framework", "path": "Zips/Portfolio FrameworkFrameWorks.zip"}, "plan_fRBJQpqjBVdOC": {"name": "Creative Coding Notes", "path": "Zips/Creative Coding NotesFrameWorks.zip"}, "plan_Ge6xInoG7PxNz": {"name": "Commerce Interface Suite", "path": "Zips/Commerce Interface SuiteFrameWorks.zip"}, "plan_0G1lejHirC2qo": {"name": "Design Token Engine", "path": "Zips/Design Token EngineFrameWorks.zip"}, "plan_2K0frRr72Ddmf": {"name": "Editorial Layout Collection", "path": "Zips/Editorial Layout CollectionFrameWorks.zip"}, "plan_CNAIWPogrBxXA": {"name": "SaaS Workspace Kit", "path": "Zips/SaaS Workspace KitFrameWorks.zip"}, "plan_rGA7xPs3s98rE": {"name": "Type Scale Generator", "path": "Zips/Type Scale GeneratorFrameWorks.zip"}};
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  const path = new URL(req.url).pathname.split('/').pop();
  try {
    const auth = createClient(env('SUPABASE_URL'), env('SUPABASE_ANON_KEY'), { auth: { persistSession: false, autoRefreshToken: false } });
    const allowedEmail = env('FRAMEWORK_ADMIN_EMAIL').toLowerCase();
    if (path === 'login' && req.method === 'POST') {
      const { username, password } = await req.json();
      if (typeof username !== 'string' || typeof password !== 'string' || username.toLowerCase() !== allowedEmail) return reply({ error: 'Invalid credentials.' }, 401);
      const { data, error } = await auth.auth.signInWithPassword({ email: username, password });
      if (error || !data.session) return reply({ error: 'Invalid credentials.' }, 401);
      return reply({ token: data.session.access_token });
    }
    const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
    if (!token) return reply({ error: 'Sign in first.' }, 401);
    const { data: { user }, error } = await auth.auth.getUser(token);
    if (error || user?.email?.toLowerCase() !== allowedEmail) return reply({ error: 'Session expired or access denied.' }, 401);
    if (path === 'smtp-check' && req.method === 'POST') {
      const mailer = nodemailer.createTransport({ host: 'smtp.hostinger.com', port: 465, secure: true, connectionTimeout: 10000, greetingTimeout: 10000, auth: { user: 'work@frameworks.sbs', pass: env('FRAMEWORK_SMTP_PASSWORD') } });
      try { await mailer.verify(); return reply({ connected: true }); }
      catch (error) { console.error('SMTP verification failed:', error instanceof Error ? error.message : 'unknown'); return reply({ error: 'SMTP authentication or connection failed.' }, 502); }
    }
    if (path === 'imap-check' && req.method === 'POST') {
      const imap = new ImapFlow({ host: 'imap.hostinger.com', port: 993, secure: true, auth: { user:'work@frameworks.sbs', pass:env('FRAMEWORK_SMTP_PASSWORD') }, logger:false, connectionTimeout:10000 });
      try { await imap.connect(); const boxes=await imap.list(); return reply({ sentFolderFound: boxes.some(box => box.specialUse === '\\Sent') }); }
      catch (error) { console.error('IMAP check failed:', error instanceof Error ? error.message : 'unknown'); return reply({ error:'Could not connect to Hostinger IMAP.' }, 502); }
      finally { try { await imap.logout(); } catch { imap.close(); } }
    }
    if (path === 'orders' && req.method === 'GET') {
      const url = new URL('https://api.whop.com/api/v1/payments');
      url.searchParams.set('account_id', 'biz_yX5VpbFA8KJeod'); url.searchParams.set('status','paid'); url.searchParams.set('first','50');
      const cursor = new URL(req.url).searchParams.get('after'); if (cursor) url.searchParams.set('after', cursor);
      const response = await fetch(url, { headers: { Authorization: `Bearer ${env('FRAMEWORK_WHOP_KEY')}`, 'Api-Version-Date': '2026-12-08-5' } });
      if (!response.ok) return reply({ error: `Unable to retrieve orders from Whop (HTTP ${response.status}).` }, 502);
      const payload = await response.json();
      const productResponse = await fetch('https://api.whop.com/api/v1/products?account_id=biz_yX5VpbFA8KJeod&first=100', { headers: { Authorization: `Bearer ${env('FRAMEWORK_WHOP_KEY')}` } });
      const products = productResponse.ok ? (await productResponse.json()).data ?? [] : [];
      const names = new Map(products.map((p: { id: string; title: string }) => [p.id, p.title]));
      return reply({ orders: (payload.data ?? []).map((p: { id:string; product_id:string; customer_email:string; paid_at:string }) => ({ id:p.id, product:names.get(p.product_id) ?? p.product_id, customer:p.customer_email ?? 'Unavailable', paid_at:p.paid_at })), next_cursor: payload.page_info?.has_next_page ? payload.page_info.end_cursor : null });
    }
    if (path === 'delivery-check' && req.method === 'POST') {
      const { payment_id } = await req.json();
      if (typeof payment_id !== 'string' || !/^pay_[a-zA-Z0-9]+$/.test(payment_id)) return reply({ error: 'Invalid payment reference.' }, 400);
      const response = await fetch(`https://api.whop.com/api/v1/payments/${encodeURIComponent(payment_id)}`, { headers: { Authorization: `Bearer ${env('FRAMEWORK_WHOP_KEY')}`, 'Api-Version-Date': '2026-12-08-5' } });
      if (!response.ok) return reply({ error: 'Could not verify payment.' }, 502);
      const payment = await response.json();
      if (payment.account_id !== 'biz_yX5VpbFA8KJeod' || payment.status !== 'paid' || payment.refunded_at || !payment.customer_email) return reply({ error: 'Payment is not eligible.' }, 400);
      const file = productFiles[payment.variant_id]; if (!file) return reply({ error: 'No product file is configured for this order.' }, 409);
      const storage = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
      const { data, error } = await storage.storage.from('framework-products').createSignedUrl(file.path, 60);
      if (error || !data?.signedUrl) return reply({ error: 'Could not prepare download link.' }, 502);
      const check = await fetch(data.signedUrl, { method: 'HEAD' });
      if (!check.ok) return reply({ error: 'Product file is unavailable.' }, 502);
      return reply({ ready: true });
    }
    if (path === 'admin-download' && req.method === 'POST') {
      const { plan_id } = await req.json();
      if (typeof plan_id !== 'string') return reply({ error: 'Invalid product.' }, 400);
      const file = productFiles[plan_id];
      if (!file) return reply({ error: 'No downloadable file is configured for this product.' }, 409);
      if (Deno.env.get('FRAMEWORK_FILES_READY') !== 'true') return reply({ error: 'Product downloads are not available yet.' }, 409);
      const storage = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
      const { data, error: signingError } = await storage.storage.from('framework-products').createSignedUrl(file.path, 604800, { download: true });
      if (signingError || !data?.signedUrl) return reply({ error: 'Could not prepare the download link.' }, 502);
      const escape = (v:string) => v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] ?? c));
      const link=escape(data.signedUrl), name=escape(file.name);
      const html=`<!doctype html><html><body style="margin:0;background:#e9e9e5;font-family:Arial,sans-serif;color:#171717"><table role="presentation" width="100%"><tr><td align="center" style="padding:32px 12px"><table role="presentation" width="600" style="max-width:600px;width:100%;background:#f7f7f3;border:1px solid #d2d2cb;border-collapse:collapse"><tr><td style="background:#111;color:white;padding:25px 30px;font-size:21px;font-weight:bold">&#9646;&#9646;&#9646; &nbsp; FrameWork <small style="font-size:10px;color:#aaa">INC</small></td></tr><tr><td style="padding:38px 30px"><p style="font-size:10px;letter-spacing:2px;color:#777">DIGITAL DELIVERY</p><h1 style="font-size:44px;letter-spacing:-2px;line-height:1.05">Ready when<br><span style="color:#85857d">you are.</span></h1><p style="color:#51514d;line-height:1.6">Your FrameWork kit is ready to download and make your own.</p><div style="border-top:1px solid #ccc;border-bottom:1px solid #ccc;padding:20px 0;margin:24px 0"><p style="font-size:10px;color:#777;letter-spacing:1px">YOUR DIGITAL KIT</p><strong style="font-size:20px">${name}</strong><p style="color:#777;font-size:12px">ZIP package · Digital download</p></div><a href="${link}" style="display:inline-block;background:#171717;color:white;text-decoration:none;padding:17px 26px;font-size:13px;font-weight:bold">Download your kit &#8599;</a><p style="font-size:12px;color:#777">This link expires in seven days.</p></td></tr><tr><td style="padding:23px 30px;background:#111;color:#bbb;font-size:11px">FrameWork INC / INDEPENDENT DIGITAL GOODS</td></tr></table></td></tr></table></body></html>`;
      let archived: boolean;
      try { archived = await sendAndArchive(allowedEmail, `Your ${file.name} download is ready`, html, `Your download for ${file.name}: ${data.signedUrl} This link expires in seven days.`); }
      catch { return reply({ error:'Could not send the email. Please try again.' }, 502); }
      return reply({ download_url:data.signedUrl, archived });
    }
    if (path === 'sent-pdf' && req.method === 'POST') {
      const { payment_id } = await req.json();
      if (typeof payment_id !== 'string' || !/^pay_[a-zA-Z0-9]+$/.test(payment_id)) return reply({ error: 'Invalid payment reference.' }, 400);
      const imap = new ImapFlow({ host: 'imap.hostinger.com', port: 993, secure: true, auth: { user: 'work@frameworks.sbs', pass: env('FRAMEWORK_SMTP_PASSWORD') }, logger: false, connectionTimeout: 10000 });
      try {
        await imap.connect();
        const sent = (await imap.list()).find(box => box.specialUse === '\\Sent');
        if (!sent) return reply({ error: 'Sent mailbox not found.' }, 502);
        await imap.mailboxOpen(sent.path, { readOnly: true });
        const matches = await imap.search({ header: { 'X-Framework-Payment-Id': payment_id } }, { uid: true });
        if (!matches || !matches.length) return reply({ error: 'No archived delivery email found for this order. PDF downloads are available for newly sent emails saved to Sent.' }, 404);
        const message = await imap.fetchOne(matches[matches.length - 1], { source: true }, { uid: true });
        if (!message || !message.source) return reply({ error: 'Could not retrieve the sent email.' }, 502);
        const mail = await simpleParser(message.source);
        const pdf = await PDFDocument.create();
        const font = await pdf.embedFont(StandardFonts.Helvetica);
        const content = `To: ${mail.to?.text ?? ''}\nSubject: ${mail.subject ?? ''}\nDate: ${mail.date?.toUTCString() ?? ''}\n\n${mail.text ?? ''}`;
        const safe = content.replace(/[^\x20-\x7e\n\r]/g, '?');
        const lines: string[] = [];
        for (const paragraph of safe.replace(/\r/g, '').split('\n')) {
          if (!paragraph) { lines.push(''); continue; }
          let line = '';
          for (const char of paragraph) {
            if (font.widthOfTextAtSize(line + char, 10) > 500) { lines.push(line); line = ''; }
            line += char;
          }
          lines.push(line);
        }
        let page = pdf.addPage([612, 792]), y = 750;
        for (const line of lines) {
          if (y < 42) { page = pdf.addPage([612, 792]); y = 750; }
          page.drawText(line, { x: 50, y, size: 10, font }); y -= 15;
        }
        const bytes = await pdf.save();
        let binary = ''; for (const byte of bytes) binary += String.fromCharCode(byte);
        return reply({ pdf: btoa(binary) });
      } catch (error) {
        console.error('Sent PDF error:', error instanceof Error ? error.message : 'unknown');
        return reply({ error: 'Could not retrieve the sent email.' }, 502);
      } finally { try { await imap.logout(); } catch { imap.close(); } }
    }
    if (path === 'send' && req.method === 'POST') {
      const { payment_id } = await req.json();
      if (typeof payment_id !== 'string' || !/^pay_[a-zA-Z0-9]+$/.test(payment_id)) return reply({ error: 'Invalid payment reference.' }, 400);
      const whop = await fetch(`https://api.whop.com/api/v1/payments/${encodeURIComponent(payment_id)}`, { headers: { Authorization: `Bearer ${env('FRAMEWORK_WHOP_KEY')}`, 'Api-Version-Date': '2026-12-08-5' } });
      if (!whop.ok) return reply({ error: 'Could not verify the payment with Whop.' }, 502);
      const payment = await whop.json();
      if (payment.account_id !== 'biz_yX5VpbFA8KJeod' || payment.status !== 'paid' || payment.refunded_at || !payment.customer_email) return reply({ error: 'This payment is not eligible for delivery or its customer email is unavailable.' }, 400);
      const file = productFiles[payment.variant_id];
      if (!file) return reply({ error: 'No product file is configured for this order.' }, 409);
      // Fail closed until the operator replaces the invalid archives and verifies them.
      if (Deno.env.get('FRAMEWORK_FILES_READY') !== 'true') return reply({ error: 'Delivery is paused: replace the invalid product archives with valid ZIP files before sending.' }, 409);
      const storage = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
      const { data: signed, error: signingError } = await storage.storage.from('framework-products').createSignedUrl(file.path, 604800, { download: true });
      if (signingError || !signed?.signedUrl) return reply({ error: 'Could not prepare the download link.' }, 502);
      const escape = (value: string) => value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] ?? c));
      const name = escape(file.name), link = escape(signed.signedUrl);
      const paidAt = payment.paid_at ? new Date(payment.paid_at) : null;
      const orderDate = paidAt && !Number.isNaN(paidAt.getTime())
        ? new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }).format(paidAt).replace(',', '').replace(' at ', ' ') + ' IST'
        : null;
      const orderDetails = orderDate ? `${orderDate} | Fulfilled` : null;
      const html = `<!doctype html><html><body style="margin:0;background:#e9e9e5;font-family:Arial,sans-serif;color:#171717"><table role="presentation" width="100%"><tr><td align="center" style="padding:32px 12px"><table role="presentation" width="600" style="max-width:600px;width:100%;background:#f7f7f3;border:1px solid #d2d2cb;border-collapse:collapse"><tr><td style="background:#111;color:#fff;padding:25px 30px;font-size:21px;font-weight:bold">&#9646;&#9646;&#9646; &nbsp; FrameWork <small style="font-size:10px;color:#aaa">INC</small></td></tr><tr><td style="padding:38px 30px"><p style="font-size:10px;letter-spacing:2px;color:#777">ORDER CONFIRMED / DIGITAL DELIVERY</p><h1 style="font-size:44px;letter-spacing:-2px;line-height:1.05">Ready when<br><span style="color:#85857d">you are.</span></h1><p style="color:#51514d;line-height:1.6">Thanks for your purchase. Your FrameWork kit is ready to download and make your own.</p><div style="border-top:1px solid #ccc;border-bottom:1px solid #ccc;padding:20px 0;margin:24px 0"><p style="font-size:10px;color:#777;letter-spacing:1px">YOUR DIGITAL KIT</p><strong style="font-size:20px">${name}</strong><p style="color:#777;font-size:12px">ZIP package · Digital download</p></div>${orderDetails ? `<p style="margin:0 0 16px;font-size:13px;font-weight:bold;">${orderDetails}</p>` : ''}<a href="${link}" style="display:inline-block;background:#171717;color:white;text-decoration:none;padding:17px 26px;font-size:13px;font-weight:bold">Download your kit &#8599;</a><p style="font-size:12px;color:#777;line-height:1.6">This link expires in seven days. Download the ZIP and save a copy for later.</p><div style="background:#ebebe5;padding:20px;margin-top:28px;font-size:13px;line-height:1.6">Need a hand? Reply to this email or contact <a href="mailto:work@frameworks.sbs">work@frameworks.sbs</a>.</div></td></tr><tr><td style="padding:23px 30px;background:#111;color:#bbb;font-size:11px">FrameWork INC / INDEPENDENT DIGITAL GOODS</td></tr></table></td></tr></table></body></html>`;
      let archived: boolean;
      try { archived = await sendAndArchive(payment.customer_email, `Your ${file.name} download is ready`, html, `Thank you for your purchase. ${orderDetails ? orderDetails + "\n" : ""}Download ${file.name}: ${signed.signedUrl}\nThis link expires in seven days. Need help? Contact work@frameworks.sbs.`, payment_id); }
      catch { return reply({ error: 'The email could not be sent. Check the SMTP connection and try again.' }, 502); }
      return reply({ sent: true, archived });
    }
    return reply({ error: 'Not found.' }, 404);
  } catch (err) { console.error('Admin service error', err instanceof Error ? err.message : 'unknown'); return reply({ error: 'The order service is not configured or temporarily unavailable.' }, 503); }
});
