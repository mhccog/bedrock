// Interactive domains map and curriculum.
(function(){
  B.nav("map.html");
  const M = window.MAP, CU = window.CURRICULUM;
  const stack = document.getElementById("stack");
  const detail = document.getElementById("detail");
  const F = Object.fromEntries(M.foundations.map(f=>[f.id,f]));
  const DM = Object.fromEntries(M.domains.map(d=>[d.id,d]));
  let sel = null; // {type, id}

  const icon = id => (window.PICO ? PICO.svg(id) : "");
  function nodeBtn(t, o){
    const sub = o.link ? '<small>→ '+B.esc(o.link.name)+'</small>' : (o.sub ? '<small>'+B.esc(o.sub)+'</small>' : (t==="f" ? '<small>'+o.count+' of 13</small>' : ''));
    return '<button class="node'+(o.link?" link":"")+'" data-t="'+t+'" data-id="'+o.id+'" aria-label="'+B.esc(o.name)+'">' +
      '<span class="pic">'+icon(o.id)+'</span><span class="nm">'+B.esc(o.name)+'</span>'+sub+'</button>';
  }
  function render(){
    let h = '<svg class="links" id="links" aria-hidden="true"></svg>';
    for(const L of M.layers){
      const ds = M.domains.filter(d=>d.layer===L.id);
      h += '<div class="layer '+L.cls+'"><div class="lh"><b>'+L.name+'</b><span class="small">'+ds.length+' domains</span></div><div class="nodes n'+ds.length+'">' +
        ds.map(d=>nodeBtn("d", d)).join("") + '</div></div>';
    }
    h += '<div class="layer found"><div class="lh"><b>Bedrock · the 8 foundations</b><span class="small">ranked by reach</span></div><div class="nodes n4">' +
      M.foundations.map(f=>nodeBtn("f", f)).join("") + '</div><div class="bedtag">Everything above rests on these</div></div>';
    stack.innerHTML = h;
    stack.querySelectorAll(".node").forEach(b => b.onclick = () => select(b.dataset.t, b.dataset.id));
    paint();
  }
  function drawLinks(){
    const svg = document.getElementById("links");
    if(!svg) return;
    const box = stack.getBoundingClientRect();
    svg.setAttribute("viewBox", "0 0 "+box.width+" "+box.height);
    svg.setAttribute("width", box.width); svg.setAttribute("height", box.height);
    if(!sel){ svg.innerHTML = ""; return; }
    const pic = el => { const r = el.querySelector(".pic").getBoundingClientRect(); return {x:r.left+r.width/2-box.left, y:r.top+r.height/2-box.top, r:r.width/2}; };
    const from = stack.querySelector('.node[data-t="'+sel.type+'"][data-id="'+sel.id+'"]');
    if(!from) return;
    const a = pic(from);
    let out = "";
    stack.querySelectorAll(".node.rel").forEach(el=>{
      const b = pic(el);
      const down = b.y > a.y;
      const y1 = a.y + (down ? a.r : -a.r), y2 = b.y + (down ? -b.r : b.r);
      const my = (y1+y2)/2;
      out += '<path d="M'+a.x.toFixed(1)+' '+y1.toFixed(1)+' C'+a.x.toFixed(1)+' '+my.toFixed(1)+', '+b.x.toFixed(1)+' '+my.toFixed(1)+', '+b.x.toFixed(1)+' '+y2.toFixed(1)+'" />';
      out += '<circle cx="'+b.x.toFixed(1)+'" cy="'+y2.toFixed(1)+'" r="3.5" />';
    });
    svg.innerHTML = out;
  }
  function paint(){
    stack.querySelectorAll(".node").forEach(b => {
      b.classList.remove("on","rel","dim");
      if(!sel) return;
      const t = b.dataset.t, id = b.dataset.id;
      if(t===sel.type && id===sel.id){ b.classList.add("on"); return; }
      let rel = false;
      if(sel.type==="d" && t==="f") rel = DM[sel.id].rests.includes(id);
      if(sel.type==="f" && t==="d") rel = DM[id].rests.includes(sel.id);
      b.classList.add(rel ? "rel" : "dim");
    });
    stack.classList.toggle("picked", !!sel);
    drawLinks();
  }
  const modLink = n => {
    const m = CU.find(x=>x.n===n); if(!m) return "";
    return m.written ? '<a class="btn" href="energy.html">Open Module '+m.id+' · Energy ›</a>' : '<a class="btn sec" href="#m'+m.id+'">Module '+m.id+' · '+B.esc(m.title.split(":")[0])+' ›</a>';
  };
  function select(t, id, scroll=true){
    sel = {type:t, id}; paint();
    B.update(p => { const k = t+":"+id; if(!p.map.seen.includes(k)) p.map.seen.push(k); });
    if(t==="d"){
      const d = DM[id];
      detail.innerHTML = '<p class="eyebrow">Domain · '+M.layers.find(l=>l.id===d.layer).name+'</p><h3 class="dh">'+icon(d.id)+d.name+'</h3>' +
        '<p><b>Get this first:</b> '+d.idea+'</p>' +
        '<p class="small muted" style="margin-bottom:4px">Rests on '+d.rests.length+' foundations (outlined in amber):</p><div class="chips" style="margin-top:0">'+d.rests.map(f=>'<button class="chip" data-t="f" data-id="'+f+'">'+'<span class="ci">'+icon(f)+'</span>'+F[f].name+'</button>').join("")+'</div>' +
        (d.link ? '<p style="margin-top:12px">Goes deeper on <a href="'+d.link.url+'" target="_blank" rel="noopener">'+d.link.name+'</a>: '+d.link.note+'.</p>' : '') +
        '<div style="margin-top:12px">'+modLink(d.module)+'</div>';
    } else {
      const f = F[id];
      const ds = M.domains.filter(d=>d.rests.includes(id));
      detail.innerHTML = '<p class="eyebrow">Foundation · rank '+f.rank+'</p><h3 class="dh">'+icon(f.id)+f.name+'</h3><p>'+f.meaning+'</p>' +
        '<div class="bar"><span>'+ds.length+' of 13 domains lean on it in a big way</span><div class="track"><div class="fill" style="width:'+(ds.length/13*100)+'%"></div></div></div>' +
        '<p class="small muted" style="margin-top:10px">Domains that rest on it (outlined in amber):</p><div class="chips" style="margin-top:0">'+ds.map(d=>'<button class="chip" data-t="d" data-id="'+d.id+'"><span class="ci">'+icon(d.id)+'</span>'+d.name+'</button>').join("")+'</div>' +
        '<div style="margin-top:12px">'+modLink(f.module)+'</div>';
    }
    detail.hidden = false;
    detail.querySelectorAll(".chip").forEach(c => c.onclick = () => select(c.dataset.t, c.dataset.id));
    if(scroll) detail.scrollIntoView({behavior:"smooth", block:"nearest"});
  }
  render();
  window.addEventListener("resize", drawLinks);
  detail.innerHTML = '<p class="muted" style="margin:0">Tap any domain or foundation to light up what it connects to.</p>';

  // curriculum
  const mods = document.getElementById("mods");
  const layerNames = {};
  let html = "", lastLayer = "";
  for(const m of CU){
    if(m.layer !== lastLayer){ if(lastLayer) html += '</div>'; html += '<div class="layerhead eyebrow">Layer '+m.layer+'</div><div class="mods">'; lastLayer = m.layer; }
    const p = B.load();
    const MODICON = {"01":"energy","02":"matter","03":"numbers","04":"systems","05":"information","06":"life","07":"earth","08":"infra","09":"tech","10":"internet","11":"money","12":"econ","13":"business","14":"law","15":"mind"};
    html += '<details class="mod'+(m.written?" written":"")+'" id="m'+m.id+'"><summary><span class="num mpic">'+icon(MODICON[m.id])+'<i>'+m.id+'</i></span><span class="mt"><b>'+B.esc(m.title)+'</b><span>'+(m.written?"Written · open the lesson":"Not written yet")+'</span></span>'+(m.written?'<span class="pill green">Ready</span>':'<span class="pill amber">Soon</span>')+'</summary><div class="body">' +
      (m.written ? '<div class="stage" style="margin-bottom:10px"><img src="img/dam.webp" alt="Illustration of a hydroelectric dam in cutaway" loading="lazy"></div>' : '<div class="modpic"><span class="pic">'+icon(MODICON[m.id])+'</span><span class="pill amber">Not written yet</span></div>') +
      '<p><b>Goal:</b> '+B.esc(m.goal||"")+'</p>' +
      (m.say ? '<div class="say"><div class="h">Say it in one line</div><p>'+B.esc(m.say)+'</p></div>' : '') +
      '<p class="small" style="margin-bottom:0"><b>Sources</b></p><ul class="small">'+m.sources.map(s=>'<li>'+B.inline(s)+'</li>').join("")+'</ul>' +
      (m.link ? '<p class="small">Goes deeper on <a href="'+m.link.url+'" target="_blank" rel="noopener">'+m.link.name+'</a>: '+m.link.note+'.</p>' : '') +
      '<p class="small"><b>🎬 Watch:</b> '+B.inline(m.watch||"")+'</p>' +
      '<p class="small"><b>🕹️ Explore:</b> '+B.inline(m.explore||"")+'</p>' +
      (m.written ? '<a class="btn" href="energy.html">Open the Energy lesson ›</a>' : '') +
      '</div></details>';
  }
  html += '</div>';
  mods.innerHTML = html;
  mods.querySelectorAll("details.mod").forEach(d => d.addEventListener("toggle", () => {
    if(d.open){ const n = +d.id.slice(1); B.update(p => { if(!p.modules.includes(n)) p.modules.push(n); }); }
  }));
  if(location.hash.startsWith("#m")){ const d = document.querySelector(location.hash); if(d && d.tagName==="DETAILS"){ d.open = true; setTimeout(()=>d.scrollIntoView(), 50); } }
  const q = new URLSearchParams(location.search);
  if(q.get("d") && DM[q.get("d")]) select("d", q.get("d"), false);
  if(q.get("f") && F[q.get("f")]) select("f", q.get("f"), false);
})();
