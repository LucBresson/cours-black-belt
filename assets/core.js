"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const IC={
 menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
 moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
 sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
 arrow:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 refresh:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>',
 download:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
 copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
 target:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
 spark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z"/></svg>',
 erase:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 21h10M5.5 14.5l7-7 5 5-7 7H8z"/><path d="m12.5 7.5 3-3 5 5-3 3"/></svg>',
 eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 print:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z"/></svg>'
};
function icons(root=document){ $$('i[data-ic]',root).forEach(i=>{ const s=document.createElement('span'); s.style.display='inline-flex'; s.innerHTML=IC[i.dataset.ic]||''; i.replaceWith(s); }); }

/* ---------- number formatting (fr) ---------- */
const fmt=(v,d=2)=>(v==null||!isFinite(v))?'—':Number(v).toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d});
const fmtS=(v,sig=4)=>{ if(v==null||!isFinite(v)) return '—'; const a=Math.abs(v); const d=a>=1000?1:a>=100?2:a>=10?3:a>=1?3:4; return fmt(v,Math.min(d,sig)); };
const fmtP=p=>(p==null||!isFinite(p))?'—':(p<0.001?'< 0,001':fmt(p,3));
const fmtPct=v=>fmt(v*100,2)+' %';
const sgnTerm=(v,d,name)=> (v<0?' − ':' + ')+fmt(Math.abs(v),d)+(name?' '+name:'');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- random ---------- */
function rng(seed){ let s=seed>>>0; return ()=>{ s=(s+0x6D2B79F5)>>>0; let t=s; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }; }
function randn(r){ let u=0; while(!u) u=r(); const v=r(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }

/* ---------- distributions ---------- */
function lgamma(x){ const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5]; let y=x,tmp=x+5.5; tmp-=(x+0.5)*Math.log(tmp); let ser=1.000000000190015; for(let j=0;j<6;j++) ser+=c[j]/++y; return -tmp+Math.log(2.5066282746310005*ser/x); }
function betacf(a,b,x){ const FP=1e-300; let qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap; if(Math.abs(d)<FP)d=FP; d=1/d; let h=d;
 for(let m=1;m<=500;m++){ const m2=2*m; let aa=m*(b-m)*x/((qam+m2)*(a+m2)); d=1+aa*d; if(Math.abs(d)<FP)d=FP; c=1+aa/c; if(Math.abs(c)<FP)c=FP; d=1/d; h*=d*c;
  aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2)); d=1+aa*d; if(Math.abs(d)<FP)d=FP; c=1+aa/c; if(Math.abs(c)<FP)c=FP; d=1/d; const del=d*c; h*=del; if(Math.abs(del-1)<1e-15) break; } return h; }
function ibeta(x,a,b){ if(x<=0) return 0; if(x>=1) return 1; const bt=Math.exp(lgamma(a+b)-lgamma(a)-lgamma(b)+a*Math.log(x)+b*Math.log(1-x)); return x<(a+1)/(a+b+2)? bt*betacf(a,b,x)/a : 1-bt*betacf(b,a,1-x)/b; }
const pT2=(t,df)=>ibeta(df/(df+t*t),df/2,0.5);              // P(|T|>|t|)
const pFup=(F,d1,d2)=>F<=0?1:ibeta(d2/(d2+d1*F),d2/2,d1/2); // P(F>f)
function tInv2(alpha,df){ let lo=0,hi=1e3; for(let i=0;i<120;i++){ const m=(lo+hi)/2; if(pT2(m,df)>alpha) lo=m; else hi=m; } return (lo+hi)/2; }
const tpdf=(t,v)=>Math.exp(lgamma((v+1)/2)-lgamma(v/2))/Math.sqrt(v*Math.PI)*Math.pow(1+t*t/v,-(v+1)/2);
function normInv(p){ const a=[-3.969683028665376e1,2.209460984245205e2,-2.759285104469687e2,1.383577518672690e2,-3.066479806614716e1,2.506628277459239],b=[-5.447609879822406e1,1.615858368580409e2,-1.556989798598866e2,6.680131188771972e1,-1.328068155288572e1],c=[-7.784894002430293e-3,-3.223964580411365e-1,-2.400758277161838,-2.549732539343734,4.374664141464968,2.938163982698783],d=[7.784695709041462e-3,3.224671290700398e-1,2.445134137142996,3.754408661907416],pl=0.02425;
 let q,r; if(p<pl){ q=Math.sqrt(-2*Math.log(p)); return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
 if(p<=1-pl){ q=p-0.5; r=q*q; return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1); }
 q=Math.sqrt(-2*Math.log(1-p)); return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }

/* ---------- regression ---------- */
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
function corr(x,y){ const mx=mean(x),my=mean(y); let sxy=0,sxx=0,syy=0; for(let i=0;i<x.length;i++){ const dx=x[i]-mx,dy=y[i]-my; sxy+=dx*dy; sxx+=dx*dx; syy+=dy*dy; } return sxy/Math.sqrt(sxx*syy); }
function corrP(r,n){ if(Math.abs(r)>=1) return 0; const t=r*Math.sqrt((n-2)/(1-r*r)); return pT2(Math.abs(t),n-2); }
function linreg(x,y){
 const n=x.length; if(n<3) return null; const mx=mean(x),my=mean(y); let sxx=0,sxy=0,syy=0;
 for(let i=0;i<n;i++){ const dx=x[i]-mx,dy=y[i]-my; sxx+=dx*dx; sxy+=dx*dy; syy+=dy*dy; }
 if(sxx<1e-12) return null;
 const b1=sxy/sxx,b0=my-b1*mx, fit=x.map(v=>b0+b1*v), res=y.map((v,i)=>v-fit[i]);
 const sse=res.reduce((s,e)=>s+e*e,0), sst=syy, ssr=Math.max(0,sst-sse), df=n-2, mse=sse/df, s=Math.sqrt(mse);
 const r2=sst>0?ssr/sst:0, r2adj=sst>0?1-(sse/df)/(sst/(n-1)):0;
 const seb1=s/Math.sqrt(sxx), seb0=s*Math.sqrt(1/n+mx*mx/sxx);
 const t1=b1/seb1, t0=b0/seb0, p1=pT2(Math.abs(t1),df), p0=pT2(Math.abs(t0),df);
 const F=ssr/mse, pF=pFup(F,1,df);
 const h=x.map(v=>1/n+(v-mx)*(v-mx)/sxx);
 const rstd=res.map((e,i)=>e/(s*Math.sqrt(1-h[i])));
 const cook=res.map((e,i)=>e*e/(2*mse)*h[i]/((1-h[i])*(1-h[i])));
 const press=res.reduce((acc,e,i)=>acc+Math.pow(e/(1-h[i]),2),0), r2pred=sst>0?1-press/sst:0;
 const r=sxy/Math.sqrt(sxx*syy);
 return {n,mx,my,sxx,sxy,syy,b0,b1,fit,res,sse,sst,ssr,df,mse,s,r2,r2adj,seb0,seb1,t0,t1,p0,p1,F,pF,h,rstd,cook,press,r2pred,r};
}
function invert(A){ const n=A.length, M=A.map((r,i)=>[...r,...A.map((_,j)=>i===j?1:0)]);
 for(let c=0;c<n;c++){ let p=c; for(let r=c+1;r<n;r++) if(Math.abs(M[r][c])>Math.abs(M[p][c])) p=r; if(Math.abs(M[p][c])<1e-12) return null; [M[c],M[p]]=[M[p],M[c]];
  const v=M[c][c]; for(let j=0;j<2*n;j++) M[c][j]/=v; for(let r=0;r<n;r++) if(r!==c){ const f=M[r][c]; if(f) for(let j=0;j<2*n;j++) M[r][j]-=f*M[c][j]; } }
 return M.map(r=>r.slice(n)); }
function ols(cols,y,withVif=true){
 const n=y.length,p=cols.length+1, X=y.map((_,i)=>[1,...cols.map(c=>c[i])]);
 const XtX=Array.from({length:p},(_,a)=>Array.from({length:p},(_,b)=>X.reduce((s,r)=>s+r[a]*r[b],0)));
 const Xty=Array.from({length:p},(_,a)=>X.reduce((s,r,i)=>s+r[a]*y[i],0));
 const inv=invert(XtX); if(!inv) return null;
 const beta=inv.map(r=>r.reduce((s,v,j)=>s+v*Xty[j],0));
 const fit=X.map(r=>r.reduce((s,v,j)=>s+v*beta[j],0)), res=y.map((v,i)=>v-fit[i]);
 const my=mean(y), sst=y.reduce((s,v)=>s+(v-my)*(v-my),0), sse=res.reduce((s,e)=>s+e*e,0), ssr=sst-sse, df=n-p, mse=sse/df, s=Math.sqrt(mse);
 const se=beta.map((_,j)=>Math.sqrt(mse*inv[j][j])), t=beta.map((b,j)=>b/se[j]), pv=t.map(v=>pT2(Math.abs(v),df));
 const h=X.map(r=>{ let v=0; for(let a=0;a<p;a++) for(let b=0;b<p;b++) v+=r[a]*inv[a][b]*r[b]; return v; });
 const press=res.reduce((acc,e,i)=>acc+Math.pow(e/(1-h[i]),2),0);
 const F=(ssr/(p-1))/mse, pF=pFup(F,p-1,df);
 const rstd=res.map((e,i)=>e/(s*Math.sqrt(1-h[i])));
 const cook=res.map((e,i)=>e*e/(p*mse)*h[i]/((1-h[i])*(1-h[i])));
 let vif=cols.map(()=>1);
 if(withVif && cols.length>1) vif=cols.map((c,j)=>{ const o=ols(cols.filter((_,k)=>k!==j),c,false); return 1/(1-o.r2); });
 return {n,p,beta,se,t,pv,fit,res,sse,ssr,sst,df,mse,s,r2:ssr/sst,r2adj:1-(sse/df)/(sst/(n-1)),r2pred:1-press/sst,press,F,pF,h,rstd,cook,vif,inv};
}

/* ---------- theme-aware colors ---------- */
let COL={};
function readColors(){ const cs=getComputedStyle(document.documentElement), g=v=>cs.getPropertyValue(v).trim();
 COL={blue:g('--blue'),green:g('--green'),greenD:g('--green-d'),navy:g('--navy-c'),red:g('--red'),orange:g('--orange'),text:g('--text'),muted:g('--muted'),soft:g('--soft'),grid:g('--grid'),line:g('--line-2'),card:g('--card'),tint:g('--tint'),bg2:g('--bg-2')}; }
const alpha=(hex,a)=>{ const h=hex.replace('#',''); const n=parseInt(h.length===3?h.split('').map(c=>c+c).join(''):h,16); return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`; };

/* ---------- chart helper ---------- */
function niceStep(range,target){ const raw=range/target, p=Math.pow(10,Math.floor(Math.log10(raw))), f=raw/p; return (f<1.5?1:f<3?2:f<7?5:10)*p; }
function ticks(a,b,target){ const st=niceStep(b-a,target), out=[]; for(let v=Math.ceil(a/st-1e-9)*st; v<=b+1e-9; v+=st) out.push(Math.abs(v)<st*1e-6?0:v); return {v:out,st}; }
const FONT='system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
function plot(cv,o){
 const dpr=Math.max(1,window.devicePixelRatio||1), W=cv.clientWidth||300, H=cv.clientHeight||200;
 if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){ cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); }
 const ctx=cv.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,W,H);
 const small=W<420||o.small;
 const m=Object.assign({l:o.ylabel?(small?46:58):(small?34:44),r:14,t:12,b:o.xlabel?(small?38:44):26},o.m||{});
 const [x0,x1]=o.x,[y0,y1]=o.y, pw=W-m.l-m.r, ph=H-m.t-m.b;
 const X=v=>m.l+(v-x0)/(x1-x0)*pw, Y=v=>m.t+ph-(v-y0)/(y1-y0)*ph, ix=px=>x0+(px-m.l)/pw*(x1-x0), iy=py=>y0+(m.t+ph-py)/ph*(y1-y0);
 const fs=small?10.5:11.5; ctx.font=`500 ${fs}px ${FONT}`; ctx.lineWidth=1;
 const tx=ticks(x0,x1,small?4:Math.max(4,Math.round(pw/90))), ty=ticks(y0,y1,small?4:Math.max(4,Math.round(ph/55)));
 const dec=st=>st>=1?0:st>=0.1?1:st>=0.01?2:3;
 ctx.strokeStyle=COL.grid; ctx.fillStyle=COL.soft;
 if(!o.noGrid){ tx.v.forEach(v=>{ ctx.beginPath(); ctx.moveTo(Math.round(X(v))+.5,m.t); ctx.lineTo(Math.round(X(v))+.5,m.t+ph); ctx.stroke(); });
 ty.v.forEach(v=>{ ctx.beginPath(); ctx.moveTo(m.l,Math.round(Y(v))+.5); ctx.lineTo(m.l+pw,Math.round(Y(v))+.5); ctx.stroke(); }); }
 ctx.textAlign='center'; ctx.textBaseline='top'; if(!o.noX) tx.v.forEach(v=>ctx.fillText(o.xfmt?o.xfmt(v):fmt(v,dec(tx.st)),X(v),m.t+ph+6));
 ctx.textAlign='right'; ctx.textBaseline='middle'; if(!o.noY) ty.v.forEach(v=>ctx.fillText(fmt(v,dec(ty.st)),m.l-7,Y(v)));
 ctx.strokeStyle=COL.line; ctx.beginPath(); ctx.moveTo(m.l,m.t+ph+.5); ctx.lineTo(m.l+pw,m.t+ph+.5); ctx.stroke();
 ctx.fillStyle=COL.muted; ctx.font=`600 ${fs}px ${FONT}`;
 if(o.xlabel){ ctx.textAlign='center'; ctx.textBaseline='bottom'; ctx.fillText(o.xlabel,m.l+pw/2,H-4); }
 if(o.ylabel){ ctx.save(); ctx.translate(12,m.t+ph/2); ctx.rotate(-Math.PI/2); ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(o.ylabel,0,0); ctx.restore(); }
 cv._hits=[];
 const P={ctx,X,Y,ix,iy,W,H,m,pw,ph,x0,x1,y0,y1,
  clip(){ ctx.save(); ctx.beginPath(); ctx.rect(m.l,m.t,pw,ph); ctx.clip(); },
  unclip(){ ctx.restore(); },
  line(xa,ya,xb,yb,c,w=2,dash){ ctx.save(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.lineCap='round'; if(dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(X(xa),Y(ya)); ctx.lineTo(X(xb),Y(yb)); ctx.stroke(); ctx.restore(); },
  path(pts,c,w=2,dash){ ctx.save(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.lineJoin='round'; if(dash) ctx.setLineDash(dash); ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(X(p[0]),Y(p[1])):ctx.moveTo(X(p[0]),Y(p[1]))); ctx.stroke(); ctx.restore(); },
  area(up,lo,c){ ctx.save(); ctx.fillStyle=c; ctx.beginPath(); up.forEach((p,i)=>i?ctx.lineTo(X(p[0]),Y(p[1])):ctx.moveTo(X(p[0]),Y(p[1]))); for(let i=lo.length-1;i>=0;i--) ctx.lineTo(X(lo[i][0]),Y(lo[i][1])); ctx.closePath(); ctx.fill(); ctx.restore(); },
  dot(x,y,r=5,fill=COL.blue,stroke=COL.card,lw=2){ ctx.beginPath(); ctx.arc(X(x),Y(y),r,0,7); ctx.fillStyle=fill; ctx.fill(); if(stroke){ ctx.lineWidth=lw; ctx.strokeStyle=stroke; ctx.stroke(); } },
  hit(x,y,html){ cv._hits.push({px:X(x),py:Y(y),html}); },
  hline(y,c,dash){ P.line(x0,y,x1,y,c,1.3,dash); },
  label(txt,px,py,c=COL.text,align='left',bold=600){ ctx.save(); ctx.font=`${bold} ${fs+0.5}px ${FONT}`; ctx.fillStyle=c; ctx.textAlign=align; ctx.textBaseline='middle'; ctx.fillText(txt,px,py); ctx.restore(); }
 };
 cv._P=P; return P;
}
/* tooltips */
const tip=()=>$('#tip');
function bindTip(cv){ if(cv._tipBound) return; cv._tipBound=true;
 const move=e=>{ if(cv._dragging){ tip().classList.remove('on'); return; } const r=cv.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top; let best=null,bd=14*14;
  if(cv._hoverFn){ const h=cv._hoverFn(x,y); if(h){ best=h; bd=0; } }
  (cv._hits||[]).forEach(h=>{ const d=(h.px-x)**2+(h.py-y)**2; if(d<bd){ bd=d; best=h; } });
  const t=tip(); if(best){ t.innerHTML=best.html; t.classList.add('on'); const tw=t.offsetWidth; let lx=e.clientX+14; if(lx+tw>innerWidth-8) lx=e.clientX-tw-14; t.style.left=lx+'px'; t.style.top=(e.clientY-t.offsetHeight-12)+'px'; cv.style.cursor=cv._cursor||'crosshair'; } else { t.classList.remove('on'); cv.style.cursor=cv._cursor||'default'; } };
 cv.addEventListener('pointermove',move); cv.addEventListener('pointerleave',()=>tip().classList.remove('on')); }
/* redraw registry */
const REDRAW=[];
function reg(cv,fn){ REDRAW.push(fn); bindTip(cv); let t; new ResizeObserver(()=>{ cancelAnimationFrame(t); t=requestAnimationFrame(fn); }).observe(cv); }
function redrawAll(){ readColors(); REDRAW.forEach(f=>f()); }
/* animation */
const ANIM={};
function animate(key,dur,step){ const id=(ANIM[key]=(ANIM[key]||0)+1), t0=performance.now();
 const f=now=>{ if(ANIM[key]!==id) return; const t=Math.min(1,(now-t0)/dur), e=1-Math.pow(1-t,3); step(e); if(t<1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
const lerp=(a,b,t)=>a+(b-a)*t;
/* toast, clipboard, csv */
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('on'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('on'),1800); }
function copyText(txt,btn){ const ok=()=>{ toast('Formule copiée dans le presse-papiers'); if(btn){ btn.classList.add('ok'); const o=btn.innerHTML; btn.innerHTML=IC.check+'Copié'; setTimeout(()=>{ btn.classList.remove('ok'); btn.innerHTML=o; },1400); } };
 const fallback=()=>{ const ta=document.createElement('textarea'); ta.value=txt; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); ok(); }catch(e){ toast('Copie impossible : sélectionnez le texte'); } ta.remove(); };
 if(navigator.clipboard && window.isSecureContext!==false){ navigator.clipboard.writeText(txt).then(ok,fallback); } else fallback(); }
const frNum=v=>typeof v==='number'?String(+v.toFixed(6)).replace('.',','):String(v);
function downloadCSV(name,headers,rows){ const body=[headers.join(';'),...rows.map(r=>r.map(frNum).join(';'))].join('\r\n');
 const blob=new Blob(['\ufeff'+body],{type:'text/csv;charset=utf-8'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },500); toast('Fichier '+name+' téléchargé'); }
/* range fill */
function rangeFill(el){ const p=(el.value-el.min)/(el.max-el.min)*100; el.style.setProperty('--p',p+'%'); }
function seg(el,cb){ el.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; $$('button',el).forEach(x=>x.classList.toggle('on',x===b)); cb(b.dataset.v); }); return ()=>$('button.on',el).dataset.v; }
/* =================== DISTRIBUTIONS (suite) =================== */
function gammaqCF(a,x){ const FP=1e-300; let b=x+1-a,c=1/FP,d=1/b,h=d; for(let i=1;i<2000;i++){ const an=-i*(i-a); b+=2; d=an*d+b; if(Math.abs(d)<FP)d=FP; c=b+an/c; if(Math.abs(c)<FP)c=FP; d=1/d; const del=d*c; h*=del; if(Math.abs(del-1)<1e-16) break; } return Math.exp(-x+a*Math.log(x)-lgamma(a))*h; }
function gammapSer(a,x){ let ap=a,sum=1/a,del=sum; for(let n=0;n<2000;n++){ ap++; del*=x/ap; sum+=del; if(Math.abs(del)<Math.abs(sum)*1e-16) break; } return sum*Math.exp(-x+a*Math.log(x)-lgamma(a)); }
const gammap=(a,x)=>x<=0?0:(x<a+1?gammapSer(a,x):1-gammaqCF(a,x));
const gammaq=(a,x)=>x<=0?1:(x<a+1?1-gammapSer(a,x):gammaqCF(a,x));
const normSf=z=>z>=0?0.5*gammaq(0.5,z*z/2):1-0.5*gammaq(0.5,z*z/2);
const Phi=z=>1-normSf(z);
const normPdf=z=>Math.exp(-z*z/2)/Math.sqrt(2*Math.PI);
function zInv(p){ let x=normInv(p); for(let k=0;k<2;k++){ const e=Phi(x)-p, u=e*Math.sqrt(2*Math.PI)*Math.exp(x*x/2); x=x-u/(1+x*u/2); } return x; }
function PhiFast(x){ const z=Math.abs(x)/Math.SQRT2, t=1/(1+0.5*z); const r=t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(0.37409196+t*(0.09678418+t*(-0.18628806+t*(0.27886807+t*(-1.13520398+t*(1.48851587+t*(-0.82215223+t*0.17087277))))))))); return x>=0?1-r/2:r/2; }
const chi2Sf=(x,k)=>gammaq(k/2,x/2);
const tCdf=(t,df)=>{ const p=0.5*ibeta(df/(df+t*t),df/2,0.5); return t>=0?1-p:p; };
const tSf=(t,df)=>1-tCdf(t,df);
function tInv(p,df){ return p>=0.5?tInv2(2*(1-p),df):-tInv2(2*p,df); }
function bisect(f,lo,hi,it=100){ for(let i=0;i<it;i++){ const m=(lo+hi)/2; if(f(m)) lo=m; else hi=m; } return (lo+hi)/2; }
const fInvUp=(alpha,d1,d2)=>bisect(m=>pFup(m,d1,d2)>alpha,0,1e4,120);
const chi2InvUp=(alpha,k)=>bisect(m=>chi2Sf(m,k)>alpha,0,1e4,120);
/* t non centrale : P(T' > c) */
function ntSf(c,nu,delta){ const top=Math.sqrt(nu)+12, N=800, h=top/N, lc=Math.log(2)-(nu/2)*Math.log(2)-lgamma(nu/2); let s=0;
 for(let i=0;i<=N;i++){ const v=i*h; if(v===0&&nu>1){ continue; } const dens=Math.exp(lc+(nu-1)*Math.log(Math.max(v,1e-300))-v*v/2); const g=normSf(c*v/Math.sqrt(nu)-delta); const w=(i===0||i===N)?1:(i%2?4:2); s+=w*dens*g; } return s*h/3; }
function powerT(delta,sd,n,alpha,alt,two){ const nu=two?2*n-2:n-1, se=two?sd*Math.sqrt(2/n):sd/Math.sqrt(n), d=delta/se;
 if(alt==='ne'){ const c=tInv2(alpha,nu); return ntSf(c,nu,d)+(1-ntSf(-c,nu,d)); }
 if(alt==='gt'){ const c=tInv(1-alpha,nu); return ntSf(c,nu,d); }
 const c=tInv(alpha,nu); return 1-ntSf(c,nu,d); }
function sampleSizeT(delta,sd,alpha,target,alt,two){ if(!(delta>0)) return NaN; let hi=2; while(powerT(delta,sd,hi,alpha,alt,two)<target){ hi*=2; if(hi>1e5) return NaN; } let lo=Math.max(2,hi/2|0); if(powerT(delta,sd,lo,alpha,alt,two)>=target) return lo; while(hi-lo>1){ const m=(lo+hi)>>1; if(powerT(delta,sd,m,alpha,alt,two)>=target) hi=m; else lo=m; } return hi; }
/* étendue studentisée (Tukey) */
function tukeyW(w,k){ if(w<=0) return 0; const N=160,a=-8,b=8,h=(b-a)/N; let s=0; for(let i=0;i<=N;i++){ const z=a+i*h, d=PhiFast(z)-PhiFast(z-w); if(d<=0) continue; const wt=(i===0||i===N)?1:(i%2?4:2); s+=wt*normPdf(z)*Math.pow(d,k-1); } return Math.min(1,k*s*h/3); }
function ptukey(q,k,df){ if(q<=0) return 0; if(df>5000) return tukeyW(q,k);
 const sdS=1/Math.sqrt(2*df), lo=Math.max(0,1-10*sdS), hi=1+14*sdS+(df<10?2:0), N=140, h=(hi-lo)/N, lc=Math.log(2)+(df/2)*Math.log(df/2)-lgamma(df/2); let s=0;
 for(let i=0;i<=N;i++){ const x=lo+i*h; if(x<=0) continue; const dens=Math.exp(lc+(df-1)*Math.log(x)-df*x*x/2); const wt=(i===0||i===N)?1:(i%2?4:2); s+=wt*dens*tukeyW(q*x,k); } return Math.min(1,s*h/3); }
const qtukey=(p,k,df)=>bisect(m=>ptukey(m,k,df)<p,0,60,48);

/* =================== DESCRIPTIVES & TESTS =================== */
const sum=a=>a.reduce((s,v)=>s+v,0);
const variance=a=>{ const m=mean(a); return a.reduce((s,v)=>s+(v-m)**2,0)/(a.length-1); };
const sdev=a=>Math.sqrt(variance(a));
function quant(a,p){ const s=[...a].sort((x,y)=>x-y), n=s.length, pos=(n+1)*p; if(pos<=1) return s[0]; if(pos>=n) return s[n-1]; const i=Math.floor(pos), f=pos-i; return s[i-1]+f*(s[i]-s[i-1]); }
const median=a=>quant(a,0.5);
function desc(a){ const n=a.length, m=mean(a), s=sdev(a); return {n,mean:m,sd:s,se:s/Math.sqrt(n),min:Math.min(...a),max:Math.max(...a),q1:quant(a,.25),med:quant(a,.5),q3:quant(a,.75)}; }
function parseNums(str){ return String(str).split(/[\s;]+/).map(t=>t.replace(',','.')).filter(t=>t!=='').map(Number).filter(Number.isFinite); }
const listFr=a=>a.map(frNum).join('  ');
function pAlt(stat,alt,cdf){ /* cdf: P(T<=t) */ const lo=cdf(stat); return alt==='lt'?lo:alt==='gt'?1-lo:2*Math.min(lo,1-lo); }
function t1(x,mu0,alt='ne',conf=0.95){ const d=desc(x), df=d.n-1, t=(d.mean-mu0)/d.se, p=pAlt(t,alt,v=>tCdf(v,df));
 let lo=-Infinity,hi=Infinity; if(alt==='ne'){ const c=tInv2(1-conf,df); lo=d.mean-c*d.se; hi=d.mean+c*d.se; } else if(alt==='gt'){ lo=d.mean-tInv(conf,df)*d.se; } else { hi=d.mean+tInv(conf,df)*d.se; }
 return {...d,df,t,p,lo,hi,mu0,alt,conf}; }
function z1(x,mu0,sigma,alt='ne',conf=0.95){ const n=x.length,m=mean(x),se=sigma/Math.sqrt(n),z=(m-mu0)/se,p=pAlt(z,alt,Phi),c=zInv(1-(1-conf)/2); return {n,mean:m,se,z,p,lo:m-c*se,hi:m+c*se}; }
function t2(x,y,pooled=false,alt='ne',conf=0.95,d0=0){ const a=desc(x),b=desc(y), diff=a.mean-b.mean; let se,df,sp=null;
 if(pooled){ sp=Math.sqrt(((a.n-1)*a.sd**2+(b.n-1)*b.sd**2)/(a.n+b.n-2)); se=sp*Math.sqrt(1/a.n+1/b.n); df=a.n+b.n-2; }
 else { const va=a.sd**2/a.n, vb=b.sd**2/b.n; se=Math.sqrt(va+vb); df=(va+vb)**2/(va*va/(a.n-1)+vb*vb/(b.n-1)); }
 const t=(diff-d0)/se, p=pAlt(t,alt,v=>tCdf(v,df)), c=tInv2(1-conf,df); return {a,b,diff,se,df,t,p,sp,lo:diff-c*se,hi:diff+c*se}; }
function prop1(x,n,p0,alt='ne'){ const ph=x/n, z=(ph-p0)/Math.sqrt(p0*(1-p0)/n), p=pAlt(z,alt,Phi), se=Math.sqrt(ph*(1-ph)/n), c=zInv(.975); return {ph,z,p,lo:ph-c*se,hi:ph+c*se}; }
function prop2(x1,n1,x2,n2,alt='ne'){ const p1=x1/n1,p2=x2/n2,pp=(x1+x2)/(n1+n2), z=(p1-p2)/Math.sqrt(pp*(1-pp)*(1/n1+1/n2)), p=pAlt(z,alt,Phi), se=Math.sqrt(p1*(1-p1)/n1+p2*(1-p2)/n2), c=zInv(.975); return {p1,p2,pp,diff:p1-p2,z,p,lo:p1-p2-c*se,hi:p1-p2+c*se}; }
function chi2Indep(T){ const R=T.length,C=T[0].length, rs=T.map(r=>sum(r)), cs=T[0].map((_,j)=>sum(T.map(r=>r[j]))), N=sum(rs);
 const E=T.map((r,i)=>r.map((_,j)=>rs[i]*cs[j]/N)), contrib=T.map((r,i)=>r.map((o,j)=>(o-E[i][j])**2/E[i][j])); const chi=sum(contrib.map(sum)), df=(R-1)*(C-1);
 return {E,contrib,chi,df,p:chi2Sf(chi,df),rs,cs,N,minE:Math.min(...E.flat())}; }
function fTest2(x,y){ const v1=variance(x),v2=variance(y),F=v1/v2,d1=x.length-1,d2=y.length-1,up=pFup(F,d1,d2); return {F,d1,d2,p:2*Math.min(up,1-up),ratio:Math.sqrt(F)}; }
function anova1(groups){ const all=groups.flat(), N=all.length, k=groups.length, gm=mean(all), ns=groups.map(g=>g.length), ms=groups.map(mean);
 const ssb=sum(groups.map((g,i)=>ns[i]*(ms[i]-gm)**2)), ssw=sum(groups.map((g,i)=>sum(g.map(v=>(v-ms[i])**2)))), sst=ssb+ssw, dfb=k-1, dfw=N-k, msb=ssb/dfb, msw=ssw/dfw, F=msb/msw;
 const s=Math.sqrt(msw); const press=sum(groups.map((g,i)=>sum(g.map(v=>((v-ms[i])/(1-1/ns[i]))**2))));
 return {k,N,gm,ns,ms,sds:groups.map(sdev),ssb,ssw,sst,dfb,dfw,msb,msw,F,p:pFup(F,dfb,dfw),s,r2:ssb/sst,r2adj:1-msw/(sst/(N-1)),r2pred:1-press/sst,eta2:ssb/sst,omega2:(ssb-dfb*msw)/(sst+msw)}; }
function leveneBF(groups){ const z=groups.map(g=>{ const md=median(g); return g.map(v=>Math.abs(v-md)); }); const A=anova1(z); return {W:A.F,p:A.p,df1:A.dfb,df2:A.dfw}; }
function bartlett(groups){ const k=groups.length, ns=groups.map(g=>g.length), N=sum(ns), vs=groups.map(variance), sp=sum(vs.map((v,i)=>(ns[i]-1)*v))/(N-k);
 const num=(N-k)*Math.log(sp)-sum(vs.map((v,i)=>(ns[i]-1)*Math.log(v))), den=1+(sum(ns.map(n=>1/(n-1)))-1/(N-k))/(3*(k-1)); const B=num/den; return {B,df:k-1,p:chi2Sf(B,k-1)}; }
function adTest(x){ const n=x.length,m=mean(x),s=sdev(x), z=[...x].sort((a,b)=>a-b).map(v=>(v-m)/s); let S=0;
 for(let i=0;i<n;i++){ const Fi=Math.min(1-1e-15,Math.max(1e-15,Phi(z[i]))), Fn=Math.min(1-1e-15,Math.max(1e-15,Phi(z[n-1-i]))); S+=(2*i+1)*(Math.log(Fi)+Math.log(1-Fn)); }
 const A2=-n-S/n, A=A2*(1+0.75/n+2.25/(n*n)); let p; if(A>=0.6) p=Math.exp(1.2937-5.709*A+0.0186*A*A); else if(A>=0.34) p=Math.exp(0.9177-4.279*A-1.38*A*A); else if(A>=0.2) p=1-Math.exp(-8.318+42.796*A-59.938*A*A); else p=1-Math.exp(-13.436+101.14*A-223.73*A*A);
 return {A2,A,p:Math.min(1,Math.max(0,p)),n,mean:m,sd:s}; }
function ranks(vals){ const idx=vals.map((v,i)=>i).sort((a,b)=>vals[a]-vals[b]), r=Array(vals.length); let ties=0;
 for(let i=0;i<idx.length;){ let j=i; while(j+1<idx.length&&vals[idx[j+1]]===vals[idx[i]]) j++; const rk=(i+j)/2+1; for(let k=i;k<=j;k++) r[idx[k]]=rk; const t=j-i+1; if(t>1) ties+=t*t*t-t; i=j+1; } return {r,ties}; }
function mannWhitney(x,y){ const n1=x.length,n2=y.length,N=n1+n2,{r,ties}=ranks([...x,...y]), W=sum(r.slice(0,n1)), U=W-n1*(n1+1)/2, mu=n1*n2/2, v=n1*n2/12*((N+1)-ties/(N*(N-1))), z=(U-mu-0.5*Math.sign(U-mu))/Math.sqrt(v);
 return {W,U,z,p:Math.min(1,2*normSf(Math.abs(z))),medX:median(x),medY:median(y)}; }
function wilcoxonSR(d){ const nz=d.filter(v=>v!==0), n=nz.length, {r,ties}=ranks(nz.map(Math.abs)), Tp=sum(r.filter((_,i)=>nz[i]>0)), mu=n*(n+1)/4, v=n*(n+1)*(2*n+1)/24-ties/48, z=(Tp-mu-0.5*Math.sign(Tp-mu))/Math.sqrt(v);
 return {n,Tp,z,p:Math.min(1,2*normSf(Math.abs(z))),med:median(d)}; }
function kruskal(groups){ const all=groups.flat(), N=all.length, {r,ties}=ranks(all); let off=0, S=0; const mr=[]; groups.forEach(g=>{ const R=sum(r.slice(off,off+g.length)); S+=R*R/g.length; mr.push(R/g.length); off+=g.length; });
 const H0=12/(N*(N+1))*S-3*(N+1), H=H0/(1-ties/(N**3-N)), df=groups.length-1; return {H,H0,df,p:chi2Sf(H,df),meanRanks:mr,meds:groups.map(median)}; }
function moodMedian(groups){ const M=median(groups.flat()), T=[groups.map(g=>g.filter(v=>v<=M).length),groups.map(g=>g.filter(v=>v>M).length)]; const c=chi2Indep(T); return {M,T,chi:c.chi,df:c.df,p:c.p}; }
function tukey(groups,conf=0.95){ const A=anova1(groups), k=A.k, df=A.dfw, s=A.s, qc=qtukey(conf,k,df), out=[];
 for(let i=0;i<k;i++) for(let j=i+1;j<k;j++){ const d=A.ms[j]-A.ms[i], se=s*Math.sqrt(1/A.ns[i]+1/A.ns[j]), t=d/se, q=Math.abs(t)*Math.SQRT2, w=qc/Math.SQRT2*se;
  out.push({i,j,d,se,t,p:1-ptukey(q,k,df),lo:d-w,hi:d+w,pF:pT2(Math.abs(t),df),tc:tInv2(1-conf,df)}); }
 return {A,pairs:out,qc}; }
function groupingLetters(ms,sigFn){ const k=ms.length, ord=ms.map((m,i)=>i).sort((a,b)=>ms[b]-ms[a]), groups=[];
 for(let a=0;a<k;a++){ const g=[ord[a]]; for(let b=a+1;b<k;b++){ if(g.every(i=>!sigFn(i,ord[b]))) g.push(ord[b]); else break; } if(!groups.some(G=>g.every(i=>G.includes(i)))) groups.push(g); }
 const L=Array(k).fill(''); groups.forEach((g,gi)=>g.forEach(i=>L[i]+=String.fromCharCode(65+gi))); return L; }

/* =================== OUTILS MINITAB | EXCEL =================== */
const mp=(...a)=>'<span class="menu-path">'+a.map(x=>`<span>${x}</span>`).join('<i>›</i>')+'</span>';
const opt=t=>`<span class="opt">${t}</span>`;
const A=n=>`<i class="ann">${n}</i>`;
const mfmt=v=>fmtS(v,4), mp3=p=>fmt(p,3);
function mtbWin(title,inner){ return `<div class="mtb"><div class="mtb-bar"><i></i><i></i><i></i><span>Minitab · Fenêtre Session — ${title}</span></div><div class="mtb-body">${inner}</div></div>`; }
function mtbTable(head,rows,cls=''){ return `<table class="${cls}">${head.some(h=>h!=='')?`<thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead>`:''}<tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`; }
function annList(items){ return `<div class="ann-list">${items.map((t,i)=>`<div>${A(i+1)}<span>${t}</span></div>`).join('')}</div>`; }
function xlLine(f,res,desc){ const shown=esc(f).replace(/([A-ZÉÈ][A-ZÉÈ0-9.]+)\(/g,'<b>$1</b>('); return `<div class="xl"><code>${shown}</code><span class="res">${res?'→ '+res:''}</span><button class="copy" data-copy="${esc(f)}">${IC.copy}Copier</button>${desc?`<div class="desc">${desc}</div>`:''}</div>`; }
const xlList=lines=>`<div class="xl-list">${lines.map(l=>xlLine(...l)).join('')}</div>`;
const steps=arr=>`<ol class="steps">${arr.map(s=>`<li>${s}</li>`).join('')}</ol>`;
const TOOLPAK=`<h4>Activer l'Utilitaire d'analyse (une seule fois)</h4><ol class="steps">
 <li>${mp('Fichier','Options','Compléments')}</li><li>En bas de la fenêtre, <b>Gérer : Compléments Excel</b>, puis <b>Atteindre…</b></li><li>Cochez ${opt('Analysis ToolPak')} (Utilitaire d'analyse), puis OK. Sur Mac : ${mp('Outils','Compléments Excel')}.</li><li>La commande apparaît dans ${mp('Données','Analyse','Utilitaire d\'analyse')}.</li></ol>`;
const TREND=`<h4>Courbe de tendance sur un nuage de points</h4><ol class="steps"><li>Sélectionnez les deux colonnes, puis ${mp('Insertion','Graphiques','Nuage de points')}.</li><li>Clic droit sur un point, <b>Ajouter une courbe de tendance…</b>, type <b>Linéaire</b>.</li><li>Cochez ${opt('Afficher l\'équation sur le graphique')} et ${opt('Afficher le coefficient de détermination (R²) sur le graphique')}.</li></ol>`;
const csvNote=`<p class="hint">Les formules supposent le CSV collé à partir de la cellule A1 (en-têtes en ligne 1). Séparateur « ; » et virgule décimale, comme dans Excel en français.</p>`;
const mtbNote=`<p class="hint">Libellés de la version française de Minitab ; ils peuvent varier légèrement selon la version (Minitab 21/22).</p>`;
function mtbReg(yname,xnames,cols,y,opts={}){
 const O=ols(cols,y), k=cols.length, p=k+1, lim=3*p/O.n;
 const anova=`<div class="ms">Analyse de variance</div><table><thead><tr><th>Source</th><th>DL</th><th>SomCar ajust</th><th>CM ajust</th><th>Valeur F</th><th>Valeur de p</th></tr></thead><tbody>
  <tr><td>Régression</td><td>${k}</td><td>${fmt(O.ssr,1)}</td><td>${fmt(O.ssr/k,1)}</td><td>${fmt(O.F,2)}${A(1)}</td><td>${mp3(O.pF)}</td></tr>
  ${xnames.map((n,j)=>{ const ss=O.t[j+1]**2*O.mse; return `<tr><td>&nbsp;&nbsp;${n}</td><td>1</td><td>${fmt(ss,1)}</td><td>${fmt(ss,1)}</td><td>${fmt(O.t[j+1]**2,2)}</td><td>${mp3(O.pv[j+1])}</td></tr>`; }).join('')}
  <tr><td>Erreur</td><td>${O.df}</td><td>${fmt(O.sse,1)}</td><td>${fmt(O.mse,2)}</td><td></td><td></td></tr>
  <tr><td>Total</td><td>${O.n-1}</td><td>${fmt(O.sst,1)}</td><td></td><td></td><td></td></tr></tbody></table>`;
 const summ=`<div class="ms">Récapitulatif du modèle</div><table><thead><tr><th>S${A(2)}</th><th>R carré</th><th>R carré (ajust)${A(3)}</th><th>R carré (prév)</th></tr></thead><tbody><tr><td>${fmt(O.s,4)}</td><td>${fmt(O.r2*100,2)} %</td><td>${fmt(O.r2adj*100,2)} %</td><td>${fmt(O.r2pred*100,2)} %</td></tr></tbody></table>`;
 const coef=`<div class="ms">Coefficients</div><table><thead><tr><th>Terme</th><th>Coef</th><th>Coef ErT</th><th>Valeur de T</th><th>Valeur de p${A(4)}</th><th>FIV${k>1?A(5):''}</th></tr></thead><tbody>
  <tr><td>Constante</td><td>${mfmt(O.beta[0])}</td><td>${mfmt(O.se[0])}</td><td>${fmt(O.t[0],2)}</td><td>${mp3(O.pv[0])}</td><td></td></tr>
  ${xnames.map((n,j)=>`<tr><td>${n}</td><td>${mfmt(O.beta[j+1])}</td><td>${mfmt(O.se[j+1])}</td><td>${fmt(O.t[j+1],2)}</td><td>${mp3(O.pv[j+1])}</td><td>${fmt(O.vif[j],2)}</td></tr>`).join('')}</tbody></table>`;
 const eq=`<div class="ms">Équation de régression${A(k>1?6:5)}</div><div class="eqline">${opts.eq||(yname+' = '+mfmt(O.beta[0])+xnames.map((n,j)=>(O.beta[j+1]<0?' - ':' + ')+mfmt(Math.abs(O.beta[j+1]))+' '+n).join(''))}</div>`;
 const unusual=O.res.map((e,i)=>({i,e,r:O.rstd[i],h:O.h[i]})).filter(o=>Math.abs(o.r)>2||o.h>lim);
 const un=unusual.length?`<div class="ms">Ajustements et diagnostics pour les observations aberrantes</div><table><thead><tr><th>Obs</th><th>${yname}</th><th>Ajust</th><th>Résid</th><th>Résid norm</th><th></th></tr></thead><tbody>${unusual.map(o=>`<tr><td>${o.i+1}</td><td>${fmt(y[o.i],2)}</td><td>${fmt(O.fit[o.i],2)}</td><td>${fmt(o.e,2)}</td><td>${fmt(o.r,2)}</td><td style="text-align:left">${Math.abs(o.r)>2?'R':''}${o.h>lim?(Math.abs(o.r)>2?' ':'')+'X':''}</td></tr>`).join('')}</tbody></table><div style="font-size:12px;color:var(--muted);margin-top:4px">R  Résidu important &nbsp;&nbsp; X  X inhabituel</div>`:`<div style="font-size:12.5px;color:var(--muted);margin-top:12px">(Aucune observation aberrante : Minitab n'affiche pas le tableau des diagnostics.)</div>`;
 const html=mtbWin('Ajuster un modèle de régression',`<div class="mt">Analyse de régression : ${yname} en fonction de ${xnames.join('; ')}</div>${anova}${summ}${coef}${eq}${un}`);
 const best=O.pv.slice(1).map((p,j)=>`${xnames[j]} : p = ${mp3(p)}`).join(', ');
 const legend=`<div class="ann-list">
  <div>${A(1)}<span><b>Test global</b> : F = ${fmt(O.F,2)}, p = ${mp3(O.pF)}. Si p &lt; 0,05, au moins un X explique Y.</span></div>
  <div>${A(2)}<span><b>S = ${fmt(O.s,3)}</b> : erreur type de prédiction, dans l'unité de Y. À comparer à la tolérance métier.</span></div>
  <div>${A(3)}<span><b>R² ajusté = ${fmt(O.r2adj*100,1)} %</b> : part de variation expliquée, pénalisée par le nombre de termes. Le R² prévisionnel (${fmt(O.r2pred*100,1)} %) mesure la capacité à prédire de nouvelles données.</span></div>
  <div>${A(4)}<span><b>Valeur de p de chaque terme</b> (${best}). Minitab affiche 0,000 quand p &lt; 0,0005.</span></div>
  ${k>1?`<div>${A(5)}<span><b>FIV</b> : au-delà de 5, multicolinéarité à surveiller ; au-delà de 10, problématique.</span></div>`:''}
  <div>${A(k>1?6:5)}<span><b>Équation</b> à utiliser pour prévoir, dans la plage observée des X uniquement.</span></div></div>`;
 return html+legend; }
function droiteregGrid(O,names){ const k=names.length, rev=[...Array(k).keys()].reverse(); const head=rev.map(j=>names[j]).concat(['Constante']);
 const row=(lbl,vals)=>`<tr><td class="l">${lbl}</td>${vals.map(v=>`<td>${v}</td>`).join('')}</tr>`; const blank=n=>Array(n).fill('#N/A');
 return `<div style="overflow-x:auto"><table class="xgrid"><thead><tr><th></th>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>
  ${row('Coefficients',rev.map(j=>fmt(O.beta[j+1],4)).concat([fmt(O.beta[0],4)]))}
  ${row('Erreurs types',rev.map(j=>fmt(O.se[j+1],4)).concat([fmt(O.se[0],4)]))}
  ${row('R² · S',[fmt(O.r2,4),fmt(O.s,4),...blank(k-1)])}
  ${row('F · ddl',[fmt(O.F,2),O.df,...blank(k-1)])}
  ${row('SCR · SCE',[fmt(O.ssr,1),fmt(O.sse,1),...blank(k-1)])}</tbody></table></div>`; }
const TOOLS={};
function buildTool(el){ const key=el.dataset.tool; const render=()=>{ const T=TOOLS[key](), tab=el._tab||'mtb';
  el.className='tool'; el.innerHTML=`<div class="tool-head"><div class="tt"><span class="lab-badge" style="background:linear-gradient(135deg,var(--navy-c),var(--blue))">Module pratique</span>${T.title}</div><div class="tool-tabs"><button data-t="mtb" class="${tab==='mtb'?'on':''}"><span class="dot" style="background:#5a9e2f"></span>Minitab</button><button data-t="xl" class="${tab==='xl'?'on':''}"><span class="dot" style="background:#107c41"></span>Excel</button></div>${T.csv?`<button class="tbtn" data-csv="${T.csv}">${IC.download}CSV</button>`:''}</div>
  <div class="tool-pane ${tab==='mtb'?'on':''}" data-t="mtb">${T.mtb}</div><div class="tool-pane ${tab==='xl'?'on':''}" data-t="xl">${T.xl}</div>`; };
 el._render=render;
 el.addEventListener('click',e=>{ const b=e.target.closest('.tool-tabs button'); if(b){ el._tab=b.dataset.t; $$('.tool-tabs button',el).forEach(x=>x.classList.toggle('on',x===b)); $$('.tool-pane',el).forEach(p=>p.classList.toggle('on',p.dataset.t===b.dataset.t)); } });
 render(); }
function initTools(){ $$('[data-tool]').forEach(buildTool); }
function refreshTool(key){ const el=$(`[data-tool="${key}"]`); if(el&&el._render) el._render(); }
const CSV={};
document.addEventListener('click',e=>{ const c=e.target.closest('[data-copy]'); if(c){ copyText(c.dataset.copy,c); return; } const d=e.target.closest('[data-csv]'); if(d){ const f=CSV[d.dataset.csv]; if(f){ const o=f(); downloadCSV(o.name,o.headers,o.rows); } } });
/* generic CSV builders */
const csvCols=(name,headers,cols)=>()=>{ const n=Math.max(...cols.map(c=>c.length)); return {name,headers,rows:Array.from({length:n},(_,i)=>cols.map(c=>c[i]===undefined?'':c[i]))}; };
const csvStacked=(name,groupNames,groups,yname,gname)=>()=>({name,headers:[gname,yname],rows:groups.flatMap((g,i)=>g.map(v=>[groupNames[i],v]))});

/* =================== DRAW HELPERS =================== */
function boxplot(P,x,vals,w,color){ const d=desc(vals), ctx=P.ctx, iqr=d.q3-d.q1, lo=Math.min(...vals.filter(v=>v>=d.q1-1.5*iqr)), hi=Math.max(...vals.filter(v=>v<=d.q3+1.5*iqr)), X=P.X(x), hw=w/2;
 ctx.save(); ctx.strokeStyle=color; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(X,P.Y(lo)); ctx.lineTo(X,P.Y(d.q1)); ctx.moveTo(X,P.Y(d.q3)); ctx.lineTo(X,P.Y(hi)); ctx.moveTo(X-hw/2,P.Y(lo)); ctx.lineTo(X+hw/2,P.Y(lo)); ctx.moveTo(X-hw/2,P.Y(hi)); ctx.lineTo(X+hw/2,P.Y(hi)); ctx.stroke();
 ctx.fillStyle=alpha(color,.16); ctx.beginPath(); ctx.roundRect?ctx.roundRect(X-hw,P.Y(d.q3),2*hw,P.Y(d.q1)-P.Y(d.q3),6):ctx.rect(X-hw,P.Y(d.q3),2*hw,P.Y(d.q1)-P.Y(d.q3)); ctx.fill(); ctx.stroke();
 ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(X-hw,P.Y(d.med)); ctx.lineTo(X+hw,P.Y(d.med)); ctx.stroke(); ctx.restore();
 vals.filter(v=>v<lo||v>hi).forEach(v=>{ ctx.save(); ctx.strokeStyle=COL.red; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(X-4,P.Y(v)-4); ctx.lineTo(X+4,P.Y(v)+4); ctx.moveTo(X+4,P.Y(v)-4); ctx.lineTo(X-4,P.Y(v)+4); ctx.stroke(); ctx.restore(); });
 return d; }
function jitterDots(P,x,vals,color,spread=0.18,seed=1){ const r=rng(seed); vals.forEach(v=>{ const jx=x+(r()-.5)*2*spread; P.dot(jx,v,4.2,alpha(color,.85),COL.card,1.2); P.hit(jx,v,tipRow('Valeur',fmt(v,1))); }); }
function niceRange(vals,padFrac=0.08){ const lo=Math.min(...vals),hi=Math.max(...vals),p=(hi-lo||1)*padFrac; return [lo-p,hi+p]; }
function normCurve(P,mu,sd,scale,color,w=2){ const pts=[]; for(let i=0;i<=160;i++){ const x=P.x0+(P.x1-P.x0)*i/160; pts.push([x,scale*normPdf((x-mu)/sd)/sd]); } P.path(pts,color,w); return pts; }

/* =================== KIT DE PAGE =================== */
const statH=(k,v,cls='',sm=true)=>`<div class="stat ${cls}"><div class="k">${k}</div><div class="v${sm?' sm':''}">${v}</div></div>`;
function bindRange(id,outFmt,cb){ const el=$('#'+id), o=$('#'+id+'Out'); const f=()=>{ rangeFill(el); if(o) o.textContent=outFmt(+el.value); }; el.addEventListener('input',()=>{ f(); cb&&cb(); }); f(); return ()=>+el.value; }
function verdictH(rej,txt){ return `<div class="verdict ${rej?'rej':'keep'}"><span class="vi">${rej?'✓':'='}</span><span>${txt}</span></div>`; }
function histo(vals,lo,hi,nb){ const w=(hi-lo)/nb, c=Array(nb).fill(0); vals.forEach(v=>{ let i=Math.floor((v-lo)/w); if(i===nb&&v<=hi) i=nb-1; if(i>=0&&i<nb) c[i]++; }); return {c,w,lo}; }
function drawBars(P,H,color,scale=1){ const ctx=P.ctx; ctx.save(); H.c.forEach((c,i)=>{ if(!c) return; const xa=P.X(H.lo+i*H.w), xb=P.X(H.lo+(i+1)*H.w), y=P.Y(c*scale); ctx.fillStyle=alpha(color,.28); ctx.fillRect(xa+0.5,y,xb-xa-1,P.Y(0)-y); ctx.fillStyle=color; ctx.fillRect(xa+0.5,y,xb-xa-1,2); }); ctx.restore(); }
function shade(P,f,a,b,color,N=120){ if(b<=a) return; const up=[],lo=[]; for(let i=0;i<=N;i++){ const x=a+(b-a)*i/N; up.push([x,f(x)]); lo.push([x,0]); } P.area(up,lo,color); }
function curve(P,f,a,b,color,w=2,dash,N=200){ const pts=[]; for(let i=0;i<=N;i++){ const x=a+(b-a)*i/N; pts.push([x,f(x)]); } P.path(pts,color,w,dash); return pts; }
const tcrit=(conf,df)=>tInv2(1-conf,df);
const zcrit=conf=>zInv(1-(1-conf)/2);
const pct=(v,d=1)=>fmt(v*100,d)+' %';

function drawICLine(cv,vals,m,lo,hi,ref,refLbl){ const all=[...vals,lo,hi].concat(ref!=null?[ref]:[]), [a,b]=niceRange(all,.06);
 const P=plot(cv,{x:[a,b],y:[0,1],noY:true,noGrid:false}); const r=rng(3); P.clip();
 vals.forEach(v=>{ const y=.55+r()*.38; P.dot(v,y,4,alpha(COL.navy,.55),COL.card,1); P.hit(v,y,tipRow('Valeur',fmt(v,1))); });
 const ctx=P.ctx; ctx.save(); ctx.fillStyle=alpha(COL.blue,.16); ctx.fillRect(P.X(lo),P.Y(.42),P.X(hi)-P.X(lo),P.Y(.12)-P.Y(.42)); ctx.restore();
 P.line(lo,.27,hi,.27,COL.blue,4); P.line(lo,.16,lo,.38,COL.blue,2.4); P.line(hi,.16,hi,.38,COL.blue,2.4); P.dot(m,.27,6,COL.blue,COL.card,2);
 P.hit(m,.27,`Moyenne : <b>${fmt(m,2)}</b><br>IC : [${fmt(lo,2)} ; ${fmt(hi,2)}]`);
 if(ref!=null){ P.line(ref,0.04,ref,0.97,COL.orange,2,[5,4]); P.label(refLbl,P.X(ref)+5,P.Y(.08),COL.orange); } P.unclip(); }
function lchoose(n,k){ return lgamma(n+1)-lgamma(k+1)-lgamma(n-k+1); }
function lfact(n){ return n<2?0:lgamma(n+1); }
function fisher2x2(a,b,c,d){ const r1=a+b,c1=a+c,N=a+b+c+d, lp=x=>lfact(r1)+lfact(N-r1)+lfact(c1)+lfact(N-c1)-lfact(N)-lfact(x)-lfact(r1-x)-lfact(c1-x)-lfact(N-r1-c1+x);
 const p0=lp(a), lo=Math.max(0,r1+c1-N), hi=Math.min(r1,c1); let p=0; for(let x=lo;x<=hi;x++){ const v=lp(x); if(v<=p0+1e-7) p+=Math.exp(v); } return Math.min(1,p); }
function chi2LR(T){ const c=chi2Indep(T); let g=0; T.forEach((r,i)=>r.forEach((o,j)=>{ if(o>0) g+=2*o*Math.log(o/c.E[i][j]); })); return {G:g,p:chi2Sf(g,c.df)}; }
function nProp2(p1,p2,alpha,power){ const pb=(p1+p2)/2, za=zInv(1-alpha/2), zb=zInv(power); return Math.ceil((za*Math.sqrt(2*pb*(1-pb))+zb*Math.sqrt(p1*(1-p1)+p2*(1-p2)))**2/((p1-p2)**2)); }
function probPlot(P,x,color){ const s=[...x].sort((a,b)=>a-b), n=s.length, m=mean(x), sd=sdev(x); s.forEach((v,i)=>{ const q=zInv((i+1-0.3)/(n+0.4)); P.dot(v,q,4.2,alpha(color,.85),COL.card,1.2); P.hit(v,q,tipRow('Valeur',fmt(v,1))+'<br>'+tipRow('Quantile normal',fmt(q,2))); }); return {m,sd}; }

function boxDots(cv,groups,names,cols,ylab){ const all=groups.flat(), [lo,hi]=niceRange(all,.1), k=groups.length;
 const P=plot(cv,{x:[0.4,k+0.6],y:[lo,hi],noX:true,ylabel:ylab}); P.clip(); groups.forEach((g,i)=>{ boxplot(P,i+1,g,Math.min(46,P.pw/(k*4)),cols[i%cols.length]); jitterDots(P,i+1,g,cols[i%cols.length],0.12,i+3); const m=mean(g); P.ctx.save(); P.ctx.fillStyle=COL.card; P.ctx.strokeStyle=COL.text; P.ctx.lineWidth=1.8; P.ctx.beginPath(); const X=P.X(i+1),Y=P.Y(m); P.ctx.moveTo(X,Y-6); P.ctx.lineTo(X+6,Y); P.ctx.lineTo(X,Y+6); P.ctx.lineTo(X-6,Y); P.ctx.closePath(); P.ctx.fill(); P.ctx.stroke(); P.ctx.restore(); P.hit(i+1,m,`${names[i]}<br>Moyenne : <b>${fmt(m,2)}</b><br>Médiane : ${fmt(median(g),2)}`); });
 P.unclip(); groups.forEach((g,i)=>P.label(names[i],P.X(i+1),P.H-10,COL.muted,'center',700)); return P; }
/* =================== SHELL COMMUN =================== */
const tipRow=(k,v)=>`${k} : <b>${v}</b>`;
const THEME_KEY='bb-theme';
function getProg(slug){ try{ return +localStorage.getItem('bb-progress-'+slug)||0; }catch(e){ return 0; } }
function setTheme(t){ document.documentElement.dataset.theme=t; const b=$('#themeBtn'); if(b) b.innerHTML=(t==='dark'?IC.sun:IC.moon)+`<span id="themeLbl">${t==='dark'?'Clair':'Sombre'}</span>`; try{ localStorage.setItem(THEME_KEY,t); }catch(e){} if(typeof redrawAll==='function') redrawAll(); }
(function(){ let t=null; try{ t=localStorage.getItem(THEME_KEY); }catch(e){} if(t==='dark') document.documentElement.dataset.theme='dark'; })();
function initThemeBtn(){ const b=$('#themeBtn'); if(!b) return; setTheme(document.documentElement.dataset.theme==='dark'?'dark':'light'); b.addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark')); }
function initCourseSwitch(){ const sw=$('#courseSwitch'); if(!sw) return; const pop=$('.course-pop',sw);
 pop.innerHTML=COURSES.map(c=>`<a href="${c.file}" class="${c.slug===PAGE_SLUG?'cur':''}"><span class="ci2" style="background:${c.color}">${c.n}</span><span>${c.title}<small>${c.sub}</small></span><span class="pb">${Math.round(getProg(c.slug)*100)} %</span></a>`).join('');
 $('button',sw).addEventListener('click',e=>{ e.stopPropagation(); sw.classList.toggle('open'); }); document.addEventListener('click',e=>{ if(!sw.contains(e.target)) sw.classList.remove('open'); }); }
function heroDeco(svg,seed=5){ if(!svg) return; const r=rng(seed); let dots='';
 for(let i=0;i<34;i++){ const x=60+i*12+(r()-.5)*10, y=330-i*7.2+randn(r)*22; dots+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(3+r()*3).toFixed(1)}" fill="#fff" opacity="${(.35+r()*.5).toFixed(2)}"><animate attributeName="opacity" values=".2;.9;.2" dur="${(3+r()*4).toFixed(1)}s" begin="${(r()*3).toFixed(1)}s" repeatCount="indefinite"/></circle>`; }
 svg.innerHTML=`<defs><linearGradient id="hg" x1="0" x2="1"><stop offset="0" stop-color="#96CD32" stop-opacity=".2"/><stop offset="1" stop-color="#96CD32"/></linearGradient></defs><path d="M40 360 L480 70 L480 120 L40 400 Z" fill="#fff" opacity=".06"/>${dots}<line x1="40" y1="372" x2="480" y2="96" stroke="url(#hg)" stroke-width="4" stroke-linecap="round" stroke-dasharray="560" stroke-dashoffset="560"><animate attributeName="stroke-dashoffset" from="560" to="0" dur="1.6s" begin=".3s" fill="freeze"/></line>`; }
function heroBell(svg){ if(!svg) return; const pts=[]; for(let i=0;i<=100;i++){ const x=i/100, z=(x-.55)*7; pts.push(`${(40+x*440).toFixed(1)},${(360-260*Math.exp(-z*z/2)).toFixed(1)}`); }
 const pts2=[]; for(let i=0;i<=100;i++){ const x=i/100, z=(x-.72)*7; pts2.push(`${(40+x*440).toFixed(1)},${(360-200*Math.exp(-z*z/2)).toFixed(1)}`); }
 svg.innerHTML=`<polyline points="${pts.join(' ')}" fill="rgba(255,255,255,.08)" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-dasharray="900" stroke-dashoffset="900"><animate attributeName="stroke-dashoffset" from="900" to="0" dur="1.6s" fill="freeze"/></polyline><polyline points="${pts2.join(' ')}" fill="none" stroke="#96CD32" stroke-width="3" stroke-dasharray="900" stroke-dashoffset="900"><animate attributeName="stroke-dashoffset" from="900" to="0" dur="1.6s" begin=".5s" fill="freeze"/></polyline><line x1="40" y1="360" x2="480" y2="360" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>`; }
function heroBoxes(svg){ if(!svg) return; const r=rng(9); let s=''; [150,200,130,240].forEach((m,i)=>{ const x=120+i*95; s+=`<g style="transform-origin:${x}px 360px;animation:grow 1s ${.2+i*.15}s both cubic-bezier(.2,.8,.2,1)"><line x1="${x}" y1="${m-70}" x2="${x}" y2="${m+90}" stroke="#fff" stroke-opacity=".6" stroke-width="2"/><rect x="${x-26}" y="${m-30}" width="52" height="70" rx="8" fill="rgba(255,255,255,.12)" stroke="#fff" stroke-opacity=".8" stroke-width="2"/><line x1="${x-26}" y1="${m+4}" x2="${x+26}" y2="${m+4}" stroke="#96CD32" stroke-width="3"/></g>`; for(let k=0;k<7;k++) s+=`<circle cx="${x+(r()-.5)*40}" cy="${m+randn(r)*28}" r="3" fill="#fff" opacity=".6"/>`; }); svg.innerHTML=s; }
function initCourse(){
 const secs=$$('section.chap'), toc=$('#toc');
 secs.forEach((s,i)=>{ const li=document.createElement('li'); li.innerHTML=`<a href="#${s.id}"><span class="n">${i+1}</span>${s.dataset.title}</a>`; toc.appendChild(li); });
 const links=$$('#toc a'); let best=getProg(PAGE_SLUG); const ml=$('a[href="#memoSec"]'); if(ml&&secs.length) ml.setAttribute('href','#'+secs[secs.length-1].id);
 function onScroll(){ const st=scrollY, h=document.documentElement.scrollHeight-innerHeight, pct=h>0?Math.min(1,st/h):0;
  $('#progTop').style.width=(pct*100)+'%'; $('#ring').style.strokeDashoffset=113.1*(1-pct); $('#readPct').textContent=Math.round(pct*100)+' %';
  if(pct>best+0.01||pct>0.985&&best<1){ best=pct>0.985?1:pct; try{ localStorage.setItem('bb-progress-'+PAGE_SLUG,best.toFixed(3)); }catch(e){} }
  let cur=-1; secs.forEach((s,i)=>{ if(s.getBoundingClientRect().top<innerHeight*0.35) cur=i; });
  links.forEach((a,i)=>{ a.classList.toggle('active',i===cur); a.classList.toggle('done',i<cur); }); }
 addEventListener('scroll',onScroll,{passive:true}); onScroll();
 const body=document.body; $('#menuBtn').addEventListener('click',()=>body.classList.toggle('nav-open')); $('#backdrop').addEventListener('click',()=>body.classList.remove('nav-open'));
 links.forEach(a=>a.addEventListener('click',()=>body.classList.remove('nav-open')));
 initThemeBtn(); initCourseSwitch();
 const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }),{rootMargin:'0px 0px -6% 0px'});
 $$('.chap-head, .grid3>.card').forEach(el=>{ el.classList.add('reveal'); io.observe(el); });
 addEventListener('beforeprint',()=>$$('.reveal').forEach(e=>e.classList.add('in')));
 const i=COURSES.findIndex(c=>c.slug===PAGE_SLUG), np=$('#nextPrev');
 if(np){ const pv=COURSES[i-1], nx=COURSES[i+1]; np.innerHTML=(pv?`<a href="${pv.file}"><small>← Cours précédent</small><b>${pv.title}</b></a>`:`<a href="index.html"><small>← Retour</small><b>Menu des cours</b></a>`)+(nx?`<a class="nx" href="${nx.file}"><small>Cours suivant →</small><b>${nx.title}</b></a>`:`<a class="nx" href="index.html"><small>Fin du parcours →</small><b>Menu des cours</b></a>`); }
}
function buildPitfalls(sel,items){ $(sel).innerHTML=items.map(([t,d],i)=>`<div class="card hov" style="display:flex;gap:14px"><div style="flex:none;width:30px;height:30px;border-radius:9px;background:color-mix(in srgb,var(--red) 14%,transparent);color:var(--red);display:grid;place-items:center;font-weight:800">${i+1}</div><div><h4 style="margin:0 0 4px">${t}</h4><p style="margin:0;font-size:14.5px;color:var(--muted)">${d}</p></div></div>`).join(''); }
function buildChecklist(sel,key,items,doneMsg){ const box=$(sel); let st=[]; try{ st=JSON.parse(localStorage.getItem(key)||'[]'); }catch(e){}
 items.forEach(([t,s],i)=>{ const l=document.createElement('label'); l.className='check'+(st[i]?' on':''); l.innerHTML=`<input type="checkbox" ${st[i]?'checked':''}><span class="cb"></span><span><b>${t}</b><small>${s}</small></span>`; box.appendChild(l);
  $('input',l).addEventListener('change',e=>{ st[i]=e.target.checked; l.classList.toggle('on',st[i]); try{ localStorage.setItem(key,JSON.stringify(st)); }catch(e){} upd(); }); });
 function upd(){ const n=items.filter((_,i)=>st[i]).length; $('#checkBar').style.width=(n/items.length*100)+'%'; $('#checkTxt').textContent=n===items.length?doneMsg:`${n} sur ${items.length} points vérifiés.`; } upd(); }
function buildQuiz(Q0){ const Q=Q0.map((q,i)=>{ const r=rng(31+i*7), idx=q[1].map((_,j)=>j); for(let k=idx.length-1;k>0;k--){ const m=Math.floor(r()*(k+1)); [idx[k],idx[m]]=[idx[m],idx[k]]; } return [q[0],idx.map(j=>q[1][j]),idx.indexOf(q[2]),...q.slice(3)]; }); const box=$('#quiz'), ans=Array(Q.length).fill(null), L='ABCD';
 function render(){ box.innerHTML=Q.map(([q,o],i)=>`<div class="q" data-i="${i}"><div class="qh"><span class="qn">${i+1}</span><span>${q}</span></div><div class="opts">${o.map((t,j)=>`<button data-j="${j}"><span class="l">${L[j]}</span>${t}</button>`).join('')}</div><div class="fb"></div></div>`).join(''); score(); }
 function score(){ const s=ans.filter((a,i)=>a===Q[i][2]).length, done=ans.filter(a=>a!==null).length; $('#score').textContent=`${s} / ${Q.length}`; $('#scoreBar').style.width=(done/Q.length*100)+'%';
  if(done===Q.length) toast(s>=8?`Bravo : ${s}/${Q.length}, niveau Black Belt !`:s>=5?`${s}/${Q.length} : relisez les chapitres concernés.`:`${s}/${Q.length} : reprenez le cours pas à pas.`); }
 box.addEventListener('click',e=>{ const b=e.target.closest('.opts button'); if(!b) return; const q=b.closest('.q'), i=+q.dataset.i, j=+b.dataset.j; if(ans[i]!==null) return; ans[i]=j; const ok=j===Q[i][2];
  $$('button',q).forEach((x,k)=>{ x.disabled=true; if(k===Q[i][2]) x.classList.add('right'); else if(k===j) x.classList.add('wrong'); });
  q.classList.add('answered',ok?'ok':'ko'); $('.fb',q).innerHTML=(ok?'<b style="color:var(--ok)">Bonne réponse.</b> ':'<b style="color:var(--red)">Pas tout à fait.</b> ')+Q[i][3]; score(); });
 $('#quizReset').addEventListener('click',()=>{ ans.fill(null); render(); }); render(); }
function buildMemo(sel,items){ $(sel).innerHTML=items.map(([k,f,s])=>`<div class="card"><div class="k">${k}</div><div class="f">${f}</div><small>${s}</small></div>`).join(''); }
function buildCorresp(sel,rows){ $(sel).innerHTML=`<thead><tr><th>Besoin</th><th>Minitab (français)</th><th>Excel (français)</th></tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td style="white-space:normal;text-align:left">${c}</td>`).join('')}</tr>`).join('')}</tbody>`; }
function finishPage(){ icons(); $$('input[type=range]').forEach(rangeFill); }
