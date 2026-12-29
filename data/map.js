// Domains map data: 8 foundations, 13 domains, and which foundations each domain rests on.
window.MAP = {
  foundations: [
    {id:"systems", name:"Systems & feedback", icon:"🔁", rank:"1", count:10, tier:"top", meaning:"Things build up (stocks), fill and drain (flows), and loops keep them steady or make them run away, often after a delay.", module:4},
    {id:"energy", name:"Energy", icon:"⚡", rank:"2=", count:8, tier:"top", meaning:"Nothing happens without energy changing form. It's never created or destroyed, and every change wastes some as heat.", module:1},
    {id:"numbers", name:"Numbers & scale", icon:"📏", rank:"2=", count:8, tier:"top", meaning:"Knowing whether something is a thousand or a billion, and a rate or a total, settles most arguments.", module:3},
    {id:"trust", name:"Trust, rules & institutions", icon:"🤝", rank:"2=", count:8, tier:"top", meaning:"Strangers cooperate because of rules, contracts, standards and someone who enforces them.", module:14},
    {id:"matter", name:"Matter & materials", icon:"🧱", rank:"5=", count:6, tier:"mid", meaning:"Everything is atoms; how they bond decides whether it's steel, plastic or skin.", module:2},
    {id:"information", name:"Information & computation", icon:"💡", rank:"5=", count:6, tier:"mid", meaning:"A signal is a choice between possibilities, measured in bits, and machines can process it.", module:5},
    {id:"incentives", name:"Incentives & human nature", icon:"🎯", rank:"5=", count:6, tier:"mid", meaning:"People respond to what they gain or lose, with predictable biases.", module:12},
    {id:"evolution", name:"Evolution & selection", icon:"🧬", rank:"8", count:2, tier:"low", meaning:"Variation plus selection, repeated, builds complex living things and minds.", module:6}
  ],
  layers: [
    {id:"human", name:"Human world", cls:"human"},
    {id:"built", name:"Built world", cls:"built"},
    {id:"phys", name:"Physical world", cls:"phys"}
  ],
  domains: [
    {id:"physics", name:"Physics & energy", layer:"phys", rests:["energy","matter","numbers"], idea:"Energy is conserved, and entropy always rises overall.", module:1},
    {id:"chemistry", name:"Chemistry & materials", layer:"phys", rests:["energy","matter","numbers"], idea:"Atoms bond to lower their energy; structure decides properties.", module:2},
    {id:"life", name:"Life & the body", layer:"phys", rests:["energy","matter","information","systems","evolution"], idea:"A cell is a chemical machine that runs on energy and is coded by DNA; the body is a feedback system (homeostasis).", module:6, link:{name:"Soma", url:"https://mhccog.github.io/soma/", note:"Body and mind, in depth"}},
    {id:"earth", name:"Earth & climate", layer:"phys", rests:["energy","matter","systems","numbers"], idea:"Earth's temperature is an energy balance: sunlight in, heat out. Greenhouse gases slow the heat going out.", module:7},
    {id:"tech", name:"Technology & computing", layer:"built", rests:["energy","matter","information","numbers"], idea:"Switches (transistors) represent bits, and logic built from switches can compute anything computable.", module:9},
    {id:"internet", name:"The internet", layer:"built", rests:["information","energy","systems","trust"], idea:"Data is broken into packets and routed by agreed protocols through networks nobody fully owns.", module:10},
    {id:"infra", name:"Infrastructure", sub:"power · water · transport · supply chains", layer:"built", rests:["energy","matter","systems","trust","numbers"], idea:"Networks must match supply and demand in real time; their weak points are single points of failure.", module:8},
    {id:"money", name:"Money & finance", layer:"human", rests:["incentives","trust","systems","information","numbers"], idea:"Most money is bank deposits created when banks lend; finance moves money through time and prices risk.", module:11},
    {id:"econ", name:"Economics & markets", layer:"human", rests:["incentives","systems","numbers","trust","energy"], idea:"Prices carry information and coordinate millions of people who never meet.", module:12},
    {id:"business", name:"Business & industries", layer:"human", rests:["incentives","trust","systems","numbers"], idea:"A business turns inputs into something people pay for, at a margin, against competitors.", module:13, link:{name:"The Curiosity Atlas", url:"https://mhccog.github.io/wealth-trade-map/", note:"Luxury and heritage industries"}},
    {id:"law", name:"Law & government", layer:"human", rests:["trust","incentives","systems"], idea:"In the UK, Parliament makes law, government runs it and courts interpret it; legitimacy is the thing that makes it stick.", module:14},
    {id:"media", name:"Media & information", layer:"human", rests:["information","incentives","systems","trust"], idea:"Attention is the scarce stock; whoever is paid for attention shapes what gets made.", module:15},
    {id:"mind", name:"Human mind & society", layer:"human", rests:["evolution","incentives","information","systems","trust"], idea:"Fast intuitive thinking and slow deliberate thinking, with predictable errors. Groups are held together by norms and trust.", module:15, link:{name:"Soma", url:"https://mhccog.github.io/soma/", note:"Body, emotion and nonverbal signals"}}
  ]
};
