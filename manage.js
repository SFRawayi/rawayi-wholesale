// Team page: add stock and products. Saves to the GitHub repo using the team member's own access key.
window.manage = function(){
  const R = C.repo, API = `https://api.github.com/repos/${R.owner}/${R.name}/contents/`, KEY="wholesale-key";
  let token = ""; try{ token = localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || ""; }catch{}
  const main = $("#main"); let changes = {}, tab = "stock";
  const b64 = bytes => { let s=""; for(let i=0;i<bytes.length;i+=8192) s+=String.fromCharCode(...bytes.subarray(i,i+8192)); return btoa(s); };
  const enc = t => b64(new TextEncoder().encode(t));
  const dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,"")),c=>c.charCodeAt(0)));
  async function gh(path, opt={}){
    const r = await fetch(API+path+(opt.method?"":`?ref=${R.branch}&t=${Date.now()}`),{...opt,cache:"no-store",headers:{Authorization:`Bearer ${token}`,Accept:"application/vnd.github+json"}});
    if(!r.ok){ const e = new Error(r.status===401?"That access key is wrong or has expired. Sign out and enter a new one.":r.status===403||r.status===404?"This access key can't save to the wholesale site. Check that it has Contents: Read and write for "+R.name+".":r.status===409?"Someone else saved at the same time.":"GitHub didn't accept the save (error "+r.status+"). Try again."); e.status=r.status; throw e; }
    return r.json();
  }
  async function read(path){ const j = await gh(path); return {sha:j.sha, data:JSON.parse(dec(j.content))}; }
  // Always edits the newest copy, and retries once if a colleague saved in between.
  async function edit(path, message, fn){
    for(let n=0;;n++) try{ const {sha,data} = await read(path); fn(data); await gh(path,{method:"PUT",body:JSON.stringify({message,branch:R.branch,sha,content:enc(JSON.stringify(data,null,1))})}); return data; }
    catch(e){ if(e.status!==409||n>1) throw e; }
  }
  const say = (t,c="") => { const m=$("#msg"); if(m){ m.innerHTML = t?`<p class="msg ${c}" role="status">${esc(t)}</p>`:""; m.scrollIntoView({block:"nearest"}); } };

  function login(err){
    main.innerHTML = `<div class="mg" style="max-width:600px"><h1>Manage stock</h1><p class="lead">For the Shantivijay Fashion team. Enter your access key to add stock and products.</p><div id="msg"></div>
     <form id="lf"><label>Access key<input id="tk" type="password" autocomplete="off" required></label><label class="check"><input type="checkbox" id="rem"> Keep me signed in on this device</label><button class="btn">Sign in</button></form>
     <details style="margin-top:28px"><summary><b>How to get an access key</b></summary><ol><li>Open <a style="text-decoration:underline" target="_blank" rel="noopener" href="https://github.com/settings/personal-access-tokens/new">GitHub access tokens</a>, signed in as ${esc(R.owner)}.</li><li>Name it “Wholesale stock” and pick an expiry date.</li><li>Under Repository access choose “Only select repositories”, then ${esc(R.name)}.</li><li>Under Permissions add Contents and set it to Read and write.</li><li>Generate the token, copy it and paste it above. Treat it like a password.</li></ol></details></div>`;
    if(err) say(err,"bad");
    $("#lf").onsubmit = async e => { e.preventDefault(); token=$("#tk").value.trim(); try{ ($("#rem").checked?localStorage:sessionStorage).setItem(KEY,token); }catch{} load(); };
  }
  function signout(err){ token=""; try{ localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); }catch{} login(err); }
  async function load(){
    main.innerHTML = '<p class="loading">Loading…</p>';
    try{ const me = await fetch(`https://api.github.com/repos/${R.owner}/${R.name}`,{headers:{Authorization:`Bearer ${token}`}}); if(!me.ok) throw Error("That access key doesn't work for the wholesale site. Check it and try again."); if(!(await me.json()).permissions?.push) throw Error("This access key can only view. It needs Contents: Read and write.");
      PRODUCTS=(await read("products.json")).data; STOCK=(await read("stock.json")).data; changes={}; shell(); }
    catch(e){ signout(e.message==="Failed to fetch"?"Couldn't reach GitHub. Check your internet and sign in again.":e.message); }
  }
  function shell(){
    main.innerHTML = `<div class="mg"><div style="display:flex;justify-content:space-between;gap:16px"><h1>Manage stock</h1><button class="btn ghost" id="out">Sign out</button></div><p class="lead">Changes show on the website about a minute after you save.</p><div class="tabs" role="tablist"><button role="tab" data-t="stock" aria-selected="${tab==="stock"}">Stock</button><button role="tab" data-t="add" aria-selected="${tab==="add"}">Add a product</button></div><div id="msg"></div><div id="pane"></div></div>`;
    $("#out").onclick=()=>signout(); $$("[data-t]").forEach(b=>b.onclick=()=>{ if(Object.keys(changes).length&&b.dataset.t!==tab){ say("Save your stock changes first.","bad"); return; } tab=b.dataset.t; shell(); });
    tab==="stock"?stockPane():addPane();
  }
  function stockPane(){
    $("#pane").innerHTML = `<label>Find a style<input id="find" type="search" placeholder="Style or colour"></label><div>${PRODUCTS.map(p=>`<details data-k="${esc((p.title+" "+p.colors.map(c=>c.name).join(" ")).toLowerCase())}"><summary><b>${esc(p.title)}</b><span>${plural(p.colors.reduce((a,c)=>a+stockOf(p,c),0),"set")} ready</span></summary><p class="st">Number of complete sets (${esc(range(p))}) ready to dispatch</p><ul class="cols">${p.colors.map(c=>`<li><img loading="lazy" src="${esc(pic(c.image,160))}" alt=""><span style="flex:1"><span class="nm">${esc(c.name)}</span></span><div class="step"><button data-d="-1" aria-label="Less ${esc(c.name)}">−</button><input type="number" min="0" data-p="${esc(p.id)}" data-c="${esc(c.name)}" value="${stockOf(p,c)}" aria-label="${esc(p.title)}, ${esc(c.name)}, sets ready"><button data-d="1" aria-label="More ${esc(c.name)}">+</button></div></li>`).join("")}</ul><button class="btn ghost rm" data-p="${esc(p.id)}" style="margin-bottom:16px">Remove this style</button></details>`).join("")}</div><div class="savebar"><span id="chg">No changes yet</span><button class="btn" id="save" disabled>Save stock</button></div>`;
    $("#find").oninput=e=>{ const w=e.target.value.toLowerCase(); $$("#pane details").forEach(d=>d.hidden=!d.dataset.k.includes(w)); };
    const note = inp => { const v=Math.max(0,Math.floor(+inp.value)||0); inp.value=v; const {p,c}=inp.dataset, k=p+"|"+c; if(v===(Number(STOCK[p]?.[c])||0)) delete changes[k]; else changes[k]={p,c,v}; const n=Object.keys(changes).length; $("#chg").textContent=n?`${plural(n,"colour")} changed`:"No changes yet"; $("#save").disabled=!n; };
    $$("#pane .step").forEach(s=>{ const i=$("input",s); i.onchange=()=>note(i); $$("[data-d]",s).forEach(b=>b.onclick=()=>{ i.value=+i.value + +b.dataset.d; note(i); }); });
    $("#save").onclick=async e=>{ e.target.disabled=true; e.target.textContent="Saving…"; const list=Object.values(changes);
      try{ STOCK=await edit("stock.json",`Update stock (${list.length})`,d=>list.forEach(({p,c,v})=>{ (d[p]??={})[c]=v; })); changes={}; shell(); say("Stock saved.","ok"); }
      catch(x){ say(x.message,"bad"); e.target.disabled=false; e.target.textContent="Save stock"; } };
    $$(".rm").forEach(b=>b.onclick=async()=>{ if(b.dataset.sure!=="1"){ b.dataset.sure="1"; b.textContent="Click again to remove it from the website"; return; } b.disabled=true;
      try{ PRODUCTS=await edit("products.json","Remove "+b.dataset.p,d=>{ const i=d.findIndex(x=>x.id===b.dataset.p); if(i>=0) d.splice(i,1); }); shell(); say("Style removed.","ok"); }catch(x){ say(x.message,"bad"); b.disabled=false; } });
  }
  async function shrink(file){ const img=await createImageBitmap(file).catch(()=>{throw Error(`${file.name} isn't a photo this browser can read. Use a JPG or PNG.`)}), k=Math.min(1,1600/Math.max(img.width,img.height)), cv=document.createElement("canvas"); cv.width=img.width*k; cv.height=img.height*k; const x=cv.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,cv.width,cv.height); x.drawImage(img,0,0,cv.width,cv.height); const bl=await new Promise(r=>cv.toBlob(r,"image/jpeg",.86)); return b64(new Uint8Array(await bl.arrayBuffer())); }
  function addPane(){
    const row = () => `<div class="crow"><label>Colour<input class="cn" required placeholder="Navy Blue"></label><label>Photos<input class="cf" type="file" accept="image/*" multiple required></label><label>Sets ready<input class="cs" type="number" min="0" value="0"></label><button type="button" class="x" aria-label="Remove this colour">×</button></div>`;
    const tags = MENU.flatMap(m=>m[2]||[]);
    $("#pane").innerHTML = `<form id="af"><label>Product title<input id="t" required></label><div class="two"><label>Fabric<input id="f" required list="fl"><datalist id="fl">${[...new Set(PRODUCTS.map(p=>p.fabric))].map(x=>`<option>${esc(x)}</option>`).join("")}</datalist></label><label>Collection<select id="cat">${MENU.filter(m=>!["all","new"].includes(m[1])).map(m=>`<option value="${m[1]}">${m[0]}</option>`).join("")}</select></label><label>One set contains<select id="sz"><option value="S,M,L,XL,XXL">S to XXL (5 pieces)</option><option value="M,L,XL,XXL">M to XXL (4 pieces)</option><option value="30,32,34,36,38">Waist 30 to 38 (5 pieces)</option></select></label></div>
     <p style="font-weight:500">Also show in</p><div style="display:flex;flex-wrap:wrap;gap:0 22px">${tags.map(([n,k])=>`<label class="check"><input type="checkbox" class="tg" value="${k}">${n}</label>`).join("")}<label class="check"><input type="checkbox" id="nw" checked>New Arrivals</label><label class="check"><input type="checkbox" id="bs">Best sellers on the homepage</label></div>
     <div id="rows">${row()}</div><button type="button" class="btn ghost" id="more">Add another colour</button><div class="savebar"><span></span><button class="btn" id="pub">Add product</button></div></form>`;
    $("#more").onclick=()=>$("#rows").insertAdjacentHTML("beforeend",row());
    $("#rows").onclick=e=>{ if(e.target.classList.contains("x")&&$$(".crow").length>1) e.target.closest(".crow").remove(); };
    $("#af").onsubmit=async e=>{ e.preventDefault(); const b=$("#pub"); b.disabled=true;
      try{
        const title=$("#t").value.trim(); let id=title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"style"; if(PRODUCTS.some(p=>p.id===id)) id+="-"+Date.now().toString(36);
        const colors=[], st={}, rows=$$(".crow"), names=rows.map(r=>$(".cn",r).value.trim().toLowerCase());
        if(new Set(names).size!==names.length) throw Error("Two colours have the same name. Give each colour its own name.");
        for(const [n,r] of rows.entries()){ const name=$(".cn",r).value.trim(), images=[]; let m=0;
          for(const f of $(".cf",r).files){ b.textContent=`Uploading ${name}, photo ${m+1}…`; const path=`photos/${id}-${n+1}-${++m}-${Date.now().toString(36)}.jpg`; await gh(path,{method:"PUT",body:JSON.stringify({message:`Photo for ${title}`,branch:R.branch,content:await shrink(f)})}); images.push(path); }
          colors.push({name,image:images[0],images}); st[name]=+$(".cs",r).value||0; }
        b.textContent="Saving…";
        const item={id,title,category:$("#cat").value,tags:$$(".tg:checked").map(x=>x.value),fabric:$("#f").value.trim(),sizes:$("#sz").value.split(","),best:$("#bs").checked?.5:0,new:$("#nw").checked,colors};
        STOCK=await edit("stock.json","Stock for "+title,d=>{ d[id]=st; });
        PRODUCTS=await edit("products.json","Add "+title,d=>{ d.unshift(item); });
        shell(); say(title+" added.","ok");
      }catch(x){ say(x.message,"bad"); b.disabled=false; b.textContent="Add product"; } };
  }
  token ? load() : login();
};
window.manage();
