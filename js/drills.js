// Drill player: tap, predict and trace rounds, 5 per session.
(function(){
  B.nav("drills.html");
  const D = window.DRILLS, C = window.PHOTO_CREDITS;
  const app = document.getElementById("app");
  const SESS = [
    {n:1, name:"Session 1", sub:"Warm-up: find where energy sits and goes", img:"dam"},
    {n:2, name:"Session 2", sub:"Follow energy as it changes form", img:"car"},
    {n:3, name:"Session 3", sub:"Stages, loops and stores", img:"power"},
    {n:4, name:"Session 4", sub:"Harder: predict and trace whole systems", img:"grid"}
  ];
  const roundsOf = s => D.slice((s-1)*5, s*5);
  const params = new URLSearchParams(location.search);
  let session = +params.get("s") || 0;
  let idx = 0, results = [], state = null;

  const creditHtml = r => {
    if(r.kind !== "photo") return '<span class="credit">Illustration</span>';
    const c = C[r.img];
    return '<span class="credit">Photo: <a href="'+c.page+'" target="_blank" rel="noopener">'+B.esc(c.author)+'</a>, '+(c.licenceUrl?'<a href="'+c.licenceUrl+'" target="_blank" rel="noopener">'+c.licence+'</a>':c.licence)+'</span>';
  };
  const typeLabel = t => t==="trace" ? "Tap in order" : t==="predict" ? "Predict" : "Tap the picture";

  function menu(){
    const p = B.load();
    app.innerHTML = '<p class="eyebrow">Drills</p><h1>Work it out from the picture</h1><p class="muted">Twenty rounds in four short sessions. Look closely, then tap.</p><div class="sessions">' +
      SESS.map(s=>{
        const rs = roundsOf(s.n);
        const done = rs.filter(r=>p.drills[r.id]).length;
        const first = rs.filter(r=>p.drills[r.id] && p.drills[r.id].first).length;
        return '<a class="sess" href="drills.html?s='+s.n+'"><img src="img/'+s.img+'.webp" alt=""><div><h3>'+s.name+'</h3><div class="small muted">'+s.sub+'</div><div class="small" style="margin-top:4px">'+(done? '<b>'+done+'/5</b> played · <b>'+first+'</b> right first time' : '5 rounds · not played yet')+'</div></div></a>';
      }).join("") + '</div>' +
      '<details class="fold" style="margin-top:16px"><summary>How the drills work</summary><div class="body small"><p>Each round shows a picture and a question. Tap the picture to answer. In "tap in order" rounds, tap each stop along the route in turn.</p><p>You get feedback straight away, with a one-line explanation. Your first try counts, and you can replay any session.</p><p>Pictures marked "Photo" are real photographs. The others are illustrations.</p></div></details>';
  }

  function start(s){
    session = s; idx = 0; results = [];
    round();
  }

  function round(){
    const rs = roundsOf(session);
    if(idx >= rs.length) return summary();
    const r = rs[idx];
    state = { r, tries:0, step:0, done:false, firstOk:null };
    const dots = rs.map((_,i)=>'<i class="'+(i<results.length ? (results[i]?'ok':'no') : i===idx?'cur':'')+'"></i>').join("");
    app.innerHTML = '<div class="dtop"><a href="drills.html" class="small">‹ Sessions</a><div class="dots" aria-label="Round '+(idx+1)+' of 5">'+dots+'</div><span class="small muted">'+SESS[session-1].name+'</span></div>' +
      '<div class="drillq"><div style="display:flex;gap:6px;flex-wrap:wrap"><span class="pill blue">'+typeLabel(r.type)+'</span><span class="pill">Level '+r.level+'</span>'+(r.type==="trace"?'<span class="pill" id="stepc">Stop 1 of '+r.steps.length+'</span>':'')+'</div>' +
      '<div class="dq">'+B.esc(r.q)+'</div></div>' +
      '<div class="card scenecard"><div class="zoomwrap" id="zoomwrap"><div style="position:relative"><div class="stage" id="stage"><img src="img/'+r.img+'.webp" alt="Picture for this round" id="pic" draggable="false"><svg class="ov" id="ov" viewBox="0 0 100 100" preserveAspectRatio="none"></svg></div><div style="position:absolute;right:8px;bottom:8px;pointer-events:none">'+creditHtml(r)+'</div></div></div>' +
      '<div class="scenebar"><span class="small muted" id="zoomhint">Tap the picture to answer</span><button type="button" class="zoombtn" id="zoomb" aria-pressed="false">Look closer</button></div></div>' +
      '<div class="drillbelow"><div id="stops"></div><div id="fb"></div><div id="next" style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"></div><div class="tip" id="tip" style="margin-top:10px"></div></div>';
    const stage = document.getElementById("stage");
    stage.addEventListener("click", onTap);
    const zb = document.getElementById("zoomb"), zw = document.getElementById("zoomwrap");
    zb.onclick = () => {
      const on = zw.classList.toggle("zoomed");
      zb.setAttribute("aria-pressed", on ? "true" : "false");
      zb.textContent = on ? "Fit picture" : "Look closer";
      document.getElementById("zoomhint").textContent = on ? "Drag to move · tap to answer" : "Tap the picture to answer";
      if(on){ zw.scrollLeft = (zw.scrollWidth - zw.clientWidth)/2; }
    };
    let sx=0, sy=0, moved=false;
    stage.addEventListener("pointerdown", e => { sx=e.clientX; sy=e.clientY; moved=false; });
    stage.addEventListener("pointermove", e => { if(Math.hypot(e.clientX-sx, e.clientY-sy) > 10) moved=true; });
    stage.addEventListener("click", e => { if(moved){ e.stopImmediatePropagation(); moved=false; } }, true);
    paintStops();
    if(r.type==="trace"){ drawSteps(); paintStops(); }
  }

  function pct(e, stage){
    const b = stage.getBoundingClientRect();
    return { x:(e.clientX-b.left)/b.width*100, y:(e.clientY-b.top)/b.height*100 };
  }
  const inside1 = (p,z) => {
    if(!z.poly) return p.x>=z.x && p.x<=z.x+z.w && p.y>=z.y && p.y<=z.y+z.h;
    let hit=false;
    for(let i=0,j=z.poly.length-1;i<z.poly.length;j=i++){
      const a=z.poly[i], b=z.poly[j];
      if(((a[1]>p.y)!==(b[1]>p.y)) && (p.x < (b[0]-a[0])*(p.y-a[1])/(b[1]-a[1])+a[0])) hit=!hit;
    }
    return hit;
  };
  const inside = (p,z) => inside1(p,z) || (z.also||[]).some(a=>inside1(p,a));
  function mark(p, ok){
    const m = document.createElement("div"); m.className = "tapmark " + (ok?"good":"bad");
    m.style.left = p.x+"%"; m.style.top = p.y+"%"; document.getElementById("stage").appendChild(m);
  }
  function zoneBox(z){
    if(z.poly){
      const el=document.createElementNS("http://www.w3.org/2000/svg","polygon");
      el.setAttribute("points",z.poly.map(p=>p.join(",")).join(" "));
      el.setAttribute("fill","rgba(31,157,85,.16)");
      el.setAttribute("stroke","#1f9d55");
      el.setAttribute("stroke-width","3");
      el.setAttribute("vector-effect","non-scaling-stroke");
      document.getElementById("ov").appendChild(el);
      return;
    }
    const d = document.createElement("div");
    d.style.cssText = "position:absolute;left:"+z.x+"%;top:"+z.y+"%;width:"+z.w+"%;height:"+z.h+"%;border:3px solid #1f9d55;border-radius:12px;pointer-events:none;box-shadow:0 0 0 2px rgba(255,255,255,.8)";
    document.getElementById("stage").appendChild(d);
  }
  function drawSteps(){
    const st = document.getElementById("stage");
    st.querySelectorAll(".stepdot").forEach(e=>e.remove());
    state.r.steps.forEach((s,i)=>{
      if(i >= state.step) return;
      const d = document.createElement("div"); d.className="stepdot";
      d.style.cssText="position:absolute;left:"+(s.x+s.w/2)+"%;top:"+(s.y+s.h/2)+"%;transform:translate(-50%,-50%);width:30px;height:30px;border-radius:50%;background:#1f9d55;color:#fff;font-weight:800;display:grid;place-items:center;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3);pointer-events:none";
      d.textContent = i+1; st.appendChild(d);
    });
    const ov = document.getElementById("ov");
    let lines = "";
    for(let i=1;i<state.step;i++){ const a=state.r.steps[i-1], b=state.r.steps[i];
      lines += '<line x1="'+(a.x+a.w/2)+'" y1="'+(a.y+a.h/2)+'" x2="'+(b.x+b.w/2)+'" y2="'+(b.y+b.h/2)+'" stroke="#1f9d55" stroke-linecap="round" style="stroke-width:4"/>'; }
    ov.innerHTML = lines;
  }

  function paintStops(){
    const box = document.getElementById("stops");
    const tip = document.getElementById("tip");
    if(!box || !state) return;
    const r = state.r;
    if(r.type === "trace"){
      box.innerHTML = '<div class="stops" aria-label="Stops on the route">' + r.steps.map((st,i)=>{
        const done = i < state.step;
        const cur = i === state.step && !state.done;
        const label = done ? (i+1)+' · '+B.esc(st.label) : String(i+1);
        return '<span class="'+(done?"done":cur?"cur":"")+'">'+label+'</span>';
      }).join("") + '</div>';
    } else box.innerHTML = "";
    if(tip){
      if(state.done) tip.innerHTML = "";
      else if(r.type === "trace") tip.innerHTML = "<b>Tap in order.</b> Each stop you find is named here, and a line joins the stops on the picture.";
      else if(r.type === "predict") tip.innerHTML = "<b>Predict.</b> Use what the picture shows now to work out what happens next, then tap that spot.";
      else tip.innerHTML = "<b>Look closely.</b> The answer is somewhere in the picture. Tap it. Use Look closer if a detail is small.";
      tip.hidden = !!state.done;
    }
    paintSession();
  }
  function paintSession(){
    let box = document.getElementById("sessstrip");
    if(!box){
      const host = document.querySelector(".drillbelow");
      if(!host) return;
      box = document.createElement("div");
      box.id = "sessstrip";
      host.appendChild(box);
    }
    const rs = roundsOf(session);
    box.innerHTML = '<div class="sessstrip"><div class="sh"><b>'+SESS[session-1].name+'</b><span>'+SESS[session-1].sub+'</span></div><div class="sr">' +
      rs.map((rr,i)=>{
        const cls = i<results.length ? (results[i]?"ok":"no") : i===idx ? "cur" : "";
        const mark = i<results.length ? (results[i]?"✓":"✗") : String(i+1);
        return '<div class="sc '+cls+'"><img src="img/'+rr.img+'.webp" alt=""><span>'+mark+'</span></div>';
      }).join("") + '</div></div>';
  }
  function feedback(ok, title, text){
    document.getElementById("fb").innerHTML = '<div class="panel '+(ok?"good":"bad")+'" role="status"><b class="k">'+title+'</b>'+B.esc(text)+'</div>';
  }
  function record(ok){
    if(state.firstOk===null) state.firstOk = ok;
  }
  function finishRound(){
    state.done = true; paintStops();
    const r = state.r;
    results.push(state.firstOk);
    B.update(p=>{
      const prev = p.drills[r.id];
      p.drills[r.id] = { first: prev ? (prev.first || state.firstOk) : state.firstOk, last: true, plays: (prev?prev.plays:0)+1 };
    });
    const nx = document.getElementById("next");
    nx.innerHTML = '<button class="btn" id="nxb">'+(idx===4?"See session results":"Next round")+' ›</button>';
    document.getElementById("nxb").onclick = ()=>{ idx++; round(); window.scrollTo({top:0}); };
  }

  function onTap(e){
    if(state.done) return;
    const r = state.r;
    const p = pct(e, document.getElementById("stage"));
    if(r.type === "trace"){
      const want = r.steps[state.step];
      if(inside(p, want)){
        state.step++; drawSteps();
        const sc = document.getElementById("stepc");
        if(state.step === r.steps.length){
          record(true);
          if(sc) sc.textContent = "All "+r.steps.length+" stops";
          feedback(state.firstOk, state.firstOk ? "Right, in order" : "Completed", r.why);
          finishRound();
        } else {
          if(sc) sc.textContent = "Stop "+(state.step+1)+" of "+r.steps.length;
          document.getElementById("fb").innerHTML = '<div class="panel" role="status">Stop '+state.step+' found. Now tap stop '+(state.step+1)+'.</div>';
        }
        return;
      }
      record(false); mark(p,false);
      const later = r.steps.findIndex((s,i)=> i>state.step && inside(p,s));
      const earlier = r.steps.findIndex((s,i)=> i<state.step && inside(p,s));
      let msg = "That's not the next stop. Look for where the energy goes straight after stop "+state.step+".";
      if(state.step===0) msg = "That's not the starting point. Read the question again and find where the route begins.";
      if(later>=0) msg = "That's a stop on the route, but not the next one. Find what comes straight after stop "+state.step+".";
      if(earlier>=0) msg = "You've already passed that stop. Find what comes next.";
      feedback(false, "Not yet", msg);
      return;
    }
    const hit = r.zones.some(z=>inside(p,z));
    mark(p, hit);
    if(hit){
      record(true);
      r.zones.forEach(z=>zoneBox(z));
      feedback(state.firstOk, state.firstOk ? "Right" : "Right this time", r.why);
      finishRound();
    } else {
      record(false);
      feedback(false, "Not quite", (r.miss || "Look again.") + " Try once more.");
    }
  }

  function summary(){
    const right = results.filter(Boolean).length;
    const rs = roundsOf(session);
    app.innerHTML = '<p class="eyebrow">'+SESS[session-1].name+' done</p><h1>'+right+' of 5 right first time</h1>' +
      '<div class="grid5" style="margin:14px 0">'+rs.map((r,i)=>'<div class="cell '+(results[i]?"ok":"no")+'"><img src="img/'+r.img+'.webp" alt=""><span class="n">'+(i+1)+'</span><span class="s">'+(results[i]?"✓":"✗")+'</span></div>').join("")+'</div>' +
      '<p class="muted">'+(right===5?"Clean sweep. ":right>=3?"Good work. ":"Worth another look. ")+'Replay to lock it in, or move on.</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
      (session<4?'<a class="btn" href="drills.html?s='+(session+1)+'">Session '+(session+1)+' ›</a>':'<a class="btn" href="progress.html">See progress ›</a>') +
      '<a class="btn sec" href="#" id="replay">Replay</a><a class="btn ghost" href="drills.html">All sessions</a></div>' +
      '<details class="fold" style="margin-top:16px"><summary>Why each answer was right</summary><div class="body small">'+rs.map((r,i)=>'<p><b>'+(i+1)+'.</b> '+B.esc(r.why)+'</p>').join("")+'</div></details>';
    document.getElementById("replay").onclick = e=>{ e.preventDefault(); start(session); window.scrollTo({top:0}); };
  }

  if(session>=1 && session<=4) start(session); else menu();
})();
