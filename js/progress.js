// Progress view.
(function(){
  B.nav("progress.html");
  const p = B.load(), D = window.DRILLS, CU = window.CURRICULUM;
  const ring = (pct, color) => { const R=34, C=2*Math.PI*R; return '<svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="'+R+'" fill="none" stroke="#ececf0" stroke-width="9"/><circle cx="42" cy="42" r="'+R+'" fill="none" stroke="'+color+'" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+C+'" stroke-dashoffset="'+(C*(1-pct/100))+'" transform="rotate(-90 42 42)"/><text x="42" y="47" text-anchor="middle" font-size="17" font-weight="800" fill="#1d1d1f">'+Math.round(pct)+'%</text></svg>'; };
  const played = D.filter(r=>p.drills[r.id]).length;
  const first = D.filter(r=>p.drills[r.id] && p.drills[r.id].first).length;
  const SECS = [["quick","60 seconds"],["what","What it is"],["forms","Forms"],["rule1","Rule 1"],["rule2","Rule 2"],["power","Power"],["loops","Loops"],["scale","Scale"],["background","Background"],["context","Context"],["words","Words"],["quiz","Quiz"],["review","Review"],["watch","Watch"]];
  const seen = SECS.filter(s=>p.lesson.sections.includes(s[0])).length;
  const quizVals = Object.values(p.lesson.quiz||{});
  const quizGot = quizVals.filter(v=>v==="got").length;
  const written = CU.filter(m=>m.written).length;
  document.getElementById("rings").innerHTML =
    '<div class="ring">'+ring(played/20*100, "#0071e3")+'<b>Drills</b><span>'+played+'/20 played<br>'+first+' right first time</span></div>' +
    '<div class="ring">'+ring(seen/SECS.length*100, "#1f9d55")+'<b>Energy lesson</b><span>'+seen+'/'+SECS.length+' parts seen</span></div>' +
    '<div class="ring">'+ring(written/CU.length*100, "#b26a00")+'<b>Curriculum</b><span>'+written+'/'+CU.length+' modules written</span></div>';

  let g = "";
  for(let s=1;s<=4;s++){
    g += '<div class="small muted" style="margin:10px 0 6px">Session '+s+'</div><div class="grid5">' + D.slice((s-1)*5, s*5).map((r,i) => {
      const d = p.drills[r.id];
      const cls = !d ? "" : d.first ? "ok" : "no";
      return '<a class="cell '+cls+'" href="drills.html?s='+s+'" aria-label="Round '+((s-1)*5+i+1)+'"><img src="img/'+r.img+'.webp" alt="" loading="lazy"><span class="n">'+((s-1)*5+i+1)+'</span>'+(d?'<span class="s">'+(d.first?"✓":"✗")+'</span>':'')+'</a>';
    }).join("") + '</div>';
  }
  document.getElementById("drillGrid").innerHTML = g;

  const explored = Object.keys(p.lesson.explored||{}).length;
  const checks = Object.values(p.lesson.checks||{}).filter(Boolean).length;
  document.getElementById("lessonProg").innerHTML =
    '<div style="display:flex;flex-wrap:wrap;gap:6px">' + SECS.map(s=>'<span class="pill '+(p.lesson.sections.includes(s[0])?"green":"")+'">'+(p.lesson.sections.includes(s[0])?"✓ ":"")+s[1]+'</span>').join("") + '</div>' +
    '<div class="bars" style="margin-top:12px"><div class="bar"><span>Self-quiz marked “got it”</span><span>'+quizGot+' / 6</span><div class="track"><div class="fill" style="width:'+(quizGot/6*100)+'%"></div></div></div>' +
    '<div class="bar"><span>Hands-on taps and reveals tried</span><span>'+explored+'</span><div class="track"><div class="fill" style="width:'+Math.min(100, explored/20*100)+'%"></div></div></div>' +
    '<div class="bar"><span>Spaced review ticked</span><span>'+checks+' / 4</span><div class="track"><div class="fill" style="width:'+(checks/4*100)+'%"></div></div></div></div>' +
    '<div style="margin-top:12px"><a class="btn sec" href="energy.html">Open the lesson ›</a></div>';

  const opened = p.modules||[];
  document.getElementById("currProg").innerHTML = '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px">' + CU.map(m =>
    '<a href="'+(m.written?"energy.html":"map.html#m"+m.id)+'" title="'+B.esc(m.title)+'" style="aspect-ratio:1;border-radius:14px;display:grid;place-items:center;font-weight:800;text-decoration:none;'+(m.written?"background:linear-gradient(160deg,#8fd3a8,#2f8f5b);color:#fff":"background:#ececf0;color:#6e6e73")+';'+(opened.includes(m.n)?"outline:3px solid #0071e3;outline-offset:1px":"")+'">'+m.id+'</a>').join("") + '</div>' +
    '<p class="small muted" style="margin-top:10px">Green: written. Grey: not written yet. Blue outline: opened on the map. Map items explored: '+(p.map.seen||[]).length+' of 21.</p>';

  const rb = document.getElementById("resetBtn");
  let armed = false;
  rb.onclick = () => {
    if(!armed){ armed = true; rb.textContent = "Tap again to confirm reset"; return; }
    B.reset(); location.reload();
  };
})();
