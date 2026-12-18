/* Equilibrium Conversion Lab – model of A ⇌ B in an adiabatic reactor.
 * Equilibrium: K = Xe/(1 − Xe), van 't Hoff with constant ΔH.
 * Energy balance (ΔCp = 0): X = Σθi·Cp,i·(T − T0)/(−ΔH).
 * Works in the browser (globals) and in Node (module.exports) for tests. */
'use strict';
const R=8.314, DH=83680, CP=209.2;   // J/mol·K, J/mol (|ΔH| = 20 kcal/mol), J/mol·K (50 cal/mol·K)
function lnK(T,mode){const dh=mode==='exo'?-DH:DH;const k0=mode==='exo'?Math.log(1e5):Math.log(1e-5);return k0+(dh/R)*(1/298-1/T)}
function Xe(T,mode){const K=Math.exp(lnK(T,mode));return K/(1+K)}
const slope=th=>CP*(1+th)/DH;
function bisect(f,a,b){let fa=f(a);for(let i=0;i<80;i++){const m=(a+b)/2,fm=f(m);if((fm>0)===(fa>0)){a=m;fa=fm}else b=m}return (a+b)/2}
// one adiabatic bed starting at (T0, x0); returns outlet {T,X} or null if no reaction
function bed(T0,x0,c){const s=slope(c.th),dir=c.mode==='exo'?1:-1;
 const line=T=>x0+s*dir*(T-T0);
 if(Xe(T0,c.mode)<=x0+1e-6)return null;
 const end=T0+dir*600, f=T=>Xe(T,c.mode)-line(T);
 if(f(end)>0)return {T:end,X:line(end)};
 const T=bisect(f,T0,end);return {T,X:line(T)}}
function solve(c){const beds=[];let x=0;
 for(let i=0;i<c.st;i++){const b=bed(c.T0,x,c);if(!b)break;beds.push({x0:x,...b});x=b.X}
 return beds}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { R, DH, CP, lnK, Xe, slope, bisect, bed, solve };
}
