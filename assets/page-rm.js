/* ===== Régression linéaire multiple ===== */
const IR=DATA.interv.rows, CR=DATA.cas.rows;
const RV={y:IR.map(r=>r[0]),dist:IR.map(r=>r[1]),app:IR.map(r=>r[2]),anc:IR.map(r=>r[3]),pluie:IR.map(r=>r[4]),zone:IR.map(r=>r[5]),age:IR.map(r=>r[6])};
RV.rural=RV.zone.map(z=>z==='Rural'?1:0); RV.mont=RV.zone.map(z=>z==='Montagne'?1:0); RV.urb=RV.zone.map(z=>z==='Urbain'?1:0); RV.dxp=RV.dist.map((d,i)=>d*RV.pluie[i]);
const TERMS={'Distance_km':RV.dist,'Nb_appareils':RV.app,'Anciennete_ans':RV.anc,'Pluie':RV.pluie,'Zone_Rural':RV.rural,'Zone_Montagne':RV.mont,'Zone_Urbain':RV.urb,'Age_vehicule_ans':RV.age,'Distance_km*Pluie':RV.dxp};
const fitT=(names,vif=true)=>ols(names.map(n=>TERMS[n]),RV.y,vif);
const M0=['Distance_km','Nb_appareils','Anciennete_ans','Pluie','Zone_Rural','Zone_Montagne'], FULL=[...M0,'Distance_km*Pluie'];
const C7=['Distance_km','Nb_appareils','Anciennete_ans','Pluie','Zone_Rural','Zone_Montagne','Age_vehicule_ans'], ABR={Distance_km:'D',Nb_appareils:'A',Anciennete_ans:'N',Pluie:'P',Zone_Rural:'R',Zone_Montagne:'M',Age_vehicule_ans:'V'};
const CAS={y:CR.map(r=>r[0])}; DATA.cas.cols.slice(1).forEach((c,j)=>CAS[c]=CR.map(r=>r[j+1])); const CX=DATA.cas.cols.slice(1);
CSV.interv=()=>({name:'interventions.csv',headers:DATA.interv.cols,rows:IR}); CSV.cas=()=>({name:'departs-hta.csv',headers:DATA.cas.cols,rows:CR});
const ZC=()=>({Urbain:COL.blue,Rural:COL.green,Montagne:COL.orange});
function chipsInit(sel,names,on,cb){ const box=$(sel), st=new Set(on); box.innerHTML=names.map(n=>`<label class="chip ${st.has(n)?'on':''}" data-n="${n}"><input type="checkbox"><span class="box"></span>${n}</label>`).join('');
 box.addEventListener('click',e=>{ const c=e.target.closest('.chip'); if(!c) return; e.preventDefault(); const n=c.dataset.n; if(st.has(n)){ if(st.size<=1){ toast('Gardez au moins un X'); return; } st.delete(n); } else st.add(n); c.classList.toggle('on',st.has(n)); cb(); }); return ()=>names.filter(n=>st.has(n)); }
const pEq=v=>{ const t=fmtP(v); return t.startsWith('<')?'p '+t:'p = '+t; };
const coefRows=(O,names)=>[['Constante',0],...names.map((n,j)=>[n,j+1])].map(([n,j])=>`<tr><td>${n}</td><td>${fmtS(O.beta[j])}</td><td>${fmtS(O.se[j])}</td><td>${fmt(O.t[j],2)}</td><td>${fmtP(O.pv[j])}</td>${j?`<td style="font-weight:700;color:${O.vif[j-1]>10?'var(--red)':O.vif[j-1]>5?'var(--orange)':'var(--green-d)'}">${fmt(O.vif[j-1],2)}</td>`:'<td></td>'}</tr>`).join('');
const coefHead='<thead><tr><th>Terme</th><th>Coef</th><th>ErT</th><th>T</th><th>p</th><th>FIV</th></tr></thead>';

/* ---------- Lab 1 : matrices ---------- */
const matSel=chipsInit('#matChips',['Distance_km','Nb_appareils','Anciennete_ans','Pluie'],['Distance_km','Nb_appareils'],()=>{ drawMat(); refreshTool('matrix'); });
const fsci=v=>{ const a=Math.abs(v); if(a!==0&&(a<0.001||a>=1e6)){ const [m,e]=v.toExponential(2).split('e'); return m.replace('.',',')+'·10<sup>'+(+e)+'</sup>'; } return fmt(v,a>=100?0:a>=1?2:4); };
function matHTML(M,cls=''){ const c=M[0].length; return `<div class="matrix ${cls}" style="grid-template-columns:repeat(${c},auto)">${M.flat().map(v=>`<span>${typeof v==='string'?v:fsci(v)}</span>`).join('')}</div>`; }
function drawMat(){ const names=matSel(), y=RV.y, X=y.map((_,i)=>[1,...names.map(n=>TERMS[n][i])]), p=X[0].length;
 const XtX=Array.from({length:p},(_,a)=>Array.from({length:p},(_,b)=>X.reduce((s,r)=>s+r[a]*r[b],0))), inv=invert(XtX), Xty=Array.from({length:p},(_,a)=>[X.reduce((s,r,i)=>s+r[a]*y[i],0)]), O=ols(names.map(n=>TERMS[n]),y), b=O.beta.map(v=>[v]);
 const Xs=[...X.slice(0,4),Array(p).fill('⋮')], ys=[...y.slice(0,4).map(v=>[v]),['⋮']];
 const blk=(t,h,sub='')=>`<div style="display:flex;flex-direction:column;gap:6px;align-items:flex-start"><div style="font-size:12px;font-weight:700;color:var(--muted)">${t}</div>${h}${sub?`<div style="font-size:11.5px;color:var(--muted)">${sub}</div>`:''}</div>`;
 $('#matOut').innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:22px;align-items:flex-start">${blk('X (60 × '+p+') : 1 | '+names.join(' | '),matHTML(Xs),'4 premières lignes')}${blk('y',matHTML(ys))}${blk('X′X ('+p+' × '+p+')',matHTML(XtX))}${blk('(X′X)<sup>−1</sup>',matHTML(inv))}${blk('X′y',matHTML(Xty))}${blk('b = (X′X)<sup>−1</sup>X′y',matHTML(b,'res'),['b₀',...names].join(' · '))}</div>
 <div class="res-grid">${statH('Équation',`Durée = ${fmt(O.beta[0],2)}${names.map((n,j)=>sgnTerm(O.beta[j+1],3,n)).join('')}`,'accent')}${statH('S · R² ajusté',`${fmt(O.s,3)} · ${pct(O.r2adj)}`)}${statH('ErT(b) = √(s²·diag)',O.se.map(v=>fmt(v,3)).join(' · '))}</div>`; }

/* ---------- Lab 2 : effet partiel ---------- */
let partX='app', partV='raw'; seg($('#partX'),v=>{ partX=v; drawPart(); }); seg($('#partV'),v=>{ partV=v; drawPart(); });
function drawPart(){ const nm=partX==='app'?'Nb_appareils':'Distance_km', x=TERMS[nm], y=RV.y, S=linreg(x,y), others=M0.filter(n=>n!==nm), Of=fitT(M0), j=M0.indexOf(nm)+1;
 const ry=ols(others.map(n=>TERMS[n]),y,false).res, rx=ols(others.map(n=>TERMS[n]),x,false).res;
 const av=partV==='av', xs=av?rx:x, ys=av?ry:y, L=linreg(xs,ys), [xa,xb]=niceRange(xs,.06), [ya,yb]=niceRange(ys,.08);
 const P=plot($('#cvPart'),{x:[xa,xb],y:[ya,yb],xlabel:av?`Résidu de ${nm} | autres X`:nm,ylabel:av?'Résidu de Durée | autres X':'Durée (min)'}); P.clip();
 xs.forEach((v,i)=>{ P.dot(v,ys[i],4.6,alpha(ZC()[RV.zone[i]],.8),COL.card,1.1); P.hit(v,ys[i],`Intervention ${i+1}<br>${nm} : ${fmt(x[i],1)}<br>Durée : ${y[i]} min`); });
 P.line(xa,L.b0+L.b1*xa,xb,L.b0+L.b1*xb,av?COL.green:COL.red,2.6); P.unclip();
 $('#partStats').innerHTML=statH('Pente brute (régression simple)',`${fmt(S.b1,2)} min par unité`,'',false)+statH('Coefficient partiel (modèle multiple)',`${fmt(Of.beta[j],2)} min par unité`,'accent',false)+statH('Erreurs types : simple · multiple',`${fmt(S.seb1,3)} · ${fmt(Of.se[j],3)}`)+statH(`Corrélation ${nm} / ${partX==='app'?'Distance_km':'Nb_appareils'}`,fmt(corr(TERMS.Distance_km,TERMS.Nb_appareils),2))+statH('Pente du graphique affiché',fmt(L.b1,3));
 $('#partTxt').innerHTML=av?`Le graphique de variable ajoutée retire de Y et de ${nm} tout ce qu'expliquent les autres X. Sa pente (${fmt(L.b1,3)}) est exactement le coefficient partiel du modèle multiple.`:`La pente brute (${fmt(S.b1,2)}) mélange l'effet de ${nm} et celui des X qui lui sont corrélés. ${partX==='app'?'Les interventions avec beaucoup d\'appareils sont aussi plus lointaines : la pente brute surestime l\'effet propre d\'un appareil.':'La distance est corrélée au nombre d\'appareils : la pente brute en capte une partie.'}`; }
reg($('#cvPart'),drawPart);

/* ---------- Lab 3 : indicatrices ---------- */
let indRef='Urbain'; seg($('#indRef'),v=>{ indRef=v; drawInd(); });
const ZN=['Urbain','Rural','Montagne'], zt=z=>'Zone_'+z;
function drawInd(){ const others=ZN.filter(z=>z!==indRef), names=['Distance_km','Nb_appareils','Anciennete_ans','Pluie',...others.map(zt)], O=fitT(names), b=O.beta;
 const mA=mean(RV.app), mN=mean(RV.anc), mP=mean(RV.pluie), yadj=RV.y.map((v,i)=>v-b[2]*(RV.app[i]-mA)-b[3]*(RV.anc[i]-mN)-b[4]*(RV.pluie[i]-mP)), [ya,yb]=niceRange(yadj,.08);
 const P=plot($('#cvInd'),{x:[0,50],y:[ya,yb],xlabel:'Distance (km)',ylabel:'Durée ajustée (min)'}); P.clip(); const zc=ZC();
 RV.dist.forEach((d,i)=>{ P.dot(d,yadj[i],4.5,alpha(zc[RV.zone[i]],.8),COL.card,1.1); P.hit(d,yadj[i],`${RV.zone[i]}<br>Distance : ${fmt(d,1)} km<br>Durée ajustée : ${fmt(yadj[i],1)}`); });
 ZN.forEach(z=>{ const off=z===indRef?0:b[5+others.indexOf(z)], c0=b[0]+b[2]*mA+b[3]*mN+b[4]*mP+off; P.line(0,c0,50,c0+b[1]*50,zc[z],2.6); }); P.unclip();
 $('#indLeg').innerHTML=ZN.map(z=>`<span><i style="background:${zc[z]}"></i>${z}${z===indRef?' (référence)':''}</span>`).join('');
 $('#indTab').innerHTML='<thead><tr><th>Terme</th><th>Coef</th><th>p</th></tr></thead>'+[['Constante',0],...names.map((n,j)=>[n,j+1])].map(([n,j])=>`<tr><td>${n}</td><td>${fmtS(O.beta[j])}</td><td>${fmtP(O.pv[j])}</td></tr>`).join(''); }
reg($('#cvInd'),drawInd);

/* ---------- Lab 4 : interaction ---------- */
function drawInt(){ const on=$('#intOn').checked, names=on?FULL:M0, O=fitT(names), b=O.beta, Oo=fitT(on?M0:FULL);
 const mA=mean(RV.app), mN=mean(RV.anc), mR=mean(RV.rural), mM=mean(RV.mont), adj=i=>b[2]*(RV.app[i]-mA)+b[3]*(RV.anc[i]-mN)+b[5]*(RV.rural[i]-mR)+b[6]*(RV.mont[i]-mM), yadj=RV.y.map((v,i)=>v-adj(i)), [ya,yb]=niceRange(yadj,.08);
 const P=plot($('#cvInt'),{x:[0,50],y:[ya,yb],xlabel:'Distance (km)',ylabel:'Durée ajustée (min)'}); P.clip();
 RV.dist.forEach((d,i)=>{ const c=RV.pluie[i]?COL.orange:COL.blue; P.dot(d,yadj[i],4.5,alpha(c,.8),COL.card,1.1); P.hit(d,yadj[i],`${RV.pluie[i]?'Pluie':'Temps sec'}<br>Distance : ${fmt(d,1)} km<br>Durée ajustée : ${fmt(yadj[i],1)}`); });
 const c0=b[0]+b[2]*mA+b[3]*mN+b[5]*mR+b[6]*mM, sl1=b[1]+(on?b[7]:0); P.line(0,c0,50,c0+b[1]*50,COL.blue,2.6); P.line(0,c0+b[4],50,c0+b[4]+sl1*50,COL.orange,2.6); P.unclip();
 const Oi=on?O:Oo;
 $('#intStats').innerHTML=statH('Pente par temps sec',`${fmt(b[1],3)} min/km`)+statH('Pente sous la pluie',`${fmt(sl1,3)} min/km`,'accent',false)+statH('Coefficient d\'interaction · p',`${fmt(Oi.beta[7],3)} · ${fmtP(Oi.pv[7])}`)+statH('R² ajusté : sans · avec interaction',`${pct((on?Oo:O).r2adj)} · ${pct(Oi.r2adj)}`)+statH('S : sans · avec',`${fmt((on?Oo:O).s,2)} · ${fmt(Oi.s,2)}`);
 $('#intTxt').innerHTML=on?`Avec l'interaction, les droites ne sont plus parallèles : sous la pluie, chaque km coûte ${fmt(b[7],2)} min de plus (${pEq(O.pv[7])}). Le coefficient de Pluie (${fmt(b[4],2)}) n'est plus « l'effet de la pluie » en général : c'est l'effet à distance nulle.`:`Sans interaction, le modèle impose le même effet de la distance par temps sec et sous la pluie : seul un décalage constant de ${fmt(b[4],1)} min sépare les deux droites.`; }
$('#intOn').addEventListener('change',drawInt); reg($('#cvInt'),drawInt);

/* ---------- Lab 5 : FIV ---------- */
const vr=bindRange('vr',v=>fmt(v,2),()=>drawVifTh());
function drawVifTh(){ const r=vr(), V=1/(1-r*r), P=plot($('#cvVif'),{x:[0,1],y:[0,Math.max(12,Math.min(60,V*1.2))],xlabel:'Corrélation |r| entre X₁ et X₂',ylabel:'FIV'}); P.clip();
 P.ctx.fillStyle=alpha(COL.green,.12); P.ctx.fillRect(P.X(0),P.Y(5),P.X(1)-P.X(0),P.Y(0)-P.Y(5)); P.ctx.fillStyle=alpha(COL.orange,.12); P.ctx.fillRect(P.X(0),P.Y(10),P.X(1)-P.X(0),P.Y(5)-P.Y(10));
 curve(P,x=>1/(1-x*x),0,0.995,COL.blue,2.6); P.dot(r,V,6.5,COL.blue,COL.card,2.4); P.unclip();
 $('#vifTh').innerHTML=statH('FIV = 1/(1 − r²)',fmt(V,2),'accent')+statH('Erreur type multipliée par √FIV',`× ${fmt(Math.sqrt(V),2)}`); }
const vifSel=chipsInit('#vifChips',CX,CX,()=>{ drawVif(); refreshTool('vif'); });
function drawVif(){ const names=vifSel(), O=ols(names.map(n=>CAS[n]),CAS.y);
 $('#vifTab').innerHTML=coefHead+coefRows(O,names);
 $('#vifRes').innerHTML=statH('R² ajusté · R² prévisionnel',`${pct(O.r2adj)} · ${pct(O.r2pred)}`,'accent')+statH('S',fmt(O.s,3))+statH('r(Km_non_elague ; Longueur_totale_km)',fmt(corr(CAS.Km_non_elague,CAS.Longueur_totale_km),3));
 const both=names.includes('Km_non_elague')&&names.includes('Longueur_totale_km');
 $('#vifTxt').innerHTML=both?'Km_non_elague et Longueur_totale_km sont fortement corrélés : leurs FIV dépassent 5 et l\'erreur type de Km_non_elague est gonflée. Retirez Longueur_totale_km (chip) : l\'erreur type de Km_non_elague chute alors que le R² ajusté ne bouge presque pas.':'Sans le X redondant, les FIV redeviennent faibles et l\'effet de l\'élagage est estimé avec précision.'; }

/* ---------- Lab 6 : meilleurs sous-ensembles ---------- */
const BS=(()=>{ const full=fitT(C7,false), n=RV.y.length, out=[]; for(let m=1;m<128;m++){ const names=C7.filter((_,j)=>m>>j&1), O=fitT(names,false), p=names.length+1; out.push({names,k:names.length,r2:O.r2,r2adj:O.r2adj,r2pred:O.r2pred,s:O.s,cp:O.sse/full.mse-(n-2*p)}); }
 const best=[]; for(let k=1;k<=7;k++) best.push(...out.filter(o=>o.k===k).sort((a,b)=>b.r2-a.r2).slice(0,k===7?1:2)); return {all:out,best}; })();
let bestC='cp', bestHi=null; seg($('#bestC'),v=>{ bestC=v; drawBest(); });
function drawBest(){ const cp=bestC==='cp', ymax=cp?30:1, ymin=cp?0:0.5, P=plot($('#cvBest'),{x:[0.5,7.5],y:[ymin,ymax],xlabel:'Nombre de prédicteurs',ylabel:cp?'Cp de Mallows':'R²'}); P.clip();
 if(cp) P.line(0.5,1.5,7.5,8.5,COL.green,2,[6,4]);
 BS.all.forEach((o,i)=>{ const jx=o.k+((i*7919)%100/100-.5)*.5, v=cp?Math.min(o.cp,ymax*0.985):o.r2adj; if(!cp&&v<ymin) return; const hi=bestHi&&bestHi===o.names.join(); P.dot(jx,v,hi?7:3.6,hi?COL.red:alpha(COL.blue,cp&&o.cp>ymax?.25:.55),hi?COL.card:null,2); P.hit(jx,v,`${o.names.map(n=>ABR[n]).join(' ')}<br>Cp = ${fmt(o.cp,1)} ; R² aj. = ${pct(o.r2adj)} ; R² prév. = ${pct(o.r2pred)}`); });
 if(!cp){ const bk=k=>BS.all.filter(o=>o.k===k).sort((a,b)=>b.r2adj-a.r2adj)[0]; P.path([1,2,3,4,5,6,7].map(k=>[k,bk(k).r2adj]),COL.blue,2); P.path([1,2,3,4,5,6,7].map(k=>[k,Math.max(ymin,BS.all.filter(o=>o.k===k).sort((a,b)=>b.r2pred-a.r2pred)[0].r2pred)]),COL.orange,2,[5,4]); }
 P.unclip(); if(cp) P.label('Cp = p',P.X(7.2),P.Y(8.2)-10,COL.green,'right',700); else { P.label('R² ajusté (meilleur)',P.X(1.1),P.Y(0.97),COL.blue,'left',700); P.label('R² prévisionnel (meilleur)',P.X(1.1),P.Y(0.92),COL.orange,'left',700); } }
$('#bestTab').innerHTML=`<thead><tr><th>Vars</th><th>R²</th><th>R² aj.</th><th>R² prév.</th><th>Cp</th><th>S</th>${C7.map(n=>`<th title="${n}" style="text-align:center">${ABR[n]}</th>`).join('')}</tr></thead><tbody>${BS.best.map(o=>`<tr data-k="${o.names.join()}" style="cursor:pointer"><td>${o.k}</td><td>${fmt(o.r2*100,1)}</td><td>${fmt(o.r2adj*100,1)}</td><td>${fmt(o.r2pred*100,1)}</td><td>${fmt(o.cp,1)}</td><td>${fmt(o.s,2)}</td>${C7.map(n=>`<td style="text-align:center;font-weight:800;color:var(--blue)">${o.names.includes(n)?'X':''}</td>`).join('')}</tr>`).join('')}</tbody><tfoot><tr><td colspan="13" style="white-space:normal;font-size:12px;color:var(--muted);text-align:left">${C7.map(n=>`${ABR[n]} = ${n}`).join(' · ')}</td></tr></tfoot>`;
$('#bestTab').addEventListener('click',e=>{ const tr=e.target.closest('tr[data-k]'); if(!tr) return; bestHi=tr.dataset.k; $$('#bestTab tr').forEach(r=>r.style.background=r===tr?'var(--tint)':''); drawBest(); });
reg($('#cvBest'),drawBest);

/* ---------- Lab 7 : pas à pas ---------- */
function stepwise(method){ const aIn=method==='fwd'?0.25:0.15, aOut=method==='bwd'?0.1:0.15, steps=[]; let cur=method==='bwd'?[...C7]:[]; const full=fitT(C7,false), n=RV.y.length;
 const snap=(act)=>{ const O=fitT(cur,false), p=cur.length+1; steps.push({act,names:[...cur],O,cp:O.sse/full.mse-(n-2*p)}); };
 if(method==='bwd') snap('Départ : tous les candidats');
 for(let it=0;it<20;it++){ if(cur.length&&method!=='fwd'){ const O=fitT(cur,false); let mx=-1,mi=-1; cur.forEach((t,j)=>{ if(O.pv[j+1]>mx){ mx=O.pv[j+1]; mi=j; } }); if(mx>aOut){ const t=cur[mi]; cur=cur.filter(x=>x!==t); snap(`Retrait de ${t} (p = ${fmt(mx,3)})`); continue; } }
  if(method==='bwd') break; let best=null,bp=1; C7.filter(t=>!cur.includes(t)).forEach(t=>{ const O=fitT([...cur,t],false), p=O.pv[cur.length+1]; if(p<bp){ bp=p; best=t; } });
  if(best&&bp<aIn){ cur=[...cur,best]; snap(`Entrée de ${best} (${pEq(bp)})`); } else break; }
 return {steps,aIn,aOut}; }
let stM='step', stShown=1; seg($('#stepM'),v=>{ stM=v; stShown=1; drawStep(); });
$('#stepNext').addEventListener('click',()=>{ stShown++; drawStep(); }); $('#stepAll').addEventListener('click',()=>{ stShown=99; drawStep(); }); $('#stepReset').addEventListener('click',()=>{ stShown=1; drawStep(); });
function drawStep(){ const R=stepwise(stM), S=R.steps.slice(0,Math.min(stShown,R.steps.length)), done=stShown>=R.steps.length;
 const cell=(s,t)=>{ const j=s.names.indexOf(t); return j<0?'':`${fmtS(s.O.beta[j+1])}<br><small style="color:var(--muted)">${pEq(s.O.pv[j+1])}</small>`; };
 $('#stepTab').innerHTML=`<thead><tr><th></th>${S.map((s,i)=>`<th>Étape ${i+1}</th>`).join('')}</tr></thead><tbody><tr><td>Constante</td>${S.map(s=>`<td>${fmtS(s.O.beta[0])}</td>`).join('')}</tr>${C7.map(t=>`<tr><td>${t}</td>${S.map(s=>`<td>${cell(s,t)}</td>`).join('')}</tr>`).join('')}
 <tr><td>S</td>${S.map(s=>`<td>${fmt(s.O.s,2)}</td>`).join('')}</tr><tr><td>R² ajusté</td>${S.map(s=>`<td>${pct(s.O.r2adj)}</td>`).join('')}</tr><tr><td>R² prév.</td>${S.map(s=>`<td>${pct(s.O.r2pred)}</td>`).join('')}</tr><tr><td>Cp de Mallows</td>${S.map(s=>`<td>${fmt(s.cp,1)}</td>`).join('')}</tr></tbody>`;
 $('#stepTxt').innerHTML=`${S.map((s,i)=>`<b>Étape ${i+1}</b> : ${s.act}.`).join(' ')} ${done?`<b>Arrêt</b> : ${stM==='bwd'?`tous les termes restants ont p ≤ ${fmt(R.aOut,2)}`:`aucun candidat restant n'a p &lt; ${fmt(R.aIn,2)}`}. Modèle retenu : ${S[S.length-1].names.join(', ')}.`:''}`;
 $('#stepNext').disabled=done; }

/* ---------- Lab 8 : résidus ---------- */
let resM='inc'; seg($('#resM'),v=>{ resM=v; drawRes(); });
const INC=['Distance_km','Nb_appareils','Anciennete_ans','Pluie'];
function drawRes(){ const names=resM==='inc'?INC:FULL, O=fitT(names), r=O.rstd, zc=ZC(), n=r.length, p=O.p, lim=3*p/n;
 const [fa,fb]=niceRange(O.fit,.05), P1=plot($('#cvR1'),{x:[fa,fb],y:[-3.5,3.5],xlabel:'Valeur ajustée'}); P1.clip(); P1.hline(0,COL.muted,[4,4]); P1.hline(2,alpha(COL.red,.5),[3,3]); P1.hline(-2,alpha(COL.red,.5),[3,3]);
 O.fit.forEach((f,i)=>{ P1.dot(f,r[i],4,alpha(zc[RV.zone[i]],.85),COL.card,1); P1.hit(f,r[i],`Obs. ${i+1} (${RV.zone[i]})<br>Résidu normalisé : <b>${fmt(r[i],2)}</b>`); }); P1.unclip();
 const P2=plot($('#cvR2'),{x:[-3.5,3.5],y:[-2.7,2.7],xlabel:'Résidu normalisé'}); P2.clip(); P2.line(-2.7,-2.7,2.7,2.7,COL.red,1.8); const m=mean(r),s=sdev(r); P2.line(m-2.7*s,-2.7,m+2.7*s,2.7,alpha(COL.red,.0),0); probPlot(P2,r,COL.blue); P2.unclip();
 const H=histo(r,-3.5,3.5,14), P3=plot($('#cvR3'),{x:[-3.5,3.5],y:[0,Math.max(...H.c)*1.2],xlabel:'Résidu normalisé'}); drawBars(P3,H,COL.blue);
 const hm=Math.max(...O.h,lim)*1.1, P4=plot($('#cvR4'),{x:[0,hm],y:[-3.5,3.5],xlabel:'Levier h'}); P4.clip(); P4.line(lim,-3.5,lim,3.5,alpha(COL.orange,.7),1.4,[4,4]); P4.hline(0,COL.muted,[4,4]);
 O.h.forEach((h,i)=>{ const big=Math.abs(r[i])>2||h>lim; P4.dot(h,r[i],3+Math.min(10,Math.sqrt(O.cook[i])*14),alpha(big?COL.red:COL.blue,.6),COL.card,1); P4.hit(h,r[i],`Obs. ${i+1}<br>h = ${fmt(h,3)} ; Cook = ${fmt(O.cook[i],3)}`); }); P4.unclip();
 const AD=adTest(r), nR=r.filter(v=>Math.abs(v)>2).length, nX=O.h.filter(h=>h>lim).length;
 const zm=ZN.map(z=>mean(r.filter((_,i)=>RV.zone[i]===z)));
 $('#resRes').innerHTML=statH('S · R² ajusté',`${fmt(O.s,2)} · ${pct(O.r2adj)}`,'accent')+statH('R² prévisionnel',pct(O.r2pred))+statH('Normalité des résidus (AD)',pEq(AD.p))+statH('Observations R · X',`${nR} · ${nX}`)+statH('Cook maximal',fmt(Math.max(...O.cook),3))+statH('Résidu moyen par zone (U · R · M)',zm.map(v=>fmt(v,2)).join(' · '));
 $('#resTxt').innerHTML=resM==='inc'?'Les résidus de la zone Montagne (orange) sont presque tous positifs et ceux de la zone Urbain négatifs : le modèle oublie un X. C\'est le signal pour ajouter la zone.':'Une fois la zone et l\'interaction ajoutées, les résidus sont centrés quelle que soit la zone, S diminue nettement et le R² prévisionnel progresse.'; }
['cvR1','cvR2','cvR3','cvR4'].forEach(id=>reg($('#'+id),drawRes));

/* ---------- Lab 9 : prévision ---------- */
const OF=fitT(FULL), maxH=Math.max(...OF.h);
const pdD=bindRange('pdD',v=>fmt(v,1),()=>pred()), pdA=bindRange('pdA',v=>v,()=>pred()), pdN=bindRange('pdN',v=>fmt(v,1),()=>pred()); let pdZ='Urbain';
seg($('#pdZ'),v=>{ pdZ=v; pred(); }); $('#pdP').addEventListener('change',()=>pred());
function predCalc(){ const d=pdD(), a=pdA(), an=pdN(), pl=$('#pdP').checked?1:0, x0=[1,d,a,an,pl,pdZ==='Rural'?1:0,pdZ==='Montagne'?1:0,d*pl], y=x0.reduce((s,v,j)=>s+v*OF.beta[j],0);
 let h0=0; for(let i=0;i<8;i++) for(let j=0;j<8;j++) h0+=x0[i]*OF.inv[i][j]*x0[j]; const t=tcrit(.95,OF.df); return {d,a,an,pl,x0,y,h0,ci:t*OF.s*Math.sqrt(h0),pi:t*OF.s*Math.sqrt(1+h0),t}; }
function pred(){ const R=predCalc(); const lo=R.y-R.pi*1.3, hi=R.y+R.pi*1.3, P=plot($('#cvPred'),{x:[lo,hi],y:[0,1],noY:true,xlabel:'Durée (min)'});
 P.ctx.fillStyle=alpha(COL.orange,.18); P.ctx.fillRect(P.X(R.y-R.pi),P.Y(.85),P.X(R.y+R.pi)-P.X(R.y-R.pi),P.Y(.15)-P.Y(.85)); P.ctx.fillStyle=alpha(COL.blue,.35); P.ctx.fillRect(P.X(R.y-R.ci),P.Y(.7),P.X(R.y+R.ci)-P.X(R.y-R.ci),P.Y(.3)-P.Y(.7)); P.line(R.y,.1,R.y,.9,COL.text,2.4);
 $('#pdStats').innerHTML=statH('Durée prévue ŷ',fmt(R.y,1)+' min','accent',false)+statH('IC à 95 % (moyenne)',`[${fmt(R.y-R.ci,1)} ; ${fmt(R.y+R.ci,1)}]`)+statH('IP à 95 % (une intervention)',`[${fmt(R.y-R.pi,1)} ; ${fmt(R.y+R.pi,1)}]`)+statH('Levier h₀ (max des données : '+fmt(maxH,3)+')',fmt(R.h0,3));
 const out=[]; [['Distance_km',R.d],['Nb_appareils',R.a],['Anciennete_ans',R.an]].forEach(([n,v])=>{ const c=TERMS[n]; if(v<Math.min(...c)||v>Math.max(...c)) out.push(`${n} = ${fmt(v,1)} hors de la plage observée [${fmt(Math.min(...c),1)} ; ${fmt(Math.max(...c),1)}]`); });
 $('#pdWarn').innerHTML=out.length?verdictH(false,'<b>Extrapolation</b> : '+out.join(' ; ')+'.'):R.h0>maxH?verdictH(false,`<b>Extrapolation cachée</b> : chaque X est dans sa plage, mais la combinaison est inhabituelle (h₀ = ${fmt(R.h0,3)} &gt; ${fmt(maxH,3)}).`):verdictH(true,'Prévision dans le domaine des données : h₀ inférieur au plus grand levier observé.'); refreshToolLater(); }
let rtT; function refreshToolLater(){ clearTimeout(rtT); rtT=setTimeout(()=>refreshTool('predict'),150); }
reg($('#cvPred'),pred);

/* ---------- Cas pratique ---------- */
const CAS_RED=['Km_non_elague','Pct_souterrain','Exposition_vent'];
const OC=ols(CX.map(n=>CAS[n]),CAS.y), OR=ols(CAS_RED.map(n=>CAS[n]),CAS.y), OR2=ols([...CAS_RED,'Age_moyen_ans'].map(n=>CAS[n]),CAS.y);
$('#casA').innerHTML=`<div><div><div class="chart-title">Modèle avec les 5 X</div><div class="tbl-wrap"><table class="t">${coefHead+coefRows(OC,CX)}</table></div><p class="hint">R² ajusté ${pct(OC.r2adj)} ; S = ${fmt(OC.s,2)}.</p></div>
 <div style="margin-top:12px"><div class="chart-title">Modèle retenu (3 X)</div><div class="tbl-wrap"><table class="t">${coefHead+coefRows(OR,CAS_RED)}</table></div><p class="hint">R² ajusté ${pct(OR.r2adj)} ; R² prév. ${pct(OR.r2pred)} ; S = ${fmt(OR.s,2)}.</p></div></div>
 <ol class="steps"><li><b>FIV élevés</b> pour Km_non_elague (${fmt(OC.vif[0],1)}) et Longueur_totale_km (${fmt(OC.vif[1],1)}) : les deux X racontent la même histoire. Le métier retient le km non élagué, levier actionnable.</li><li><b>Âge moyen</b> : ${pEq(OR2.pv[4])} une fois Longueur retirée ; effet faible et sans mécanisme établi : retiré, à surveiller.</li><li><b>Modèle final</b> : chaque km non élagué ajoute ${fmt(OR.beta[1],2)} min/client/an (IC 95 % : ${fmt(OR.beta[1]-tcrit(.95,OR.df)*OR.se[1],2)} à ${fmt(OR.beta[1]+tcrit(.95,OR.df)*OR.se[1],2)}), à part de souterrain et exposition égales.</li></ol>`;
const casK=bindRange('casK',v=>fmt(v,1)+' km',()=>casI()), casC=bindRange('casC',v=>fmt(v,0),()=>casI());
function casI(){ const k=casK(), b=OR.beta[1], se=OR.se[1], t=tcrit(.95,OR.df), g=b*k; $('#casI').innerHTML=statH('Gain attendu',`${fmt(g,1)} min/client/an`,'accent',false)+statH('IC à 95 % du gain',`[${fmt((b-t*se)*k,1)} ; ${fmt((b+t*se)*k,1)}]`)+statH('Minutes de coupure évitées sur le départ',fmt(g*casC(),0)+' min/an')+statH('Soit',fmt(g*casC()/60,0)+' heures-clients par an'); }
casI(); seg($('#casSteps'),v=>{ $$('.step-pane').forEach(p=>p.classList.toggle('on',p.dataset.p===v)); requestAnimationFrame(redrawAll); });

/* ---------- Modules Minitab | Excel ---------- */
const cols26='A2:A61';
Object.assign(TOOLS,{
 matrix:()=>{ const names=matSel(), O=fitT(names), L='BCDE'; const colsOf=names.map(n=>L[['Distance_km','Nb_appareils','Anciennete_ans','Pluie'].indexOf(n)]); return {title:'Calcul matriciel des coefficients : '+names.join(', '),csv:'interv',
  mtb:`<h4>Dans Minitab</h4><p>Minitab fait ce calcul pour vous : ${mp('Stat','Régression','Régression','Ajuster un modèle de régression…')}, réponse <b>Duree_min</b>, prédicteurs continus <b>${names.join(' ')}</b>.</p>${mtbReg('Duree_min',names,names.map(n=>TERMS[n]),RV.y)}${mtbNote}`,
  xl:`<h4>Dans Excel, avec les fonctions matricielles</h4><p class="hint">Copiez les X utilisés dans un bloc contigu précédé d'une colonne de 1, par exemple J2:${String.fromCharCode(74+names.length)}61 (J = 1, puis ${names.join(', ')}). Les formules matricielles se valident avec Ctrl+Maj+Entrée dans les anciennes versions.</p>${xlList([[`=PRODUITMAT(TRANSPOSE(J2:${String.fromCharCode(74+names.length)}61);J2:${String.fromCharCode(74+names.length)}61)`,'','X′X ('+(names.length+1)+' × '+(names.length+1)+').'],[`=INVERSEMAT(PRODUITMAT(TRANSPOSE(J2:${String.fromCharCode(74+names.length)}61);J2:${String.fromCharCode(74+names.length)}61))`,'','(X′X)⁻¹.'],[`=PRODUITMAT(INVERSEMAT(PRODUITMAT(TRANSPOSE(J2:${String.fromCharCode(74+names.length)}61);J2:${String.fromCharCode(74+names.length)}61));PRODUITMAT(TRANSPOSE(J2:${String.fromCharCode(74+names.length)}61);A2:A61))`,O.beta.map(v=>fmt(v,3)).join(' ; '),'b = (X′X)⁻¹X′y : colonne des coefficients (b₀ en premier).'],[`=DROITEREG(A2:A61;${colsOf.length===names.length&&colsOf.join('')===L.slice(0,names.length)?'B2:'+L[names.length-1]+'61':'J2:'+String.fromCharCode(74+names.length)+'61'};VRAI;VRAI)`,'','Vérification avec DROITEREG (sans la colonne de 1 si vous utilisez B:E ; avec, l\'ordonnée devient 0).']])}${csvNote}`}; },
 model:()=>{ const O=fitT(FULL); return {title:'Modèle complet : indicatrices et interaction',csv:'interv',
  mtb:`<h4>Dans Minitab</h4>${steps([`Créez les indicatrices <b>Zone_Rural</b> et <b>Zone_Montagne</b> (${mp('Calc','Calculatrice…')} ou ${mp('Calc','Créer des variables indicatrices…')}).`,`${mp('Stat','Régression','Régression','Ajuster un modèle de régression…')}`,`Réponses : <b>Duree_min</b> ; prédicteurs continus : <b>Distance_km Nb_appareils Anciennete_ans Pluie Zone_Rural Zone_Montagne</b>.`,`${opt('Modèle…')} : sélectionnez Distance_km et Pluie, puis ${opt('Ajouter')} à côté de « Interactions jusqu'à l'ordre 2 ».`,`${opt('Graphiques…')} : ${opt('Quatre en un')}.`])}
  <p class="hint">Variante : déclarer Zone comme ${opt('Prédicteurs catégoriels')}. Minitab crée alors les indicatrices lui-même, regroupe la zone dans le tableau d'ANOVA et affiche une équation par zone.</p>${mtbReg('Duree_min',FULL,FULL.map(n=>TERMS[n]),RV.y)}${mtbNote}`,
  xl:`<h4>Dans Excel (CSV en A:G)</h4>${xlList([['=SI(F2="Rural";1;0)','','Indicatrice Zone_Rural (en H2, à recopier).'],['=SI(F2="Montagne";1;0)','','Indicatrice Zone_Montagne (en I2).'],['=B2*E2','','Interaction Distance × Pluie (en J2).']])}${steps([`Copiez les X dans un bloc contigu L2:R61 dans l'ordre : Distance, Nb_appareils, Ancienneté, Pluie, Zone_Rural, Zone_Montagne, Distance×Pluie.`,`Sélectionnez 5 lignes × 8 colonnes et saisissez la formule matricielle ci-dessous.`])}${xlList([['=DROITEREG(A2:A61;L2:R61;VRAI;VRAI)','','Coefficients dans l\'ordre inverse des colonnes, constante en dernier.']])}${droiteregGrid(O,FULL)}${csvNote}`}; },
 vif:()=>{ const names=vifSel(); return {title:'FIV sur le cas des départs HTA : '+names.join(', '),csv:'cas',
  mtb:`<h4>Dans Minitab</h4>${steps([`${mp('Stat','Régression','Régression','Ajuster un modèle de régression…')}`,`Réponses : <b>Temps_coupure_min</b> ; prédicteurs continus : <b>${names.join(' ')}</b>.`,`La colonne FIV apparaît dans le tableau des coefficients.`])}${mtbReg('Temps_coupure_min',names,names.map(n=>CAS[n]),CAS.y)}${mtbNote}`,
  xl:`<h4>FIV dans Excel</h4><p class="hint">Excel n'affiche pas le FIV : régressez chaque X sur les autres et calculez 1/(1 − R²).</p>${xlList([['=1/(1-INDEX(DROITEREG(C2:C51;B2:B51;VRAI;VRAI);3;1))',fmt(1/(1-corr(CAS.Km_non_elague,CAS.Longueur_totale_km)**2),3),'FIV de Longueur_totale_km dans un modèle à deux X (régressé sur Km_non_elague).'],['=COEFFICIENT.CORRELATION(B2:B51;C2:C51)',fmt(corr(CAS.Km_non_elague,CAS.Longueur_totale_km),4),'Corrélation entre les deux X redondants.']])}${csvNote}`}; },
 subsets:()=>({title:'Meilleurs sous-ensembles : durée d\'intervention',csv:'interv',
  mtb:`<h4>Dans Minitab</h4>${steps([`Créez les indicatrices de zone.`,`${mp('Stat','Régression','Régression','Meilleurs sous-ensembles…')}`,`Réponse : <b>Duree_min</b> ; prédicteurs libres : les 7 candidats. ${opt('Options…')} : 2 modèles de chaque taille.`])}
  ${mtbWin('Meilleurs sous-ensembles',`<div class="mt">Régression sur les meilleurs sous-ensembles : Duree_min en fonction de ${C7.join('; ')}</div><div style="font-size:12.5px;color:var(--muted)">La réponse est Duree_min</div>${mtbTable(['Vars','R carré','R carré (ajust)','R carré (prév)','Cp de Mallows'+A(1),'S',...C7.map(n=>ABR[n])],BS.best.map(o=>[o.k,fmt(o.r2*100,1),fmt(o.r2adj*100,1),fmt(o.r2pred*100,1),fmt(o.cp,1),fmt(o.s,3),...C7.map(n=>o.names.includes(n)?'X':'')]),'compact')}<div style="font-size:12px;color:var(--muted);margin-top:4px">${C7.map(n=>`${ABR[n]} = ${n}`).join(' · ')}</div>`)}
  ${annList([`Cherchez le plus petit modèle avec Cp proche de p (nombre de termes + 1), R² ajusté et R² prévisionnel élevés, S faible. Ici, le modèle à 6 X (sans l'âge du véhicule) se détache.`])}<p class="hint">Minitab affiche les colonnes de X en en-têtes verticaux avec le nom complet ; abréviations utilisées ici pour la lisibilité.</p>${mtbNote}`,
  xl:`<h4>Dans Excel</h4><p>Pas d'équivalent natif : comparez quelques modèles candidats avec DROITEREG et calculez le R² ajusté.</p>${xlList([['=1-(1-R2)*(60-1)/(60-k-1)','','R² ajusté d\'un modèle à k prédicteurs (R2 = cellule du R² de DROITEREG).'],['=SCE_p/CME_complet-(60-2*(k+1))','','Cp de Mallows (SCE_p : somme des carrés des résidus du modèle ; CME_complet : carré moyen résiduel du modèle à 7 X).']])}`}),
 stepwise:()=>{ const R=stepwise('step'), S=R.steps; return {title:'Régression pas à pas (α entrer = α sortir = 0,15)',csv:'interv',
  mtb:`<h4>Dans Minitab</h4>${steps([`${mp('Stat','Régression','Régression','Ajuster un modèle de régression…')}, avec les 7 candidats.`,`${opt('Pas à pas…')} : méthode ${opt('Régression pas à pas')}, alpha pour entrer 0,15, alpha pour sortir 0,15. Cochez ${opt('Afficher le tableau des détails de la sélection du modèle')}.`])}
  ${mtbWin('Régression pas à pas',`<div class="mt">Sélection pas à pas des termes</div><div style="font-size:12.5px;color:var(--muted)">α pour entrer = 0,15 ; α pour sortir = 0,15</div>${mtbTable(['',...S.map((_,i)=>'Étape '+(i+1))],[['Constante',...S.map(s=>fmtS(s.O.beta[0]))],...C7.filter(t=>S.some(s=>s.names.includes(t))).map(t=>[t,...S.map(s=>{ const j=s.names.indexOf(t); return j<0?'':`${fmtS(s.O.beta[j+1])}<br><span style="color:var(--muted)">${mp3(s.O.pv[j+1])}</span>`; })]),['S',...S.map(s=>fmt(s.O.s,4))],['R carré (ajust)',...S.map(s=>fmt(s.O.r2adj*100,2)+' %')],['R carré (prév)',...S.map(s=>fmt(s.O.r2pred*100,2)+' %')],['Cp de Mallows',...S.map(s=>fmt(s.cp,2))]],'compact')}`)}
  ${annList([`Sous chaque coefficient : sa valeur de p. Le modèle final (${S[S.length-1].names.length} termes) écarte l'âge du véhicule.`])}${mtbNote}`,
  xl:`<p>Excel ne propose pas de sélection pas à pas. Reproduisez-la manuellement : ajoutez un X à la fois avec DROITEREG et suivez la valeur de p de chaque coefficient (=LOI.STUDENT.BILATERALE(ABS(coef/ErT);ddl)).</p>${xlList([['=LOI.STUDENT.BILATERALE(ABS(L5/L6);N8)','','Valeur de p d\'un coefficient à partir de la grille DROITEREG (coef en ligne 5, ErT en ligne 6, ddl en N8 : adaptez les références).']])}`}; },
 predict:()=>{ const R=predCalc(); return {title:'Prévoir une intervention avec le modèle complet',csv:'interv',
  mtb:`<h4>Dans Minitab</h4>${steps([`Après l'ajustement : ${mp('Stat','Régression','Régression','Prévoir…')}`,`Saisissez les valeurs des X : Distance ${fmt(R.d,1)}, Nb_appareils ${R.a}, Ancienneté ${fmt(R.an,1)}, Pluie ${R.pl}, Zone_Rural ${pdZ==='Rural'?1:0}, Zone_Montagne ${pdZ==='Montagne'?1:0}.`])}
  ${mtbWin('Prévoir',`<div class="mt">Prévision pour Duree_min</div><div class="ms">Paramètres</div>${mtbTable(['Variable','Paramètre'],[['Distance_km',fmt(R.d,1)],['Nb_appareils',R.a],['Anciennete_ans',fmt(R.an,1)],['Pluie',R.pl],['Zone_Rural',pdZ==='Rural'?1:0],['Zone_Montagne',pdZ==='Montagne'?1:0]])}<div class="ms">Prévision</div>${mtbTable(['Ajustement','ErT ajust','IC à 95 %'+A(1),'IP à 95 %'+A(2)],[[fmt(R.y,2),fmt(OF.s*Math.sqrt(R.h0),3),`(${fmt(R.y-R.ci,2)}; ${fmt(R.y+R.ci,2)})`,`(${fmt(R.y-R.pi,2)}; ${fmt(R.y+R.pi,2)})${R.h0>maxH?' X':''}`]])}${R.h0>maxH?'<div style="font-size:12.5px;color:var(--muted)">X indique un point dont le levier est extrême.</div>':''}`)}
  ${annList([`IC : où se situe la durée <b>moyenne</b> de toutes les interventions de ce type.`,`IP : où tombera <b>une</b> intervention. C'est l'intervalle utile pour planifier.`])}${mtbNote}`,
  xl:`<h4>Dans Excel</h4>${xlList([[`=SOMMEPROD(coefficients;x0)`,fmt(R.y,2),'ŷ₀ : coefficients dans le même ordre que x₀ = (1, Distance, Appareils, Ancienneté, Pluie, Rural, Montagne, Distance×Pluie).'],['=PRODUITMAT(PRODUITMAT(x0;INVERSEMAT(PRODUITMAT(TRANSPOSE(X);X)));TRANSPOSE(x0))',fmt(R.h0,4),'Levier h₀ (x0 en ligne, X avec la colonne de 1).'],[`=LOI.STUDENT.INVERSE.BILATERALE(0,05;${OF.df})*${frNum(+OF.s.toFixed(4))}*RACINE(1+h0)`,fmt(R.pi,3),'Demi-largeur de l\'IP à 95 %.']])}`}; },
 cas:()=>({title:'Cas des départs HTA : modèle retenu',csv:'cas',
  mtb:`<h4>Dans Minitab</h4>${steps([`${mp('Stat','Régression','Régression','Ajuster un modèle de régression…')}`,`Réponses : <b>Temps_coupure_min</b> ; prédicteurs : <b>${CAS_RED.join(' ')}</b>.`,`${opt('Graphiques…')} : quatre en un ; ${opt('Résultats…')} : tableau des ajustements et diagnostics.`])}${mtbReg('Temps_coupure_min',CAS_RED,CAS_RED.map(n=>CAS[n]),CAS.y)}${mtbNote}`,
  xl:`<h4>Dans Excel (CSV en A:F)</h4>${steps([`Copiez Km_non_elague (B), Pct_souterrain (D) et Exposition_vent (E) dans un bloc contigu H2:J51.`])}${xlList([['=DROITEREG(A2:A51;H2:J51;VRAI;VRAI)','','Formule matricielle sur 5 lignes × 4 colonnes.']])}${droiteregGrid(OR,CAS_RED)}${csvNote}`})
});
initTools();

/* ---------- Pièges, check-list, quiz, mémo ---------- */
buildPitfalls('#pitfalls',[
 ['Lire un coefficient comme une pente brute','Chaque coefficient est un effet partiel, à niveau constant des autres X du modèle. Il change si l\'on ajoute ou retire un X corrélé.'],
 ['Ignorer la multicolinéarité','FIV &gt; 10 : coefficients instables, signes parfois absurdes. Retirez ou combinez les X redondants.'],
 ['Faire confiance aveuglément au pas à pas','Méthode utile pour proposer un modèle, pas pour le valider. Contrôlez avec le métier, les résidus et le R² prévisionnel.'],
 ['Courir après le R²','Le R² augmente toujours avec des X en plus. Comparez R² ajusté et surtout R² prévisionnel.'],
 ['Oublier la hiérarchie','Garder Distance × Pluie impose de garder Distance et Pluie.'],
 ['Extrapoler','Hors du domaine observé, y compris par une combinaison inhabituelle de X (levier élevé), le modèle n\'est pas fiable.']]);
buildChecklist('#checklist','rm-check',[
 ['X candidats justifiés par le métier','Diagramme d\'Ishikawa, mécanisme plausible.'],
 ['Corrélations entre X examinées','Matrice de corrélation et FIV &lt; 5 à 10.'],
 ['Sélection argumentée','Meilleurs sous-ensembles ou pas à pas, puis choix métier.'],
 ['Résidus « quatre en un » vérifiés','Et résidus en fonction de chaque X, y compris les X absents.'],
 ['Points influents examinés','Résidus normalisés, levier, distance de Cook.'],
 ['Capacité de prévision chiffrée','R² prévisionnel proche du R² ajusté ; validation sur données récentes si possible.'],
 ['Prévisions dans le domaine','IP plutôt qu\'IC pour une intervention ; levier h₀ contrôlé.']],'Tout est vérifié : votre modèle multiple est prêt pour la phase Innover.');
buildQuiz([
 ['Dans un modèle multiple, le coefficient de Nb_appareils (7,9) signifie :',['Chaque appareil ajoute 7,9 min, en moyenne, à distance et autres X constants','La corrélation entre appareils et durée vaut 7,9','La pente de la régression simple','La durée moyenne pour un appareil'],0,'C\'est un effet partiel.'],
 ['La formule des moindres carrés en forme matricielle est :',['b = X′y','b = (X′X)⁻¹X′y','b = (XX′)⁻¹y','b = X⁻¹y'],1,'Formule normale des moindres carrés.'],
 ['Une variable Zone à 3 niveaux entre dans le modèle avec :',['1 indicatrice','2 indicatrices','3 indicatrices','Un code 1, 2, 3'],1,'m − 1 indicatrices ; le niveau omis est la référence.'],
 ['L\'interaction Distance × Pluie est significative. Cela signifie que :',['La pluie n\'a pas d\'effet','L\'effet de la distance dépend de la pluie','Distance et pluie sont corrélées','Il faut retirer Distance'],1,'Les droites ne sont plus parallèles.'],
 ['Deux X sont corrélés à r = 0,95. Le FIV de chacun (modèle à 2 X) vaut environ :',['1,9','5','10,3','95'],2,'1/(1 − 0,95²) ≈ 10,3.'],
 ['Un bon modèle selon le Cp de Mallows a :',['Cp le plus grand','Cp proche du nombre de coefficients p','Cp négatif','Cp = R²'],1,'Cp ≈ p indique un biais faible.'],
 ['Le R² prévisionnel est nettement inférieur au R² ajusté. Diagnostic probable :',['Modèle parfait','Surajustement ou points influents','Multicolinéarité nulle','Résidus normaux'],1,'Le modèle prédit mal les observations retirées une à une.'],
 ['Les résidus de la zone Montagne sont presque tous positifs :',['Normal','Il manque probablement la zone (X oublié)','Il faut supprimer ces points','Le R² est trop élevé'],1,'Une structure dans les résidus par groupe signale un X oublié.'],
 ['Pour planifier la durée d\'UNE intervention, on utilise :',['L\'IC de la moyenne','L\'intervalle de prévision','Le R²','Le FIV'],1,'L\'IP inclut la variabilité individuelle.'],
 ['Dans Excel, les coefficients d\'une régression multiple s\'obtiennent avec :',['PENTE','DROITEREG','COEFFICIENT.CORRELATION','TENDANCE uniquement'],1,'DROITEREG accepte plusieurs colonnes de X (bloc contigu).']]);
buildMemo('#memo',[
 ['Modèle','y = Xβ + ε ; b = (X′X)⁻¹X′y','Var(b) = s²(X′X)⁻¹.'],
 ['Coefficient','Effet partiel de X<sub>j</sub>','Toutes choses égales par ailleurs (X du modèle).'],
 ['Indicatrices','m − 1 colonnes 0/1','Coefficient = écart à la référence.'],
 ['Interaction','β₁₂ · X₁ · X₂','Hiérarchie : garder X₁ et X₂.'],
 ['FIV','1/(1 − R<sub>j</sub>²)','&gt; 5 à surveiller ; &gt; 10 sévère.'],
 ['Sélection','R² aj., R² prév., Cp ≈ p, S','Meilleurs sous-ensembles, pas à pas (α = 0,15).'],
 ['Diagnostics','|r| &gt; 2 ; h &gt; 3p/n ; Cook','Résidus vs chaque X.'],
 ['Prévision','IC : ŷ ± t·s·√h₀ ; IP : ŷ ± t·s·√(1 + h₀)','Pas d\'extrapolation (levier).']]);
buildCorresp('#corresp',[
 ['Régression multiple',mp('Stat','Régression','Régression','Ajuster un modèle de régression'),'DROITEREG ; Utilitaire d\'analyse : Régression linéaire'],
 ['Indicatrices',mp('Calc','Créer des variables indicatrices'),'SI(cellule="niveau";1;0)'],
 ['Meilleurs sous-ensembles',mp('Stat','Régression','Régression','Meilleurs sous-ensembles'),'Pas d\'équivalent natif'],
 ['Pas à pas',mp('Stat','Régression','Régression','Ajuster un modèle de régression')+' › Pas à pas','Pas d\'équivalent natif'],
 ['Prévision',mp('Stat','Régression','Régression','Prévoir'),'SOMMEPROD ; PRODUITMAT et INVERSEMAT pour h₀'],
 ['Calcul matriciel',mp('Calc','Matrices'),'PRODUITMAT, TRANSPOSE, INVERSEMAT']]);

initCourse(); heroDeco($('#heroSvg')); drawMat(); drawPart(); drawInd(); drawInt(); drawVifTh(); drawVif(); drawBest(); drawStep(); drawRes(); pred(); finishPage();
