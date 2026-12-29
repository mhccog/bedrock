// Bedrock shared helpers: navigation and saved progress.
(function(){
  const KEY = "bedrock.progress.v1";
  const blank = () => ({ v:1, drills:{}, lesson:{ sections:[], explored:{}, quiz:{}, checks:{} }, map:{ seen:[] }, modules:[] });
  function load(){
    try{ const raw = localStorage.getItem(KEY); if(!raw) return blank(); const p = JSON.parse(raw); return Object.assign(blank(), p); }
    catch(e){ return blank(); }
  }
  function save(p){ try{ localStorage.setItem(KEY, JSON.stringify(p)); }catch(e){} }
  function update(fn){ const p = load(); fn(p); save(p); return p; }
  function reset(){ try{ localStorage.removeItem(KEY); }catch(e){} }

  const pages = [
    ["index.html","Home","⌂"],
    ["drills.html","Drills","◎"],
    ["energy.html","Energy","⚡"],
    ["map.html","Map","▦"],
    ["progress.html","Progress","◔"]
  ];

  const stroke = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const NAVICON = {
    "index.html": '<svg viewBox="0 0 24 24" aria-hidden="true"><path '+stroke+' d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/></svg>',
    "drills.html": '<svg viewBox="0 0 24 24" aria-hidden="true"><circle '+stroke+' cx="12" cy="12" r="8.5"/><circle '+stroke+' cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></svg>',
    "energy.html": '<svg viewBox="0 0 24 24" aria-hidden="true"><path '+stroke+' d="M13 3 5.5 13.5H12l-1 7.5 7.5-10.5H12z"/></svg>',
    "map.html": '<svg viewBox="0 0 24 24" aria-hidden="true"><path '+stroke+' d="m12 3 9 4.5-9 4.5-9-4.5z"/><path '+stroke+' d="m3 12 9 4.5 9-4.5"/><path '+stroke+' d="m3 16.5 9 4.5 9-4.5"/></svg>',
    "progress.html": '<svg viewBox="0 0 24 24" aria-hidden="true"><path '+stroke+' d="M4 19V10M10 19V5M16 19v-7M22 19H2"/></svg>'
  };
  function nav(active){
    const top = document.querySelector("[data-top]");
    if(top){
      top.innerHTML = '<div class="wrap"><a class="brand" href="index.html"><span class="logo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 21 12 12 21 3 12Z" fill="#fff"/></svg></span>Bedrock</a><nav class="nav">' +
        pages.map(p=>'<a href="'+p[0]+'"'+(p[0]===active?' class="on" aria-current="page"':'')+'>'+p[1]+'</a>').join("") + '</nav></div>';
    }
    const bar = document.querySelector("[data-tabs]");
    if(bar){
      bar.innerHTML = '<div class="wrap">' + pages.map(p=>'<a href="'+p[0]+'"'+(p[0]===active?' class="on" aria-current="page"':'')+'><span class="i" aria-hidden="true">'+NAVICON[p[0]]+'</span>'+p[1]+'</a>').join("") + '</div>';
    }
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  // tiny markdown for inline links, bold and italics
  function inline(md){
    let s = esc(md);
    s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    return s;
  }
  window.B = { load, save, update, reset, nav, esc, inline };
})();
