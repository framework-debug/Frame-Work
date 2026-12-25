const products = [
  {name:'Essential UI Kit',code:'FW-XPWVMA',category:'UI Components',price:10.99,type:'COMPONENTS',visual:'ui',desc:'A clean starting point for crisp interfaces.'},
  {name:'Launch Blocks',code:'FW-AYVN4J',category:'Code Libraries',price:21.99,type:'CODE LIBRARY',visual:'code',desc:'The little pieces that get a project moving.'},
  {name:'Mono Icon Set',code:'FW-SMDAJ9',category:'Design Resources',price:32.99,type:'ASSET PACK',visual:'icons',desc:'A considered set of marks for digital products.'},
  {name:'Studio Landing Kit',code:'FW-2PGE88',category:'UI Components',price:43.99,type:'COMPONENTS',visual:'landing',desc:'A flexible layout for your next big idea.'},
  {name:'Motion Primitives',code:'FW-ZR8P6J',category:'Code Libraries',price:54.99,type:'CODE LIBRARY',visual:'motion',desc:'Quietly useful motion, ready to make your own.'},
  {name:'Wireframe Library',code:'FW-NBV553',category:'Design Resources',price:65.99,type:'FIGMA RESOURCE',visual:'wire',desc:'Move from rough idea to clear direction.'},
  {name:'Dashboard System',code:'FW-WM92XM',category:'UI Components',price:76.99,type:'COMPONENTS',visual:'dash',desc:'A versatile foundation for data-rich products.'},
  {name:'Type Pairing Guide',code:'FW-W58XCN',category:'Design Resources',price:87.99,type:'FIELD GUIDE',visual:'type',desc:'A practical guide to getting type just right.'},
  {name:'Form Field Kit',code:'FW-CARRD4',category:'UI Components',price:98.99,type:'COMPONENTS',visual:'form',desc:'Polished input patterns for everyday flows.'},
  {name:'API Starter',code:'FW-2VBA4N',category:'Code Libraries',price:109.99,type:'CODE LIBRARY',visual:'api',desc:'A tidy, dependable start for your next API.'},
  {name:'Texture Studies',code:'FW-TNWWUW',category:'Design Resources',price:120.99,type:'ASSET PACK',visual:'texture',desc:'Subtle monochrome textures for digital work.'},
  {name:'Navigation Patterns',code:'FW-9NYMRQ',category:'UI Components',price:131.99,type:'COMPONENTS',visual:'nav',desc:'Clear paths through even complex products.'},
  {name:'Data Viz Toolkit',code:'FW-PC9CEP',category:'Code Libraries',price:142.99,type:'CODE LIBRARY',visual:'data',desc:'Make information easier to see and use.'},
  {name:'Portfolio Framework',code:'FW-GSG5FU',category:'UI Components',price:153.99,type:'COMPONENTS',visual:'portfolio',desc:'A flexible canvas for the work you want seen.'},
  {name:'Creative Coding Notes',code:'FW-5P87Y5',category:'Design Resources',price:164.99,type:'FIELD GUIDE',visual:'notes',desc:'Prompts and patterns for a more playful process.'},
  {name:'The Complete Bundle',code:'FW-9W6ND3',category:'Code Libraries',price:175.99,type:'STUDIO BUNDLE',visual:'bundle',desc:'A little bit of everything for your next build.'},
  {name:'Commerce Interface Suite',code:'FW-BZBQZN',category:'UI Components',price:186.99,type:'COMPONENTS',visual:'commerce',desc:'A full storefront system from discovery to checkout.'},
  {name:'Design Token Engine',code:'FW-TXH4H3',category:'Code Libraries',price:197.99,type:'CODE LIBRARY',visual:'tokens',desc:'Keep color, type, and spacing in sync everywhere.'},
  {name:'Editorial Layout Collection',code:'FW-QKQZDG',category:'Design Resources',price:208.99,type:'FIGMA RESOURCE',visual:'editorial',desc:'Expressive page structures for stories and ideas.'},
  {name:'SaaS Workspace Kit',code:'FW-XTAJAK',category:'UI Components',price:219.99,type:'COMPONENTS',visual:'workspace',desc:'A cohesive interface system for software teams.'},
  {name:'Type Scale Generator',code:'FW-U8DXYN',category:'Code Libraries',price:230.99,type:'CODE LIBRARY',visual:'scale',desc:'Build readable, responsive type systems in minutes.'},
  {name:'Product Illustration Set',code:'FW-385HTL',category:'Design Resources',price:241.99,type:'ASSET PACK',visual:'illustration',desc:'Modular monochrome artwork for product stories.'},
  {name:'Accessibility Patterns',code:'FW-4D49BD',category:'UI Components',price:252.99,type:'COMPONENTS',visual:'access',desc:'Accessible interaction patterns for everyday UI.'},
  {name:'Realtime Sync Toolkit',code:'FW-A7GAFL',category:'Code Libraries',price:263.99,type:'CODE LIBRARY',visual:'sync',desc:'Practical foundations for collaborative products.'},
  {name:'Grid & Layout Atlas',code:'FW-V7UENB',category:'Design Resources',price:274.99,type:'FIELD GUIDE',visual:'grid',desc:'A visual guide to stronger digital compositions.'},
  {name:'Commerce Operations Kit',code:'FW-3VF47T',category:'UI Components',price:285.99,type:'COMPONENTS',visual:'operations',desc:'Orders, inventory, and customer views in one system.'},
  {name:'Workflow Automation Pack',code:'FW-ZVA4FN',category:'Code Libraries',price:296.99,type:'CODE LIBRARY',visual:'workflow',desc:'Composable building blocks for repetitive work.'},
  {name:'Brand Identity Starter',code:'FW-ULPNAP',category:'Design Resources',price:307.99,type:'FIGMA RESOURCE',visual:'identity',desc:'A flexible identity toolkit for a new venture.'},
  {name:'Analytics Console',code:'FW-UPTZCG',category:'UI Components',price:318.99,type:'COMPONENTS',visual:'analytics',desc:'A refined command center for product signals.'},
  {name:'Search & Discovery Kit',code:'FW-NFR7QK',category:'Code Libraries',price:329.99,type:'CODE LIBRARY',visual:'search',desc:'Make large collections feel clear and findable.'},
  {name:'Interface Texture Library',code:'FW-8EYV45',category:'Design Resources',price:340.99,type:'ASSET PACK',visual:'surfaces',desc:'A broad set of subtle surfaces and graphic details.'},
  {name:'Mobile App Foundations',code:'FW-XFSTNS',category:'UI Components',price:351.99,type:'COMPONENTS',visual:'mobile',desc:'Core mobile screens and patterns for a polished start.'},
  {name:'Headless Content Toolkit',code:'FW-BUGPHB',category:'Code Libraries',price:362.99,type:'CODE LIBRARY',visual:'content',desc:'Flexible content structures for modern publishing.'},
  {name:'The Independent Studio Pack',code:'FW-44N6WW',category:'Design Resources',price:373.99,type:'STUDIO BUNDLE',visual:'studio',desc:'A complete creative toolkit for independent makers.'},
  {name:'FrameWork Complete Collection',code:'FW-8CCMRE',category:'UI Components',price:384.99,type:'COMPLETE BUNDLE',visual:'complete',desc:'The full FrameWork catalog in one considered bundle.'},
  {name:'Commerce Pro Suite',code:'FW-2Z96DD',category:'UI Components',price:395.99,type:'COMPONENTS',visual:'commercepro',desc:'Advanced storefront patterns for growing catalogs.'},
  {name:'Interface State Machine',code:'FW-6TZKGV',category:'Code Libraries',price:406.99,type:'CODE LIBRARY',visual:'states',desc:'Model complex interface states with confidence.'},
  {name:'Motion & Transition Atlas',code:'FW-SDRGS8',category:'Design Resources',price:417.99,type:'FIELD GUIDE',visual:'transitions',desc:'A complete reference for movement and timing.'},
  {name:'Product Team Workspace',code:'FW-GZ4P5J',category:'UI Components',price:428.99,type:'COMPONENTS',visual:'team',desc:'A shared home for roadmaps, work, and decisions.'},
  {name:'FrameWork Studio Max',code:'FW-S3UT6G',category:'Code Libraries',price:439.99,type:'ULTIMATE BUNDLE',visual:'max',desc:'The complete toolkit for ambitious digital work.'}
];

const productFiles = {
  'Essential UI Kit': 1297478,
  'Launch Blocks': 1997478,
  'Mono Icon Set': 4997478,
  'Studio Landing Kit': 2997478,
  'Motion Primitives': 3287478,
  'Wireframe Library': 2187478,
  'Dashboard System': 10485760,
  'Type Pairing Guide': 3187478,
  'Form Field Kit': 2267478,
  'API Starter': 1799087,
  'Texture Studies': 8799087,
  'Navigation Patterns': 6543457,
  'Data Viz Toolkit': 4443457,
  'Portfolio Framework': 3246234,
  'Creative Coding Notes': 1243534,
  'Commerce Interface Suite': 3423444,
  'Design Token Engine': 7447627,
  'Editorial Layout Collection': 5447666,
  'SaaS Workspace Kit': 3454098,
  'Type Scale Generator': 1234543
};
const paypalPaymentLinks = {
  'Essential UI Kit': 'https://www.paypal.com/ncp/payment/JZM4FCZ3AXX2Q',
  'Launch Blocks': 'https://www.paypal.com/ncp/payment/62ZJBVGC9SZQS',
  'Mono Icon Set': 'https://www.paypal.com/ncp/payment/EHAK36DL3FH8N',
  'Studio Landing Kit': 'https://www.paypal.com/ncp/payment/LUJVTHXS92SHC',
  'Motion Primitives': 'https://www.paypal.com/ncp/payment/YCH574PKLED9A',
  'Wireframe Library': 'https://www.paypal.com/ncp/payment/ACL4QBMHYC4L4',
  'Dashboard System': 'https://www.paypal.com/ncp/payment/XJZKH9Q8KF7JC',
  'Type Pairing Guide': 'https://www.paypal.com/ncp/payment/LEX7LJCQD47YU',
  'Form Field Kit': 'https://www.paypal.com/ncp/payment/GB3PNHZSYWWFN',
  'API Starter': 'https://www.paypal.com/ncp/payment/PV3Y9SJUCK6X2',
  'Texture Studies': 'https://www.paypal.com/ncp/payment/YLFFSQV88Y8BJ'
};
const whopCheckoutLinks = {
  "Essential UI Kit": "https://whop.com/checkout/plan_0SschysoWWKaQ",
  "Launch Blocks": "https://whop.com/checkout/plan_UsiRLjRr2amnZ",
  "Mono Icon Set": "https://whop.com/checkout/plan_s95wpMd9lNqIE",
  "Studio Landing Kit": "https://whop.com/checkout/plan_P2YFZtotEJprh",
  "Motion Primitives": "https://whop.com/checkout/plan_isG3WAlRcMb9P",
  "Wireframe Library": "https://whop.com/checkout/plan_Wdf084jE7qvJ8",
  "Dashboard System": "https://whop.com/checkout/plan_6oY4YT7llrirm",
  "Type Pairing Guide": "https://whop.com/checkout/plan_BdRwyMM2JnWQR",
  "Form Field Kit": "https://whop.com/checkout/plan_564CZFUZnUOEq",
  "API Starter": "https://whop.com/checkout/plan_pGPQbTAZw5E6U",
  "Texture Studies": "https://whop.com/checkout/plan_aX12G4Ki1thXW",
  "Navigation Patterns": "https://whop.com/checkout/plan_5tFXbuR6VcItr",
  "Data Viz Toolkit": "https://whop.com/checkout/plan_tGg5CGUKlTzhJ",
  "Portfolio Framework": "https://whop.com/checkout/plan_Qgc0PP1xiYKBa",
  "Creative Coding Notes": "https://whop.com/checkout/plan_fRBJQpqjBVdOC",
  "The Complete Bundle": "https://whop.com/checkout/plan_RW9zRPPdT3bAp",
  "Commerce Interface Suite": "https://whop.com/checkout/plan_Ge6xInoG7PxNz",
  "Design Token Engine": "https://whop.com/checkout/plan_0G1lejHirC2qo",
  "Editorial Layout Collection": "https://whop.com/checkout/plan_2K0frRr72Ddmf",
  "SaaS Workspace Kit": "https://whop.com/checkout/plan_CNAIWPogrBxXA",
  "Type Scale Generator": "https://whop.com/checkout/plan_rGA7xPs3s98rE",
  "Product Illustration Set": "https://whop.com/checkout/plan_LcFVWnDyMuB8e",
  "Accessibility Patterns": "https://whop.com/checkout/plan_j8nNqiEzNlSFq",
  "Realtime Sync Toolkit": "https://whop.com/checkout/plan_n6A5KfmPAUmzv",
  "Grid & Layout Atlas": "https://whop.com/checkout/plan_OjSdWFzb5UdOo",
  "Commerce Operations Kit": "https://whop.com/checkout/plan_oxV5dl00hxQGL",
  "Workflow Automation Pack": "https://whop.com/checkout/plan_RqrDeTqzramWR",
  "Brand Identity Starter": "https://whop.com/checkout/plan_3AezvjrDrOHUT",
  "Analytics Console": "https://whop.com/checkout/plan_aOHC5oULVUKiV",
  "Search & Discovery Kit": "https://whop.com/checkout/plan_5Eg4OLPDkraND",
  "Interface Texture Library": "https://whop.com/checkout/plan_uzBQDNWeCu5LI",
  "Mobile App Foundations": "https://whop.com/checkout/plan_PyRqntmgU72F4",
  "Headless Content Toolkit": "https://whop.com/checkout/plan_Qcwuj2IgYYlCD",
  "The Independent Studio Pack": "https://whop.com/checkout/plan_L2fjmDOdRt8aM",
  "FrameWork Complete Collection": "https://whop.com/checkout/plan_8b72MM1leL2Ed",
  "Commerce Pro Suite": "https://whop.com/checkout/plan_P9YB6YdIcjGAz",
  "Interface State Machine": "https://whop.com/checkout/plan_Yno2uAbyPjSwR",
  "Motion & Transition Atlas": "https://whop.com/checkout/plan_PPO4aXU9LS6px",
  "Product Team Workspace": "https://whop.com/checkout/plan_ekQnfYJ1uFmTG",
  "FrameWork Studio Max": "https://whop.com/checkout/plan_bnP65iFb93uYg",
};
function fileSize(bytes){return `${(bytes/1048576).toFixed(2)} MB`}

// Shared bag. Each item keeps its own checkout and fulfillment path.
const countNodes = document.querySelectorAll('[data-cart-count]');
function readCart(){
  try {
    const entries = JSON.parse(localStorage.getItem('framework-cart') || '[]');
    return entries.filter(item => item && Number.isSafeInteger(item.qty) && item.qty > 0 &&
      products.some(p => p.name === item.name));
  } catch { return []; }
}
function updateCartCount(){
  const total = readCart().reduce((sum,item) => sum+item.qty,0);
  countNodes.forEach(node => node.textContent=total);
}
function saveBag(items){
  try { localStorage.setItem('framework-cart',JSON.stringify(items)); }
  catch { return false; }
  updateCartCount();
  return true;
}
updateCartCount();
const bag = document.createElement('dialog');
bag.className='bag-panel';
bag.setAttribute('aria-labelledby','bag-name');
document.body.append(bag);
function renderBag(){
  const items=readCart();
  bag.innerHTML=`
    <header><h2 id="bag-name">Your bag</h2>
      <form method="dialog"><button aria-label="Close bag"></button></form>
    </header>
    <p>${items.length ? 'Choose a product to check out separately.' : 'Your bag is empty.'}</p>
    ${items.map((item,i)=>{
      const product=products.find(p=>p.name===item.name);
      return `<div class="bag-row">
        <a href="shop.html?product=${product.code}">${product.name} <i class="arrow"></i>
          <small>$${product.price.toFixed(2)}${item.qty>1?' each · '+item.qty+' in bag':''}</small>
        </a>
        <button type="button" data-remove="${i}" aria-label="Remove ${product.name}"></button>
      </div>`;
    }).join('')}
    <a class="rule-link" href="shop.html">Browse the shop <i class="arrow"></i></a>`;
}
document.querySelector('.bag-toggle')?.addEventListener('click',()=>{
  renderBag();
  bag.showModal();
});
bag.addEventListener('click',event=>{
  const button=event.target.closest('[data-remove]');
  if(button){
    const items=readCart();
    items.splice(Number(button.dataset.remove),1);
    if(saveBag(items)) {
      renderBag();
      bag.querySelector('button').focus();
    }
  } else if(event.target===bag && event.clientX<bag.getBoundingClientRect().left) bag.close();
});
window.addEventListener('pageshow',updateCartCount);
window.addEventListener('storage',()=>{
  updateCartCount();
  if(bag.open)renderBag();
});

const grid=document.querySelector('#product-grid');
const gallery=document.querySelector('#home-products');
if(grid || gallery){
  const artContent={
    ui:'<span class="mini-window"><i></i><i></i><i></i><b></b><b></b><b></b></span><span class="art-caption">GOOD FORM<br>FOLLOWS FUNCTION</span>',
    code:'<span class="code-stamp">{ }</span><span class="art-caption">SMALL PARTS<br>BIG POSSIBILITIES</span>',
    icons:'<span class="icon-matrix"><i>✳</i><i>◌</i><i>↗</i><i>⌘</i><i>□</i><i>＋</i></span>',
    landing:'<span class="landing-shape"><i></i><i></i><b></b></span><span class="art-caption">A PLACE TO<br>BEGIN</span>',
    motion:'<svg class="cover-vector vector-orbit" viewBox="0 0 240 240" aria-hidden="true"><circle class="vector-guide" cx="120" cy="120" r="76"/><circle class="vector-guide" cx="120" cy="120" r="48"/><circle class="vector-guide" cx="120" cy="120" r="19"/><g class="vector-satellite"><circle cx="120" cy="44" r="8" fill="currentColor"/><circle cx="120" cy="44" r="16" fill="none" stroke="currentColor" opacity=".3"/></g><path d="M120 101v38M101 120h38" class="vector-fine"/></svg><span class="art-caption">MOVE WITH<br>INTENTION</span>',
    wire:'<span class="wire-frame"><i></i><i></i><i></i><i></i><b></b></span>',
    dash:'<span class="dash-frame"><i></i><i></i><i></i><b></b><b></b></span>',
    type:'<span class="type-glyph">Ag</span><span class="art-caption">TYPE HAS<br>A POINT OF VIEW</span>',
    form:'<span class="form-frame"><i></i><i></i><b></b><b></b></span>',
    api:'<span class="api-symbol">&lt;/&gt;</span><span class="art-caption">BUILD A<br>BETTER BACK END</span>',
    texture:'<span class="texture-orb"></span><span class="art-caption">SURFACE<br>STUDIES 01</span>',
    nav:'<span class="nav-frame"><i></i><i></i><i></i><b></b></span>',
    data:'<svg class="cover-vector vector-data" viewBox="0 0 240 240" aria-hidden="true"><path class="vector-guide" d="M39 45v151h162M39 158h162M39 120h162M39 82h162"/><path class="vector-line" d="M47 171 78 145 105 154 132 105 157 113 192 65"/><g class="vector-points"><circle cx="47" cy="171" r="4"/><circle cx="78" cy="145" r="4"/><circle cx="105" cy="154" r="4"/><circle cx="132" cy="105" r="4"/><circle cx="157" cy="113" r="4"/><circle cx="192" cy="65" r="5"/></g></svg><span class="art-caption">FIND THE<br>SHAPE OF IT</span>',
    portfolio:'<span class="portfolio-frame"><b></b><i></i><i></i><i></i></span>',
    notes:'<span class="note-glyph">№<small>01</small></span><span class="art-caption">THINK. MAKE.<br>REPEAT.</span>',
    bundle:'<span class="bundle-stack"><i></i><i></i><i></i><b>FW</b></span><span class="art-caption">THE WHOLE<br>TOOLBOX</span>',
    commerce:'<span class="commerce-layout"><i></i><i></i><b></b><b></b><b></b></span><span class="art-caption">A BETTER WAY<br>TO CHECK OUT</span>',
    tokens:'<span class="token-stack"><i></i><i></i><i></i><b>●</b></span><span class="art-caption">ONE SOURCE<br>OF TRUTH</span>',
    editorial:'<span class="editorial-layout"><b>Read<br>between<br>the lines.</b><i></i><i></i></span>',
    workspace:'<span class="workspace-layout"><i></i><b></b><b></b><b></b></span><span class="art-caption">ROOM TO<br>GET THINGS DONE</span>',
    scale:'<span class="scale-type">Aa<small>01—08</small></span>',
    illustration:'<span class="illustration-shape"><i></i><b></b></span><span class="art-caption">DRAWN TO<br>WORK TOGETHER</span>',
    access:'<span class="access-symbol">◉<small>↗</small></span><span class="art-caption">CLEAR FOR<br>EVERYONE</span>',
    sync:'<svg class="cover-vector vector-sync" viewBox="0 0 240 240" aria-hidden="true"><circle class="vector-guide" cx="120" cy="120" r="72"/><path class="vector-line vector-sync-path" d="M58 121a62 62 0 0 1 104-44l11 10M182 119a62 62 0 0 1-104 44l-11-10"/><path class="vector-arrow" d="m161 69 15 19-25 1M79 171l-15-19 25-1"/><circle cx="120" cy="120" r="18" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="120" cy="120" r="5" fill="currentColor"/></svg><span class="art-caption">IN STEP<br>IN REAL TIME</span>',
    grid:'<span class="atlas-grid"><i></i><i></i><i></i><b></b></span>',
    operations:'<span class="ops-layout"><i></i><b></b><b></b><b></b></span><span class="art-caption">THE VIEW<br>FROM HERE</span>',
    workflow:'<span class="flow-layout"><i></i><i></i><i></i><b>→</b></span>',
    identity:'<span class="identity-mark">F<span>✳</span></span><span class="art-caption">MAKE IT<br>MEAN SOMETHING</span>',
    analytics:'<span class="analytics-layout"><i></i><i></i><b></b><b></b></span><span class="art-caption">SEE THE<br>WHOLE PICTURE</span>',
    search:'<span class="search-symbol"></span><span class="art-caption">FIND YOUR<br>WAY THROUGH</span>',
    surfaces:'<span class="surface-shape"><i></i><i></i></span><span class="art-caption">DETAIL MAKES<br>THE SURFACE</span>',
    mobile:'<span class="mobile-screen"><i></i><b></b><b></b><b></b></span><span class="art-caption">SMALL SCREEN<br>BIG THINKING</span>',
    content:'<span class="content-layout"><i></i><i></i><b></b><i></i></span><span class="art-caption">CONTENT IN<br>GOOD SHAPE</span>',
    studio:'<span class="studio-stack"><i></i><i></i><i></i><b>STUDIO<br>TOOLS</b></span>',
    complete:'<span class="complete-mark">FW<span>✳</span><small>40 DIGITAL GOODS</small></span>',
    commercepro:'<span class="commerce-layout pro"><i></i><i></i><b></b><b></b><b></b></span><span class="art-caption">THE NEXT<br>CHECKOUT LEVEL</span>',
    states:'<svg class="cover-vector vector-states" viewBox="0 0 240 240" aria-hidden="true"><path class="vector-guide" d="M49 120h142M120 49v142"/><circle class="state-node" cx="49" cy="120" r="15"/><circle class="state-node main-node" cx="120" cy="120" r="22"/><circle class="state-node" cx="191" cy="120" r="15"/><circle class="state-node" cx="120" cy="49" r="15"/><circle class="state-node" cx="120" cy="191" r="15"/><circle class="state-pulse" cx="120" cy="120" r="32"/></svg><span class="art-caption">EVERY STATE<br>CONSIDERED</span>',
    transitions:'<svg class="cover-vector vector-transition" viewBox="0 0 240 240" aria-hidden="true"><circle class="vector-guide" cx="120" cy="120" r="70"/><circle class="vector-guide" cx="120" cy="120" r="47"/><circle class="vector-guide" cx="120" cy="120" r="24"/><path class="vector-transition-arc" d="M120 50a70 70 0 0 1 70 70"/><path class="vector-transition-arc arc-two" d="M120 167a47 47 0 0 1-47-47"/><circle cx="120" cy="120" r="7" fill="currentColor"/></svg><span class="art-caption">A STUDY IN<br>GOOD TIMING</span>',
    team:'<span class="team-layout"><i></i><b></b><b></b><b></b><small>TEAM / 08</small></span><span class="art-caption">MAKE ROOM<br>FOR THE TEAM</span>',
    max:'<span class="max-stack"><i></i><i></i><i></i><b>FW</b><small>STUDIO MAX</small></span>'
  };
  function cover(p){
    const number=String(products.indexOf(p)+1).padStart(2,'0');
    return `<span class="product-number">FW—${number}</span>${artContent[p.visual]}`;
  }
  if(gallery){
    gallery.innerHTML=['landing','commerce','code','icons','dash'].map(visual=>{
      const p=products.find(item=>item.visual===visual);
      return `<article class="product-card">
        <a href="shop.html?product=${p.code}" class="cover-link">
          <div class="product-art art-${p.visual}" aria-hidden="true">${cover(p)}</div>
          <div><h3>${p.name} <i class="arrow"></i></h3><small>$${p.price.toFixed(2)}</small></div>
        </a>
      </article>`;
    }).join('');
    observeProductMotion(gallery.querySelectorAll('.product-card'));
  }
  if(grid) initShop();
  function initShop(){
    const query = new URLSearchParams(location.search);
    const filters = [...document.querySelectorAll('.filter-button')];
    let activeFilter=filters.find(item=>item.dataset.filter===query.get('category'))?.dataset.filter || 'all';
    let sortMode='featured';
    function renderProducts(){
      filters.forEach(button=>{
        const selected=button.dataset.filter===activeFilter;
        button.classList.toggle('active', selected);
        button.setAttribute('aria-pressed', selected);
      });
      let items=products.filter(p=>activeFilter==='all'||p.category===activeFilter);
      if(sortMode==='low')items.sort((a,b)=>a.price-b.price);
      if(sortMode==='high')items.sort((a,b)=>b.price-a.price);
      grid.querySelectorAll('.product-card').forEach(card=>{window.motionObserver?.unobserve(card);window.productMotionObserver?.unobserve(card)});
      grid.innerHTML=items.map(p=>{
        const index=products.indexOf(p);
        const file=productFiles[p.name];
        return `<article class="product-card" data-product-id="${index}">
          <button class="product-art product-open art-${p.visual}" data-details="${index}" aria-label="Open ${p.name} details">${cover(p)}</button>
          <div class="product-info">
            <div class="product-meta">${p.category}</div>
            <button class="product-title" data-details="${index}">${p.name}</button>
            <p>${p.desc}</p>
            <div class="product-buy">
              <span class="product-price">$${p.price.toFixed(2)}</span>
              <button class="add-button" data-add="${index}" ${file ? `aria-label="Add ${p.name} to bag"` : 'disabled'}>${file ? 'Add to bag' : 'Out of stock'}</button>
            </div>
          </div>
        </article>`;
      }).join('');
      revealElements(grid.querySelectorAll('.product-card'));
      observeProductMotion(grid.querySelectorAll('.product-card'));
    }
    renderProducts();
    filters.forEach(button=>button.addEventListener('click',()=>{
      activeFilter=button.dataset.filter;
      renderProducts();
    }));
    document.querySelector('#sort-products').addEventListener('change',event=>{sortMode=event.target.value;renderProducts()});
    const productDialog=document.querySelector('#product-dialog');
    function showToast(message){const toast=document.querySelector('#cart-toast');toast.textContent=message;toast.hidden=false;clearTimeout(window.cartToastTimer);window.cartToastTimer=setTimeout(()=>toast.hidden=true,2600)}
    function addProduct(index,button){
      const product=products[index];
      if(!productFiles[product.name])return;
      const cart=readCart();
      const found=cart.find(item=>item.name===product.name);
      if(found)found.qty++;
      else cart.push({name:product.name,price:product.price,qty:1});
      if(!saveBag(cart)){
        showToast('Bag storage is unavailable. Open the product to check out directly.');
        return;
      }
      button.textContent='Added';
      setTimeout(()=>{button.textContent='Add to bag'},900);
      showToast(product.name+' added to your bag');
    }
    function openProduct(index) {
      const product = products[index];
      const file = productFiles[product.name];
      document.querySelector('#dialog-product-meta').textContent = `${product.type} · FRAMEWORK / ${String(index + 1).padStart(2, '0')}`;
      document.querySelector('#dialog-product-name').textContent = product.name;
      document.querySelector('#dialog-product-id').textContent = product.code;
      document.querySelector('#dialog-product-description').textContent = product.desc;
      document.querySelector('#dialog-product-price').textContent = `$${product.price.toFixed(2)}`;
      const art = document.querySelector('#dialog-product-art');
      art.className = `dialog-art product-art art-${product.visual}`;
      art.innerHTML = cover(product);
      const filePanel = document.querySelector('#dialog-file');
      filePanel.hidden = !file;
      if (file) document.querySelector('#dialog-file-size').textContent = fileSize(file);
      const buyNow = document.querySelector('#buy-now');
      buyNow.dataset.buy = index;
      buyNow.hidden = false;
      buyNow.disabled = !file;
      buyNow.textContent = file ? 'Continue to checkout ↗' : 'Out of stock';
      document.querySelector('#checkout-panel').hidden = true;
      document.querySelector('#checkout-email-form').hidden = false;
      document.querySelector('#checkout-options').hidden = true;
      document.querySelector('#admin-checkout').hidden = true;
      document.querySelector('#checkout-email-form').reset();
      document.querySelector('#admin-login-email').value = '';
      document.querySelector('#admin-checkout-password').value = '';
      document.querySelector('#checkout-status').textContent = '';
      document.querySelector('#dialog-note').firstChild.textContent = 'Secure checkout · ';
      productDialog.showModal();
      productDialog.scrollTop=0;
    }
    grid.addEventListener('click',event=>{
      const button=event.target.closest('[data-add]');
      if(button)return addProduct(Number(button.dataset.add),button);
      const details=event.target.closest('[data-details]');
      if(details)openProduct(Number(details.dataset.details));
    });
    const requested=products.findIndex(product=>product.code===query.get('product'));
    if(requested!==-1)openProduct(requested);
    productDialog.addEventListener('close',()=>{
      if(query.has('product')){
        query.delete('product');
        history.replaceState(null,'',location.pathname+(query.size?'?'+query:''));
      }
    });
    document.querySelector('.dialog-close').addEventListener('click',()=>productDialog.close());
    productDialog.addEventListener('click',event=>{if(event.target===productDialog)productDialog.close()});
    document.querySelector('#buy-now').addEventListener('click', () => { document.querySelector('#checkout-panel').hidden = false; document.querySelector('#checkout-email').focus(); });
    document.querySelector('#checkout-email-form').addEventListener('submit', event => {
      event.preventDefault();
      const email = document.querySelector('#checkout-email').value.trim();
      const product = products[Number(document.querySelector('#buy-now').dataset.buy)];
      const status = document.querySelector('#checkout-status'); status.textContent = '';
      document.querySelector('#admin-checkout').hidden = email.toLowerCase() !== 'jaymrin01@gmail.com';
      document.querySelector('#checkout-options').hidden = email.toLowerCase() === 'jaymrin01@gmail.com';
      if (email.toLowerCase() === 'jaymrin01@gmail.com') {
        document.querySelector('#admin-login-email').value = email;
        document.querySelector('#admin-checkout-password').focus();
        return;
      }
      const whop = document.querySelector('#whop-product-checkout'); const paypal = document.querySelector('#paypal-product-checkout');
      const link = whopCheckoutLinks[product.name]; whop.hidden = !link;
      if (link) { const url = new URL(link); url.searchParams.set('email', email); whop.href = url.href; }
      paypal.hidden = true;
      status.textContent = 'Enter the same email address on the Whop payment page.';
    });
    document.querySelector('#admin-checkout').addEventListener('submit', async event => {
      event.preventDefault();
      const button = document.querySelector('#admin-download'), status = document.querySelector('#checkout-status');
      const product = products[Number(document.querySelector('#buy-now').dataset.buy)];
      const plan = whopCheckoutLinks[product.name]?.split('/').pop();
      const password = document.querySelector('#admin-checkout-password').value;
      if (!password) { status.textContent = 'Enter your admin password.'; return; }
      button.disabled = true; status.textContent = 'Signing in and preparing your download…';
      const base = 'https://ynfjdxfvhxayqlmfxecj.supabase.co/functions/v1/framework-admin';
      try {
        const login = await fetch(base+'/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'jaymrin01@gmail.com',password})});
        const session = await login.json(); if (!login.ok || !session.token) throw new Error(session.error || 'Sign-in failed.');
        document.querySelector('#admin-checkout-password').value = '';
        const response = await fetch(base+'/admin-download',{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${session.token}`},body:JSON.stringify({plan_id:plan})});
        const data = await response.json(); if (!response.ok || !data.download_url) throw new Error(data.error || 'Download could not be prepared.');
        sessionStorage.setItem('framework-download', JSON.stringify({ url: data.download_url, email: 'jaymrin01@gmail.com', product: product.name, archived: data.archived }));
        window.location.replace('thank-you.html');
      } catch (error) { status.textContent = error.message || 'Unable to prepare your download.'; }
      finally { button.disabled = false; }
    });
  }
}

function revealElements(elements){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const items=[...elements];
  if(!('IntersectionObserver' in window)){items.forEach(item=>item.classList.add('is-visible'));return;}
  items.forEach((item,index)=>{item.classList.add('motion-reveal');if(!item.style.getPropertyValue('--reveal-delay'))item.style.setProperty('--reveal-delay',`${Math.min(index%4,3)*65}ms`);});
  if(!window.motionObserver)window.motionObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');window.motionObserver.unobserve(entry.target)}}),{threshold:.08,rootMargin:'0px 0px -30px 0px'});
  items.forEach(item=>window.motionObserver.observe(item));
}

function observeProductMotion(elements){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const cards=[...elements];
  if(!('IntersectionObserver' in window)){cards.forEach(card=>card.classList.add('is-animated'));return;}
  if(!window.productMotionObserver)window.productMotionObserver=new IntersectionObserver(entries=>entries.forEach(entry=>entry.target.classList.toggle('is-animated',entry.isIntersecting)),{rootMargin:'80px 0px 80px 0px'});
  cards.forEach(card=>window.productMotionObserver.observe(card));
}
