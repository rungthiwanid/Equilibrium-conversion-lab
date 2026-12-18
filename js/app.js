/* Equilibrium Conversion Lab – chart, controls, readouts and missions. */
'use strict';
{
const TMIN=300, TMAX=650;   // chart range (K)
const DEF={mode:'exo',T0:333,th:0,st:1};
const S={...DEF,pins:[]};
const $=id=>document.getElementById(id);
const fmt=(n,d=0)=>Number.isFinite(n)?n.toFixed(d):'–';

// model functions (lnK, Xe, slope, bed, solve) come from js/model.js

// ---------- chart
const svg=$('chart');
function draw(){
 const W=svg.clientWidth||700,H=svg.clientHeight||440,L=58,Rm=16,T=18,B=48;
 const X=t=>L+(t-TMIN)/(TMAX-TMIN)*(W-L-Rm), Y=x=>T+(1-x)*(H-T-B);
 const c={mode:S.mode,T0:S.T0,th:S.th,st:S.st}, beds=solve(c), s=slope(S.th), dir=S.mode==='exo'?1:-1;
 let g='';
 for(let x=0;x<=1.0001;x+=0.2)g+=`<line x1="${L}" x2="${W-Rm}" y1="${Y(x)}" y2="${Y(x)}" stroke="var(--line)"/><text x="${L-8}" y="${Y(x)+5}" text-anchor="end" font-size="13" fill="var(--muted)">${x.toFixed(1)}</text>`;
 for(let t=300;t<=650;t+=50)g+=`<line x1="${X(t)}" x2="${X(t)}" y1="${T}" y2="${H-B}" stroke="var(--line)"/><text x="${X(t)}" y="${H-B+20}" text-anchor="middle" font-size="13" fill="var(--muted)">${t}</text>`;
 g+=`<text x="${(L+W-Rm)/2}" y="${H-6}" text-anchor="middle" font-size="14" fill="var(--ink)">temperature (K)</text><text transform="translate(16 ${(T+H-B)/2}) rotate(-90)" text-anchor="middle" font-size="14" fill="var(--ink)">conversion</text>`;
 // equilibrium curve
 let p='';for(let t=TMIN;t<=TMAX;t+=2)p+=(p?'L':'M')+X(t).toFixed(1)+' '+Y(Xe(t,S.mode)).toFixed(1);
 g+=`<path d="${p}" fill="none" stroke="var(--eq)" stroke-width="3"/>`;
 // label for equilibrium curve
 const lv=S.mode==='exo'?0.88:0.12, tl=bisect(t=>Xe(t,S.mode)-lv,TMIN,TMAX);
 const lx=Math.min(Math.max(X(tl)+(S.mode==='exo'?14:-176),L+6),W-Rm-170);
 g+=`<rect x="${lx}" y="${Y(lv)-14}" width="162" height="28" rx="4" fill="var(--panel)" stroke="var(--eq)"/><text x="${lx+81}" y="${Y(lv)+5}" text-anchor="middle" font-size="14" fill="var(--eq)">equilibrium conversion</text>`;
 // pins (same mode only)
 S.pins.filter(q=>q.mode===S.mode).forEach((q,i)=>{const sp=slope(q.th),d=q.mode==='exo'?1:-1,te=d>0?TMAX:TMIN,xe=Math.min(1,sp*d*(te-q.T0));
  const tEnd=xe>=1?q.T0+d/sp:te;
  g+=`<line x1="${X(q.T0)}" y1="${Y(0)}" x2="${X(tEnd)}" y2="${Y(Math.min(1,sp*d*(tEnd-q.T0)))}" stroke="var(--pin)" stroke-width="2" stroke-dasharray="6 5"/>`;
  if(q.b)g+=`<circle cx="${X(q.b.T)}" cy="${Y(q.b.X)}" r="5" fill="var(--pin)"/><text x="${X(q.b.T)+8}" y="${Y(q.b.X)+18}" font-size="12" fill="var(--muted)">pin ${S.pins.indexOf(q)+1}</text>`});
 // energy balance: full first line faint, solid segments to each bed outlet, cooling steps
 if(beds.length||true){const te=dir>0?TMAX:TMIN;let tEnd=te,xEnd=s*dir*(te-S.T0);if(xEnd>1){tEnd=S.T0+dir/s;xEnd=1}
  g+=`<line x1="${X(S.T0)}" y1="${Y(0)}" x2="${X(tEnd)}" y2="${Y(xEnd)}" stroke="var(--eb)" stroke-width="2" stroke-opacity="0.35"/>`}
 beds.forEach((b,i)=>{
  g+=`<line x1="${X(S.T0)}" y1="${Y(b.x0)}" x2="${X(b.T)}" y2="${Y(b.X)}" stroke="var(--eb)" stroke-width="3.5"/>`;
  if(i<beds.length-1)g+=`<line x1="${X(b.T)}" y1="${Y(b.X)}" x2="${X(S.T0)}" y2="${Y(b.X)}" stroke="var(--hot)" stroke-width="2.5" stroke-dasharray="7 5"/>`});
 // EB label: halfway along bed 1, offset away from the curve
 if(beds.length){const b0=beds[0],tm=S.T0+(b0.T-S.T0)*0.35,xm=b0.X*0.35;const bx=Math.min(Math.max(X(tm)+(dir>0?14:-130),L+4),W-Rm-120);
  g+=`<rect x="${bx}" y="${Y(xm)+6}" width="116" height="28" rx="4" fill="var(--panel)" stroke="var(--eb)"/><text x="${bx+58}" y="${Y(xm)+25}" text-anchor="middle" font-size="14" fill="var(--eb)">energy balance</text>`}
 // final point with guides
 const last=beds[beds.length-1];
 if(last){const px=X(last.T),py=Y(last.X);
  g+=`<line x1="${px}" y1="${py}" x2="${L}" y2="${py}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="5 4"/><line x1="${px}" y1="${py}" x2="${px}" y2="${Y(0)}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="5 4"/>`;
  const xl=px-L<150?px+12:Math.max(L+6,Math.min((L+px)/2-56,px-122));g+=`<rect x="${xl}" y="${py-15}" width="112" height="30" rx="4" fill="var(--tag)" stroke="var(--ink)"/><text x="${xl+56}" y="${py+6}" text-anchor="middle" font-size="15" fill="var(--ink)">X = ${last.X.toFixed(2)}</text>`;
  const ty=Y(0)-46;const tx2=Math.min(Math.max(px-60,L+4),W-Rm-124);g+=`<rect x="${tx2}" y="${ty}" width="120" height="30" rx="4" fill="var(--tag)" stroke="var(--ink)"/><text x="${tx2+60}" y="${ty+21}" text-anchor="middle" font-size="15" fill="var(--ink)">T = ${last.T.toFixed(0)} K</text>`;
  beds.forEach(b=>{g+=`<circle cx="${X(b.T)}" cy="${Y(b.X)}" r="6" fill="var(--ink)"/>`})}
 // feed marker
 g+=`<path d="M${X(S.T0)} ${Y(0)+2} l-7 12 h14 z" fill="var(--hot)"/>`;
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=g;
}
const ro=new ResizeObserver(draw);ro.observe(svg);

// ---------- readouts
function update(){
 $('vt0').textContent=S.T0+' K';$('vth').textContent=S.th.toFixed(1);
 $('vya').textContent=`Reactant mole fraction in feed y_A0 = ${(1/(1+S.th)).toFixed(2)}`;
 $('vst').textContent=S.st;$('vstn').textContent=S.st===1?'Single adiabatic bed':`${S.st} beds, ${S.mode==='exo'?'cooled':'reheated'} to ${S.T0} K between beds`;
 document.querySelectorAll('#mode button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===S.mode)));
 $('t0').value=S.T0;$('th').value=S.th;$('st').value=S.st;
 const c={mode:S.mode,T0:S.T0,th:S.th,st:S.st},beds=solve(c),b1=beds[0],last=beds[beds.length-1];
 $('cap').textContent=S.mode==='exo'?'ΔH < 0':'ΔH > 0';
 const K=last?Math.exp(lnK(last.T,S.mode)):NaN;
 const tiles=[['hero',S.st>1?'Overall conversion':'Equilibrium conversion',last?last.X.toFixed(2):'0.00',S.st>1?`after ${beds.length} bed${beds.length>1?'s':''}`:'X_e at the outlet'],
  ['','Outlet temperature',last?last.T.toFixed(0):S.T0,'K'],
  ['','Temperature change',b1?((b1.T-S.T0>0?'+':'')+(b1.T-S.T0).toFixed(0)):'0','K in bed 1'],
  ['','Equilibrium constant',last?(K<0.01||K>999?K.toExponential(1):K.toFixed(2)):'–','K at outlet'],
  ['','Line slope',(slope(S.th)*100).toFixed(2),'% conversion per K']];
 $('tiles').innerHTML=tiles.map(t=>`<div class="t ${t[0]}"><div class="k">${t[1]}</div><div class="v">${t[2]}</div><div class="u">${t[3]}</div></div>`).join('');
 const xf=Xe(S.T0,S.mode);let w;
 if(!b1)w=['No reaction at this feed',`At ${S.T0} K the equilibrium conversion is only ${xf.toFixed(3)}: the feed is already at equilibrium. ${S.mode==='exo'?'Cool the feed.':'Heat the feed.'}`];
 else if(S.mode==='exo')w=[`Reaction heat warms the stream by ${(b1.T-S.T0).toFixed(0)} K`,`As A converts, the temperature climbs along the blue line until equilibrium stops it at X = ${b1.X.toFixed(2)}. ${S.th<0.05?'Add inert to absorb heat and stop it earlier, at a higher conversion.':'The inert absorbs heat, so the stream heats up less.'}${S.st>1?` Cooling between beds lifts the total to ${last.X.toFixed(2)}.`:''}`];
 else w=[`The stream cools by ${(S.T0-b1.T).toFixed(0)} K as it reacts`,`The endothermic reaction draws heat from the stream, and the falling temperature lowers X_e until they meet at ${b1.X.toFixed(2)}. ${S.th<0.05?'A hotter feed or added inert (a heat carrier) pushes this up.':'The inert carries heat into the reaction, so the stream cools less.'}${S.st>1?` Reheating between beds lifts the total to ${last.X.toFixed(2)}.`:''}`];
 $('why').innerHTML=`<b>${w[0]}</b>${w[1]}`;
 $('pins').innerHTML=S.pins.map((q,i)=>`<span class="pin">pin ${i+1}: ${q.mode==='exo'?'exo':'endo'} · ${q.T0} K · θ ${q.th.toFixed(1)} · X ${q.b?q.b.X.toFixed(2):'0'}</span>`).join('');
 draw();
}

// ---------- controls
document.querySelectorAll('#mode button').forEach(b=>b.addEventListener('click',()=>{S.mode=b.dataset.v;if(S.mode==='endo'&&S.T0<450)S.T0=600;if(S.mode==='exo'&&S.T0>450)S.T0=333;update()}));
$('t0').addEventListener('input',e=>{S.T0=+e.target.value;update()});
$('th').addEventListener('input',e=>{S.th=+e.target.value;update()});
$('st').addEventListener('input',e=>{S.st=+e.target.value;update()});
$('pinb').addEventListener('click',()=>{if(S.pins.length>=4)S.pins.shift();const b=bed(S.T0,0,S);S.pins.push({mode:S.mode,T0:S.T0,th:S.th,b});update()});
$('clrp').addEventListener('click',()=>{S.pins=[];update()});
$('reset').addEventListener('click',()=>{Object.assign(S,DEF);update()});

// ---------- missions
const MIS=[
 {id:'q1',title:'1 · Beat the heat',text:'Exothermic, feed fixed at 333 K, one bed. Reach X ≥ 0.50 without cooling the feed.',goal:'Goal: exothermic · T₀ = 333 K · 1 bed · X ≥ 0.50',
  start:{mode:'exo',T0:333,th:0,st:1},
  check(){if(S.mode!=='exo'||S.T0!==333||S.st!==1)return[false,'Keep exothermic, 333 K feed and one bed – press Start to reset them.'];
   const x=solve(S).at(-1)?.X||0;if(x<0.5)return[false,`X = ${x.toFixed(2)}. Which feed variable changes the slope of the energy-balance line?`];
   return[true,`Done: X = ${x.toFixed(2)} with an inert ratio of ${S.th.toFixed(1)}. The inert absorbs reaction heat, so equilibrium is reached at a lower temperature.`]}},
 {id:'q2',title:'2 · Stage it',text:'Exothermic, 333 K feed, no inert. Use interstage cooling to reach X ≥ 0.75. What is the fewest number of beds?',goal:'Goal: exothermic · T₀ = 333 K · no inert · X ≥ 0.75 with the fewest beds',
  start:{mode:'exo',T0:333,th:0,st:1},
  check(){if(S.mode!=='exo'||S.T0!==333||S.th!==0)return[false,'Keep exothermic, 333 K feed and no inert.'];
   const x=solve(S).at(-1)?.X||0;if(x<0.75)return[false,`X = ${x.toFixed(2)} with ${S.st} bed${S.st>1?'s':''}. Add a bed.`];
   const fewer=S.st>1&&(solve({...S,st:S.st-1}).at(-1)?.X||0)>=0.75;
   if(fewer)return[false,`X = ${x.toFixed(2)} – but ${S.st-1} beds already reach 0.75. Use the fewest.`];
   return[true,`Done: ${S.st} beds give X = ${x.toFixed(2)}. Each cooler restarts the line at 333 K, like the beds of an SO₂ converter.`]}},
 {id:'q3',title:'3 · Feed the endotherm',text:'Endothermic, one bed, feed no hotter than 550 K (furnace limit). Reach X ≥ 0.50.',goal:'Goal: endothermic · T₀ ≤ 550 K · 1 bed · X ≥ 0.50',
  start:{mode:'endo',T0:550,th:0,st:1},
  check(){if(S.mode!=='endo'||S.T0>550||S.st!==1)return[false,'Keep endothermic, one bed and a feed of 550 K or less.'];
   const x=solve(S).at(-1)?.X||0;if(x<0.5)return[false,`X = ${x.toFixed(2)}. The feed cannot get hotter – what else can carry heat into the reactor?`];
   return[true,`Done: X = ${x.toFixed(2)}. The inert works as a heat carrier, like the steam that is fed with ethylbenzene to a styrene reactor.`]}}
];
let done={};try{done=JSON.parse(localStorage.getItem('eqlab-done')||'{}')||{}}catch(e){done={}}
function renderMis(){
 $('missions').innerHTML=MIS.map(m=>`<div class="m"><h3><span>${m.title}</span>${done[m.id]?'<span class="done">✓ Complete</span>':''}</h3><p>${m.text}</p><div class="goal">${m.goal}</div><div class="btns"><button type="button" class="btn" data-s="${m.id}">Start</button><button type="button" class="btn solid" data-c="${m.id}">Check</button></div><div class="fb" id="fb-${m.id}" hidden></div></div>`).join('');
 $('score').textContent=`${MIS.filter(m=>done[m.id]).length} / ${MIS.length} complete`;
 document.querySelectorAll('[data-s]').forEach(b=>b.addEventListener('click',()=>{const m=MIS.find(x=>x.id===b.dataset.s);Object.assign(S,m.start);update();const fb=$('fb-'+m.id);fb.hidden=false;fb.className='fb st-warn';fb.textContent='Loaded. Change the controls, then press Check.'}));
 document.querySelectorAll('[data-c]').forEach(b=>b.addEventListener('click',()=>{const m=MIS.find(x=>x.id===b.dataset.c);const [ok,msg]=m.check();if(ok&&!done[m.id]){done[m.id]=true;try{localStorage.setItem('eqlab-done',JSON.stringify(done))}catch(e){}renderMis()}const fb=$('fb-'+m.id);fb.hidden=false;fb.className='fb '+(ok?'st-ok':'st-bad');fb.textContent=msg}));
}
function start(d){if(d&&d.S)Object.assign(S,d.S);renderMis();update()}
start({});
}
