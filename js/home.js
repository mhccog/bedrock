// Home: picture tiles with live progress.
(function(){
  B.nav("index.html");
  const p = B.load();
  const D = window.DRILLS;
  const played = D.filter(r => p.drills[r.id]).length;
  const first = D.filter(r => p.drills[r.id] && p.drills[r.id].first).length;
  document.getElementById("bDrills").textContent = played ? played + "/20 played" : "20 rounds";

  // mini map: a small cross-section of the domains stack, down to bedrock
  const mini = (ids, cls) => '<div class="band '+cls+'">' + ids.map(id => '<span class="mi">'+PICO.svg(id)+'</span>').join("") + '</div>';
  document.getElementById("miniMap").outerHTML = '<div class="minigeo" id="miniMap" aria-hidden="true">' +
    '<svg class="ml" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 20 V86" stroke="#e08a00" stroke-width="1.2" stroke-dasharray="2 2" fill="none" opacity=".9"/><path d="M50 36 H22 V44 M50 52 H78 V60 M50 70 H30 V78" stroke="#e08a00" stroke-width="1.2" fill="none" opacity=".85"/></svg>' +
    '<div class="band sky" style="top:0;height:34%;background:linear-gradient(#dff1fb 0 62%, #8fbf6a 62% 74%, #c9a27a 74%)"></div>' +
    '<div class="band" style="top:34%;height:24%;background:#a67b55"></div>' +
    '<div class="band" style="top:58%;height:22%;background:#7d726a"></div>' +
    '<div class="band" style="top:80%;height:20%;background:linear-gradient(#4d5562,#2b313b)"></div>' +
    '<div class="band" style="top:2%;height:30%">' + ["money","law","mind"].map(id=>'<span class="mi">'+PICO.svg(id)+'</span>').join("") + '</div>' +
    '<div class="band" style="top:35%;height:22%">' + ["tech","internet","infra"].map(id=>'<span class="mi">'+PICO.svg(id)+'</span>').join("") + '</div>' +
    '<div class="band" style="top:58%;height:21%">' + ["physics","life","earth"].map(id=>'<span class="mi">'+PICO.svg(id)+'</span>').join("") + '</div>' +
    '<div class="band" style="top:80%;height:19%">' + ["systems","energy","matter","trust"].map(id=>'<span class="mi" style="width:20px;height:20px">'+PICO.svg(id)+'</span>').join("") + '</div>' +
    '</div>';

  // mini progress ring
  const total = 20 + 14;
  const secs = p.lesson.sections.length;
  const done = played + Math.min(secs, 14);
  const pct = Math.round(done / total * 100);
  const R = 34, C = 2*Math.PI*R;
  document.getElementById("miniProg").innerHTML = '<div style="display:grid;place-items:center"><svg viewBox="0 0 84 84" style="width:96px;height:96px"><circle cx="42" cy="42" r="'+R+'" fill="none" stroke="#ececf0" stroke-width="9"/><circle cx="42" cy="42" r="'+R+'" fill="none" stroke="#1f9d55" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+C+'" stroke-dashoffset="'+(C*(1-pct/100))+'" transform="rotate(-90 42 42)"/><text x="42" y="47" text-anchor="middle" font-size="18" font-weight="800" fill="#1d1d1f">'+pct+'%</text></svg></div>';

  // continue card
  const c = document.getElementById("cont");
  let nextS = 1; for(let s=1;s<=4;s++){ const rs = D.slice((s-1)*5, s*5); if(rs.some(r=>!p.drills[r.id])){ nextS = s; break; } if(s===4) nextS = 4; }
  if(!played && !secs){
    c.innerHTML = '<b>New here?</b><p class="muted small">Start with the 60-second version of Energy, then try Session 1 of the drills.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn" href="energy.html#quick">Start Energy ›</a><a class="btn sec" href="drills.html?s=1">Drill Session 1</a></div>';
  } else {
    c.innerHTML = '<b>Pick up where you left off</b><p class="muted small">'+played+' of 20 drill rounds played · '+first+' right first time · '+Math.min(secs,14)+' of 14 lesson parts seen.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn" href="drills.html?s='+nextS+'">Drill Session '+nextS+' ›</a><a class="btn sec" href="energy.html">Energy lesson</a></div>';
  }
})();
