/* ===== ANOVA à un facteur ===== */
const AG=DATA.agences, PS=DATA.presta;
const SETS={agences:{g:AG.vals,names:AG.groups,short:AG.groups,y:'Duree_min',f:'Agence',lbl:'Durée d\'intervention (min)'},
 presta:{g:PS.vals,names:PS.groups,short:PS.groups.map(s=>s.replace('Prestataire_','Prest. ')),y:'Temps_portee_min',f:'Prestataire',lbl:'Temps par portée (min)'}};
CSV.agences=csvCols('duree-agences.csv',AG.groups,AG.vals); CSV.presta=csvCols('elagage-prestataires.csv',PS.groups,PS.vals);
const PAL=()=>[COL.navy,COL.blue,COL.green,COL.orange,COL.red];
const fpdf=(x,a,b)=>x<=0?0:Math.exp(lgamma((a+b)/2)-lgamma(a/2)-lgamma(b/2)+(a/2)*Math.log(a/b)+(a/2-1)*Math.log(x)-((a+b)/2)*Math.log(1+a*x/b));
const alphaOrder=names=>names.map((n,i)=>i).sort((a,b)=>names[a].localeCompare(names[b],'fr'));
const vTxt=(p,a,rej,keep)=>verdictH(p<a,`p = ${fmtP(p)} ${p<a?'&lt;':'≥'} α = ${fmt(a,2)} : ${p<a?rej:keep}`);

/* ---------- Lab 1 : décomposition ---------- */
const SS={seed:3}; let Z=[];
function newZ(){ const r=rng(SS.seed++); Z=[0,1,2].map(()=>Array.from({length:10},()=>randn(r))); }
newZ();
const m1=bindRange('m1',v=>fmt(v,1),()=>drawSS()), m2=bindRange('m2',v=>fmt(v,1),()=>drawSS()), m3=bindRange('m3',v=>fmt(v,1),()=>drawSS()), sdv=bindRange('sd',v=>fmt(v,1),()=>drawSS());
$('#ssNew').addEventListener('click',()=>{ newZ(); drawSS(); });
function drawSS(){ const ms=[m1(),m2(),m3()], s=sdv(), g=Z.map((z,i)=>z.map(v=>ms[i]+s*v)), A=anova1(g), all=g.flat(), [lo0,hi0]=niceRange(all,.08), lo=Math.min(lo0,30), hi=Math.max(hi0,70), cols=[COL.navy,COL.blue,COL.green];
 const P=plot($('#cvSS'),{x:[0.4,3.6],y:[lo,hi],noX:true,ylabel:'Valeur'}); P.clip(); P.hline(A.gm,COL.green,[6,4]);
 g.forEach((x,i)=>{ const r=rng(40+i); x.forEach((v,j)=>{ const jx=i+1+(r()-.5)*.5; P.line(jx,v,jx,A.ms[i],alpha(cols[i],.25),1); P.dot(jx,v,4.5,alpha(cols[i],.85),COL.card,1.2); P.hit(jx,v,`Groupe ${'ABC'[i]}<br>Valeur : <b>${fmt(v,1)}</b><br>Écart à ȳ<sub>i</sub> : ${fmt(v-A.ms[i],1)}`); });
  P.line(i+0.7,A.ms[i],i+1.3,A.ms[i],COL.text,3); P.line(i+1.36,A.gm,i+1.36,A.ms[i],COL.green,3); });
 P.unclip(); [0,1,2].forEach(i=>P.label('Groupe '+'ABC'[i],P.X(i+1),P.H-10,COL.muted,'center',700));
 const B=plot($('#cvSSBar'),{x:[0,1],y:[0,1],noX:true,noY:true,noGrid:true,m:{l:8,r:8,t:6,b:6}}), fI=A.ssb/A.sst, ctx=B.ctx, h=B.Y(0.15)-B.Y(0.85);
 ctx.fillStyle=COL.blue; ctx.fillRect(B.X(0),B.Y(0.85),B.X(fI)-B.X(0),h); ctx.fillStyle=alpha(COL.orange,.85); ctx.fillRect(B.X(fI),B.Y(0.85),B.X(1)-B.X(fI),h);
 if(fI>0.2) B.label('SCInter '+pct(fI,0),B.X(fI/2),B.Y(.5),'#fff','center',700); if(fI<0.8) B.label('SCIntra '+pct(1-fI,0),B.X((1+fI)/2),B.Y(.5),'#fff','center',700);
 $('#ssStats').innerHTML=statH('F = CMInter / CMIntra',fmt(A.F,2),'accent',false)+statH('Valeur de p',fmtP(A.p))+statH('SCInter · CMInter (2 DL)',`${fmt(A.ssb,1)} · ${fmt(A.msb,1)}`)+statH('SCIntra · CMIntra (27 DL)',`${fmt(A.ssw,1)} · ${fmt(A.msw,1)}`)+statH('SCT · η²',`${fmt(A.sst,1)} · ${pct(A.eta2)}`); }
reg($('#cvSS'),drawSS); reg($('#cvSSBar'),drawSS);

/* ---------- Lab 2 : table et loi F ---------- */
let fSet='agences'; seg($('#fSet'),v=>{ fSet=v; drawF(); });
function anovaTableRows(A,f){ return [[f,A.dfb,fmt(A.ssb,2),fmt(A.msb,2),fmt(A.F,2),fmtP(A.p)],['Erreur',A.dfw,fmt(A.ssw,2),fmt(A.msw,2),'',''],['Total',A.N-1,fmt(A.sst,2),'','','']]; }
function drawF(){ const S=SETS[fSet], A=anova1(S.g), fc=fInvUp(.05,A.dfb,A.dfw), xm=Math.max(fc*1.8,Math.min(A.F*1.15,40)), ym=Math.max(...Array.from({length:60},(_,i)=>fpdf(0.05+i*xm/60,A.dfb,A.dfw)))*1.15;
 $('#fTab').innerHTML=`<thead><tr><th>Source</th><th>DL</th><th>SC</th><th>CM</th><th>F</th><th>p</th></tr></thead><tbody>${anovaTableRows(A,S.f).map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
 $('#fRes').innerHTML=statH('R² = η²',pct(A.eta2),'accent')+statH('S = √CMIntra',fmt(A.s,3))+statH('F critique (5 %)',fmt(fc,3))+statH('ω²',pct(A.omega2));
 const P=plot($('#cvF'),{x:[0,xm],y:[0,ym],noY:true,xlabel:`F (${A.dfb} ; ${A.dfw} DL)`}); P.clip(); shade(P,x=>fpdf(x,A.dfb,A.dfw),fc,xm,alpha(COL.red,.35)); curve(P,x=>fpdf(x,A.dfb,A.dfw),0.001,xm,COL.text,2.2); P.line(fc,0,fc,ym*.9,COL.red,1.3,[4,4]);
 const fx=Math.min(A.F,xm*0.98); P.line(fx,0,fx,ym*.95,COL.blue,2.6); P.unclip(); P.label(`F observé = ${fmt(A.F,2)}${A.F>xm?' →':''}`,P.X(fx)-6,P.m.t+10,COL.blue,'right',700); }
reg($('#cvF'),drawF);

/* ---------- Lab 3 : graphiques ---------- */
let gSet='agences', gType='box'; seg($('#gSet'),v=>{ gSet=v; drawG(); }); seg($('#gType'),v=>{ gType=v; drawG(); });
function drawG(){ const S=SETS[gSet], g=S.g, cols=PAL(), A=anova1(g);
 if(gType==='box') boxDots($('#cvG'),g,S.short,cols,S.lbl);
 else { const k=g.length, ci=g.map((x,i)=>{ const e=tcrit(.95,A.dfw)*A.s/Math.sqrt(x.length); return [A.ms[i]-e,A.ms[i]+e]; }), all=gType==='ind'?g.flat():ci.flat(), [lo,hi]=niceRange(all,.15);
  const P=plot($('#cvG'),{x:[0.4,k+0.6],y:[lo,hi],noX:true,ylabel:S.lbl}); P.clip(); P.hline(A.gm,alpha(COL.green,.8),[6,4]);
  g.forEach((x,i)=>{ const c=cols[i%cols.length]; if(gType==='ind'){ jitterDots(P,i+1,x,c,0.14,i+9); P.line(i+0.75,A.ms[i],i+1.25,A.ms[i],COL.text,2.6); }
   else { P.line(i+1,ci[i][0],i+1,ci[i][1],c,3); P.line(i+0.9,ci[i][0],i+1.1,ci[i][0],c,3); P.line(i+0.9,ci[i][1],i+1.1,ci[i][1],c,3); P.dot(i+1,A.ms[i],6.5,c,COL.card,2); P.hit(i+1,A.ms[i],`${S.short[i]}<br>Moyenne : <b>${fmt(A.ms[i],2)}</b><br>IC 95 % : [${fmt(ci[i][0],2)} ; ${fmt(ci[i][1],2)}]`); } });
  P.unclip(); g.forEach((_,i)=>P.label(S.short[i],P.X(i+1),P.H-10,COL.muted,'center',700)); }
 $('#gTxt').innerHTML=gType==='box'?'Losange : moyenne. Trait épais : médiane. × : valeur aberrante (au-delà de 1,5 × l\'écart interquartile).':gType==='ind'?'Chaque point est une observation ; trait noir : moyenne du groupe ; pointillés verts : moyenne générale.':`Intervalles calculés avec l'écart type regroupé S = ${fmt(A.s,2)} et t à ${A.dfw} DL, comme dans Minitab.`; }
reg($('#cvG'),drawG);

/* ---------- Lab 4 : résidus ---------- */
const kEst=bindRange('kEst',v=>'× '+fmt(v,1),()=>{ drawRes(); refreshTool('eqvar'); });
function agMod(){ const k=kEst(), g=AG.vals.map(x=>[...x]); const m=mean(g[2]); g[2]=g[2].map(v=>+(m+k*(v-m)).toFixed(2)); return g; }
function drawRes(){ const g=agMod(), A=anova1(g), cols=PAL(), res=g.map((x,i)=>x.map(v=>v-A.ms[i])), all=res.flat(), [lo,hi]=niceRange(all,.12), [fl,fh]=niceRange(A.ms,.25);
 const P=plot($('#cvRes1'),{x:[fl,fh],y:[lo,hi],xlabel:'Valeur ajustée (moyenne du groupe)',ylabel:'Résidu'}); P.clip(); P.hline(0,COL.muted,[5,4]);
 res.forEach((x,i)=>x.forEach(v=>{ P.dot(A.ms[i],v,4.4,alpha(cols[i],.8),COL.card,1.1); P.hit(A.ms[i],v,`${AG.groups[i]}<br>Résidu : <b>${fmt(v,2)}</b>`); })); P.unclip();
 const sd=sdev(all), P2=plot($('#cvRes2'),{x:[lo,hi],y:[-2.6,2.6],xlabel:'Résidu',ylabel:'Quantile normal'}); P2.clip(); P2.line(-2.6*sd,-2.6,2.6*sd,2.6,COL.red,2); probPlot(P2,all,COL.blue); P2.unclip();
 const B=bartlett(g), L=leveneBF(g), AD=adTest(all);
 $('#resRes').innerHTML=statH('Bartlett : valeur de p',fmtP(B.p),'accent')+statH('Levene : valeur de p',fmtP(L.p),'accent')+statH('Anderson-Darling (résidus)',`p = ${fmtP(AD.p)}`)+statH('Écart type de l\'agence Est',fmt(sdev(g[2]),2))+statH('ANOVA : valeur de p',fmtP(A.p));
 $('#resV').innerHTML=verdictH(!(B.p<.05||L.p<.05),B.p<.05||L.p<.05?`Variances inégales détectées (Bartlett p = ${fmtP(B.p)}, Levene p = ${fmtP(L.p)}) : préférez l'ANOVA de Welch et les comparaisons de Games-Howell.`:`Pas de preuve d'inégalité des variances : l'ANOVA classique et Tukey sont appropriés.`); }
reg($('#cvRes1'),drawRes); reg($('#cvRes2'),drawRes);

/* ---------- Lab 5 : Tukey / Fisher ---------- */
let tkSet='agences', tkMeth='tukey'; seg($('#tkSet'),v=>{ tkSet=v; drawTk(); refreshTool('tukey'); }); seg($('#tkMeth'),v=>{ tkMeth=v; drawTk(); });
function tkCalc(set){ const S=SETS[set], ord=alphaOrder(S.names), g=ord.map(i=>S.g[i]), names=ord.map(i=>S.names[i]), short=ord.map(i=>S.short[i]), T=tukey(g); return {S,g,names,short,T}; }
function lettersFor(o,meth){ const sig=(i,j)=>{ const a=Math.min(i,j),b=Math.max(i,j), pr=o.T.pairs.find(q=>q.i===a&&q.j===b); return (meth==='tukey'?pr.p:pr.pF)<.05; }; return groupingLetters(o.T.A.ms,sig); }
function drawTk(){ const o=tkCalc(tkSet), T=o.T, F=tkMeth==='fisher', pairs=T.pairs.map(q=>{ const w=F?q.tc*q.se:q.hi-q.d; return {...q,lo:q.d-w,hi:q.d+w,pp:F?q.pF:q.p,lbl:`${o.short[q.j]} − ${o.short[q.i]}`}; });
 const ext=Math.max(...pairs.map(q=>Math.max(Math.abs(q.lo),Math.abs(q.hi))))*1.08, n=pairs.length;
 const P=plot($('#cvTk'),{x:[-ext,ext],y:[0.4,n+0.6],noY:true,xlabel:'Différence de moyennes',m:{l:tkSet==='presta'?118:96}}); P.clip(); P.line(0,0.4,0,n+0.6,COL.orange,1.8,[5,4]);
 pairs.forEach((q,k)=>{ const y=n-k, c=q.lo>0||q.hi<0?COL.red:COL.blue; P.line(q.lo,y,q.hi,y,c,3); P.line(q.lo,y-.15,q.lo,y+.15,c,2); P.line(q.hi,y-.15,q.hi,y+.15,c,2); P.dot(q.d,y,5,c,COL.card,1.6); P.hit(q.d,y,`${q.lbl}<br>Différence : <b>${fmt(q.d,2)}</b><br>IC : [${fmt(q.lo,2)} ; ${fmt(q.hi,2)}]<br>p ${F?'':'ajustée '}= ${fmtP(q.pp)}`); });
 P.unclip(); pairs.forEach((q,k)=>P.label(q.lbl,P.m.l-8,P.Y(n-k),q.lo>0||q.hi<0?COL.red:COL.text,'right',600));
 const L=lettersFor(o,tkMeth), ordM=o.T.A.ms.map((m,i)=>i).sort((a,b)=>o.T.A.ms[b]-o.T.A.ms[a]), nl=Math.max(...L.map(s=>s.length)), letters=[...new Set(L.join(''))].sort();
 $('#tkTab').innerHTML=`<thead><tr><th>Niveau</th><th>N</th><th>Moyenne</th><th style="text-align:left">Groupement</th></tr></thead><tbody>${ordM.map(i=>`<tr><td>${o.short[i]}</td><td>${o.g[i].length}</td><td>${fmt(o.T.A.ms[i],2)}</td><td style="text-align:left;font-family:var(--mono);font-weight:700;color:var(--blue)">${letters.map(c=>L[i].includes(c)?c:'&nbsp;').join(' ')}</td></tr>`).join('')}</tbody>`;
 const indiv=1-2*tSf(T.qc/Math.SQRT2,T.A.dfw), simF=ptukey(pairs[0].tc*Math.SQRT2,T.A.k,T.A.dfw), nsig=pairs.filter(q=>q.pp<.05).length;
 $('#tkRes').innerHTML=(F?statH('Valeur critique t',fmt(pairs[0].tc,3),'accent')+statH('Niveau de confiance simultané',pct(simF,2)):statH('Valeur critique q (Tukey)',fmt(T.qc,3),'accent')+statH('Niveau de confiance individuel',pct(indiv,2)))+statH('Paires significatives',`${nsig} sur ${n}`); }
reg($('#cvTk'),drawTk);

/* ---------- Lab 6 : régression ---------- */
let refI=2; seg($('#refSel'),v=>{ refI=+v; drawReg(); });
function regModel(ref){ const ord=alphaOrder(AG.groups).filter(i=>i!==ref), y=AG.vals.flat(), lab=AG.vals.flatMap((x,i)=>x.map(()=>i)), cols=ord.map(i=>lab.map(l=>l===i?1:0)); return {ord,y,lab,O:ols(cols,y)}; }
function drawReg(){ const M=regModel(refI), A=anova1(AG.vals), O=M.O;
 $('#regX').innerHTML=`<thead><tr><th>Agence</th><th>Durée</th><th>Const.</th>${M.ord.map(i=>`<th>${AG.groups[i]}</th>`).join('')}</tr></thead><tbody>${[0,1,2,3].map(g=>{ const j=M.lab.indexOf(g); return `<tr><td>${AG.groups[g]}${g===refI?' <span class="badge blue">réf.</span>':''}</td><td>${fmt(M.y[j],0)}</td><td>1</td>${M.ord.map(i=>`<td style="font-weight:700;color:${i===g?'var(--blue)':'var(--muted)'}">${i===g?1:0}</td>`).join('')}</tr>`; }).join('')}</tbody>`;
 $('#regB').innerHTML=`<thead><tr><th>Terme</th><th>Coef</th><th>ErT</th><th>T</th><th>p</th></tr></thead><tbody><tr><td>Constante (= moyenne ${AG.groups[refI]})</td><td>${fmt(O.beta[0],3)}</td><td>${fmt(O.se[0],3)}</td><td>${fmt(O.t[0],2)}</td><td>${fmtP(O.pv[0])}</td></tr>${M.ord.map((i,j)=>`<tr><td>${AG.groups[i]} (écart à ${AG.groups[refI]})</td><td>${fmt(O.beta[j+1],3)}</td><td>${fmt(O.se[j+1],3)}</td><td>${fmt(O.t[j+1],2)}</td><td>${fmtP(O.pv[j+1])}</td></tr>`).join('')}</tbody>`;
 $('#regRes').innerHTML=statH('R² régression = η² ANOVA',`${pct(O.r2,2)} = ${pct(A.eta2,2)}`,'accent')+statH('F régression = F ANOVA',`${fmt(O.F,3)} = ${fmt(A.F,3)}`)+statH('S régression = √CMIntra',`${fmt(O.s,3)} = ${fmt(A.s,3)}`); }

/* ---------- Lab 7 : Kruskal-Wallis ---------- */
function kwData(){ const g=PS.vals.map(x=>[...x]); if($('#kwOut').checked) g[2][0]=95; return g; }
function drawKW(){ const g=kwData(), S=SETS.presta, A=anova1(g), K=kruskal(g); boxDots($('#cvKW'),g,S.short,PAL(),S.lbl);
 $('#kwRes').innerHTML=statH('ANOVA : valeur de p',fmtP(A.p),'accent')+statH('Kruskal-Wallis : valeur de p',fmtP(K.p),'accent')+statH('F · H',`${fmt(A.F,2)} · ${fmt(K.H,2)}`)+statH('η² · ω²',`${pct(A.eta2)} · ${pct(A.omega2)}`)+statH('Écart type regroupé S',fmt(A.s,2));
 $('#kwTxt').innerHTML=$('#kwOut').checked?`Une seule valeur aberrante gonfle CMIntra (S passe à ${fmt(A.s,1)} min) : F chute et η² baisse. Kruskal-Wallis, fondé sur les rangs, est beaucoup moins affecté. Avant tout, enquêtez sur la cause de la valeur (erreur de saisie ? chantier atypique ?).`:'Sans valeur aberrante, les deux tests concluent de la même façon. Cochez la case pour voir la différence de robustesse.'; refreshTool('kw'); }
$('#kwOut').addEventListener('change',drawKW); reg($('#cvKW'),drawKW);

/* ---------- Cas pratique ---------- */
const CA=tkCalc('presta');
function drawCas(){ boxDots($('#cvCas'),PS.vals,SETS.presta.short,PAL(),'Temps par portée (min)'); }
(function(){ const A=anova1(PS.vals), B=bartlett(PS.vals), L=leveneBF(PS.vals), Lt=lettersFor(CA,'tukey'), ord=CA.T.A.ms.map((m,i)=>i).sort((a,b)=>CA.T.A.ms[b]-CA.T.A.ms[a]), letters=[...new Set(Lt.join(''))].sort(), res=PS.vals.flatMap((x,i)=>x.map(v=>v-A.ms[i])), AD=adTest(res);
 $('#casA').innerHTML=`<div class="res-grid" style="margin-top:0">${statH('ANOVA : F · p',`${fmt(A.F,2)} · ${fmtP(A.p)}`,'accent')+statH('R² (η²)',pct(A.eta2))+statH('Levene · Bartlett',`p = ${fmtP(L.p)} · ${fmtP(B.p)}`)+statH('Normalité des résidus (AD)',`p = ${fmtP(AD.p)}`)}</div>
 <div class="tbl-wrap"><table class="t"><thead><tr><th>Prestataire</th><th>Moyenne</th><th style="text-align:left">Tukey</th></tr></thead><tbody>${ord.map(i=>`<tr><td>${CA.short[i]}</td><td>${fmt(CA.T.A.ms[i],2)}</td><td style="text-align:left;font-family:var(--mono);font-weight:700;color:var(--blue)">${letters.map(c=>Lt[i].includes(c)?c:'&nbsp;').join(' ')}</td></tr>`).join('')}</tbody></table></div>
 <p style="margin-top:12px">Conditions vérifiées (variances homogènes, résidus normaux). Le prestataire <b>D</b> est le seul à se distinguer : environ ${fmt(CA.T.A.ms[3]-mean(CA.T.A.ms.filter((_,i)=>i!==3)),1)} min de plus par portée que la moyenne des autres. Les quatre autres ne sont pas séparables statistiquement (même lettre).</p>`; })();
const casT=bindRange('casT',v=>fmt(v,1)+' min',()=>casI()), casN=bindRange('casN',v=>fmt(v,0),()=>casI());
function casI(){ const mD=mean(PS.vals[3]), t=casT(), g=PS.vals.map((x,i)=>i===3?x.map(v=>v-(mD-t)):x), A=anova1(g), o={T:tukey(g)}, L=lettersFor(o,'tukey'), others=[0,1,2,4].filter(i=>![...L[3]].some(c=>L[i].includes(c))).length;
 $('#casI').innerHTML=statH('Heures gagnées par an',fmt(Math.max(0,(mD-t))*casN()/60,0)+' h','accent',false)+statH('Gain par portée',fmt(Math.max(0,mD-t),1)+' min')+statH('Nouvelle ANOVA : p',fmtP(A.p))+statH('D encore distinct de',`${others} prestataire${others>1?'s':''} sur 4 (Tukey)`); }
casI(); reg($('#cvCas'),drawCas);
seg($('#casSteps'),v=>{ $$('.step-pane').forEach(p=>p.classList.toggle('on',p.dataset.p===v)); requestAnimationFrame(redrawAll); });

/* ---------- Modules Minitab | Excel ---------- */
function mtbAnova(set,g0,opts={}){ const S=SETS[set], ord=alphaOrder(S.names), g=ord.map(i=>(g0||S.g)[i]), names=ord.map(i=>S.names[i]), A=anova1(g), tc=tcrit(.95,A.dfw);
 return `<div class="mt">ANOVA à un facteur contrôlé : ${S.y} en fonction de ${S.f}</div><div class="ms">Méthode</div>${mtbTable(['',''],[['Hypothèse nulle','Toutes les moyennes sont égales'],['Hypothèse alternative','Toutes les moyennes ne sont pas égales'],['Seuil de signification','α = 0,05']])}<div style="font-size:12.5px;color:var(--muted)">L'hypothèse d'égalité des variances a été émise pour l'analyse.</div>
 <div class="ms">Informations sur les facteurs</div>${mtbTable(['Facteur','Niveaux','Valeurs'],[[S.f,A.k,names.join('; ')]])}
 <div class="ms">Analyse de variance</div>${mtbTable(['Source','DL','SomCar ajust','CM ajust','Valeur F'+A_(1),'Valeur de p'],[[S.f,A.dfb,fmt(A.ssb,2),fmt(A.msb,2),fmt(A.F,2),mp3(A.p)],['Erreur',A.dfw,fmt(A.ssw,2),fmt(A.msw,2),'',''],['Total',A.N-1,fmt(A.sst,2),'','','']])}
 <div class="ms">Récapitulatif du modèle</div>${mtbTable(['S'+A_(2),'R carré'+A_(3),'R carré (ajust)','R carré (prév)'],[[fmt(A.s,4),fmt(A.r2*100,2)+' %',fmt(A.r2adj*100,2)+' %',fmt(A.r2pred*100,2)+' %']])}
 <div class="ms">Moyennes</div>${mtbTable([S.f,'N','Moyenne','EcTyp','IC à 95 %'+A_(4)],names.map((n,i)=>[n,g[i].length,fmt(A.ms[i],2),fmt(A.sds[i],2),`(${fmt(A.ms[i]-tc*A.s/Math.sqrt(g[i].length),2)}; ${fmt(A.ms[i]+tc*A.s/Math.sqrt(g[i].length),2)})`]))}<div style="font-size:12.5px;color:var(--muted);margin-top:4px">Écart type regroupé = ${fmt(A.s,4)}</div>`; }
const A_=A;
function anovaLegend(A){ return annList([`<b>F = ${fmt(A.F,2)}</b>, p = ${mp3(A.p)} : ${A.p<.05?'au moins une moyenne diffère':'pas de preuve de différence'}.`,`<b>S = ${fmt(A.s,3)}</b> : écart type regroupé (√CMIntra).`,`<b>R² = ${fmt(A.r2*100,1)} %</b> de la variation expliquée par le facteur (η²).`,`IC de chaque moyenne avec l'écart type regroupé et t à ${A.dfw} DL.`]); }
function tukeyMtb(set){ const o=tkCalc(set), T=o.T, L=lettersFor(o,'tukey'), ordM=T.A.ms.map((m,i)=>i).sort((a,b)=>T.A.ms[b]-T.A.ms[a]), letters=[...new Set(L.join(''))].sort(), indiv=1-2*tSf(T.qc/Math.SQRT2,T.A.dfw);
 return `<div class="ms">Comparaisons deux à deux de Tukey</div><div style="font-size:13px">Informations de groupement avec la méthode de Tukey et un niveau de confiance de 95 %</div>${mtbTable([o.S.f,'N','Moyenne','Groupement'+A(1)],ordM.map(i=>[o.names[i],o.g[i].length,fmt(T.A.ms[i],2),`<span style="font-family:var(--mono);white-space:pre">${letters.map(c=>L[i].includes(c)?c:' ').join(' ')}</span>`]))}<div style="font-size:12.5px;color:var(--muted)">Les moyennes qui ne partagent aucune lettre sont significativement différentes.</div>
 <div class="ms">Tests de Tukey pour les différences des moyennes</div>${mtbTable(['Différence des niveaux','Différence des moyennes','ErT de la différence','IC à 95 %'+A(2),'Valeur de T','Valeur de p ajustée'+A(3)],T.pairs.map(q=>[`${o.names[q.j]} - ${o.names[q.i]}`,fmt(q.d,2),fmt(q.se,2),`(${fmt(q.lo,2)}; ${fmt(q.hi,2)})`,fmt(q.t,2),mp3(q.p)]),'compact')}<div style="font-size:12.5px;color:var(--muted);margin-top:4px">Niveau de confiance individuel = ${fmt(indiv*100,2)} %</div>`; }
const xlAnova=(set)=>{ const S=SETS[set], g=S.g, k=g.length, n=g[0].length, A=anova1(g), L='ABCDE'.slice(0,k), last=L[k-1], rg=`A2:${last}${n+1}`;
 return `<h4>Formules (une colonne par ${set==='agences'?'agence':'prestataire'} en ${rg} ; résultats en G2:G7)</h4>${xlList([[`=SOMME.CARRES.ECARTS(${rg})`,fmt(A.sst,2),'SCT (en G2).'],[[...L].map(c=>`SOMME.CARRES.ECARTS(${c}2:${c}${n+1})`).join('+').replace(/^/,'='),fmt(A.ssw,2),'SCIntra (en G3).'],['=G2-G3',fmt(A.ssb,2),'SCInter (en G4).'],[`=(G4/${k-1})/(G3/${A.dfw})`,fmt(A.F,3),'F (en G5).'],[`=LOI.F.DROITE(G5;${k-1};${A.dfw})`,fmt(A.p,6),'Valeur de p.'],[`=INVERSE.LOI.F.DROITE(0,05;${k-1};${A.dfw})`,fmt(fInvUp(.05,k-1,A.dfw),4),'F critique à 5 %.']])}${csvNote}
 <h4>Avec l'Utilitaire d'analyse</h4>${steps([`${mp('Données','Analyse','Utilitaire d\'analyse')} puis <b>Analyse de variance : un facteur</b>.`,`Plage d'entrée A1:${last}${n+1}, ${opt('Groupées par : Colonnes')}, ${opt('Intitulés en première ligne')}, seuil de signification 0,05.`,`Le rapport donne la table d'ANOVA avec « Probabilité » (valeur de p) et « Valeur critique pour F ».`])}${TOOLPAK}`; };
Object.assign(TOOLS,{
 anova:()=>{ const A=anova1(AG.vals); return {title:'ANOVA à un facteur : durée d\'intervention selon l\'agence',csv:'agences',
  mtb:`<h4>Dans Minitab</h4>${steps([`Collez le CSV (une colonne par agence).`,`${mp('Stat','ANOVA','À un facteur…')}`,`Choisissez ${opt('Les données de réponse sont dans une colonne séparée pour chaque niveau de facteur')} et sélectionnez <b>Nord Sud Est Ouest</b>.`,`${opt('Options…')} : cochez ${opt('Supposer des variances égales')}. ${opt('Comparaisons…')} : Tukey. ${opt('Graphiques…')} : valeurs individuelles, boîtes à moustaches, quatre en un pour les résidus.`])}
  ${mtbWin('ANOVA à un facteur',mtbAnova('agences'))}${anovaLegend(A)}${mtbNote}`, xl:xlAnova('agences')}; },
 eqvar:()=>{ const g=agMod(), ord=alphaOrder(AG.groups), B=bartlett(g), L=leveneBF(g); return {title:'Test d\'égalité des variances : 4 agences',csv:'agences',
  mtb:`<h4>Dans Minitab (données empilées : Duree_min, Agence)</h4>${steps([`${mp('Stat','ANOVA','Test d\'égalité des variances…')}`,`Réponse <b>Duree_min</b>, facteurs <b>Agence</b>.`,`${opt('Options…')} : cochez ${opt('Utiliser le test basé sur la loi normale')} pour obtenir Bartlett ; sinon Minitab affiche les comparaisons multiples et Levene.`])}
  ${mtbWin('Test d\'égalité des variances',`<div class="mt">Test d'égalité des variances : Duree_min en fonction de Agence</div><div class="ms">Méthode</div>${mtbTable(['',''],[['Hypothèse nulle','Toutes les variances sont égales'],['Hypothèse alternative','Au moins une variance est différente'],['Seuil de signification','α = 0,05']])}<div class="ms">Intervalles de confiance de Bonferroni à 95 % pour les écarts types</div>${mtbTable(['Agence','N','EcTyp'],ord.map(i=>[AG.groups[i],g[i].length,fmt(sdev(g[i]),4)]))}<div class="ms">Tests</div>${mtbTable(['Méthode','Statistique de test','Valeur de p'],[['Bartlett'+A(1),fmt(B.B,2),mp3(B.p)],['Levene'+A(2),fmt(L.W,2),mp3(L.p)]])}`)}
  ${annList([`<b>Bartlett</b> : puissant mais sensible à la non-normalité.`,`<b>Levene</b> (écarts à la médiane) : robuste. Facteur de dispersion actuel de l'agence Est : × ${fmt(kEst(),1)} (lab 4). Les intervalles de Bonferroni ne sont pas reproduits ici.`])}${mtbNote}`,
  xl:`<h4>Levene dans Excel</h4>${steps([`À côté de chaque colonne, calculez les écarts absolus à la médiane : <code>=ABS(A2-MEDIANE(A$2:A$13))</code> (à recopier pour les 4 agences).`,`Lancez <b>Analyse de variance : un facteur</b> sur ces 4 colonnes d'écarts : la valeur de p de ce F est celle du test de Levene (version médiane, comme Minitab).`])}${xlList([['=ABS(A2-MEDIANE(A$2:A$13))','','Écart absolu à la médiane du groupe.'],['=VAR.S(A2:A13)','','Variance de chaque groupe, à comparer (règle empirique : rapport max/min &lt; 4).']])}${csvNote}`}; },
 tukey:()=>{ const o=tkCalc(tkSet), A=o.T.A, n=o.g[0].length; return {title:'Comparaisons multiples de Tukey : '+(tkSet==='agences'?'4 agences':'5 prestataires'),csv:tkSet,
  mtb:`<h4>Dans Minitab</h4>${steps([`${mp('Stat','ANOVA','À un facteur…')} puis ${opt('Comparaisons…')}.`,`Cochez ${opt('Tukey')} (et éventuellement ${opt('Fisher')}), taux d'erreur pour les comparaisons 5. Dans ${opt('Résultats')}, cochez ${opt('Tests')} et ${opt('Informations de groupement')}.`,`Le graphique « Intervalles de confiance simultanés de Tukey » correspond au lab 5.`])}
  ${mtbWin('Comparaisons de Tukey',`<div class="mt">Comparaisons pour ${o.S.y}</div>${tukeyMtb(tkSet)}`)}${annList([`Groupement : les niveaux sans lettre commune diffèrent.`,`Un IC qui ne contient pas 0 signale une différence significative.`,`Valeur de p ajustée pour la multiplicité des comparaisons.`])}${mtbNote}`,
  xl:`<h4>Écart minimal significatif de Tukey (HSD)</h4><p class="hint">Excel ne fournit pas la loi de l'étendue studentisée : la valeur q se lit dans une table (ici q<sub>0,95 ; ${A.k} ; ${A.dfw}</sub> = ${fmt(o.T.qc,3)}).</p>${xlList([[`=${frNum(+o.T.qc.toFixed(3))}*RACINE(${frNum(+A.msw.toFixed(4))}/${n})`,fmt(o.T.qc*Math.sqrt(A.msw/n),3),'HSD : deux moyennes qui diffèrent de plus de cette valeur sont significativement différentes (groupes de même taille).'],[`=LOI.STUDENT.INVERSE.BILATERALE(0,05;${A.dfw})*RACINE(2*${frNum(+A.msw.toFixed(4))}/${n})`,fmt(tcrit(.95,A.dfw)*Math.sqrt(2*A.msw/n),3),'LSD de Fisher, pour comparaison (risque par paire).']])}`}; },
 reg:()=>{ const M=regModel(2), O=M.O, names=M.ord.map(i=>AG.groups[i]); return {title:'ANOVA vue comme une régression : prédicteur catégoriel',csv:null,
  mtb:`<h4>Dans Minitab (données empilées : Duree_min, Agence)</h4>${steps([`${mp('Stat','Régression','Régression','Ajuster un modèle de régression…')}`,`Réponses : <b>Duree_min</b> ; ${opt('Prédicteurs catégoriels')} : <b>Agence</b>.`,`${opt('Codage…')} : codage (0, 1), niveau de référence <b>Est</b>.`])}
  ${mtbWin('Ajuster un modèle de régression',`<div class="mt">Analyse de régression : Duree_min en fonction de Agence</div><div class="ms">Analyse de variance</div>${mtbTable(['Source','DL','SomCar ajust','CM ajust','Valeur F','Valeur de p'],[['Régression',3,fmt(O.ssr,2),fmt(O.ssr/3,2),fmt(O.F,2),mp3(O.pF)],['&nbsp;&nbsp;Agence',3,fmt(O.ssr,2),fmt(O.ssr/3,2),fmt(O.F,2),mp3(O.pF)],['Erreur',O.df,fmt(O.sse,2),fmt(O.mse,2),'',''],['Total',O.n-1,fmt(O.sst,2),'','','']])}<div class="ms">Coefficients</div>${mtbTable(['Terme','Coef'+A(1),'Coef ErT','Valeur de T','Valeur de p','FIV'],[['Constante',fmt(O.beta[0],2),fmt(O.se[0],2),fmt(O.t[0],2),mp3(O.pv[0]),''],...names.map((n,j)=>['Agence<br>&nbsp;&nbsp;'+n,fmt(O.beta[j+1],2),fmt(O.se[j+1],2),fmt(O.t[j+1],2),mp3(O.pv[j+1]),fmt(O.vif[j],2)])])}<div class="ms">Équation de régression${A(2)}</div><div class="eqline">${['Est',...names].map(n=>{ const i=AG.groups.indexOf(n); return `Agence ${n}&nbsp;&nbsp; Duree_min = ${fmt(mean(AG.vals[i]),2)}`; }).join('<br>')}</div>`)}
  ${annList([`Chaque coefficient = écart de moyenne à l'agence Est (référence) ; l'agence Ouest est la seule à s'en écarter significativement.`,`Minitab écrit une équation par niveau : c'est simplement la moyenne de chaque agence. F, R² et S sont ceux de l'ANOVA.`])}${mtbNote}`,
  xl:`<h4>Régression sur indicatrices dans Excel</h4>${steps([`Empilez les données : durée en B, agence en A.`,`Créez une indicatrice par agence hors référence : <code>=SI($A2="Nord";1;0)</code>, idem Ouest et Sud.`,`Lancez <b>Régression linéaire</b> de l'Utilitaire d'analyse (Y = durées, X = les 3 indicatrices) ou DROITEREG.`])}${xlList([['=SI($A2="Nord";1;0)','','Indicatrice de l\'agence Nord (à recopier).'],['=DROITEREG(B2:B49;C2:E49;VRAI;VRAI)','','Formule matricielle : coefficients dans l\'ordre inverse des colonnes, puis la constante.']])}`}; },
 kw:()=>{ const g=kwData(), K=kruskal(g), N=50, Z=K.meanRanks.map((r,i)=>(r-(N+1)/2)/Math.sqrt(N*(N+1)/12*(1/10-1/N))); return {title:'Kruskal-Wallis : temps d\'élagage par prestataire'+($('#kwOut').checked?' (avec valeur aberrante)':''),csv:'presta',
  mtb:`<h4>Dans Minitab (données empilées : Temps_portee_min, Prestataire)</h4>${steps([`${mp('Stat','Non paramétrique','Kruskal-Wallis…')}`,`Réponse <b>Temps_portee_min</b>, facteur <b>Prestataire</b>.`])}
  ${mtbWin('Kruskal-Wallis',`<div class="mt">Test de Kruskal-Wallis : Temps_portee_min en fonction de Prestataire</div><div class="ms">Statistiques descriptives</div>${mtbTable(['Prestataire','N','Médiane','Rang moyen','Valeur de Z'],[...PS.groups.map((n,i)=>[n,10,fmt(median(g[i]),2),fmt(K.meanRanks[i],1),fmt(Z[i],2)]),['Global',N,'',fmt(25.5,1),'']])}<div class="ms">Test</div>${mtbTable(['Méthode','DL','Valeur H','Valeur de p'+A(1)],[['Non ajusté pour les ex aequo',4,fmt(K.H0,2),mp3(chi2Sf(K.H0,4))],['Ajusté pour les ex aequo',4,fmt(K.H,2),mp3(K.p)]])}`)}
  ${annList([`p = ${mp3(K.p)} : au moins un prestataire a des temps systématiquement différents (rangs).`])}${mtbNote}`,
  xl:`<h4>Kruskal-Wallis dans Excel (données empilées : temps en B2:B51, prestataire en A2:A51)</h4>${xlList([['=RANG.MOYEN(B2;$B$2:$B$51;1)','','Rang de chaque valeur (en C2).'],['=SOMME.SI($A$2:$A$51;"Prestataire_A";$C$2:$C$51)',fmt(K.meanRanks[0]*10,1),'Somme des rangs du prestataire A (idem pour B à E, en F2:F6).'],['=12/(50*51)*SOMMEPROD(F2:F6^2/10)-3*51',fmt(K.H0,3),'H non ajusté.'],[`=LOI.KHIDEUX.DROITE(${frNum(+K.H0.toFixed(4))};4)`,fmt(chi2Sf(K.H0,4),5),'Valeur de p.']])}`}; },
 cas:()=>{ const A=anova1(PS.vals); return {title:'Cas prestataires : ANOVA et Tukey',csv:'presta',
  mtb:`<h4>Dans Minitab</h4>${steps([`${mp('Stat','ANOVA','À un facteur…')}, une colonne par prestataire.`,`${opt('Comparaisons…')} : Tukey ; ${opt('Graphiques…')} : boîtes à moustaches et quatre en un.`])}
  ${mtbWin('ANOVA à un facteur',mtbAnova('presta')+tukeyMtb('presta'))}${annList([`Seul D se distingue.`,`Aucun IC des différences impliquant D ne contient 0.`,`Valeurs de p ajustées &lt; 0,05 uniquement pour les paires impliquant D.`])}${mtbNote}`, xl:xlAnova('presta')}; }
});
initTools();

/* ---------- Pièges, check-list, quiz, mémo ---------- */
buildPitfalls('#pitfalls',[
 ['Enchaîner des tests t','Avec k groupes, k(k − 1)/2 tests t font exploser le risque global. ANOVA puis Tukey.'],
 ['S\'arrêter au F','« Au moins une moyenne diffère » n\'est pas une conclusion actionnable : identifiez lesquelles avec Tukey.'],
 ['Ignorer les variances inégales','Groupes de tailles différentes + variances différentes : le F classique est faussé. ANOVA de Welch, Games-Howell.'],
 ['Confondre le facteur et un autre X','Les prestataires travaillent-ils sur les mêmes terrains ? Sinon, l\'effet « prestataire » peut être un effet « terrain ». Stratifiez ou randomisez.'],
 ['Lire des IC qui se chevauchent','Deux IC de moyennes qui se chevauchent légèrement peuvent cacher une différence significative : utilisez les IC des différences.'],
 ['Oublier l\'ampleur','p &lt; 0,001 avec η² = 3 % : effet réel mais faible. Traduisez en minutes et en euros.']]);
buildChecklist('#checklist','anova-check',[
 ['Plan de collecte équilibré et aléatoire','Même nombre d\'observations par niveau si possible, ordre aléatoire.'],
 ['Graphiques par groupe tracés','Boîtes à moustaches et valeurs individuelles.'],
 ['Résidus vérifiés','Normalité (Henry, AD), résidus vs ajustés, ordre.'],
 ['Égalité des variances testée','Bartlett ou Levene ; sinon Welch et Games-Howell.'],
 ['F interprété puis Tukey réalisé','Lettres de groupement et IC des différences.'],
 ['Taille d\'effet rapportée','R² (η²), différences en unités métier.'],
 ['Facteurs confondants examinés','Terrain, saison, matériel… comparables entre les groupes.']],'Tout est vérifié : votre ANOVA est solide.');
buildQuiz([
 ['Pourquoi ne pas faire 6 tests t pour comparer 4 agences ?',['C\'est trop long','Le risque global de fausse alerte augmente fortement','Les tests t exigent 2 groupes de même taille','Minitab ne le permet pas'],1,'Jusqu\'à 1 − 0,95⁶ ≈ 26 % de risque d\'au moins une fausse alerte.'],
 ['SCT = 1 200, SCIntra = 900. Que vaut η² ?',['75 %','25 %','33 %','0,75 %'],1,'η² = SCInter/SCT = 300/1 200 = 25 %.'],
 ['4 groupes de 12 observations : DL de l\'erreur ?',['3','44','47','48'],1,'N − k = 48 − 4 = 44.'],
 ['Sous H₀, la statistique F vaut en moyenne environ :',['0','1','k','La valeur critique'],1,'CMInter et CMIntra estiment alors la même variance.'],
 ['F significatif. Que faire ensuite ?',['Conclure que tous les groupes diffèrent','Réaliser des comparaisons multiples (Tukey)','Refaire l\'ANOVA avec α = 0,01','Supprimer le groupe le plus élevé'],1,'Le F dit seulement qu\'au moins une moyenne diffère.'],
 ['Groupement de Tukey : Ouest « A », Nord « B », Sud « B », Est « B ». Lecture ?',['Toutes les agences diffèrent','Ouest diffère des trois autres, qui ne diffèrent pas entre elles','Nord diffère de Sud','Aucune différence'],1,'Pas de lettre commune = différence significative.'],
 ['Quel test pour vérifier l\'égalité des variances sans supposer la normalité ?',['Bartlett','Levene','Anderson-Darling','Tukey'],1,'Levene est robuste à la non-normalité.'],
 ['Dans une régression sur indicatrices (référence Est), la constante vaut :',['La moyenne générale','La moyenne de l\'agence Est','L\'écart Ouest − Est','0'],1,'Toutes les indicatrices valent 0 pour la référence.'],
 ['Les résidus sont très asymétriques avec 6 valeurs par groupe. Alternative ?',['Test t apparié','Kruskal-Wallis','Khi-deux','Régression simple'],1,'Alternative non paramétrique à l\'ANOVA à un facteur.'],
 ['Dans Excel, la valeur de p d\'une ANOVA s\'obtient avec :',['LOI.F.DROITE(F ; k − 1 ; N − k)','F.TEST','T.TEST','LOI.KHIDEUX.DROITE(F ; k − 1)'],0,'Ou directement avec l\'Utilitaire d\'analyse (Analyse de variance : un facteur).']]);
buildMemo('#memo',[
 ['Hypothèses du test','H₀ : µ₁ = … = µ<sub>k</sub> ; H₁ : au moins une diffère','Test global F.'],
 ['Décomposition','SCT = SCInter + SCIntra','DL : N − 1 = (k − 1) + (N − k).'],
 ['Statistique F','F = [SCInter/(k − 1)] / [SCIntra/(N − k)]','Excel : LOI.F.DROITE pour p.'],
 ['Taille d\'effet','η² = R² = SCInter/SCT','ω² pour corriger le biais.'],
 ['Conditions','Indépendance, normalité des résidus, variances égales','Bartlett / Levene ; sinon Welch.'],
 ['Tukey','HSD = q · √(CMIntra/n)','Lettres de groupement, p ajustées.'],
 ['Lien régression','y = β₀ + Σ β<sub>i</sub>·I<sub>i</sub> + ε','k − 1 indicatrices, une référence.'],
 ['Non paramétrique','Kruskal-Wallis (rangs) ; Mood (médianes)','Valeurs aberrantes, petits groupes non normaux.']]);
buildCorresp('#corresp',[
 ['ANOVA à un facteur',mp('Stat','ANOVA','À un facteur'),'Utilitaire d\'analyse : Analyse de variance : un facteur ; LOI.F.DROITE'],
 ['Comparaisons multiples',mp('Stat','ANOVA','À un facteur')+' › Comparaisons','HSD manuel (q lu dans une table)'],
 ['Égalité des variances',mp('Stat','ANOVA','Test d\'égalité des variances'),'Levene : ANOVA sur ABS(x − MEDIANE)'],
 ['Graphiques',mp('Graphique','Boîte à moustaches')+' · '+mp('Graphique','Graphique des valeurs individuelles'),'Insertion › Graphique « Zone et valeur » (Excel 2016+)'],
 ['ANOVA en régression',mp('Stat','Régression','Régression','Ajuster un modèle de régression'),'Indicatrices SI(…;1;0) + DROITEREG'],
 ['Kruskal-Wallis',mp('Stat','Non paramétrique','Kruskal-Wallis'),'RANG.MOYEN, SOMME.SI, LOI.KHIDEUX.DROITE']]);

initCourse(); heroBoxes($('#heroSvg')); drawSS(); drawF(); drawG(); drawRes(); drawTk(); drawReg(); drawKW(); drawCas(); finishPage();
