/* =================== DATASETS =================== */
const DS={};
DS.simple={x:DATA.simple.rows.map(r=>r[0]),y:DATA.simple.rows.map(r=>r[1])};
DS.mult={x1:DATA.multiple.rows.map(r=>r[0]),x2:DATA.multiple.rows.map(r=>r[1]),x3:DATA.multiple.rows.map(r=>r[2]),y:DATA.multiple.rows.map(r=>r[3])};
DS.cas={id:DATA.cas.rows.map(r=>r[0]),x:DATA.cas.rows.map(r=>r[1]),y:DATA.cas.rows.map(r=>r[2])};
DS.tr={x:DATA.transfo.rows.map(r=>r[0]),y:DATA.transfo.rows.map(r=>r[1])};
const dsCSV=(key,file)=>()=>({name:file,headers:DATA[key].cols,rows:DATA[key].rows});
CSV.simple=dsCSV('simple','regression_simple_duree_distance.csv');
CSV.multiple=dsCSV('multiple','regression_multiple_duree.csv');
CSV.cas=dsCSV('cas','cas_enedis_vegetation_coupure.csv');
CSV.transfo=dsCSV('transfo','transformations_vent_incidents.csv');

/* =================== LAB 1 : CORRELATION =================== */
(function(){
 const cv=$('#cvCorr'), rho=$('#rho'), nEl=$('#nCorr'), lineT=$('#corrLine'); let seed=4, pts=[], shown=[];
 function gen(){ const r=rng(seed), n=+nEl.value, p=+rho.value, out=[]; for(let i=0;i<n;i++){ const a=randn(r), b=randn(r); out.push([50+14*a,50+14*(p*a+Math.sqrt(Math.max(0,1-p*p))*b)]); } return out; }
 function stats(){ const x=pts.map(p=>p[0]), y=pts.map(p=>p[1]), r=corr(x,y), n=pts.length;
  $('#rVal').textContent=fmt(r,3); $('#r2Val').textContent=fmtPct(r*r); $('#r2Bar').style.width=(r*r*100)+'%';
  const a=Math.abs(r), force=a<0.3?'faible':a<0.7?'modérée':a<0.9?'forte':'très forte'; $('#rTxt').textContent=(a<0.1?'Pas de lien linéaire':'Liaison '+force+(r>0?', positive':', négative'));
  const p=corrP(r,n); $('#rP').innerHTML=fmtP(p)+' '+(p<0.05?'<span class="badge ok">significatif</span>':'<span class="badge ko">non significatif</span>'); }
 function draw(){ const P=plot(cv,{x:[5,95],y:[5,95],xlabel:'X',ylabel:'Y'}); P.clip();
  if(lineT.checked && shown.length>2){ const L=linreg(shown.map(p=>p[0]),shown.map(p=>p[1])); if(L) P.line(5,L.b0+L.b1*5,95,L.b0+L.b1*95,COL.green,3); }
  const r=shown.length>60?3.6:4.8; shown.forEach(p=>P.dot(p[0],p[1],r,alpha(COL.blue,.78),COL.card,1.2)); P.unclip();
  pts.forEach(p=>P.hit(p[0],p[1],tipRow('X',fmt(p[0],1))+'<br>'+tipRow('Y',fmt(p[1],1)))); }
 function update(anim=true){ const target=gen(); const from=shown.length===target.length?shown.map(p=>p.slice()):target.map(p=>[p[0],50]); pts=target; stats();
  if(anim) animate('corr',650,t=>{ shown=target.map((p,i)=>[lerp(from[i][0],p[0],t),lerp(from[i][1],p[1],t)]); draw(); }); else { shown=target; draw(); } }
 rho.addEventListener('input',()=>{ $('#rhoOut').textContent=fmt(+rho.value,2); rangeFill(rho); update(); });
 nEl.addEventListener('input',()=>{ $('#nOut').textContent=nEl.value; rangeFill(nEl); update(); });
 $('#corrNew').addEventListener('click',()=>{ seed++; update(); }); lineT.addEventListener('change',draw);
 rangeFill(rho); rangeFill(nEl); reg(cv,draw); update(false);
 CSV.corr=()=>({name:'correlation_simulee.csv',headers:['X','Y'],rows:pts.map(p=>[+p[0].toFixed(2),+p[1].toFixed(2)])});
})();

/* =================== ANSCOMBE =================== */
(function(){
 const xs=[10,8,13,9,11,14,6,4,12,7,5], x4=[8,8,8,8,8,8,8,19,8,8,8];
 const sets=[{n:'I',x:xs,y:[8.04,6.95,7.58,8.81,8.33,9.96,7.24,4.26,10.84,4.82,5.68],t:'Linéaire, bruit normal'},
  {n:'II',x:xs,y:[9.14,8.14,8.74,8.77,9.26,8.10,6.13,3.10,9.13,7.26,4.74],t:'Relation courbe'},
  {n:'III',x:xs,y:[7.46,6.77,12.74,7.11,7.81,8.84,6.08,5.39,8.15,6.42,5.73],t:'Un point aberrant'},
  {n:'IV',x:x4,y:[6.58,5.76,7.71,8.84,8.47,7.04,5.25,12.50,5.56,7.91,6.89],t:'Un point à fort levier'}];
 const box=$('#anscombe');
 sets.forEach((s,k)=>{ const L=linreg(s.x,s.y); const d=document.createElement('div'); d.className='card hov'; d.style.padding='12px';
  d.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px"><b>Jeu ${s.n}</b><span class="badge blue">r = ${fmt(L.r,3)}</span></div><canvas class="chart sm" style="height:150px"></canvas><div style="font-size:12.5px;color:var(--muted);margin-top:6px">${s.t}<br><span class="m" style="font-size:13px">ŷ = ${fmt(L.b0,2)} + ${fmt(L.b1,3)} x</span></div>`;
  box.appendChild(d); const cv=$('canvas',d);
  reg(cv,()=>{ const P=plot(cv,{x:[2,20],y:[2,14],small:true,m:{l:26,b:22}}); P.clip(); P.line(2,L.b0+L.b1*2,20,L.b0+L.b1*20,COL.green,2.2); s.x.forEach((x,i)=>{ P.dot(x,s.y[i],4,COL.blue,COL.card,1.2); P.hit(x,s.y[i],tipRow('x',fmt(x,0))+' · '+tipRow('y',fmt(s.y[i],2))); }); P.unclip(); }); });
})();

/* =================== LAB 2 : REGRESSION SIMPLE INTERACTIVE =================== */
const S1={pts:DATA.simple.rows.map(r=>[r[0],r[1]]),L:null,subs:[],emit(){ this.L=linreg(this.pts.map(p=>p[0]),this.pts.map(p=>p[1])); this.subs.forEach(f=>f()); }};
(function(){
 const cv=$('#cv1'), XR=[0,50], YR=[0,200]; let drag=-1, erase=false;
 const resT=$('#l1Res'), sqT=$('#l1Sq');
 function draw(){ const P=plot(cv,{x:XR,y:YR,xlabel:'Distance (km)',ylabel:'Durée (min)'}), L=S1.L, ctx=P.ctx; P.clip();
  if(L){ if(sqT.checked){ S1.pts.forEach(([x,y],i)=>{ const yh=L.fit[i], side=Math.abs(P.Y(y)-P.Y(yh)); let px=P.X(x); if(px+side>P.m.l+P.pw) px-=side; ctx.fillStyle=alpha(COL.orange,.16); ctx.strokeStyle=alpha(COL.orange,.6); ctx.lineWidth=1; ctx.fillRect(px,Math.min(P.Y(y),P.Y(yh)),side,side); ctx.strokeRect(px,Math.min(P.Y(y),P.Y(yh)),side,side); }); }
   if(resT.checked) S1.pts.forEach(([x,y],i)=>P.line(x,y,x,L.fit[i],alpha(COL.red,.75),1.6,[4,3]));
   ctx.save(); ctx.shadowColor=alpha(COL.blue,.35); ctx.shadowBlur=10; P.line(XR[0],L.b0+L.b1*XR[0],XR[1],L.b0+L.b1*XR[1],COL.blue,3); ctx.restore();
   P.dot(L.mx,L.my,6,COL.card,COL.green,2.5); }
  S1.pts.forEach(([x,y],i)=>P.dot(x,y,i===drag?8:6.5,i===drag?COL.navy:COL.blue,COL.card,2.2)); P.unclip();
  if(L) P.label('(x̄ ; ȳ)',P.X(L.mx)+10,P.Y(L.my)+14,COL.greenD,'left',700);
  cv._cursor=erase?'not-allowed':'crosshair'; }
 cv._hoverFn=(px,py)=>{ const P=cv._P; if(!P) return null; let best=-1,bd=14*14; S1.pts.forEach(([x,y],i)=>{ const d=(P.X(x)-px)**2+(P.Y(y)-py)**2; if(d<bd){ bd=d; best=i; } });
  if(best<0) return null; const [x,y]=S1.pts[best], L=S1.L; return {html:`Point ${best+1}<br>${tipRow('Distance',fmt(x,1)+' km')}<br>${tipRow('Durée',fmt(y,1)+' min')}`+(L?`<br>${tipRow('Ajusté ŷ',fmt(L.fit[best],1))}<br>${tipRow('Résidu e',fmt(L.res[best],1))}`:'')}; };
 function stats(){ const L=S1.L;
  if(!L){ ['#l1Eq','#l1R2','#l1R2a','#l1S'].forEach(s=>$(s).textContent='—'); $('#l1Sce').textContent='n = '+S1.pts.length+' (3 points minimum)'; return; }
  $('#l1Eq').innerHTML='ŷ = '+fmt(L.b0,2)+sgnTerm(L.b1,3,'x'); $('#l1R2').textContent=fmtPct(L.r2); $('#l1R2Bar').style.width=(Math.max(0,L.r2)*100)+'%';
  $('#l1R2a').textContent=fmtPct(L.r2adj); $('#l1S').textContent=fmt(L.s,2)+' min'; $('#l1Sce').textContent=fmt(L.sse,1)+' · n = '+L.n; }
 S1.subs.push(()=>{ stats(); draw(); });
 const loc=e=>{ const r=cv.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; };
 const near=(px,py)=>{ const P=cv._P; let best=-1,bd=13*13; S1.pts.forEach(([x,y],i)=>{ const d=(P.X(x)-px)**2+(P.Y(y)-py)**2; if(d<bd){ bd=d; best=i; } }); return best; };
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 cv.addEventListener('pointerdown',e=>{ const [px,py]=loc(e), P=cv._P, i=near(px,py);
  if(erase){ if(i>=0 && S1.pts.length>3){ S1.pts.splice(i,1); S1.emit(); } else if(i>=0) toast('Gardez au moins 3 points'); return; }
  if(i>=0){ drag=i; cv._dragging=true; cv.setPointerCapture(e.pointerId); draw(); return; }
  if(px<P.m.l||px>P.m.l+P.pw||py<P.m.t||py>P.m.t+P.ph) return;
  S1.pts.push([+clamp(P.ix(px),XR[0],XR[1]).toFixed(1),+clamp(P.iy(py),YR[0],YR[1]).toFixed(1)]); S1.emit(); });
 cv.addEventListener('pointermove',e=>{ if(drag<0) return; const [px,py]=loc(e), P=cv._P; S1.pts[drag]=[+clamp(P.ix(px),XR[0],XR[1]).toFixed(1),+clamp(P.iy(py),YR[0],YR[1]).toFixed(1)]; S1.emit(); });
 const up=()=>{ if(drag>=0){ drag=-1; cv._dragging=false; draw(); } }; cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
 cv.addEventListener('dblclick',e=>{ const [px,py]=loc(e), i=near(px,py); if(i>=0 && S1.pts.length>3){ S1.pts.splice(i,1); S1.emit(); } });
 $('#l1Reset').addEventListener('click',()=>{ const from=S1.pts.map(p=>p.slice()), to=DATA.simple.rows.map(r=>[r[0],r[1]]);
  if(from.length===to.length) animate('l1',500,t=>{ S1.pts=to.map((p,i)=>[lerp(from[i][0],p[0],t),lerp(from[i][1],p[1],t)]); S1.emit(); }); else { S1.pts=to; S1.emit(); } });
 let rs=3; $('#l1Rand').addEventListener('click',()=>{ const r=rng(++rs*97), n=10+Math.floor(r()*8), b0=10+r()*60, b1=(r()-.2)*4, sd=6+r()*25, to=[];
  for(let i=0;i<n;i++){ const x=3+r()*44; to.push([+x.toFixed(1),+clamp(b0+b1*x+sd*randn(r),3,197).toFixed(1)]); } S1.pts=to; S1.emit(); });
 $('#l1Erase').addEventListener('click',e=>{ erase=!erase; e.currentTarget.classList.toggle('on',erase); draw(); });
 resT.addEventListener('change',draw); sqT.addEventListener('change',draw);
 reg(cv,draw);
 CSV.lab1=()=>({name:'lab2_nuage_courant.csv',headers:['Distance_km','Duree_min'],rows:S1.pts.map(p=>[p[0],p[1]])});
})();

/* =================== LAB 3 : FIT BY HAND =================== */
(function(){
 const cv=$('#cv2'), b0=$('#b0'), b1=$('#b1'), x=DS.simple.x, y=DS.simple.y, L=linreg(x,y); let reveal=false;
 const sce=(a,b)=>x.reduce((s,v,i)=>s+(y[i]-a-b*v)**2,0);
 function draw(){ const a=+b0.value, b=+b1.value, P=plot(cv,{x:[0,50],y:[0,200],xlabel:'Distance (km)',ylabel:'Durée (min)'}); P.clip();
  x.forEach((v,i)=>P.line(v,y[i],v,a+b*v,alpha(COL.orange,.85),1.6,[4,3]));
  if(reveal) P.line(0,L.b0,50,L.b0+L.b1*50,COL.green,3,[8,5]);
  P.line(0,a,50,a+b*50,COL.blue,3); x.forEach((v,i)=>{ P.dot(v,y[i],6,COL.blue); P.hit(v,y[i],tipRow('x',fmt(v,1))+'<br>'+tipRow('y',y[i])+'<br>'+tipRow('écart',fmt(y[i]-a-b*v,1))); }); P.unclip();
  if(reveal) P.label('Droite des moindres carrés',P.m.l+12,P.m.t+14,COL.greenD,'left',700); }
 function upd(){ const a=+b0.value,b=+b1.value, s=sce(a,b), q=L.sse/s; $('#b0Out').textContent=fmt(a,1); $('#b1Out').textContent=fmt(b,2); rangeFill(b0); rangeFill(b1);
  $('#l2Sce').textContent=fmt(s,0); $('#l2Opt').textContent=fmt(L.sse,0)+'  (b₀ = '+fmt(L.b0,2)+' ; b₁ = '+fmt(L.b1,3)+')'; if(!reveal) $('#l2Opt').textContent='? · cliquez sur « Révéler »';
  $('#l2Pct').innerHTML=fmt(q*100,1)+' %'+(q>0.97?' <span class="badge ok">excellent</span>':q>0.8?' <span class="badge blue">proche</span>':' <span class="badge warn">à améliorer</span>'); $('#l2Bar').style.width=(q*100)+'%'; draw(); }
 [b0,b1].forEach(el=>el.addEventListener('input',upd));
 $('#l2Reveal').addEventListener('click',()=>{ reveal=true; const a0=+b0.value, c0=+b1.value; animate('l2',900,t=>{ b0.value=lerp(a0,L.b0,t); b1.value=lerp(c0,L.b1,t); upd(); }); });
 $('#l2Again').addEventListener('click',()=>{ reveal=false; b0.value=(Math.random()*90-10).toFixed(1); b1.value=(Math.random()*4.5).toFixed(2); upd(); });
 reg(cv,draw); upd();
})();

/* =================== LAB 4 : INFERENCE =================== */
(function(){
 const cvT=$('#cvT');
 function tables(){ const L=S1.L; if(!L) return; const tc=tInv2(0.05,L.df), lo=L.b1-tc*L.seb1, hi=L.b1+tc*L.seb1, sig=L.p1<0.05;
  $('#infT').textContent=fmt(L.t1,2)+'  (ddl = '+L.df+')'; $('#infP').textContent=fmtP(L.p1);
  $('#infDec').innerHTML=sig?'On rejette H₀ : la pente est significative':'On ne rejette pas H₀ : pas d\'effet démontré';
  $('#infCi').textContent='[ '+fmt(lo,3)+' ; '+fmt(hi,3)+' ] min/km';
  const pc=p=>p<0.05?'sig':'nsig';
  $('#infCoef').innerHTML=`<thead><tr><th>Terme</th><th>Coef</th><th>ErT coef</th><th>Valeur de T</th><th>Valeur de p</th></tr></thead><tbody>
   <tr><td>Constante</td><td>${fmt(L.b0,3)}</td><td>${fmt(L.seb0,3)}</td><td>${fmt(L.t0,2)}</td><td class="${pc(L.p0)}">${fmtP(L.p0)}</td></tr>
   <tr><td>Distance</td><td>${fmt(L.b1,4)}</td><td>${fmt(L.seb1,4)}</td><td>${fmt(L.t1,2)}</td><td class="${pc(L.p1)}">${fmtP(L.p1)}</td></tr></tbody>`;
  $('#infAnova').innerHTML=`<thead><tr><th>Source</th><th>DL</th><th>SC</th><th>CM</th><th>Valeur F</th><th>Valeur de p</th></tr></thead><tbody>
   <tr><td>Régression (SCR)</td><td>1</td><td>${fmt(L.ssr,1)}</td><td>${fmt(L.ssr,1)}</td><td>${fmt(L.F,2)}</td><td class="${pc(L.pF)}">${fmtP(L.pF)}</td></tr>
   <tr><td>Erreur (SCE)</td><td>${L.df}</td><td>${fmt(L.sse,1)}</td><td>${fmt(L.mse,2)}</td><td></td><td></td></tr>
   <tr><td><b>Total (SCT)</b></td><td><b>${L.n-1}</b></td><td><b>${fmt(L.sst,1)}</b></td><td></td><td></td><td></td></tr></tbody>`;
  const pr=L.sst>0?L.ssr/L.sst*100:0;
  $('#sctBar').innerHTML=`<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;color:var(--muted);margin-bottom:6px"><span>SCT = ${fmt(L.sst,0)}</span><span>F = t² : ${fmt(L.t1*L.t1,2)} ≈ ${fmt(L.F,2)}</span></div>
   <div style="display:flex;height:14px;border-radius:999px;overflow:hidden">
   <div style="width:${pr}%;background:linear-gradient(90deg,var(--blue),#4b2bd8);transition:width .35s"></div><div style="flex:1;background:var(--orange)"></div></div>
   <div class="legend"><span><i style="background:var(--blue)"></i>SCR expliquée : ${fmt(L.ssr,1)} (${fmt(pr,1)} %)</span><span><i style="background:var(--orange)"></i>SCE résiduelle : ${fmt(L.sse,1)} (${fmt(100-pr,1)} %)</span></div>`;
  drawT(); }
 function drawT(){ const L=S1.L; if(!L) return; const v=L.df, tc=tInv2(0.05,v), t=L.t1, lim=6; const pts=[]; for(let i=0;i<=240;i++){ const x=-lim+i*2*lim/240; pts.push([x,tpdf(x,v)]); }
  const P=plot(cvT,{x:[-lim,lim],y:[0,0.45],xlabel:'t',noY:true,m:{l:14}}), ctx=P.ctx; P.clip();
  const ta=Math.min(Math.abs(t),lim); const tailR=pts.filter(p=>p[0]>=ta), tailL=pts.filter(p=>p[0]<=-ta);
  if(tailR.length>1){ P.area(tailR,tailR.map(p=>[p[0],0]),alpha(COL.red,.35)); P.area(tailL,tailL.map(p=>[p[0],0]),alpha(COL.red,.35)); }
  P.area(pts,pts.map(p=>[p[0],0]),alpha(COL.blue,.07)); P.path(pts,COL.blue,2.4);
  [-tc,tc].forEach(c=>P.line(c,0,c,0.42,COL.soft,1.3,[5,4]));
  const tx=Math.max(-lim+.05,Math.min(lim-.05,t)); P.line(tx,0,tx,0.36,COL.red,2.4); P.unclip();
  P.label((Math.abs(t)>lim?(t>0?'t = '+fmt(t,1)+' →':'← t = '+fmt(t,1)):'t = '+fmt(t,2)),P.X(tx)+(t>0?-6:6),P.Y(0.39),COL.red,t>0?'right':'left',700);
  P.label('± t critique = '+fmt(tc,2),P.X(0),P.Y(0.43),COL.muted,'center',600);
  cvT._hoverFn=(px)=>{ const x=P.ix(px); if(x<-lim||x>lim) return null; return {html:tipRow('t',fmt(x,2))+'<br>'+tipRow('P(|T| > |t|)',fmtP(pT2(Math.abs(x),v)))}; }; }
 S1.subs.push(tables); reg(cvT,drawT);
})();

/* =================== LAB 5 : BANDS =================== */
(function(){
 const cv=$('#cvBands'); let type='ci', lvl=0.95;
 seg($('#bandType'),v=>{ type=v; draw(); }); seg($('#bandLvl'),v=>{ lvl=+v; draw(); });
 function band(L,x0,pred,tc){ const h=1/L.n+(x0-L.mx)**2/L.sxx, w=tc*L.s*Math.sqrt((pred?1:0)+h), yh=L.b0+L.b1*x0; return [yh-w,yh+w,yh]; }
 function draw(){ const L=S1.L; const P=plot(cv,{x:[0,50],y:[0,220],xlabel:'Distance (km)',ylabel:'Durée (min)'}); if(!L) return; const tc=tInv2(1-lvl,L.df); P.clip();
  const xs=[]; for(let i=0;i<=100;i++) xs.push(i*0.5);
  const draws=type==='both'?[['pi',alpha(COL.green,.22),COL.greenD],['ci',alpha(COL.blue,.22),COL.blue]]:[[type,type==='pi'?alpha(COL.green,.25):alpha(COL.blue,.2),type==='pi'?COL.greenD:COL.blue]];
  draws.forEach(([k,fill,edge])=>{ const b=xs.map(x=>band(L,x,k==='pi',tc)); const up=xs.map((x,i)=>[x,b[i][1]]), lo=xs.map((x,i)=>[x,b[i][0]]); P.area(up,lo,fill); P.path(up,edge,1.2,[5,4]); P.path(lo,edge,1.2,[5,4]); });
  P.line(0,L.b0,50,L.b0+L.b1*50,COL.navy,2.6); S1.pts.forEach(([x,y])=>P.dot(x,y,5.5,COL.blue)); P.line(L.mx,0,L.mx,220,alpha(COL.soft,.6),1,[2,4]); P.unclip();
  P.label('x̄',P.X(L.mx)+5,P.m.t+10,COL.soft,'left',700);
  cv._hoverFn=(px,py)=>{ const x=P.ix(px); if(x<0||x>50||py<P.m.t||py>P.m.t+P.ph) return null; const c=band(L,x,false,tc), p=band(L,x,true,tc);
   return {html:`${tipRow('x',fmt(x,1)+' km')} · ${tipRow('ŷ',fmt(c[2],1)+' min')}<br>IC ${fmt(lvl*100,0)} % moyenne : <b>[${fmt(c[0],1)} ; ${fmt(c[1],1)}]</b><br>IP ${fmt(lvl*100,0)} % individu : <b>[${fmt(p[0],1)} ; ${fmt(p[1],1)}]</b>`}; }; }
 S1.subs.push(draw); reg(cv,draw);
})();

/* =================== LAB 6 : RESIDUALS 4-IN-1 =================== */
const SCEN={};
(function(){
 const N=50;
 function gen(k){ const r=rng(326), x=[], y=[]; let e=0;
  for(let i=0;i<N;i++){ const xi=0.3+r()*9.7, z=randn(r); x.push(xi); let yi;
   if(k==='nl') yi=4+0.32*xi*xi+1.0*z;
   else if(k==='het') yi=5+2*xi+(0.15+0.42*xi)*z;
   else if(k==='ac'){ e=0.88*e+0.75*z; yi=5+2*xi+1.6*e; }
   else yi=5+2*xi+1.6*z;
   if(k==='out'&&i===31) yi+=11; y.push(yi); }
  return {x,y}; }
 ['ok','nl','het','out','ac'].forEach(k=>SCEN[k]=gen(k)); SCEN._cur='ok';
 const TXT={
  ok:{see:'Résidus répartis au hasard autour de 0, bande d\'épaisseur constante, points alignés sur la droite de Henry, histogramme en cloche, aucune tendance dans l\'ordre.',cons:'Les hypothèses sont satisfaites : tests t, F et intervalles sont fiables.',fix:'Rien à corriger. Documentez les graphiques dans le rapport Analyser.'},
  nl:{see:'Résidus vs ajustés en forme de U (ou d\'arche) : la droite sous-estime aux extrémités et surestime au milieu.',cons:'Le modèle est mal spécifié : pente biaisée, prédictions fausses aux bords, R² trompeur.',fix:'Ajouter un terme X² (modèle quadratique), transformer X ou Y, ou revoir le choix du modèle.'},
  het:{see:'Entonnoir : la dispersion des résidus augmente avec les valeurs ajustées.',cons:'Coefficients non biaisés mais erreurs types fausses : p-values et intervalles de prédiction non fiables.',fix:'Transformation log(Y) ou √Y, régression pondérée, ou modéliser séparément les sous-populations.'},
  out:{see:'Un résidu isolé, très loin des autres (résidu standardisé > 3), visible sur les 4 graphiques.',cons:'Gonfle S, peut déplacer la droite et faire échouer le test de normalité.',fix:'Chercher la cause assignable (saisie, événement). Analyser avec et sans le point avant de décider.'},
  ac:{see:'Résidus vs ordre en « vagues » : des séries de résidus positifs puis négatifs. Durbin-Watson nettement inférieur à 2.',cons:'Observations non indépendantes : erreurs types sous-estimées, effets jugés significatifs à tort.',fix:'Intégrer la variable temps ou saisonnière, travailler sur les différences, ou utiliser un modèle de série chronologique.'}};
 const cvs=['#cvScen','#cvR1','#cvR2','#cvR3','#cvR4'].map(s=>$(s)); let cur='ok', shown={x:SCEN.ok.x.slice(),y:SCEN.ok.y.slice()};
 const pctT=[1,5,10,20,30,50,70,80,90,95,99];
 function draw(){ const {x,y}=shown, L=linreg(x,y), sr=L.rstd;
  let P=plot(cvs[0],{x:[0,10.5],y:[0,40],xlabel:'X',ylabel:'Y'}); P.clip(); P.line(0,L.b0,10.5,L.b0+L.b1*10.5,COL.green,3); x.forEach((v,i)=>{ const o=Math.abs(sr[i])>3; P.dot(v,y[i],o?7:5,o?COL.red:COL.blue); P.hit(v,y[i],`Obs ${i+1}<br>${tipRow('X',fmt(v,2))} · ${tipRow('Y',fmt(y[i],2))}<br>${tipRow('Résidu std',fmt(sr[i],2))}`); }); P.unclip();
  const rmax=Math.max(4,...sr.map(Math.abs))*1.1;
  // R1 resid vs fitted
  const fmin=Math.min(...L.fit), fmax=Math.max(...L.fit), pad=(fmax-fmin)*0.06;
  P=plot(cvs[1],{x:[fmin-pad,fmax+pad],y:[-rmax,rmax],small:true,m:{l:30,b:22,t:6}}); P.clip(); P.hline(0,COL.red,[4,3]); L.fit.forEach((f,i)=>{ P.dot(f,sr[i],3.4,COL.blue,null); P.hit(f,sr[i],`Obs ${i+1} · ajusté ${fmt(f,1)}<br>${tipRow('résidu std',fmt(sr[i],2))}`); }); P.unclip();
  // R2 Henry (normal probability)
  const idx=sr.map((v,i)=>i).sort((a,b)=>sr[a]-sr[b]), n=sr.length;
  P=plot(cvs[2],{x:[-rmax,rmax],y:[-2.6,2.6],small:true,noY:true,m:{l:30,b:22,t:6}}); const ctx=P.ctx;
  ctx.font='500 10px '+FONT; ctx.fillStyle=COL.soft; ctx.textAlign='right'; ctx.textBaseline='middle';
  pctT.forEach(p=>{ const z=normInv(p/100); if(Math.abs(z)>2.6) return; ctx.strokeStyle=COL.grid; ctx.beginPath(); ctx.moveTo(P.m.l,P.Y(z)); ctx.lineTo(P.m.l+P.pw,P.Y(z)); ctx.stroke(); if([1,5,20,50,80,95,99].includes(p)) ctx.fillText(p,P.m.l-4,P.Y(z)); });
  P.clip(); P.line(-2.6,-2.6,2.6,2.6,COL.red,1.6); idx.forEach((i,k)=>{ const z=normInv((k+1-0.3)/(n+0.4)); P.dot(sr[i],z,3.4,COL.blue,null); P.hit(sr[i],z,`Obs ${i+1}<br>${tipRow('résidu std',fmt(sr[i],2))}<br>${tipRow('percentile',fmt((k+0.7)/(n+0.4)*100,1)+' %')}`); }); P.unclip();
  // R3 histogram
  const bw=Math.max(0.5,Math.ceil(rmax*2/10*2)/2), b0=-Math.ceil(rmax/bw)*bw, nb=Math.round(-2*b0/bw), cnt=Array(nb).fill(0); sr.forEach(v=>{ const k=Math.min(nb-1,Math.max(0,Math.floor((v-b0)/bw))); cnt[k]++; });
  const cmax=Math.max(...cnt,n*bw*0.4)*1.15; P=plot(cvs[3],{x:[b0,-b0],y:[0,cmax],small:true,m:{l:30,b:22,t:6}});
  cnt.forEach((c,k)=>{ const xa=P.X(b0+k*bw)+1, xb=P.X(b0+(k+1)*bw)-1; const g=P.ctx.createLinearGradient(0,P.Y(c),0,P.Y(0)); g.addColorStop(0,COL.blue); g.addColorStop(1,alpha(COL.blue,.55)); P.ctx.fillStyle=g; P.ctx.beginPath(); P.ctx.roundRect?P.ctx.roundRect(xa,P.Y(c),xb-xa,P.Y(0)-P.Y(c),[4,4,0,0]):P.ctx.rect(xa,P.Y(c),xb-xa,P.Y(0)-P.Y(c)); P.ctx.fill(); P.hit(b0+(k+.5)*bw,c,`[${fmt(b0+k*bw,1)} ; ${fmt(b0+(k+1)*bw,1)}[ : <b>${c}</b> obs.`); });
  const curve=[]; for(let i=0;i<=80;i++){ const z=b0+i*(-2*b0)/80; curve.push([z,n*bw*Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)]); } P.path(curve,COL.orange,2);
  // R4 order
  P=plot(cvs[4],{x:[0,n+1],y:[-rmax,rmax],small:true,m:{l:30,b:22,t:6}}); P.clip(); P.hline(0,COL.red,[4,3]); P.path(sr.map((v,i)=>[i+1,v]),alpha(COL.blue,.5),1.3); sr.forEach((v,i)=>{ P.dot(i+1,v,3,COL.blue,null); P.hit(i+1,v,`Ordre ${i+1}<br>${tipRow('résidu std',fmt(v,2))}`); }); P.unclip();
  return L; }
 function diag(){ const L=linreg(SCEN[cur].x,SCEN[cur].y), e=L.res; let num=0; for(let i=1;i<e.length;i++) num+=(e[i]-e[i-1])**2; const dw=num/L.sse, T=TXT[cur];
  $('#diag').innerHTML=`<div class="card"><div class="k">Ce que l'on voit</div><div style="font-size:14.5px">${T.see}</div></div><div class="card"><div class="k">Conséquence</div><div style="font-size:14.5px">${T.cons}</div></div><div class="card"><div class="k">Remède</div><div style="font-size:14.5px">${T.fix}</div></div>
  <div class="card" style="grid-column:1/-1;display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:12px 16px"><span class="badge blue">R² = ${fmtPct(L.r2)}</span><span class="badge blue">S = ${fmt(L.s,2)}</span><span class="badge ${dw<1.5?'ko':'ok'}">Durbin-Watson = ${fmt(dw,2)}</span><span class="badge ${Math.max(...L.rstd.map(Math.abs))>3?'ko':'ok'}">|résidu std| max = ${fmt(Math.max(...L.rstd.map(Math.abs)),2)}</span><span style="font-size:13px;color:var(--muted)">Durbin-Watson proche de 2 : pas d'autocorrélation ; nettement sous 1,5 : autocorrélation positive.</span></div>`; }
 seg($('#scen'),v=>{ const from={x:shown.x.slice(),y:shown.y.slice()}, to=SCEN[v]; cur=v; SCEN._cur=v; diag(); document.dispatchEvent(new CustomEvent('scen')); animate('scen',700,t=>{ shown={x:to.x.map((a,i)=>lerp(from.x[i],a,t)),y:to.y.map((a,i)=>lerp(from.y[i],a,t))}; draw(); }); });
 cvs.forEach(c=>reg(c,draw)); diag();
 CSV.scen=()=>{ const s=SCEN[cur], L=linreg(s.x,s.y); return {name:'residus_scenario_'+cur+'.csv',headers:['Ordre','X','Y','Ajuste','Residu','Residu_std'],rows:s.x.map((v,i)=>[i+1,+v.toFixed(3),+s.y[i].toFixed(3),+L.fit[i].toFixed(3),+L.res[i].toFixed(3),+L.rstd[i].toFixed(3)])}; };
})();

/* =================== LAB 7 : INFLUENCE =================== */
(function(){
 const cv=$('#cvInfl'), r=rng(77), bx=[], by=[]; for(let i=0;i<15;i++){ const x=2+i*10/14+(r()-.5)*0.5; bx.push(x); by.push(4+1.6*x+1.5*randn(r)); }
 const L0=linreg(bx,by), XR=[0,25], YR=[0,45];
 const presets={normal:()=>[7,L0.b0+L0.b1*7+0.8],outlier:()=>[7,L0.b0+L0.b1*7+11],lev:()=>[22,L0.b0+L0.b1*22+0.6],infl:()=>[22,12]};
 let sp=presets.infl(), drag=false;
 function compute(){ const x=[...bx,sp[0]], y=[...by,sp[1]]; return linreg(x,y); }
 function draw(){ const L=compute(), P=plot(cv,{x:XR,y:YR,xlabel:'X',ylabel:'Y'}); P.clip();
  P.line(XR[0],L0.b0,XR[1],L0.b0+L0.b1*XR[1],COL.soft,2,[7,5]);
  P.ctx.save(); P.ctx.shadowColor=alpha(COL.blue,.35); P.ctx.shadowBlur=10; P.line(XR[0],L.b0,XR[1],L.b0+L.b1*XR[1],COL.blue,3); P.ctx.restore();
  bx.forEach((x,i)=>{ P.dot(x,by[i],5.5,COL.blue); P.hit(x,by[i],tipRow('x',fmt(x,2))+' · '+tipRow('y',fmt(by[i],2))+'<br>'+tipRow('levier',fmt(L.h[i],3))); });
  P.ctx.beginPath(); P.ctx.arc(P.X(sp[0]),P.Y(sp[1]),15,0,7); P.ctx.fillStyle=alpha(COL.orange,.18); P.ctx.fill();
  P.dot(sp[0],sp[1],drag?9:8,COL.orange,COL.card,2.5); P.unclip();
  P.label('Glissez-moi',P.X(sp[0])+(sp[0]>20?-16:16),P.Y(sp[1])-18,COL.orange,sp[0]>20?'right':'left',700);
  const n=L.n,k=n-1,h=L.h[k],rs=L.rstd[k],D=L.cook[k],lev=h>4/n,out=Math.abs(rs)>2;
  $('#inflSlope').innerHTML=`${fmt(L.b1,3)} / ${fmt(L0.b1,3)} <span class="badge ${Math.abs(L.b1-L0.b1)/L0.b1>0.15?'ko':'ok'}">${(L.b1>=L0.b1?'+':'')}${fmt((L.b1-L0.b1)/L0.b1*100,0)} %</span>`;
  $('#inflHth').textContent='(seuil 2p/n = '+fmt(4/n,2)+')'; $('#inflH').innerHTML=fmt(h,3)+' '+(lev?'<span class="badge warn">fort levier</span>':'');
  $('#inflR').innerHTML=fmt(rs,2)+' '+(out?'<span class="badge warn">|r| &gt; 2</span>':''); $('#inflD').innerHTML=fmt(D,2)+' '+(D>1?'<span class="badge ko">D &gt; 1</span>':D>4/n?'<span class="badge warn">D &gt; 4/n</span>':'');
  $('#inflHBar').style.width=Math.min(100,h*100)+'%'; $('#inflRBar').style.width=Math.min(100,Math.abs(rs)/4*100)+'%'; $('#inflDBar').style.width=Math.min(100,D/1.5*100)+'%';
  $('#inflDiag').textContent=D>1?'Point influent : il fait basculer la droite':(lev&&out)?'Aberrant et à fort levier':lev?'Fort levier, mais peu influent (dans l\'alignement)':out?'Valeur aberrante en Y, peu influente':'Point ordinaire'; }
 const loc=e=>{ const b=cv.getBoundingClientRect(); return [e.clientX-b.left,e.clientY-b.top]; };
 cv.addEventListener('pointerdown',e=>{ const [px,py]=loc(e), P=cv._P; if((P.X(sp[0])-px)**2+(P.Y(sp[1])-py)**2<22*22){ drag=true; cv._dragging=true; cv.setPointerCapture(e.pointerId); } });
 cv.addEventListener('pointermove',e=>{ const [px,py]=loc(e), P=cv._P; if(!drag){ cv.style.cursor=((P.X(sp[0])-px)**2+(P.Y(sp[1])-py)**2<22*22)?'grab':'default'; return; } sp=[Math.max(0.2,Math.min(24.8,P.ix(px))),Math.max(0.5,Math.min(44.5,P.iy(py)))]; $$('#inflPreset button').forEach(b=>b.classList.remove('on')); draw(); });
 const up=()=>{ drag=false; cv._dragging=false; draw(); }; cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
 seg($('#inflPreset'),v=>{ const from=sp.slice(), to=presets[v](); animate('infl',600,t=>{ sp=[lerp(from[0],to[0],t),lerp(from[1],to[1],t)]; draw(); }); });
 reg(cv,draw);
})();

/* =================== LAB 8 : MULTIPLE =================== */
const MULT={names:['Distance','Appareils','Ancienneté'],full:['Distance (km)','Nombre d\'appareils','Ancienneté technicien (ans)'],cols:[DS.mult.x1,DS.mult.x2,DS.mult.x3],y:DS.mult.y};
(function(){
 const sel=[true,true,true], chips=$('#multChips');
 MULT.full.forEach((n,j)=>{ const l=document.createElement('label'); l.className='chip on'; l.innerHTML=`<input type="checkbox" checked><span class="box"></span>X${j+1} · ${MULT.names[j]}`; chips.appendChild(l);
  $('input',l).addEventListener('change',e=>{ sel[j]=e.target.checked; l.classList.toggle('on',sel[j]); update(); }); });
 let O=null, idx=[];
 function update(){ idx=sel.map((s,j)=>s?j:-1).filter(j=>j>=0);
  if(!idx.length){ O=null; $('#multTbl').innerHTML='<tbody><tr><td style="text-align:center;padding:24px;color:var(--muted)">Sélectionnez au moins un prédicteur.</td></tr></tbody>'; $('#multEq').textContent='—'; $('#multSum').innerHTML=''; $('#multMsg').innerHTML=''; draw(); return; }
  O=ols(idx.map(j=>MULT.cols[j]),MULT.y); const pc=p=>p<0.05?'sig':'nsig', vc=v=>v>10?'vifk':v>5?'vifw':'';
  $('#multEq').innerHTML='Durée = '+fmt(O.beta[0],2)+idx.map((j,k)=>sgnTerm(O.beta[k+1],3,MULT.names[j])).join('');
  $('#multTbl').innerHTML='<thead><tr><th>Terme</th><th>Coef</th><th>ErT coef</th><th>Valeur de T</th><th>Valeur de p</th><th>FIV</th></tr></thead><tbody>'+
   `<tr><td>Constante</td><td>${fmt(O.beta[0],2)}</td><td>${fmt(O.se[0],2)}</td><td>${fmt(O.t[0],2)}</td><td class="${pc(O.pv[0])}">${fmtP(O.pv[0])}</td><td></td></tr>`+
   idx.map((j,k)=>`<tr><td>${MULT.full[j]}</td><td>${fmt(O.beta[k+1],3)}</td><td>${fmt(O.se[k+1],3)}</td><td>${fmt(O.t[k+1],2)}</td><td class="${pc(O.pv[k+1])}">${fmtP(O.pv[k+1])}</td><td class="${vc(O.vif[k])}">${fmt(O.vif[k],2)}</td></tr>`).join('')+'</tbody>';
  const card=(k,v)=>`<div class="stat"><div class="k">${k}</div><div class="v sm">${v}</div></div>`;
  $('#multSum').innerHTML=card('S',fmt(O.s,2)+' min')+card('R²',fmtPct(O.r2))+card('R² ajusté',fmtPct(O.r2adj))+card('R² prévisionnel',fmtPct(O.r2pred));
  const ns=idx.filter((j,k)=>O.pv[k+1]>=0.05).map(j=>MULT.full[j]);
  $('#multMsg').innerHTML=`<div class="callout ${ns.length?'warn':'ok'}"><div class="ci">${ns.length?'!':'✓'}</div><p>Test global F = ${fmt(O.F,1)} (p ${fmtP(O.pF)==='< 0,001'?'< 0,001':'= '+fmtP(O.pF)}). ${ns.length?'Terme(s) non significatif(s) au risque 5 % : <b>'+ns.join(', ')+'</b>. Essayez de le(s) retirer et comparez le R² ajusté.':'Tous les termes sont significatifs au risque 5 %.'} ${idx.length<3?'Comparez avec le modèle complet : les coefficients changent quand on retire un prédicteur corrélé aux autres.':''}</p></div>`;
  draw(); }
 const cv=$('#cvMult');
 function draw(){ const lo=Math.floor((Math.min(...MULT.y)-10)/10)*10, hi=Math.ceil((Math.max(...MULT.y)+10)/10)*10; const P=plot(cv,{x:[lo,hi],y:[lo,hi],xlabel:'Durée ajustée (min)',ylabel:'Durée observée (min)'}); P.clip(); P.line(lo,lo,hi,hi,COL.soft,1.5,[6,4]);
  if(O) O.fit.forEach((f,i)=>{ P.dot(f,MULT.y[i],5,alpha(COL.blue,.85)); P.hit(f,MULT.y[i],`Intervention ${i+1}<br>${tipRow('observé',MULT.y[i]+' min')}<br>${tipRow('ajusté',fmt(f,1)+' min')}`); }); P.unclip(); }
 reg(cv,draw);
 // correlation heatmap
 const all=[...MULT.cols,MULT.y], lab=['Distance','Appareils','Ancienneté','Durée'];
 $('#multCorr').innerHTML='<thead><tr><th></th>'+lab.map(l=>`<th style="text-align:center">${l}</th>`).join('')+'</tr></thead><tbody>'+all.map((a,i)=>`<tr><td style="font-weight:700;text-align:left!important">${lab[i]}</td>`+all.map((b,j)=>{ const r=corr(a,b); const bg=i===j?'var(--bg-2)':r>0?`color-mix(in srgb,var(--blue) ${Math.round(Math.abs(r)*70)}%,transparent)`:`color-mix(in srgb,var(--orange) ${Math.round(Math.abs(r)*80)}%,transparent)`; return `<td style="background:${bg};${Math.abs(r)>0.55&&i!==j?'color:#fff':''}">${fmt(r,2)}</td>`; }).join('')+'</tr>').join('')+'</tbody>';
 update();
})();

/* =================== LAB 9 : TRANSFORMATIONS =================== */
(function(){
 const cv=$('#cvTr'), cvR=$('#cvTrRes'), x=DS.tr.x, y=DS.tr.y, mx=mean(x), sx=Math.sqrt(mean(x.map(v=>(v-mx)**2))); let model='1', shownCurve=null;
 function fit(m){ const z=x.map(v=>(v-mx)/sx);
  if(m==='log'){ const O=ols([z],y.map(Math.log)); return {O,f:xv=>Math.exp(O.beta[0]+O.beta[1]*(xv-mx)/sx),resid:O.res,fitv:O.fit,log:true}; }
  const d=+m, cols=[]; for(let k=1;k<=d;k++) cols.push(z.map(v=>v**k)); const O=ols(cols,y,false);
  return {O,f:xv=>{ const zz=(xv-mx)/sx; let s=O.beta[0]; for(let k=1;k<=d;k++) s+=O.beta[k]*zz**k; return s; },resid:O.res,fitv:O.fit}; }
 const XS=[]; for(let i=0;i<=150;i++) XS.push(5+i*(130-5)/150);
 function draw(){ const F=fit(model), P=plot(cv,{x:[5,130],y:[0,50],xlabel:'Rafale max (km/h)',ylabel:'Incidents / semaine'}), ctx=P.ctx;
  ctx.fillStyle=alpha(COL.soft,.09); ctx.fillRect(P.X(5),P.m.t,P.X(Math.min(...x))-P.X(5),P.ph); ctx.fillRect(P.X(Math.max(...x)),P.m.t,P.X(130)-P.X(Math.max(...x)),P.ph);
  P.label('extrapolation ›',P.m.l+P.pw-6,P.m.t+12,COL.soft,'right',600); P.label('‹ extrapolation',P.m.l+6,P.m.t+12,COL.soft,'left',600);
  P.clip(); const curve=shownCurve||XS.map(v=>[v,F.f(v)]); P.path(curve,COL.blue,3); x.forEach((v,i)=>{ P.dot(v,y[i],6,COL.blue); P.hit(v,y[i],tipRow('Vent',fmt(v,0)+' km/h')+'<br>'+tipRow('Incidents',fmt(y[i],1))+'<br>'+tipRow('Modèle',fmt(F.f(v),1))); }); P.unclip();
  const rr=F.resid, rm=Math.max(...rr.map(Math.abs))*1.25||1, fmin=Math.min(...F.fitv), fmax=Math.max(...F.fitv), pd=(fmax-fmin)*.08;
  const Q=plot(cvR,{x:[fmin-pd,fmax+pd],y:[-rm,rm],small:true,xlabel:F.log?'ajusté (échelle ln)':'ajusté',m:{l:40}}); Q.clip(); Q.hline(0,COL.red,[4,3]); F.fitv.forEach((f,i)=>{ Q.dot(f,rr[i],4.5,COL.blue); Q.hit(f,rr[i],tipRow('résidu',fmt(rr[i],2))); }); Q.unclip(); }
 function stats(){ const F=fit(model), O=F.O, c=(k,v)=>`<div class="stat"><div class="k">${k}</div><div class="v sm">${v}</div></div>`;
  $('#trStats').innerHTML=c('R²'+(F.log?' (ln Y)':''),fmtPct(O.r2))+c('R² ajusté',fmtPct(O.r2adj))+c('R² prév.',fmtPct(O.r2pred));
  const msg={ '1':['warn','!','La droite laisse une courbure nette dans les résidus (forme en U) : le modèle linéaire est mal spécifié malgré un R² correct.'],
   '2':['ok','✓','Le terme X² capte la courbure : résidus sans structure, R² ajusté et R² prévisionnel progressent. Un bon compromis.'],
   '3':['warn','!',`Surajustement : le R² ne bouge presque plus (+${fmt((O.r2-fit('2').O.r2)*100,2)} pt) et le terme X³ n'apporte rien de plus. Regardez la zone d'extrapolation : la courbe part dans une direction sans aucun sens physique. Préférez le modèle le plus simple qui suffit.`],
   'log':['ok','✓','ln(Y) = a + b·X linéarise une croissance exponentielle et stabilise la variance. Interprétation : chaque km/h de plus multiplie les incidents par e^b. Attention, le R² est calculé sur ln(Y) : il ne se compare pas directement aux autres.']}[model];
  $('#trMsg').innerHTML=`<div class="callout ${msg[0]}"><div class="ci">${msg[1]}</div><p>${msg[2]}</p></div>`; }
 seg($('#trModel'),v=>{ const from=XS.map(xv=>fit(model).f(xv)); model=v; const to=XS.map(xv=>fit(model).f(xv)); stats();
  animate('tr',650,t=>{ shownCurve=XS.map((xv,i)=>[xv,lerp(from[i],to[i],t)]); if(t>=1) shownCurve=null; draw(); }); });
 reg(cv,draw); reg(cvR,draw); stats();
})();

/* =================== CAS ENEDIS =================== */
const CAS={L:linreg(DS.cas.x,DS.cas.y)};
(function(){
 const L=CAS.L, cv=$('#cvCas'), tc=tInv2(0.05,L.df);
 seg($('#casSteps'),v=>{ $$('.step-pane').forEach(p=>p.classList.toggle('on',p.dataset.p===v)); requestAnimationFrame(redrawAll); });
 function draw(){ const P=plot(cv,{x:[0,25],y:[0,110],xlabel:'Km aérien boisé non élagué',ylabel:'Coupure (min/client/an)'}); P.clip();
  const xs=[]; for(let i=0;i<=50;i++) xs.push(i*0.5); const b=xs.map(x=>{ const w=tc*L.s*Math.sqrt(1+1/L.n+(x-L.mx)**2/L.sxx), yh=L.b0+L.b1*x; return [yh-w,yh+w]; });
  P.area(xs.map((x,i)=>[x,b[i][1]]),xs.map((x,i)=>[x,b[i][0]]),alpha(COL.green,.18)); P.line(0,L.b0,25,L.b0+L.b1*25,COL.blue,3);
  DS.cas.x.forEach((x,i)=>{ P.dot(x,DS.cas.y[i],5.5,COL.blue); P.hit(x,DS.cas.y[i],`Départ ${DS.cas.id[i]}<br>${tipRow('km non élagués',fmt(x,1))}<br>${tipRow('coupure',fmt(DS.cas.y[i],1)+' min')}`); }); P.unclip();
  P.label('Intervalle de prédiction 95 %',P.m.l+10,P.m.t+12,COL.greenD,'left',700); }
 const lo=L.b1-tc*L.seb1, hi=L.b1+tc*L.seb1, c=(k,v,cls='')=>`<div class="stat ${cls}"><div class="k">${k}</div><div class="v sm">${v}</div></div>`;
 $('#casStats').innerHTML=`<div class="stat accent"><div class="k">Équation</div><div class="eq" style="font-size:16px;white-space:normal">Coupure = ${fmt(L.b0,2)} + ${fmt(L.b1,3)} × Km</div></div>`+c('R² · R² ajusté',fmtPct(L.r2)+' · '+fmtPct(L.r2adj))+c('Pente : p-value',fmtP(L.p1)+' <span class="badge ok">significative</span>')+c('IC 95 % de la pente',`[${fmt(lo,2)} ; ${fmt(hi,2)}] min/km`)+c('S',fmt(L.s,2)+' min/client');
 $('#casTxt').innerHTML=`<b>Lecture :</b> chaque km de réseau aérien boisé non élagué est associé, en moyenne, à <b>${fmt(L.b1,2)} min</b> de coupure supplémentaire par client et par an (IC 95 % : ${fmt(lo,2)} à ${fmt(hi,2)}). Le modèle explique ${fmt(L.r2*100,0)} % de la variabilité entre départs. Les résidus sont à contrôler (graphique quatre en un) avant toute décision, et le lien causal s'appuie ici sur un mécanisme physique connu : contact ou chute de branches sur les conducteurs.`;
 const x0=$('#casX0'), d=$('#casD');
 function sim(){ if(+d.value>+x0.value) d.value=x0.value; d.max=x0.value; rangeFill(x0); rangeFill(d); const a=+x0.value, k=+d.value, x1=a-k, y0=L.b0+L.b1*a, y1=L.b0+L.b1*x1, w1=tc*L.s*Math.sqrt(1+1/L.n+(x1-L.mx)**2/L.sxx);
  $('#casX0o').textContent=fmt(a,1)+' km'; $('#casDo').textContent=fmt(k,1)+' km';
  $('#casSim').innerHTML=c('Temps de coupure prévu aujourd\'hui',fmt(y0,1)+' min/client')+c('Après élagage (moyenne prévue)',fmt(y1,1)+' min/client','green')+`<div class="stat accent"><div class="k">Gain moyen attendu</div><div class="v">− ${fmt(L.b1*k,1)} min</div><div style="font-size:12.5px;opacity:.85">IC 95 % : ${fmt(lo*k,1)} à ${fmt(hi*k,1)} min/client/an</div></div>`+c('Intervalle de prédiction 95 % pour ce départ',`[${fmt(Math.max(0,y1-w1),1)} ; ${fmt(y1+w1,1)}]`); }
 [x0,d].forEach(e=>e.addEventListener('input',sim)); sim(); reg(cv,draw);
})();

Object.assign(TOOLS,{
 corr(){ const c=MULT.cols, y=MULT.y, all=[y,...c], nm=['Duree_min','Distance_km','Nb_appareils','Anciennete_ans'];
  const cell=(i,j)=>{ const r=corr(all[i],all[j]); return `${fmt(r,3)}<br><span style="color:var(--muted)">${mp3(corrP(r,40))}</span>`; };
  const mat=`<table><thead><tr><th></th>${nm.slice(0,3).map(n=>`<th>${n}</th>`).join('')}</tr></thead><tbody>${nm.slice(1).map((n,ii)=>{ const i=ii+1; return `<tr><td>${n}</td>${[0,1,2].map(j=>j<i?`<td>${cell(i,j)}</td>`:'<td></td>').join('')}</tr>`; }).join('')}</tbody></table>`;
  const r1=corr(c[0],y);
  return {title:'Corrélation · jeu « durée d\'intervention », n = 40', csv:'multiple',
   mtb:`<ol class="steps"><li>Ouvrez le CSV : ${mp('Fichier','Ouvrir')} ; les colonnes Distance_km, Nb_appareils, Anciennete_ans et Duree_min apparaissent dans la feuille de travail.</li><li>${mp('Stat','Statistiques élémentaires','Corrélation…')}</li><li>Dans <b>Variables</b>, sélectionnez les 4 colonnes. Méthode : ${opt('Corrélation de Pearson')}.</li><li>Vérifiez que l'affichage des valeurs de p est activé (bouton Options ou Résultats selon la version), puis OK.</li></ol>
    ${mtbWin('Corrélation',`<div class="mt">Corrélation : Duree_min; Distance_km; Nb_appareils; Anciennete_ans</div><div class="ms">Corrélations${A(1)}</div>${mat}<div style="font-size:12px;color:var(--muted);margin-top:6px">Contenu de la cellule : corrélation de Pearson / valeur de p${A(2)}</div>`)}
    <div class="ann-list"><div>${A(1)}<span>Chaque cellule croise deux variables. Durée–Distance : r = ${fmt(r1,3)}, liaison forte et positive.</span></div><div>${A(2)}<span>La valeur de p teste H₀ : ρ = 0. Durée–Ancienneté est ici faible et non significative au risque 5 %, à confirmer en régression multiple. Distance–Appareils (r ≈ 0,6) annonce de la multicolinéarité.</span></div></div>`,
   xl:csvNote+`<div class="xl-list">${xlLine('=COEFFICIENT.CORRELATION(A2:A41;D2:D41)',fmt(r1,4),'Corrélation Distance–Durée. PEARSON(…) donne le même résultat.')}
    ${xlLine('=COEFFICIENT.CORRELATION(B2:B41;D2:D41)',fmt(corr(c[1],y),4),'Corrélation Appareils–Durée.')}
    ${xlLine('=COEFFICIENT.CORRELATION(C2:C41;D2:D41)',fmt(corr(c[2],y),4),'Corrélation Ancienneté–Durée.')}
    ${xlLine('=LOI.STUDENT.BILATERALE(ABS(F2)*RACINE(38/(1-F2^2));38)',fmtP(corrP(r1,40)),'Valeur de p du test de corrélation, avec r en F2 et n − 2 = 38 ddl.')}</div>
    <h4>Matrice complète en un clic</h4><ol class="steps"><li>${mp('Données','Utilitaire d\'analyse','Analyse de corrélation')}</li><li>Plage d'entrée A1:D41, ${opt('Intitulés en première ligne')}, groupées par colonnes.</li><li>Excel produit la matrice des r, sans les valeurs de p : calculez-les avec la formule ci-dessus.</li></ol>`+TOOLPAK}; },
 simple(){ const O=ols([DS.simple.x],DS.simple.y), L=linreg(DS.simple.x,DS.simple.y), tc=tInv2(0.05,L.df);
  return {title:'Régression simple · Durée en fonction de Distance, n = 12', csv:'simple',
   mtb:`<h4>Voir la droite rapidement</h4><ol class="steps"><li>${mp('Stat','Régression','Droite d\'ajustement…')}</li><li><b>Réponse (Y)</b> : Duree_min ; <b>Prédicteur (X)</b> : Distance_km ; type de modèle : ${opt('Linéaire')}.</li><li>Bouton <b>Options</b> : ${opt('Afficher les intervalles de confiance')} ${opt('Afficher les intervalles de prédiction')}, niveau 95.</li></ol>
    <h4>Analyse complète</h4><ol class="steps"><li>${mp('Stat','Régression','Régression','Ajuster un modèle de régression…')}</li><li><b>Réponses</b> : Duree_min ; <b>Prédicteurs continus</b> : Distance_km.</li><li><b>Graphiques…</b> : résidus standardisés, ${opt('Quatre en un')}. <b>Stockage…</b> : ${opt('Ajustements')} ${opt('Résidus')}.</li><li>OK : lisez la fenêtre Session de haut en bas, comme ci-dessous.</li></ol>`+mtbReg('Duree_min',['Distance_km'],[DS.simple.x],DS.simple.y),
   xl:csvNote+`<div class="xl-list">${xlLine('=PENTE(B2:B13;A2:A13)',fmt(L.b1,4),'Pente b₁ : minutes supplémentaires par km.')}
    ${xlLine('=ORDONNEE.ORIGINE(B2:B13;A2:A13)',fmt(L.b0,4),'Ordonnée à l\'origine b₀.')}
    ${xlLine('=COEFFICIENT.CORRELATION(A2:A13;B2:B13)',fmt(L.r,4),'Coefficient r.')}
    ${xlLine('=COEFFICIENT.DETERMINATION(B2:B13;A2:A13)',fmt(L.r2,4),'R² (attention : Y d\'abord, puis X).')}
    ${xlLine('=ERREUR.TYPE.XY(B2:B13;A2:A13)',fmt(L.s,4),'S, écart type des résidus.')}
    ${xlLine('=PREVISION.LINEAIRE(30;B2:B13;A2:A13)',fmt(L.b0+L.b1*30,2),'Durée moyenne prévue pour 30 km. Sur les versions anciennes : PREVISION(…).')}
    ${xlLine('=LOI.STUDENT.INVERSE.BILATERALE(0,05;10)',fmt(tc,4),'t critique à 95 % pour n − 2 = 10 ddl, pour construire l\'IC de la pente : b₁ ± t × ErT(b₁).')}
    ${xlLine('=DROITEREG(B2:B13;A2:A13;VRAI;VRAI)','tableau 5 × 2','Toutes les statistiques d\'un coup. Sélectionnez 5 lignes × 2 colonnes avant de valider (Ctrl+Maj+Entrée), ou laissez la formule se propager dans Excel 365.')}</div>
    ${droiteregGrid(O,['Distance'])}
    <h4>Rapport complet : Utilitaire d'analyse > Régression</h4><ol class="steps"><li>${mp('Données','Utilitaire d\'analyse','Régression')}</li><li><b>Plage pour la variable Y</b> : B1:B13 ; <b>Plage pour la variable X</b> : A1:A13 ; ${opt('Intitulé présent')}, niveau de confiance 95 %.</li><li>Le rapport reprend les mêmes blocs que Minitab : statistiques de la régression (R², R² ajusté, erreur type = S), analyse de variance et tableau des coefficients avec t, p et bornes de l'IC.</li></ol>`+TREND+TOOLPAK}; },
 resid(){ const s=SCEN[SCEN._cur], L=linreg(s.x,s.y), names={ok:'Tout va bien',nl:'Non-linéaire',het:'Hétéroscédasticité',out:'Valeur aberrante',ac:'Autocorrélation'}; let num=0; for(let i=1;i<L.res.length;i++) num+=(L.res[i]-L.res[i-1])**2; const dw=num/L.sse;
  return {title:'Résidus et graphique quatre en un · scénario « '+names[SCEN._cur]+' » du Lab 6', csv:'scen',
   mtb:`<ol class="steps"><li>${mp('Stat','Régression','Régression','Ajuster un modèle de régression…')} avec Y et X du scénario (CSV du Lab 6).</li><li><b>Graphiques…</b> : Résidus pour les graphiques ${opt('Standardisés')} ; Graphiques des résidus ${opt('Quatre en un')}.</li><li><b>Résultats…</b> : ${opt('Statistique de Durbin-Watson')} si l'ordre des données a un sens (temps).</li><li><b>Stockage…</b> : ${opt('Résidus standardisés')} ${opt('Leviers')} ${opt('Distance de Cook')} pour repérer les points influents.</li></ol>
    <p>Minitab affiche les 4 graphiques du Lab 6 dans une seule fenêtre : droite de Henry (probabilité normale), résidus vs ajustés, histogramme, résidus vs ordre. Dans la fenêtre Session, les observations atypiques sont listées :</p>`+mtbReg('Y',['X'],[s.x],s.y)+`<div class="callout"><div class="ci">i</div><p>Durbin-Watson pour ce scénario : <b>${fmt(dw,3)}</b>. Une valeur proche de 2 indique l'absence d'autocorrélation ; nettement sous 1,5, une autocorrélation positive.</p></div>`,
   xl:`<p>Excel n'a pas de graphique quatre en un : on le reconstruit en quelques colonnes. Avec X en A, Y en B (lignes 2 à 51) :</p><div class="xl-list">
    ${xlLine('=PREVISION.LINEAIRE(A2;$B$2:$B$51;$A$2:$A$51)','','Colonne C : valeur ajustée ŷ.')}
    ${xlLine('=B2-C2','','Colonne D : résidu e = y − ŷ.')}
    ${xlLine('=D2/ERREUR.TYPE.XY($B$2:$B$51;$A$2:$A$51)','','Colonne E : résidu réduit (approximation du résidu standardisé, sans correction de levier).')}
    ${xlLine('=LOI.NORMALE.STANDARD.INVERSE.N((RANG(E2;$E$2:$E$51;1)-0,3)/(NB($E$2:$E$51)+0,4))','','Colonne F : score normal théorique. Le nuage E (en X) contre F (en Y) donne la droite de Henry.')}
    ${xlLine('=SOMME.XMY2(D3:D51;D2:D50)/SOMME.CARRES(D2:D51)',fmt(dw,3),'Statistique de Durbin-Watson (données dans l\'ordre de collecte).')}</div>
    <h4>Les 4 graphiques</h4><ol class="steps"><li>Résidus vs ajustés : nuage de points C (X) contre D (Y).</li><li>Droite de Henry : nuage E contre F, avec une courbe de tendance linéaire.</li><li>Histogramme : ${mp('Insertion','Graphiques','Histogramme')} sur la colonne D (Excel 2016 et suivants).</li><li>Résidus vs ordre : graphique en courbe de la colonne D.</li></ol>
    <p>Raccourci : dans ${mp('Données','Utilitaire d\'analyse','Régression')}, cochez les options de résidus (résidus, résidus normalisés, graphique des résidus) et le tracé de probabilité normale. Excel ajoute ces sorties au rapport.</p>`}; },
 multiple(){ const O=ols(MULT.cols,MULT.y), v1=O.vif[0];
  return {title:'Régression multiple · Durée en fonction de 3 prédicteurs, n = 40', csv:'multiple',
   mtb:`<ol class="steps"><li>${mp('Stat','Régression','Régression','Ajuster un modèle de régression…')}</li><li><b>Réponses</b> : Duree_min ; <b>Prédicteurs continus</b> : Distance_km, Nb_appareils, Anciennete_ans.</li><li><b>Graphiques…</b> : ${opt('Quatre en un')}. Le FIV s'affiche par défaut dans le tableau des coefficients.</li><li>Pour réduire le modèle, décochez le terme non significatif et relancez, ou utilisez la sélection pas à pas proposée dans la boîte de dialogue (méthode descendante).</li></ol>`+mtbReg('Duree_min',['Distance_km','Nb_appareils','Anciennete_ans'],MULT.cols,MULT.y),
   xl:csvNote+`<div class="xl-list">${xlLine('=DROITEREG(D2:D41;A2:C41;VRAI;VRAI)','tableau 5 × 4','Sélectionnez 5 lignes × 4 colonnes. Attention : les coefficients sortent dans l\'ordre inverse des colonnes (Ancienneté, Appareils, Distance, puis la constante).')}
    ${xlLine('=INDEX(DROITEREG(D2:D41;A2:C41;VRAI;VRAI);1;3)',fmt(O.beta[1],4),'Extraire un seul coefficient (ici Distance, 3e colonne de la sortie).')}
    ${xlLine('=LOI.STUDENT.BILATERALE(ABS(F2/F3);36)',fmtP(O.pv[1]),'Valeur de p d\'un coefficient : coefficient en F2, erreur type en F3, n − p = 36 ddl.')}
    ${xlLine('=1/(1-INDEX(DROITEREG(A2:A41;B2:C41;VRAI;VRAI);3;1))',fmt(v1,3),'FIV de Distance : on régresse Distance sur les autres X. Excel ne fournit pas le FIV directement.')}</div>
    ${droiteregGrid(O,['Distance','Appareils','Ancienneté'])}
    <h4>Utilitaire d'analyse</h4><ol class="steps"><li>${mp('Données','Utilitaire d\'analyse','Régression')}</li><li>Plage Y : D1:D41 ; Plage X : A1:C41 (colonnes contiguës obligatoires) ; ${opt('Intitulé présent')}.</li><li>Le rapport donne coefficients, erreurs types, t, p et IC, mais ni FIV ni R² prévisionnel.</li></ol>`}; },
 cas(){ const L=CAS.L, tc=tInv2(0.05,L.df);
  return {title:'Cas Enedis · Temps de coupure en fonction des km non élagués, n = 30', csv:'cas',
   mtb:`<ol class="steps"><li>Importez le CSV des 30 départs (colonnes Depart, Km_non_elague, Temps_coupure_min).</li><li>Visualisez : ${mp('Stat','Régression','Droite d\'ajustement…')}, Options ${opt('Afficher les intervalles de prédiction')}.</li><li>Modélisez : ${mp('Stat','Régression','Régression','Ajuster un modèle de régression…')}, Réponses : Temps_coupure_min ; Prédicteurs continus : Km_non_elague ; Graphiques ${opt('Quatre en un')}.</li><li>Concluez à partir de la valeur de p de la pente, du R² ajusté, de S et des graphiques de résidus.</li></ol>`+mtbReg('Temps_coupure_min',['Km_non_elague'],[DS.cas.x],DS.cas.y),
   xl:`<p class="hint">Avec Depart en A, km en B et temps de coupure en C (lignes 2 à 31).</p><div class="xl-list">${xlLine('=PENTE(C2:C31;B2:B31)',fmt(L.b1,4),'Minutes de coupure par client et par an associées à chaque km non élagué.')}
    ${xlLine('=ORDONNEE.ORIGINE(C2:C31;B2:B31)',fmt(L.b0,4))}
    ${xlLine('=COEFFICIENT.DETERMINATION(C2:C31;B2:B31)',fmt(L.r2,4))}
    ${xlLine('=INDEX(DROITEREG(C2:C31;B2:B31;VRAI;VRAI);2;1)*LOI.STUDENT.INVERSE.BILATERALE(0,05;28)',fmt(tc*L.seb1,4),'Demi-largeur de l\'IC 95 % de la pente.')}
    ${xlLine('=PREVISION.LINEAIRE(8;C2:C31;B2:B31)',fmt(L.b0+L.b1*8,2),'Temps de coupure moyen prévu pour un départ ramené à 8 km non élagués.')}
    ${xlLine('=PENTE(C2:C31;B2:B31)*10',fmt(L.b1*10,2),'Gain moyen attendu pour 10 km élagués.')}</div>`+TREND}; }
});
initTools();
document.addEventListener('scen',()=>refreshTool('resid'));

/* =================== PIÈGES =================== */
$('#pitfalls').innerHTML=[
 ['Extrapoler','Utiliser l\'équation hors de la plage des X observés. Rien ne garantit que la relation reste linéaire au-delà.'],
 ['Confondre corrélation et causalité','Un X significatif n\'est pas forcément une cause. Confirmez par le mécanisme physique ou un plan d\'expériences.'],
 ['Juger sur le seul R²','Un R² élevé peut cacher une courbure, un point influent ou une autocorrélation. Regardez toujours les résidus.'],
 ['Ignorer la multicolinéarité','Des X corrélés entre eux rendent les coefficients instables. Surveillez les FIV.'],
 ['Supprimer les points gênants','Sans cause assignable documentée, un point atypique reste dans les données.'],
 ['Multiplier les termes','Le surajustement fait monter le R² et baisser le R² prévisionnel. Visez le modèle le plus simple qui suffit.'],
 ['Oublier la mesure','Un X mal mesuré (MSA non faite) atténue la pente. Validez le système de mesure en phase Mesurer.'],
 ['Mélanger des populations','Deux sous-populations (urbain et rural, par exemple) peuvent créer une fausse tendance. Stratifiez ou ajoutez une variable indicatrice.']
].map(([t,d],i)=>`<div class="card hov" style="display:flex;gap:14px"><div style="flex:none;width:30px;height:30px;border-radius:9px;background:color-mix(in srgb,var(--red) 14%,transparent);color:var(--red);display:grid;place-items:center;font-weight:800">${i+1}</div><div><h4 style="margin:0 0 4px">${t}</h4><p style="margin:0;font-size:14.5px;color:var(--muted)">${d}</p></div></div>`).join('');

/* =================== CHECK-LIST =================== */
(function(){ const items=[
 ['Tracer le nuage de points','avant tout calcul, pour voir la forme de la relation et les points atypiques'],
 ['Vérifier le sens métier des X','mécanisme plausible, chronologie, pas de causalité inverse'],
 ['Contrôler la significativité','test F global puis valeur de p de chaque terme, au risque fixé à l\'avance'],
 ['Lire R² ajusté, R² prévisionnel et S','S comparé à la tolérance métier : le modèle est-il assez précis pour décider ?'],
 ['Analyser les résidus (quatre en un)','linéarité, normalité, variance constante, indépendance'],
 ['Examiner leviers et distance de Cook','tester les conclusions avec et sans les points influents'],
 ['Contrôler les FIV en régression multiple','FIV inférieurs à 5, sinon revoir le choix des X'],
 ['Rester dans la plage observée','pas de prévision hors du domaine des X'],
 ['Confirmer en phase Innover','plan d\'expériences ou pilote terrain avant le déploiement']];
 const box=$('#checklist'); let st=[]; try{ st=JSON.parse(localStorage.getItem('regr-check')||'[]'); }catch(e){}
 items.forEach(([t,s],i)=>{ const l=document.createElement('label'); l.className='check'+(st[i]?' on':''); l.innerHTML=`<input type="checkbox" ${st[i]?'checked':''}><span class="cb"></span><span><b>${t}</b><small>${s}</small></span>`; box.appendChild(l);
  $('input',l).addEventListener('change',e=>{ st[i]=e.target.checked; l.classList.toggle('on',st[i]); try{ localStorage.setItem('regr-check',JSON.stringify(st)); }catch(e){} upd(); }); });
 function upd(){ const n=items.filter((_,i)=>st[i]).length; $('#checkBar').style.width=(n/items.length*100)+'%'; $('#checkTxt').textContent=n===items.length?'Check-list complète : votre analyse est prête pour la revue de phase Analyser.':`${n} sur ${items.length} points vérifiés.`; } upd();
})();

/* =================== QUIZ =================== */
(function(){ const Q=[
 ['Un coefficient r = −0,92 entre l\'ancienneté du technicien et la durée d\'intervention signifie :',['L\'ancienneté n\'a aucun lien avec la durée','Une forte liaison linéaire négative : la durée baisse quand l\'ancienneté augmente','92 % des interventions sont plus courtes','L\'ancienneté cause la baisse de la durée'],1,'r mesure l\'intensité et le sens de la liaison linéaire. Forte et négative ici, mais cela ne prouve pas la causalité.'],
 ['La méthode des moindres carrés choisit la droite qui minimise :',['La somme des résidus','La somme des valeurs absolues des résidus','La somme des carrés des résidus verticaux','La distance perpendiculaire aux points'],2,'On minimise SCE = Σ(y − ŷ)². La somme simple des résidus vaut toujours 0 pour la droite des moindres carrés.'],
 ['R² = 0,81 dans une régression simple. Quelle affirmation est juste ?',['La pente vaut 0,81','81 % de la variation de Y est expliquée par X, et r = ±0,9','81 % des prédictions sont exactes','Le modèle est forcément valide'],1,'R² = SCR/SCT, et en régression simple R² = r², donc |r| = 0,9. Il ne dit rien sur la validité des hypothèses.'],
 ['Pour la pente, Minitab affiche p = 0,000. Au risque 5 % :',['On ne rejette pas H₀','On rejette H₀ : β₁ = 0, la pente est significative','Le modèle explique 100 % de la variation','Il faut augmenter n'],1,'p < 0,05 : on rejette l\'hypothèse d\'une pente nulle. Minitab affiche 0,000 quand p < 0,0005.'],
 ['On veut un intervalle pour la durée de la PROCHAINE intervention à 30 km. On utilise :',['L\'IC de la pente','L\'IC de la moyenne','L\'intervalle de prédiction','L\'intervalle de tolérance du R²'],2,'Pour une valeur individuelle, l\'intervalle de prédiction ajoute la variabilité propre à chaque intervention : il est plus large que l\'IC de la moyenne.'],
 ['Le graphique des résidus vs ajustés forme un entonnoir qui s\'ouvre. C\'est :',['Une non-linéarité','Une hétéroscédasticité','Une autocorrélation','Un résultat normal'],1,'La dispersion augmente avec ŷ : variance non constante. Remède fréquent : log(Y).'],
 ['Un point a un levier élevé mais se trouve exactement dans l\'alignement des autres. Il est :',['Forcément influent, à supprimer','Une valeur aberrante','À fort levier mais peu influent (distance de Cook faible)','Une erreur de mesure'],2,'Le levier mesure l\'éloignement en X. Si le point suit la tendance, il ne déplace pas la droite : sa distance de Cook reste faible.'],
 ['En régression multiple, un FIV de 14 pour un prédicteur indique :',['Un prédicteur très significatif','Une forte multicolinéarité : coefficients instables','Un R² de 14 %','Un problème de normalité'],1,'FIV = 1/(1 − Rj²). Au-delà de 10, le prédicteur est largement expliqué par les autres X, et son coefficient est mal estimé.'],
 ['Passer d\'un modèle quadratique à un modèle cubique fait gagner 0,1 point de R², mais le R² prévisionnel baisse. Vous :',['Gardez le cubique, son R² est plus élevé','Gardez le quadratique, le cubique surajuste','Passez au degré 4','Supprimez les points extrêmes'],1,'Le R² augmente mécaniquement avec chaque terme. La baisse du R² prévisionnel signale un surajustement.'],
 ['Dans Excel, DROITEREG(Y;X1:X3;VRAI;VRAI) renvoie les coefficients :',['Dans l\'ordre X1, X2, X3, constante','Dans l\'ordre inverse : X3, X2, X1, puis la constante','Seulement la pente de X1','Avec les valeurs de p en ligne 2'],1,'Particularité classique de DROITEREG : ordre inverse des colonnes. La ligne 2 contient les erreurs types, pas les valeurs de p.']];
 Q.forEach((q,i)=>{ const r=rng(31+i*7), idx=q[1].map((_,j)=>j); for(let k=idx.length-1;k>0;k--){ const m=Math.floor(r()*(k+1)); [idx[k],idx[m]]=[idx[m],idx[k]]; } Q[i]=[q[0],idx.map(j=>q[1][j]),idx.indexOf(q[2]),...q.slice(3)]; });
 const box=$('#quiz'), ans=Array(Q.length).fill(null), L='ABCD';
 function render(){ box.innerHTML=Q.map(([q,o],i)=>`<div class="q" data-i="${i}"><div class="qh"><span class="qn">${i+1}</span><span>${q}</span></div><div class="opts">${o.map((t,j)=>`<button data-j="${j}"><span class="l">${L[j]}</span>${t}</button>`).join('')}</div><div class="fb"></div></div>`).join(''); score(); }
 function score(){ const s=ans.filter((a,i)=>a===Q[i][2]).length, done=ans.filter(a=>a!==null).length; $('#score').textContent=`${s} / ${Q.length}`; $('#scoreBar').style.width=(done/Q.length*100)+'%';
  if(done===Q.length) toast(s>=8?`Bravo : ${s}/10, niveau Black Belt !`:s>=5?`${s}/10 : relisez les chapitres concernés.`:`${s}/10 : reprenez le cours pas à pas.`); }
 box.addEventListener('click',e=>{ const b=e.target.closest('.opts button'); if(!b) return; const q=b.closest('.q'), i=+q.dataset.i, j=+b.dataset.j; if(ans[i]!==null) return; ans[i]=j; const ok=j===Q[i][2];
  $$('button',q).forEach((x,k)=>{ x.disabled=true; if(k===Q[i][2]) x.classList.add('right'); else if(k===j) x.classList.add('wrong'); });
  q.classList.add('answered',ok?'ok':'ko'); $('.fb',q).innerHTML=(ok?'<b style="color:var(--ok)">Bonne réponse.</b> ':'<b style="color:var(--red)">Pas tout à fait.</b> ')+Q[i][3]; score(); });
 $('#quizReset').addEventListener('click',()=>{ ans.fill(null); render(); }); render();
})();

/* =================== MÉMO =================== */
$('#memo').innerHTML=[
 ['Pente','b₁ = Sxy / Sxx = Σ(x−<span class="ov">x</span>)(y−ȳ) / Σ(x−<span class="ov">x</span>)²','Effet moyen d\'une unité de X sur Y'],
 ['Ordonnée à l\'origine','b₀ = ȳ − b₁ <span class="ov">x</span>','La droite passe par (<span class="ov">x</span> ; ȳ)'],
 ['Décomposition','SCT = SCR + SCE','Σ(y−ȳ)² = Σ(ŷ−ȳ)² + Σ(y−ŷ)²'],
 ['Coefficient de détermination','R² = SCR / SCT = 1 − SCE / SCT','En simple : R² = r²'],
 ['R² ajusté','R²aj = 1 − [SCE/(n−p)] / [SCT/(n−1)]','p = nombre de coefficients, constante comprise'],
 ['Écart type des résidus','S = √( SCE / (n − p) ) = √CME','Dans l\'unité de Y'],
 ['Test de la pente','t = b₁ / ErT(b₁), ddl = n − 2','ErT(b₁) = S / √Sxx'],
 ['Test global','F = CMR / CME = (SCR/(p−1)) / (SCE/(n−p))','En simple, F = t²'],
 ['IC de la moyenne en x₀','ŷ₀ ± t · S · √(1/n + (x₀−<span class="ov">x</span>)²/Sxx)','Valeur moyenne de Y en x₀'],
 ['Intervalle de prédiction','ŷ₀ ± t · S · √(1 + 1/n + (x₀−<span class="ov">x</span>)²/Sxx)','Valeur individuelle de Y en x₀'],
 ['Levier et Cook','hᵢᵢ = 1/n + (xᵢ−<span class="ov">x</span>)²/Sxx ; Dᵢ = rᵢ²/p · hᵢᵢ/(1−hᵢᵢ)²','Alerte : hᵢᵢ > 2p/n ; Dᵢ > 1'],
 ['Multiple et FIV','b = (XᵀX)⁻¹Xᵀy ; FIVⱼ = 1/(1 − Rⱼ²)','FIV > 5 à surveiller, > 10 problématique']
].map(([k,f,s])=>`<div class="card"><div class="k">${k}</div><div class="f">${f}</div><small>${s}</small></div>`).join('');
$('#corresp').innerHTML=`<thead><tr><th>Besoin</th><th>Minitab (français)</th><th>Excel (français)</th></tr></thead><tbody>${[
 ['Corrélation','Stat > Statistiques élémentaires > Corrélation','COEFFICIENT.CORRELATION, PEARSON ; Utilitaire d\'analyse > Analyse de corrélation'],
 ['Nuage + droite + intervalles','Stat > Régression > Droite d\'ajustement','Nuage de points + courbe de tendance (équation, R²)'],
 ['Pente, constante','Stat > Régression > Régression > Ajuster un modèle de régression','PENTE, ORDONNEE.ORIGINE'],
 ['R², S','Récapitulatif du modèle (S, R carré, R carré (ajust), R carré (prév))','COEFFICIENT.DETERMINATION, ERREUR.TYPE.XY'],
 ['Toutes les statistiques','Fenêtre Session : Analyse de variance, Coefficients, Équation','DROITEREG(Y;X;VRAI;VRAI) ; Utilitaire d\'analyse > Régression'],
 ['Prévision ponctuelle','Équation de régression (ou Droite d\'ajustement avec intervalles)','PREVISION.LINEAIRE(x;Y;X)'],
 ['Valeur de p, t critique','Colonne « Valeur de p » du tableau des coefficients','LOI.STUDENT.BILATERALE, LOI.STUDENT.INVERSE.BILATERALE'],
 ['Résidus quatre en un','Ajuster un modèle de régression > Graphiques > Quatre en un','À construire : ajustés, résidus, droite de Henry, histogramme'],
 ['FIV','Colonne FIV du tableau des coefficients','=1/(1−R²) de la régression de Xj sur les autres X'],
 ['Polynôme','Droite d\'ajustement : type Quadratique ou Cubique','Courbe de tendance polynomiale (ordre 2 ou 3)']
].map(r=>`<tr>${r.map(c=>`<td style="white-space:normal;text-align:left">${c}</td>`).join('')}</tr>`).join('')}</tbody>`;


initCourse(); heroDeco($('#heroSvg')); S1.emit(); finishPage();
