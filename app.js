const C = window.RAWAYI;
const MENU = [
  ["Shop All","all"],["New Arrivals","new"],
  ["Shirts","shirts",[["Linen Shirts","linen"],["Embroidered Shirts","embroidered"],["Vacation Wear Shirt","vacation"],["Stripe Shirts","stripe"],["Printed Shirts","printed"],["Sorin Shirts","sorin"]]],
  ["Pants","pants"],["Short Kurta","short-kurta"],
  ["Kurta","kurta",[["Haldi","haldi"],["Sangeet","sangeet"],["Mehandi","mehandi"]]]
];
const NAMES = {}; MENU.forEach(([n,k,s]) => { NAMES[k]=n; (s||[]).forEach(([a,b]) => NAMES[b]=a); });
const FILES = "https://rawayi.com/cdn/shop/files/";
const esc = s => String(s??"").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $ = (s,r=document) => r.querySelector(s), $$ = (s,r=document) => [...r.querySelectorAll(s)];
const q = k => new URLSearchParams(location.search).get(k);
const pic = (u,w) => /cdn\.shopify\.com|\/cdn\/shop\//.test(u) ? u+(u.includes("?")?"&":"?")+"width="+w : u;
const link = k => `collection.html?c=${k}`;
const wa = t => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`;
const range = p => p.sizes.length>1 ? `${p.sizes[0]}–${p.sizes.at(-1)}` : p.sizes[0];
const plural = (n,w) => `${n} ${w}${n===1?"":"s"}`;
const ico = {
 search:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 5 5"/></svg>',
 user:'<svg viewBox="0 0 24 24"><circle cx="12" cy="7.5" r="4"/><path d="M4 21c0-4 3-6 8-6s8 2 8 6"/></svg>',
 chat:'<svg viewBox="0 0 24 24"><path d="M3 21l1.6-5A9 9 0 1 1 8 19.4z"/><path d="M8.5 9.5c.5 3 3 5.500 6 6l1.500-2-2.500-1-1 1c-1-.5-2-1.500-2.500-2.500l1-1-1-2.500z"/></svg>',
 menu:'<svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
 down:'<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4"><path d="m2 4 4 4 4-4"/></svg>'
};
let PRODUCTS = [], STOCK = {};
const stockOf = (p,c) => Math.max(0, Number(STOCK[p.id]?.[c.name]) || 0);
const anyReady = p => p.colors.some(c => stockOf(p,c) > 0);
const inCol = (p,k) => k==="all" || (k==="new" ? p.new : p.category===k || (p.tags||[]).includes(k));

function chrome(){
  const cur = document.body.dataset.page==="collection" ? (q("c")||"all") : "";
  const a = (n,k) => `<a href="${link(k)}"${cur===k?' aria-current="page"':""}>${n}</a>`;
  $("#top").outerHTML = `<div class="bar">Wholesale orders start at ${C.minSets} sets per style</div>
  <header class="head"><div class="head-in">
   <button class="burger" aria-label="Menu" aria-expanded="false">${ico.menu}</button>
   <a class="logo" href="index.html"><img src="${FILES}Asset_4c_1.png?v=1708072491&width=400" alt="Rawayi Wholesale home" width="400" height="171"></a>
   <nav class="nav" aria-label="Main"><ul>${MENU.map(([n,k,s]) => `<li><div class="row">${a(n,k)}${s?`<button aria-label="Show ${n} menu" aria-expanded="false">${ico.down}</button>`:""}</div>${s?`<ul class="sub">${s.map(([x,y])=>`<li>${a(x,y)}</li>`).join("")}</ul>`:""}</li>`).join("")}</ul></nav>
   <div class="icons"><button class="sb" aria-label="Search" aria-expanded="false">${ico.search}</button><a class="team" href="manage.html" aria-label="Team: manage stock" title="Team: manage stock">${ico.user}</a><a href="${wa("Hi Rawayi, I have a wholesale enquiry.")}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${ico.chat}</a></div>
  </div><form class="search" action="collection.html" role="search"><input name="q" type="search" placeholder="Search by style, colour or fabric" aria-label="Search" value="${esc(q("q"))}"></form></header>`;
  const tog = (b,el) => b.addEventListener("click", () => b.setAttribute("aria-expanded", el.classList.toggle("open")));
  tog($(".burger"), $(".nav")); tog($(".sb"), $(".search"));
  $(".sb").addEventListener("click", () => $(".search").classList.contains("open") && $(".search input").focus());
  $$(".nav .row button").forEach(b => tog(b, b.closest("li")));
  $("#bottom").outerHTML = `<footer><div class="fg"><div><h3>Rawayi Wholesale</h3><p>Men's linen shirts, short kurtas and festive kurtas for retailers and boutiques across India.</p></div>
   <div><h3>Collections</h3><ul>${MENU.map(([n,k])=>`<li>${a(n,k)}</li>`).join("")}</ul></div>
   <div><h3>Contact</h3><ul><li><a href="${wa("Hi Rawayi, I have a wholesale enquiry.")}">WhatsApp +91 91067 46020</a></li><li><a href="${C.instagram}">Instagram @rawayi.india</a></li><li><a href="${C.shop}">Retail store, rawayi.com</a></li><li><a href="manage.html">Team: manage stock</a></li></ul></div></div>
   <p class="cp">© Rawayi ${new Date().getFullYear()}</p></footer>`;
}
const card = p => `<a class="card" href="product.html?p=${esc(p.id)}"><div class="ph"><img loading="lazy" src="${esc(pic(p.colors[0].image,600))}" alt="${esc(p.title)} in ${esc(p.colors[0].name)}">${anyReady(p)?'<span class="tag">Ready to dispatch</span>':""}</div><h3>${esc(p.title)}</h3><p>${esc(p.fabric)}, ${plural(p.colors.length,"colour")}</p></a>`;

function home(){
  const H = [["linen","8.png?v=1785502864","4_ca27cabe-7840-47aa-9e2f-cb3d3e34247f.png?v=1785502863","Linen shirts"],["embroidered","11.png?v=1785502864","2_d1dd04eb-219a-4c81-9ade-0c03d5da93e8.png?v=1785502863","Embroidery shirts"]];
  const T = [["short-kurta","short_kurta_banner_1024x1536_f8592ed2-500d-4850-b849-59adf2de76cb.png?v=1785661646","Short kurtas"],["embroidered","embroidered_shirts_banner_1024x1536_fe4405f5-be94-4508-8a07-c71acb8b6308.png?v=1785661743","Embroidered shirts"],["linen","ChatGPT_Image_Aug_2_2026_02_31_52_PM.png?v=1785661460","Linen shirts"]];
  const best = PRODUCTS.filter(p=>p.best).sort((a,b)=>a.best-b.best).slice(0,8);
  const ban = (id,head,text,n,cls="") => { const p = PRODUCTS.find(x=>x.id===id); if(!p) return ""; n=Math.min(n,p.colors.length);
    return `<section class="banner ${cls}"><a class="pics" style="--n:${n}" href="product.html?p=${id}" aria-label="${esc(p.title)}">${p.colors.slice(0,n).map(c=>`<img loading="lazy" src="${esc(pic(c.image,800))}" alt="${esc(p.title)} in ${esc(c.name)}">`).join("")}</a><div class="txt"><h2>${head}</h2><p>${text(p)}</p><a class="btn" href="product.html?p=${id}">View ${esc(p.title.toLowerCase())}</a></div></section>`; };
  $("#main").innerHTML = `<h1 class="skip">Rawayi Wholesale</h1>
  <section class="hero" aria-label="Featured collections"><div class="track">${H.map(([k,d,m,t],i)=>`<a href="${link(k)}"><picture><source media="(max-width:760px)" srcset="${FILES+m}&width=1100"><img src="${FILES+d}&width=2400" alt="${t}"${i?' loading="lazy"':""}></picture></a>`).join("")}</div><div class="dots">${H.map((h,i)=>`<button aria-label="Show ${h[3]}" aria-current="${!i}"></button>`).join("")}</div></section>
  <section class="sec wrap"><h2>Best sellers</h2><div class="grid">${best.map(card).join("")}</div><div class="center"><a class="btn ghost" href="${link("all")}">See all ${PRODUCTS.length} styles</a></div></section>
  <div>${ban("linen-shirt","One linen shirt, every colour your customers ask for",p=>`Our highest-selling shirt on rawayi.com. ${p.fabric}, sizes ${range(p)}, in ${p.colors.length} colours you can mix in one order.`,2)}</div>
  <section class="sec wrap"><h2>Match the mood</h2><div class="tiles">${T.map(([k,f,t])=>`<a href="${link(k)}"><img loading="lazy" src="${FILES+f}&width=900" alt="${t}"></a>`).join("")}</div></section>
  <a class="wide" href="${link("short-kurta")}"><picture><source media="(max-width:760px)" srcset="${FILES}ChatGPT_Image_Aug_2_2026_03_32_07_PM.png?v=1785665000&width=1100"><img loading="lazy" src="${FILES}ChatGPT_Image_Aug_2_2026_03_30_36_PM.png?v=1785664999&width=2400" alt="Short kurta collection"></picture></a>
  <section class="sec wrap"><h2>New arrivals</h2><div class="grid">${PRODUCTS.filter(p=>p.new).slice(0,4).map(card).join("")}</div></section>
  <div>${ban("elephant-embroidered-kurta","Embroidered kurtas for the wedding season",p=>`${p.fabric}, sizes ${range(p)}, in ${p.colors.length} colours.`,2,"red")}</div>
  <section class="sec wrap"><h2>How to order</h2><ol class="how"><li><b>Pick your colours</b>The minimum is ${C.minSets} sets per style. Each set has one piece in every size.</li><li><b>Fill the order form</b>Add your shop details at the bottom of the product page.</li><li><b>We confirm and dispatch</b>Stock that is ready ships straight away. Made-to-order sets take ${C.leadTime}.</li></ol></section>`;
  const tr = $(".track"), ds = $$(".dots button"); let i = 0;
  const go = n => { i=(n+ds.length)%ds.length; tr.scrollTo({left:i*tr.clientWidth}); };
  ds.forEach((d,n)=>d.onclick=()=>{ clearInterval(timer); go(n); });
  tr.addEventListener("scroll",()=>{ i=Math.round(tr.scrollLeft/tr.clientWidth); ds.forEach((d,n)=>d.setAttribute("aria-current",n===i)); });
  tr.style.scrollBehavior="smooth";
  const timer = matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : setInterval(()=>{ if(!$(".hero:hover,.hero:focus-within")) go(i+1); },6000);
}

function collection(){
  const k = q("c")||"all", s = (q("q")||"").trim(), words = s.toLowerCase().split(/\s+/).filter(Boolean);
  const list = PRODUCTS.filter(p => words.length ? words.every(w => [p.title,p.fabric,p.category,...(p.tags||[]),...p.colors.map(c=>c.name)].join(" ").toLowerCase().includes(w)) : inCol(p,k));
  const name = s ? `Results for “${s}”` : NAMES[k]||"Shop All"; document.title = name+" | Rawayi Wholesale";
  const fabs = [...new Set(list.map(p=>p.fabric))]; let f = "";
  $("#main").innerHTML = `<div class="wrap"><div class="chead"><h1>${esc(name)}</h1><p id="cnt" aria-live="polite"></p></div>${fabs.length>1?`<div class="chips" aria-label="Filter by fabric">${["All fabrics",...fabs].map((x,i)=>`<button data-f="${i?esc(x):""}" aria-pressed="${!i}">${esc(x)}</button>`).join("")}</div>`:""}<div id="list" style="padding-bottom:72px"></div></div>`;
  const draw = () => { const l = list.filter(p=>!f||p.fabric===f); $("#cnt").textContent = plural(l.length,"style"); $("#list").innerHTML = l.length?`<div class="grid">${l.map(card).join("")}</div>`:`<p class="empty">Nothing here yet. <a href="${link("all")}" style="text-decoration:underline">See all styles</a></p>`; };
  $$(".chips button").forEach(b=>b.onclick=()=>{ f=b.dataset.f; $$(".chips button").forEach(x=>x.setAttribute("aria-pressed",x===b)); draw(); });
  draw();
}

async function photos(handle){
  if(!handle) return [];
  try{
    const r = await fetch("https://rawayi.com/api/2026-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({query:"query($h:String!){product(handle:$h){images(first:6){nodes{url}}}}",variables:{h:handle}})});
    return (await r.json()).data.product.images.nodes.map(n=>n.url);
  }catch{ return []; }
}

function product(){
  const p = PRODUCTS.find(x=>x.id===q("p"));
  if(!p){ $("#main").innerHTML = `<p class="empty">This style is no longer listed. <a href="${link("all")}" style="text-decoration:underline">See all styles</a></p>`; return; }
  document.title = p.title+" | Rawayi Wholesale";
  const qty = p.colors.map(()=>0); let on = 0; const cache = {}, per = p.sizes.length;
  $("#main").innerHTML = `<div class="wrap"><p class="crumb"><a href="index.html">Home</a> / <a href="${link(p.category)}">${esc(NAMES[p.category]||"Shop All")}</a> / ${esc(p.title)}</p>
  <div class="pdp"><div class="gal one" aria-label="Photos"></div><div class="info"><h1>${esc(p.title)}</h1>
   <dl class="facts"><dt>Fabric</dt><dd>${esc(p.fabric)}</dd><dt>One set</dt><dd><div class="sizes">${p.sizes.map(s=>`<span>${esc(s)}</span>`).join("")}</div></dd><dt>Minimum order</dt><dd>${C.minSets} sets (${C.minSets*per} pieces)</dd><dt>Dispatch</dt><dd id="disp"></dd></dl>
   <div class="sub2"><b>${plural(p.colors.length,"colour")}</b><span>Sets</span></div>
   <ul class="cols">${p.colors.map((c,i)=>{const n=stockOf(p,c);return `<li data-i="${i}"><button class="pick" aria-label="Show ${esc(c.name)} photos"><img loading="lazy" src="${esc(pic(c.image,160))}" alt=""><span><span class="nm">${esc(c.name)}</span><span class="st ${n?"ready":""}">${n?`${plural(n,"set")} ready to dispatch`:`Dispatch in ${C.leadTime}`}</span></span></button><div class="step"><button data-d="-1" aria-label="One set less of ${esc(c.name)}">−</button><input type="number" min="0" max="999" value="0" inputmode="numeric" aria-label="Sets of ${esc(c.name)}"><button data-d="1" aria-label="One more set of ${esc(c.name)}">+</button></div></li>`}).join("")}</ul>
   <div class="sum" aria-live="polite"><p class="big" id="tot"></p><p class="note" id="note"></p><button class="btn" id="next">Continue to order form</button></div></div></div></div>
  <section class="order sec" id="order"><div class="wrap"><div class="in"><h2>Order form</h2><div id="formbox"></div></div></div></section>
  <section class="sec wrap"><h2>More from this collection</h2><div class="grid">${PRODUCTS.filter(x=>x!==p&&x.category===p.category).slice(0,4).map(card).join("")}</div></section>`;
  const state = () => { const rows = p.colors.map((c,i)=>({c,n:qty[i],s:stockOf(p,c)})).filter(r=>r.n), total = rows.reduce((a,r)=>a+r.n,0), late = rows.filter(r=>r.n>r.s); return {rows,total,late,ok:!C.requireMinimum||total>=C.minSets}; };
  const dispatchText = ({rows,late}) => !rows.length ? (anyReady(p)?`Ready stock ships now. Other sets take ${C.leadTime}`:`${C.leadTime} after order confirmation`) : !late.length ? "Ready to dispatch" : late.length===rows.length && late.every(r=>!r.s) ? `${C.leadTime} after order confirmation` : `${C.leadTime} for ${late.map(r=>`${r.c.name} (${r.n-r.s} of ${r.n} ${r.n===1?"set":"sets"})`).join(", ")}; the rest is ready`;
  const lead = () => { $("#formbox").innerHTML = `<p class="lead">Choose at least ${C.minSets} sets above, then continue. Your style, colours and sets will already be filled in.</p>`; };
  function update(){
    const s = state(); $("#disp").textContent = dispatchText(s);
    $("#tot").textContent = s.total ? `${plural(s.total,"set")}, ${s.total*per} pieces` : "No sets chosen yet";
    $("#note").textContent = !C.requireMinimum && s.total<C.minSets ? `Minimum order is ${C.minSets} sets. You can also fill the form now and confirm quantities with us later.` : s.ok ? dispatchText(s) : `Add ${plural(C.minSets-s.total,"more set")} to reach the minimum. You can mix colours.`;
    $("#next").disabled = !s.ok;
  }
  async function show(i){
    on = i; $$(".cols li").forEach((l,n)=>l.classList.toggle("on",n===i));
    const c = p.colors[i], draw = l => { const g=$(".gal"); g.className="gal"+(l.length<2?" one":""); g.innerHTML = l.map((u,n)=>`<img src="${esc(pic(u,900))}" alt="${esc(p.title)} in ${esc(c.name)}, photo ${n+1}"${n>1?' loading="lazy"':""}>`).join(""); g.scrollLeft=0; };
    draw(cache[i]||c.images||[c.image]);
    if(!cache[i]){ const l = c.images||await photos(c.handle); cache[i] = l.length?l:[c.image]; if(on===i) draw(cache[i]); }
  }
  $$(".cols li").forEach(li=>{ const i=+li.dataset.i, inp=$("input",li);
    const set = v => { const was=qty[i]; qty[i]=Math.min(999,Math.max(0,Math.floor(v)||0)); inp.value=qty[i]; if(qty[i]!==was){ if(!was) show(i); if(C.requireMinimum) lead(); } update(); };
    $(".pick",li).onclick=()=>{ show(i); if(innerWidth<=760) $(".gal").scrollIntoView(); };
    $$("[data-d]",li).forEach(b=>b.onclick=()=>set(qty[i]+ +b.dataset.d)); inp.onchange=()=>set(+inp.value); inp.onfocus=()=>inp.select(); });
  let shown = "";
  function openForm(){
    const s = state(); if(!s.ok) return;
    const some = s.total>0, later = "To be confirmed";
    const order = some ? s.rows.map(r=>`${r.c.name}: ${plural(r.n,"set")}`).join(", ") : later, sets = some ? `${plural(s.total,"set")} (${s.total*per} pieces, sizes ${range(p)})` : later, disp = dispatchText(s);
    const key = order+sets; if(key===shown && $("#formbox iframe")) return; shown = key; // keep what the buyer has already typed
    const review = some ? `<div class="review"><b>${esc(p.title)}</b>, ${esc(p.fabric)}<ul>${s.rows.map(r=>`<li>${esc(r.c.name)}: ${plural(r.n,"set")}</li>`).join("")}</ul><p>${sets}</p><p>Dispatch: ${esc(disp)}</p></div>` : "";
    if(C.form.url){
      const u = new URL(C.form.url); u.searchParams.set("usp","pp_url"); u.searchParams.set("embedded","true");
      [["product",`${p.title} (${p.fabric})`],["order",order],["sets",sets],["dispatch",disp]].forEach(([k,v])=>C.form[k]&&u.searchParams.set(C.form[k],v));
      $("#formbox").innerHTML = review+`<iframe title="Wholesale order form" loading="lazy" src="${esc(u)}"></iframe><p class="act"><a href="${esc(u).replace("&amp;embedded=true","")}" target="_blank" rel="noopener" style="text-decoration:underline">Open the form in a new tab</a></p>`;
    } else $("#formbox").innerHTML = review+`<p class="act"><a class="btn" target="_blank" rel="noopener" href="${wa(`Wholesale order\n${p.title} (${p.fabric})\n${order}\n${sets}\nDispatch: ${disp}`)}">Send this order on WhatsApp</a></p>`;
  }
  $("#next").onclick = () => { openForm(); $("#order").scrollIntoView(); };
  if(C.requireMinimum) lead(); else openForm();
  update(); show(0);
}

(async()=>{
  chrome();
  if(document.body.dataset.page==="manage") return;
  try{
    const get = f => fetch(`${f}?t=${Date.now()}`).then(r=>{ if(!r.ok) throw r; return r.json(); });
    [PRODUCTS,STOCK] = await Promise.all([get("products.json"),get("stock.json").catch(()=>({}))]);
  }catch{ $("#main").innerHTML = `<p class="empty">The catalogue didn't load. Refresh the page, or message us on <a href="${wa("Hi Rawayi, I have a wholesale enquiry.")}" style="text-decoration:underline">WhatsApp</a>.</p>`; return; }
  ({index:home,collection,product}[document.body.dataset.page])();
})();
