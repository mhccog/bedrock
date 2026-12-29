// Energy lesson interactions and progress tracking.
(function(){
  B.nav("energy.html");
  const mark = (group, key) => B.update(p => { p.lesson[group] = p.lesson[group] || {}; p.lesson[group][key] = true; });

  // sections seen
  if("IntersectionObserver" in window){
    const io = new IntersectionObserver(es => es.forEach(e => {
      if(e.isIntersecting){ const id = e.target.dataset.sec; B.update(p => { if(!p.lesson.sections.includes(id)) p.lesson.sections.push(id); }); }
    }), {threshold:0.35});
    document.querySelectorAll("[data-sec]").forEach(s => io.observe(s));
  }
  document.querySelectorAll("details[data-more]").forEach(d => d.addEventListener("toggle", () => { if(d.open) mark("explored", "more-"+d.dataset.more); }));

  // forms
  const forms = {
    grav: ["A · Gravitational (potential)", "Water held high behind the dam stores energy of height. It is released as the water falls through the pipe."],
    elec: ["B · Electrical", "The overhead lines carry electrical energy: moving electric charge, on its way from the dam towards users."],
    chem: ["C · Chemical", "Crops store chemical energy made from sunlight. Food and fuels hold energy in how their atoms are bonded."],
    rad:  ["D · Radiant", "Sunlight is radiant energy. Nearly all of Earth's usable energy started as sunlight."],
    kin:  ["E · Kinetic", "Water rushing down the pipe spins the turbine at the bottom. That spinning is kinetic energy, the energy of motion, and the generator turns it into electricity."]
  };
  document.querySelectorAll("#formsStage .hot").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("#formsStage .hot").forEach(x => x.classList.remove("seen"));
    b.classList.add("seen");
    const f = forms[b.dataset.k];
    document.getElementById("formsOut").innerHTML = "<b class='k'>"+f[0]+"</b>"+f[1];
    mark("explored", "form-"+b.dataset.k);
  }));

  // laws
  const laws = {
    1: ["Breaks Rule 1", "It would have to make energy from nothing. Energy in must equal energy out plus any change in what's stored."],
    2: ["Breaks Rule 2", "No conversion is 100% efficient. An engine only works by letting heat flow from hot to cold and catching some of it on the way, so some always leaves as waste heat."]
  };
  document.querySelectorAll("[data-law]").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("[data-law]").forEach(x => x.classList.remove("sel"));
    b.classList.add("sel");
    const l = laws[b.dataset.law];
    document.getElementById("lawsOut").innerHTML = "<b class='k'>"+l[0]+"</b>"+l[1];
    mark("explored", "law-"+b.dataset.law);
  }));

  // power slider
  const pw = document.getElementById("pwR");
  if(pw){
    const opts = [["15 minutes", 4], ["1 hour", 1], ["2 hours", 0.5], ["10 hours", 0.1]];
    const upd = () => {
      const [t, kw] = opts[+pw.value];
      document.getElementById("pwT").textContent = t;
      const w = kw*1000;
      document.getElementById("pwOut").innerHTML = "<b class='k'>"+(w>=1000 ? (w/1000)+" kW" : w+" W")+"</b>Using 1 kWh in "+t+" means a power of "+(w>=1000 ? (w/1000)+" kW" : w+" W")+". The energy is the same each time; only the rate changes.";
    };
    pw.addEventListener("input", () => { upd(); mark("explored", "power"); });
    upd();
  }

  // loops
  const loops = {
    bal: ["Balancing feedback", "Your body holds about 37 °C by sweating or shivering. A change sets off a response that pushes it back."],
    rein: ["Reinforcing feedback", "Melting ice exposes darker sea, which absorbs more sunlight and causes more melting."]
  };
  document.querySelectorAll(".loopcard").forEach(b => b.addEventListener("click", () => {
    const l = loops[b.dataset.loop];
    b.querySelector("[data-out]").innerHTML = "<b>"+l[0]+"</b><br>"+l[1];
    mark("explored", "loop-"+b.dataset.loop);
  }));

  // timeline order
  const tl = document.getElementById("tlList");
  if(tl){
    const items = [
      ["1824", "Carnot studies steam engines and founds thermodynamics"],
      ["1840s", "Mayer and Joule show heat and work are equivalent"],
      ["1850", "Rankine names the law of the conservation of energy"],
      ["1865", "Clausius names entropy"],
      ["1918", "Noether shows conservation follows from time symmetry"]
    ];
    let order = [3, 0, 4, 1, 2];
    const render = (res) => {
      tl.innerHTML = order.map((k, i) => '<div class="order-item'+(res ? (k===i ? " good" : " bad") : "")+'"><span class="n">'+(i+1)+'</span><span><b>'+items[k][0]+'</b> · '+items[k][1]+'</span><span class="mv"><button data-mv="-1" data-i="'+i+'" aria-label="Move up"'+(i===0?" disabled":"")+'>↑</button><button data-mv="1" data-i="'+i+'" aria-label="Move down"'+(i===order.length-1?" disabled":"")+'>↓</button></span></div>').join("");
      tl.querySelectorAll("[data-mv]").forEach(b => b.onclick = () => {
        const i = +b.dataset.i, j = i + (+b.dataset.mv);
        [order[i], order[j]] = [order[j], order[i]]; render(false); document.getElementById("tlOut").innerHTML = "";
      });
    };
    document.getElementById("tlCheck").onclick = () => {
      const ok = order.every((k, i) => k === i);
      render(ok ? true : true);
      document.getElementById("tlOut").innerHTML = '<div class="panel '+(ok?"good":"bad")+'" role="status"><b class="k">'+(ok?"Right order":"Not yet")+'</b>'+(ok?"Engineering came first: Carnot's steam engines, then the measurements, then the laws, then the explanation of why.":"Green cards are in the right place. Move the red ones and check again.")+'</div>';
      if(ok) mark("explored", "timeline");
    };
    document.getElementById("tlShuffle").onclick = () => { order = order.map((k,i)=>[k,i]).sort(()=>Math.random()-.5).map(x=>x[0]); render(false); document.getElementById("tlOut").innerHTML = ""; };
    render(false);
  }

  // chain
  const cc = document.getElementById("chainChips");
  if(cc){
    const jobs = [
      ["Produce it", "Generators produce electricity."],
      ["Balance it", "The National Energy System Operator (NESO) balances supply and demand second by second."],
      ["Carry it", "Network companies carry it."],
      ["Sell it", "Suppliers sell it."],
      ["Regulate it", "Ofgem regulates it."]
    ];
    cc.innerHTML = jobs.map((j,i)=>'<button class="chip" data-j="'+i+'">'+j[0]+'</button>').join("");
    cc.querySelectorAll("[data-j]").forEach(b => b.onclick = () => {
      cc.querySelectorAll(".chip").forEach(x=>x.classList.remove("sel")); b.classList.add("sel");
      document.getElementById("chainOut").textContent = jobs[+b.dataset.j][1];
      mark("explored", "chain-"+b.dataset.j);
    });
  }

  // words to own: parse list
  const ws = document.getElementById("wordStore"), wc = document.getElementById("wordCards");
  if(ws && wc){
    const lis = [...ws.querySelectorAll("li")];
    wc.innerHTML = lis.map((li, i) => {
      const strong = li.querySelector("strong");
      const term = strong ? strong.textContent : "Word";
      const clone = li.cloneNode(true); const s = clone.querySelector("strong"); if(s) s.remove();
      const rest = clone.innerHTML.replace(/^\s*:\s*/, "");
      return '<button class="wordcard" data-w="'+i+'" aria-expanded="false"><span class="wt">'+term+'</span><span class="wd" hidden>'+rest+'</span><span class="wf">Tap to flip</span></button>';
    }).join("");
    wc.querySelectorAll(".wordcard").forEach(b => b.onclick = () => {
      const d = b.querySelector(".wd"), open = d.hidden;
      d.hidden = !open; b.querySelector(".wf").textContent = open ? "Tap to hide" : "Tap to flip";
      b.setAttribute("aria-expanded", String(open)); b.classList.toggle("open", open);
      if(open) mark("explored", "word-"+b.dataset.w);
    });
  }

  // quiz
  const qs = document.getElementById("quizStore"), qb = document.getElementById("quizBox");
  if(qs && qb){
    const ol = qs.querySelector("ol");
    const questions = [...ol.children].map(li => li.innerHTML);
    const det = qs.querySelector("details");
    const answers = det ? [...det.querySelectorAll("li")].map(li => li.innerHTML) : [];
    const p = B.load();
    qb.innerHTML = questions.map((q, i) => {
      const m = p.lesson.quiz[i];
      return '<div class="qcard" data-q="'+i+'"><div class="qq"><span class="n">'+(i+1)+'</span><div>'+q+'</div></div>' +
        '<button class="btn sec qrev" data-r="'+i+'">Reveal answer</button>' +
        '<div class="qans" id="qa'+i+'" hidden><div class="panel"><b class="k">Answer</b>'+(answers[i]||"")+'</div>' +
        '<div class="chips"><button class="chip qmark'+(m==="got"?" good":"")+'" data-m="got" data-i="'+i+'">I got it</button><button class="chip qmark'+(m==="miss"?" bad":"")+'" data-m="miss" data-i="'+i+'">Not yet</button></div></div></div>';
    }).join("") + '<div class="panel" id="qScore"></div>';
    const score = () => {
      const q = B.load().lesson.quiz; const got = Object.values(q).filter(v=>v==="got").length; const done = Object.keys(q).length;
      document.getElementById("qScore").innerHTML = done ? "<b>"+got+" of "+questions.length+"</b> marked as got it." : "Reveal each answer and mark yourself.";
    };
    qb.querySelectorAll(".qrev").forEach(b => b.onclick = () => {
      const a = document.getElementById("qa"+b.dataset.r); a.hidden = !a.hidden; b.textContent = a.hidden ? "Reveal answer" : "Hide answer";
    });
    qb.querySelectorAll(".qmark").forEach(b => b.onclick = () => {
      const i = b.dataset.i;
      B.update(pp => { pp.lesson.quiz[i] = b.dataset.m; });
      qb.querySelectorAll('.qmark[data-i="'+i+'"]').forEach(x => x.classList.remove("good","bad"));
      b.classList.add(b.dataset.m === "got" ? "good" : "bad");
      score();
    });
    score();
  }

  // spaced review
  const rs = document.getElementById("reviewStore"), rb = document.getElementById("reviewBox");
  if(rs && rb){
    const lis = [...rs.querySelectorAll("li")];
    const p = B.load();
    rb.innerHTML = '<div class="order-list">' + lis.map((li, i) => '<label class="order-item" style="cursor:pointer"><input type="checkbox" data-rv="'+i+'"'+(p.lesson.checks["rv"+i]?" checked":"")+' style="width:22px;height:22px"><span>'+li.innerHTML+'</span></label>').join("") + '</div>' +
      [...rs.querySelectorAll("p")].map(x => '<p class="small muted" style="margin-top:10px">'+x.innerHTML.replace(/Module 02, Matter/, '<a href="map.html#m02">Module 02, Matter</a>')+'</p>').join("");
    rb.querySelectorAll("[data-rv]").forEach(c => c.onchange = () => B.update(pp => { pp.lesson.checks["rv"+c.dataset.rv] = c.checked; }));
  }
})();
