/* ===== IC de la moyenne et puissance ===== */
const DL=DATA.delai.vals, LK=DATA.linky.vals;
CSV.delai=csvCols('temps-retablissement.csv',DATA.delai.cols,[DL.map((_,i)=>i+1),DL]);
CSV.linky=csvCols('duree-pose-compteurs.csv',DATA.linky.cols,[LK.map((_,i)=>i+1),LK]);

/* ---------- Lab 1 : TCL ---------- */
const POP={
 norm:{f:x=>normPdf((x-100)/15)/15, draw:r=>100+15*randn(r), lbl:'Normale'},
 exp:{f:x=>x<85?0:Math.exp(-(x-85)/15)/15, draw:r=>85-15*Math.log(1-r()), lbl:'Asymétrique (exponentielle décalée)'},
 unif:{f:x=>Math.abs(x-100)<=15*Math.sqrt(3)?1/(30*Math.sqrt(3)):0, draw:r=>100+15*Math.sqrt(3)*(2*r()-1), lbl:'Uniforme'},
 bi:{f:x=>0.5*normPdf((x-88)/9)/9+0.5*normPdf((x-112)/9)/9, draw:r=>(r()<.5?88:112)+9*randn(r), lbl:'Bimodale'}};
const T1={pop:'norm',means:[],seed:11};
const tclN=bindRange('tclN',v=>v,()=>{ T1.means=[]; drawTcl(); });
seg($('#tclPop'),v=>{ T1.pop=v; T1.means=[]; drawPop(); drawTcl(); });
function drawPop(){ const cv=$('#cvPop'), p=POP[T1.pop]; const P=plot(cv,{x:[30,170],y:[0,0.05],noY:true}); P.clip();
 const up=[],lo=[]; for(let i=0;i<=280;i++){ const x=30+i*0.5; up.push([x,Math.min(.05,p.f(x))]); lo.push([x,0]); } P.area(up,lo,alpha(COL.navy,.18)); P.path(up,COL.navy,2); P.unclip(); }
function drawTcl(){ const cv=$('#cvTcl'), n=tclN(), se=15/Math.sqrt(n), lo=100-4.5*se, hi=100+(T1.pop==='exp'?6:4.5)*se;
 const H=histo(T1.means,lo,hi,40), N=Math.max(1,T1.means.length), ymax=Math.max(normPdf(0)/se*1.25,...H.c.map(c=>c/(N*H.w)*1.1));
 const P=plot(cv,{x:[lo,hi],y:[0,ymax],noY:true,xlabel:'Moyenne de l\'échantillon'}); P.clip();
 if(T1.means.length) drawBars(P,H,COL.blue,1/(N*H.w));
 curve(P,x=>normPdf((x-100)/se)/se,lo,hi,COL.green,2.4); P.line(100,0,100,ymax,COL.green,1.2,[4,4]); P.unclip();
 const m=T1.means.length?mean(T1.means):NaN, s=T1.means.length>1?sdev(T1.means):NaN;
 $('#tclStats').innerHTML=statH('Échantillons tirés',fmt(T1.means.length,0),'accent',false)+statH('Moyenne des <span class="ov">x</span>',fmt(m,2)+' <small>(µ = 100)</small>')+statH('Écart type des <span class="ov">x</span> observé',fmt(s,2))+statH('Erreur type théorique σ/√n',fmt(se,2))+statH('Population',POP[T1.pop].lbl); }
$('#tclGo').addEventListener('click',()=>{ const r=rng(T1.seed++), n=tclN(); T1.means=[]; let k=0;
 const step=()=>{ for(let b=0;b<100;b++){ let s=0; for(let i=0;i<n;i++) s+=POP[T1.pop].draw(r); T1.means.push(s/n); } drawTcl(); if(++k<10) requestAnimationFrame(step); }; step(); });
reg($('#cvPop'),drawPop); reg($('#cvTcl'),drawTcl);

/* ---------- Lab 2 : couverture ---------- */
const CV={list:[],conf:0.95,r:rng(2024)};
const covN=bindRange('covN',v=>v,()=>{ CV.list=[]; drawCov(); });
seg($('#covConf'),v=>{ CV.conf=+v; CV.list=[]; drawCov(); });
function addCov(k){ const n=covN(), c=tcrit(CV.conf,n-1); for(let j=0;j<k;j++){ const x=Array.from({length:n},()=>100+15*randn(CV.r)), m=mean(x), e=c*sdev(x)/Math.sqrt(n); CV.list.push({m,lo:m-e,hi:m+e,hit:m-e<=100&&100<=m+e}); } }
function drawCov(){ const cv=$('#cvCov'), show=CV.list.slice(-100), n=covN(), half=tcrit(CV.conf,n-1)*15/Math.sqrt(n)*1.9;
 const ext=Math.max(half,...show.map(o=>1.05*Math.max(Math.abs(o.lo-100),Math.abs(o.hi-100))));
 const P=plot(cv,{x:[0,101],y:[100-ext,100+ext],noX:true,ylabel:'Valeur',xlabel:'100 derniers échantillons'}); P.clip();
 P.line(0,100,101,100,COL.green,2.2);
 show.forEach((o,i)=>{ const x=i+1, c=o.hit?COL.blue:COL.red; P.line(x,o.lo,x,o.hi,alpha(c,o.hit?.7:1),o.hit?2:2.6); P.dot(x,o.m,2.6,c,null); P.hit(x,o.m,`Moyenne : <b>${fmt(o.m,1)}</b><br>IC : [${fmt(o.lo,1)} ; ${fmt(o.hi,1)}]<br>${o.hit?'Contient µ':'<b>Manque µ</b>'}`); }); P.unclip();
 const tot=CV.list.length, ok=CV.list.filter(o=>o.hit).length;
 $('#covStats').innerHTML=statH('Taux de couverture',tot?pct(ok/tot):'—','accent',false)+statH('Intervalles tirés',fmt(tot,0))+statH('Contiennent µ · manquent µ',`${ok} · <span style="color:var(--red)">${tot-ok}</span>`)+statH('Taux attendu',pct(CV.conf,0))+statH('Demi-largeur moyenne',tot?fmt(mean(CV.list.map(o=>(o.hi-o.lo)/2)),2):'—'); }
function covAnim(k,per){ let left=k; const st=()=>{ const b=Math.min(per,left); addCov(b); left-=b; drawCov(); if(left>0) requestAnimationFrame(st); }; st(); }
$('#cov1').addEventListener('click',()=>covAnim(1,1)); $('#cov20').addEventListener('click',()=>covAnim(20,1)); $('#cov100').addEventListener('click',()=>covAnim(100,4));
$('#covReset').addEventListener('click',()=>{ CV.list=[]; drawCov(); });
addCov(20); reg($('#cvCov'),drawCov);

/* ---------- Lab 3 : t vs z ---------- */
const tDf=bindRange('tDf',v=>v,()=>drawT());
function drawT(){ const df=tDf(), tc=tcrit(.95,df), cv=$('#cvT'); const P=plot(cv,{x:[-5,5],y:[0,0.42],xlabel:'Valeur de la statistique'}); P.clip();
 shade(P,x=>tpdf(x,df),-5,-tc,alpha(COL.red,.35)); shade(P,x=>tpdf(x,df),tc,5,alpha(COL.red,.35));
 curve(P,normPdf,-5,5,COL.muted,2,[5,4]); curve(P,x=>tpdf(x,df),-5,5,COL.blue,2.6);
 P.line(tc,0,tc,0.4,COL.red,1.2,[3,3]); P.line(-tc,0,-tc,0.4,COL.red,1.2,[3,3]); P.unclip(); P.label('t = ±'+fmt(tc,3),P.X(tc)+6,P.Y(0.36),COL.red);
 $('#tStats').innerHTML=statH('Valeur critique t (95 %)',fmt(tc,3),'accent',false)+statH('Valeur critique z (95 %)','1,960')+statH('Intervalle t plus large de',fmt((tc/1.959964-1)*100,1)+' %')+statH('Repères','t<sub>0,975</sub> : 2,776 (4 ddl) · 2,262 (9) · 2,045 (29) · 1,984 (100)'); }
reg($('#cvT'),drawT);

/* ---------- Lab 4 : IC sur données ---------- */
const ICS={set:'delai'};
function icSetData(k){ ICS.set=k; $('#icData').value=listFr(k==='delai'?DL:LK); $('#icMeth').value=k==='delai'?'t':'z'; $('#icSig').value=k==='delai'?19:6; drawIc(); }
seg($('#icSet'),icSetData);
function icCalc(){ const x=parseNums($('#icData').value), conf=Math.min(.999,Math.max(.5,(+$('#icConf').value.replace(',','.')||95)/100)), meth=$('#icMeth').value, sig=+String($('#icSig').value).replace(',','.');
 if(x.length<2) return null; const d=desc(x), z=meth==='z'&&sig>0, se=z?sig/Math.sqrt(d.n):d.se, c=z?zcrit(conf):tcrit(conf,d.n-1); return {...d,conf,z,se,c,E:c*se,lo:d.mean-c*se,hi:d.mean+c*se,sig}; }
function drawIc(){ const R=icCalc(); if(!R){ $('#icRes').innerHTML=statH('Erreur','Au moins 2 valeurs numériques'); return; }
 drawICLine($('#cvIc'),parseNums($('#icData').value),R.mean,R.lo,R.hi);
 $('#icRes').innerHTML=statH('IC à '+fmt(R.conf*100,1).replace(/,0$/,'')+' % pour µ',`[${fmt(R.lo,2)} ; ${fmt(R.hi,2)}]`,'accent')+statH('n',R.n)+statH('Moyenne <span class="ov">x</span>',fmt(R.mean,2))+statH(R.z?'σ (connu)':'Écart type s',fmt(R.z?R.sig:R.sd,2))+statH('Erreur type',fmt(R.se,3))+statH(R.z?'Valeur critique z':'Valeur critique t ('+(R.n-1)+' ddl)',fmt(R.c,3))+statH('Marge d\'erreur E',fmt(R.E,2)); }
['icData','icConf','icMeth','icSig'].forEach(id=>$('#'+id).addEventListener('input',drawIc));
$('#icData').value=listFr(DL); reg($('#cvIc'),drawIc);

/* ---------- Lab 5 : largeur ---------- */
const wN=bindRange('wN',v=>v,()=>drawW()), wC=bindRange('wC',v=>fmt(v,1)+' %',()=>drawW()), wS=bindRange('wS',v=>fmt(v,1),()=>drawW());
function drawW(){ const n=wN(), conf=wC()/100, s=wS(), E=n2=>tcrit(conf,n2-1)*s/Math.sqrt(n2), e=E(n);
 const ymax=Math.max(10,E(3)*1.02); const P=plot($('#cvW'),{x:[2,200],y:[0,Math.min(ymax,Math.max(e*3,s*0.9))],xlabel:'Taille d\'échantillon n',ylabel:'Marge E'}); P.clip();
 const pts=[]; for(let k=2;k<=200;k++) pts.push([k,E(k)]); const zp=[]; for(let k=2;k<=200;k++) zp.push([k,zcrit(conf)*s/Math.sqrt(k)]);
 P.path(zp,COL.muted,1.6,[5,4]); P.path(pts,COL.blue,2.6); P.line(n,0,n,e,alpha(COL.blue,.4),1,[3,3]); P.dot(n,e,6.5,COL.blue,COL.card,2.4); P.hit(n,e,`n = <b>${n}</b><br>E = <b>${fmt(e,2)}</b>`); P.unclip();
 P.label('pointillés : loi z',P.W-P.m.r-6,P.m.t+10,COL.muted,'right',500);
 const P2=plot($('#cvW2'),{x:[100-Math.max(30,s*1.3),100+Math.max(30,s*1.3)],y:[0,1],noY:true}); P2.ctx.save(); P2.ctx.fillStyle=alpha(COL.blue,.15); P2.ctx.fillRect(P2.X(100-e),P2.Y(.85),P2.X(100+e)-P2.X(100-e),P2.Y(.15)-P2.Y(.85)); P2.ctx.restore();
 P2.line(100-e,.5,100+e,.5,COL.blue,4); P2.line(100-e,.25,100-e,.75,COL.blue,2.4); P2.line(100+e,.25,100+e,.75,COL.blue,2.4); P2.dot(100,.5,6,COL.blue,COL.card,2);
 $('#wStats').innerHTML=statH('Marge d\'erreur E',`± ${fmt(e,2)}`,'accent',false)+statH('Largeur totale 2E',fmt(2*e,2))+statH('Valeur critique t',fmt(tcrit(conf,n-1),3))+statH('Pour diviser E par 2',`n ≈ ${fmt(Math.ceil(4*n),0)} (×4)`); }
reg($('#cvW'),drawW); reg($('#cvW2'),drawW);

/* ---------- Lab 6 : taille d'échantillon ---------- */
const nE=bindRange('nE',v=>'± '+fmt(v,1),()=>{ drawN(); refreshTool('nsize'); }), nS=bindRange('nS',v=>fmt(v,1),()=>{ drawN(); refreshTool('nsize'); }), nC=bindRange('nC',v=>v+' %',()=>{ drawN(); refreshTool('nsize'); });
function sizeEst(E,s,conf){ const nz=Math.ceil((zcrit(conf)*s/E)**2); let nt=Math.max(2,nz); while(tcrit(conf,nt-1)*s/Math.sqrt(nt)>E) nt++; return {nz,nt}; }
function drawN(){ const E=nE(), s=nS(), conf=nC()/100, R=sizeEst(E,s,conf), xmax=Math.max(30,Math.ceil(R.nt*1.8)), Ef=k=>tcrit(conf,k-1)*s/Math.sqrt(k);
 const P=plot($('#cvN'),{x:[2,xmax],y:[0,Math.max(E*2.5,Ef(Math.max(3,Math.round(xmax*.08))))],xlabel:'Taille d\'échantillon n',ylabel:'Marge E'}); P.clip();
 const pts=[]; for(let i=0;i<=200;i++){ const k=2+(xmax-2)*i/200; pts.push([k,Ef(k)]); } P.path(pts,COL.blue,2.6); P.hline(E,COL.orange,[6,4]); P.line(R.nt,0,R.nt,E,COL.orange,1.4,[3,3]); P.dot(R.nt,Ef(R.nt),6.5,COL.orange,COL.card,2.4); P.hit(R.nt,Ef(R.nt),`n = <b>${R.nt}</b><br>E obtenue = ${fmt(Ef(R.nt),2)}`); P.unclip();
 $('#nStats').innerHTML=statH('Taille nécessaire (vérifiée avec t)',`n = ${R.nt}`,'accent',false)+statH('Formule z (σ connu)',`n = ${R.nz}`)+statH('Marge obtenue avec n',`± ${fmt(Ef(R.nt),2)}`)+statH('Si E divisée par 2',`n ≈ ${sizeEst(E/2,s,conf).nt}`); }
reg($('#cvN'),drawN);

/* ---------- Lab 7 : H0 / H1 ---------- */
const PW={alt:'ne'};
const pD=bindRange('pD',v=>fmt(v,1),()=>drawPow()), pS=bindRange('pS',v=>fmt(v,1),()=>drawPow()), pN=bindRange('pN',v=>v,()=>drawPow()), pA=bindRange('pA',v=>fmt(v,2),()=>drawPow());
seg($('#powAlt'),v=>{ PW.alt=v; drawPow(); });
function drawPow(){ const D=pD(), s=pS(), n=pN(), a=pA(), se=s/Math.sqrt(n), two=PW.alt==='ne', zc=two?zcrit(1-a):zInv(1-a), cu=100+zc*se, cl=100-zc*se;
 const lo=100-4.2*se, hi=Math.max(100+4.2*se,100+D+4.2*se), f0=x=>normPdf((x-100)/se)/se, f1=x=>normPdf((x-100-D)/se)/se, ym=f0(100)*1.15;
 const P=plot($('#cvPow'),{x:[lo,hi],y:[0,ym],noY:true,xlabel:'Moyenne observée de l\'échantillon (µ₀ = 100)'}); P.clip();
 shade(P,f1,cu,hi,alpha(COL.green,.42)); if(two) shade(P,f1,lo,cl,alpha(COL.green,.42)); shade(P,f1,two?cl:lo,cu,alpha(COL.orange,.32));
 shade(P,f0,cu,hi,alpha(COL.red,.55)); if(two) shade(P,f0,lo,cl,alpha(COL.red,.55));
 curve(P,f0,lo,hi,COL.muted,2.2); curve(P,f1,lo,hi,COL.blue,2.6);
 P.line(cu,0,cu,ym*.95,COL.text,1.4,[4,4]); if(two) P.line(cl,0,cl,ym*.95,COL.text,1.4,[4,4]); P.unclip();
 P.label('H₀',P.X(100),P.Y(f0(100))-10,COL.muted,'center',700); if(D>0.3*se) P.label('H₁',P.X(100+D),P.Y(f1(100+D))-10,COL.blue,'center',700);
 P.label('seuil '+fmt(cu,1),P.X(cu)+5,P.m.t+10,COL.text,'left',600);
 const pz=1-Phi(zc-D/se)+(two?Phi(-zc-D/se):0), pt=powerT(D,s,n,a,PW.alt);
 $('#powStats').innerHTML=statH('Puissance 1 − β (loi t exacte)',pct(pt),'accent',false)+statH('Risque β (effet raté)',pct(1-pt))+statH('Puissance (approx. normale)',pct(pz))+statH('Erreur type σ/√n',fmt(se,2))+statH('Effet standardisé Δ/σ',fmt(D/s,2)); }
reg($('#cvPow'),drawPow);

/* ---------- Lab 8 : courbe de puissance ---------- */
const CU={two:false};
const cS=bindRange('cS',v=>fmt(v,1),()=>updCurve()), cN=bindRange('cN',v=>v,()=>updCurve()), cD=bindRange('cD',v=>fmt(v,1),()=>updCurve()), cP=bindRange('cP',v=>pct(v,0),()=>updCurve());
seg($('#cvType'),v=>{ CU.two=v==='2'; updCurve(); });
let cuT; function updCurve(){ drawCurve(); clearTimeout(cuT); cuT=setTimeout(()=>refreshTool('power'),120); }
function drawCurve(){ const s=cS(), n=cN(), D=cD(), tgt=cP(), dmax=Math.max(2*D,1.6*s), ns=[Math.max(3,Math.round(n/2)),n,n*2], cols=[COL.muted,COL.blue,COL.green];
 const P=plot($('#cvCurve'),{x:[0,dmax],y:[0,1],xlabel:'Écart réel Δ',ylabel:'Puissance'}); P.clip();
 P.hline(tgt,COL.orange,[6,4]);
 ns.forEach((k,j)=>{ const pts=[]; for(let i=0;i<=60;i++){ const d=dmax*i/60; pts.push([d,powerT(d,s,k,.05,'ne',CU.two)]); } P.path(pts,cols[j],j===1?2.8:1.8,j===1?null:[5,4]); });
 const pw=powerT(D,s,n,.05,'ne',CU.two); P.line(D,0,D,pw,alpha(COL.blue,.5),1,[3,3]); P.dot(D,pw,6.5,COL.blue,COL.card,2.4); P.hit(D,pw,`Δ = ${fmt(D,1)}<br>Puissance = <b>${pct(pw)}</b>`); P.unclip();
 $('#curveLeg').innerHTML=ns.map((k,j)=>`<span><i style="background:${cols[j]}"></i>n = ${k}${CU.two?' par groupe':''}</span>`).join('')+`<span><i style="background:var(--orange)"></i>Puissance visée</span>`;
 const nn=sampleSizeT(D,s,.05,tgt,'ne',CU.two);
 $('#curveStats').innerHTML=statH(`Puissance pour Δ = ${fmt(D,1)}, n = ${n}`,pct(pw),'accent',false)+statH(`Effectif pour ${pct(tgt,0)} de puissance`,`n = ${nn}${CU.two?' par groupe':''}`)+statH('Puissance réelle avec cet effectif',pct(powerT(D,s,nn,.05,'ne',CU.two)))+statH('Test',CU.two?'t à 2 échantillons, bilatéral, α = 5 %':'t à 1 échantillon, bilatéral, α = 5 %'); }
reg($('#cvCurve'),drawCurve);

/* ---------- Cas pratique ---------- */
const CAS=t1(DL,90);
function minDet(n,s,tgt){ return bisect(d=>powerT(d,s,n,.05,'ne')<tgt,0.01,200,50); }
function drawCas(){ drawICLine($('#cvCas'),DL,CAS.mean,CAS.lo,CAS.hi,90,'Objectif 90 min'); }
$('#casM').innerHTML=statH('IC à 95 % pour µ',`[${fmt(CAS.lo,1)} ; ${fmt(CAS.hi,1)}] min`,'accent',false)+statH('n · moyenne · s',`25 · ${fmt(CAS.mean,2)} · ${fmt(CAS.sd,2)}`)+statH('Test H₀ : µ = 90',`T = ${fmt(CAS.t,2)} ; p = ${fmtP(CAS.p)}`);
$('#casMTxt').innerHTML=`La moyenne observée (${fmt(CAS.mean,1)} min) dépasse l'objectif, mais l'intervalle [${fmt(CAS.lo,1)} ; ${fmt(CAS.hi,1)}] <b>contient 90</b> : avec ces 25 mesures, on ne peut pas affirmer que le processus est hors objectif (p = ${fmtP(CAS.p)}). On ne peut pas non plus affirmer qu'il le respecte.`;
const casPw=powerT(10,CAS.sd,25,.05,'ne'), casN80=sampleSizeT(10,CAS.sd,.05,.8,'ne'), casN90=sampleSizeT(10,CAS.sd,.05,.9,'ne'), casMD=minDet(25,CAS.sd,.8);
$('#casA').innerHTML=statH('Puissance pour Δ = 10 min',pct(casPw),'accent',false)+statH('n pour 80 % de puissance',casN80)+statH('n pour 90 % de puissance',casN90)+statH('Plus petit Δ détectable à 80 %',fmt(casMD,1)+' min');
$('#casATxt').innerHTML=`La puissance n'était que de ${pct(casPw,0)}, sous le repère de 80 % : un dépassement réel de 10 min avait environ ${Math.round((1-casPw)*10)} chances sur 10 de passer inaperçu. Conclusion Black Belt : <b>résultat non concluant</b>. Il faut compléter la mesure (environ ${casN80} à ${casN90} interventions au total) avant de statuer.`;
const casD=bindRange('casD',v=>v+' min',()=>{ casI(); refreshTool('cas'); }), casP=bindRange('casP',v=>pct(v,0),()=>{ casI(); refreshTool('cas'); });
function casI(){ const n=sampleSizeT(casD(),19,.05,casP(),'ne',true); $('#casI').innerHTML=statH('Incidents par groupe',n,'accent',false)+statH('Total sur le pilote',2*n)+statH('Puissance réelle',pct(powerT(casD(),19,n,.05,'ne',true)))+statH('Approximation z',Math.ceil(2*((zcrit(.95)+zInv(casP()))*19/casD())**2)+' par groupe'); }
casI(); reg($('#cvCas'),drawCas);
seg($('#casSteps'),v=>{ $$('.step-pane').forEach(p=>p.classList.toggle('on',p.dataset.p===v)); requestAnimationFrame(redrawAll); });

/* ---------- Modules Minitab | Excel ---------- */
function mtbT1(name,R,mu0){ return mtbWin('t à 1 échantillon',`<div class="mt">T à 1 échantillon : ${name}</div>
 <div class="ms">Statistiques descriptives</div>${mtbTable(['N','Moyenne','EcTyp','ErT moyenne','IC à 95 % pour μ'+A(1)],[[R.n,fmt(R.mean,2),fmt(R.sd,2),fmt(R.se,2)+A(2),`(${fmt(R.lo,2)}; ${fmt(R.hi,2)})`]])}
 <div style="font-size:12.5px;color:var(--muted);margin-top:4px">μ : moyenne de ${name}</div>
 <div class="ms">Test</div><div style="font-size:13px">Hypothèse nulle &nbsp; H₀ : μ = ${fmt(mu0,0)}<br>Hypothèse alternative &nbsp; H₁ : μ ≠ ${fmt(mu0,0)}</div>${mtbTable(['Valeur de T','Valeur de p'+A(3)],[[fmt(R.t,2),mp3(R.p)]])}`); }
Object.assign(TOOLS,{
 ic1:()=>{ const R=t1(DL,90); return {title:'IC et test t à 1 échantillon : temps de rétablissement',csv:'delai',
  mtb:`<h4>Dans Minitab</h4>${steps([`Collez le CSV dans la feuille de travail (colonne <b>Temps_retablissement_min</b>).`,`${mp('Stat','Statistiques élémentaires','t à 1 échantillon…')}`,`Choisissez ${opt('Un ou plusieurs échantillons, chacun dans une colonne')} et sélectionnez la colonne.`,`Cochez ${opt('Effectuer un test d\'hypothèse')} et saisissez la moyenne hypothétique <b>90</b>.`,`${opt('Options…')} : niveau de confiance 95,0 et hypothèse alternative « Moyenne ≠ moyenne hypothétique ». ${opt('Graphiques…')} : histogramme ou boîte à moustaches.`])}
  ${mtbT1('Temps_retablissement_min',R,90)}${annList([`<b>IC à 95 %</b> : [${fmt(R.lo,2)} ; ${fmt(R.hi,2)}] min. Il contient 90.`,`<b>ErT moyenne</b> = s/√n = ${fmt(R.sd,2)}/√25 = ${fmt(R.se,3)}.`,`<b>Valeur de p</b> = ${mp3(R.p)} &gt; 0,05 : on ne rejette pas H₀. Cohérent avec l'IC qui contient 90.`])}${mtbNote}`,
  xl:`<h4>Formules (données en B2:B26)</h4>${xlList([['=MOYENNE(B2:B26)',fmt(R.mean,2),'Moyenne de l\'échantillon.'],['=ECARTYPE.STANDARD(B2:B26)',fmt(R.sd,3),'Écart type s (n − 1 au dénominateur).'],['=INTERVALLE.CONFIANCE.T(0,05;ECARTYPE.STANDARD(B2:B26);NB(B2:B26))',fmt(R.hi-R.mean,3),'Marge d\'erreur E avec la loi t.'],['=MOYENNE(B2:B26)-INTERVALLE.CONFIANCE.T(0,05;ECARTYPE.STANDARD(B2:B26);NB(B2:B26))',fmt(R.lo,2),'Borne basse de l\'IC à 95 %.'],['=MOYENNE(B2:B26)+INTERVALLE.CONFIANCE.T(0,05;ECARTYPE.STANDARD(B2:B26);NB(B2:B26))',fmt(R.hi,2),'Borne haute.'],['=LOI.STUDENT.INVERSE.BILATERALE(0,05;NB(B2:B26)-1)',fmt(tcrit(.95,24),4),'Valeur critique t à 24 ddl.'],['=(MOYENNE(B2:B26)-90)/(ECARTYPE.STANDARD(B2:B26)/RACINE(NB(B2:B26)))',fmt(R.t,3),'Statistique T du test H₀ : µ = 90.'],['=LOI.STUDENT.BILATERALE(ABS(D8);NB(B2:B26)-1)',fmt(R.p,4),'Valeur de p bilatérale (D8 contient la statistique T).']])}
  ${csvNote}<h4>Avec l'Utilitaire d'analyse</h4>${steps([`${mp('Données','Analyse','Utilitaire d\'analyse')} puis <b>Statistiques descriptives</b>.`,`Plage d'entrée B1:B26, cochez ${opt('Intitulés en première ligne')}, ${opt('Rapport détaillé')} et ${opt('Niveau de confiance pour la moyenne')} : 95 %.`,`La ligne « Niveau de confiance (95,0 %) » donne la marge E : l'IC vaut moyenne ± E.`])}${TOOLPAK}`}; },
 z1:()=>{ const R=z1(LK,30,6); return {title:'σ connu : Z à 1 échantillon sur la pose de compteurs',csv:'linky',
  mtb:`<h4>Dans Minitab</h4>${steps([`${mp('Stat','Statistiques élémentaires','Z à 1 échantillon…')}`,`Sélectionnez la colonne <b>Duree_pose_min</b> et saisissez l'${opt('Écart type connu')} : <b>6</b>.`,`Cochez ${opt('Effectuer un test d\'hypothèse')}, moyenne hypothétique <b>30</b>.`])}
  ${mtbWin('Z à 1 échantillon',`<div class="mt">Z à 1 échantillon : Duree_pose_min</div><div class="ms">Statistiques descriptives</div>${mtbTable(['N','Moyenne','EcTyp','ErT moyenne','IC à 95 % pour μ'+A(1)],[[R.n,fmt(R.mean,2),fmt(sdev(LK),2),fmt(R.se,2),`(${fmt(R.lo,2)}; ${fmt(R.hi,2)})`]])}<div style="font-size:12.5px;color:var(--muted);margin-top:4px">μ : moyenne de Duree_pose_min<br>Écart type connu = 6</div><div class="ms">Test</div><div style="font-size:13px">Hypothèse nulle &nbsp; H₀ : μ = 30<br>Hypothèse alternative &nbsp; H₁ : μ ≠ 30</div>${mtbTable(['Valeur de Z','Valeur de p'+A(2)],[[fmt(R.z,2),mp3(R.p)]])}`)}
  ${annList([`L'IC utilise σ = 6 et z = 1,96 : ${fmt(R.mean,2)} ± 1,96 × 6/√16 = ${fmt(R.mean,2)} ± ${fmt(1.959964*1.5,2)}.`,`Valeur de p = ${mp3(R.p)} : pas de preuve d'écart à 30 min.`])}
  <div class="callout warn"><div class="ci">!</div><p>N'utilisez σ connu que si un historique long et un processus sous contrôle statistique le justifient. Sinon, la loi t est la règle.</p></div>${mtbNote}`,
  xl:`<h4>Formules (données en B2:B17, σ = 6)</h4>${xlList([['=MOYENNE(B2:B17)',fmt(R.mean,3),''],['=INTERVALLE.CONFIANCE.NORMAL(0,05;6;NB(B2:B17))',fmt(1.959964*1.5,3),'Marge E = z × σ/√n.'],['=LOI.NORMALE.STANDARD.INVERSE.N(0,975)','1,960','Valeur critique z pour 95 %.'],['=Z.TEST(B2:B17;30;6)',fmt(normSf(R.z),4),'Attention : renvoie la valeur de p <b>unilatérale</b> P(Z &gt; z).'],['=2*MIN(Z.TEST(B2:B17;30;6);1-Z.TEST(B2:B17;30;6))',fmt(R.p,4),'Valeur de p bilatérale.']])}${csvNote}`}; },
 nsize:()=>{ const E=nE(), s=nS(), conf=nC()/100, R=sizeEst(E,s,conf); return {title:'Taille d\'échantillon pour estimer une moyenne',csv:null,
  mtb:`<h4>Dans Minitab</h4>${steps([`${mp('Stat','Puissance et effectif de l\'échantillon','Effectif de l\'échantillon pour l\'estimation…')}`,`Paramètre : ${opt('Moyenne (normale)')}. Écart type estimé : <b>${fmt(s,1)}</b>.`,`Marges d'erreur pour les intervalles de confiance : <b>${fmt(E,1)}</b>. ${opt('Options…')} : niveau de confiance ${nC()} %, intervalle bilatéral.`])}
  ${mtbWin('Effectif de l\'échantillon pour l\'estimation',`<div class="mt">Effectif de l'échantillon pour l'estimation</div><div class="ms">Méthode</div>${mtbTable(['Paramètre','Distribution','Écart type','Niveau de confiance','Intervalle de confiance'],[['Moyenne','Normale',fmt(s,1)+' (estimation)',nC()+' %','Bilatéral']])}<div class="ms">Résultats</div>${mtbTable(['Marge d\'erreur','Effectif de l\'échantillon'+A(1)],[[fmt(E,1),R.nt]])}`)}
  ${annList([`n = ${R.nt} garantit une marge t · s/√n ≤ ${fmt(E,1)} si s reste proche de ${fmt(s,1)}. La formule z donne ${R.nz} ; selon la version et l'option retenue (σ connu ou estimé), Minitab peut afficher une valeur légèrement différente.`])}${mtbNote}`,
  xl:`<h4>Formules (E en B1, σ en B2, confiance en B3)</h4>${xlList([[`=ARRONDI.SUP((LOI.NORMALE.STANDARD.INVERSE.N(1-(1-B3)/2)*B2/B1)^2;0)`,String(R.nz),'Taille par la formule z.'],['=LOI.STUDENT.INVERSE.BILATERALE(1-B3;B4-1)*B2/RACINE(B4)',fmt(tcrit(conf,R.nt-1)*s/Math.sqrt(R.nt),3),`Vérification : marge obtenue avec n = ${R.nt} en B4. Augmentez B4 jusqu'à passer sous E.`]])}<p class="hint">Valeurs du lab 6 : E = ${fmt(E,1)}, σ = ${fmt(s,1)}, confiance ${nC()} %.</p>`}; },
 power:()=>powTool(cD(),cS(),cP(),CU.two,cN()),
 cas:()=>powTool(casD(),19,casP(),true,null,true)
});
function powTool(D,s,tgt,two,nNow,cas){ const n=sampleSizeT(D,s,.05,tgt,'ne',two), pr=powerT(D,s,n,.05,'ne',two), nz=Math.ceil((two?2:1)*((zcrit(.95)+zInv(tgt))*s/D)**2);
 const name=two?'t à 2 échantillons':'t à 1 échantillon';
 return {title:cas?'Dimensionner le pilote : puissance et effectif (2 échantillons)':'Puissance et effectif de l\'échantillon : '+name,csv:null,
 mtb:`<h4>Dans Minitab</h4>${steps([`${mp('Stat','Puissance et effectif de l\'échantillon',name+'…')}`,`Renseignez deux des trois champs : ${opt('Effectifs des échantillons')}, ${opt('Différences')}, ${opt('Valeurs de puissance')}. Ici : différence <b>${fmt(D,1)}</b> et puissance <b>${fmt(tgt,2)}</b>.`,`${opt('Écart type')} : <b>${fmt(s,1)}</b>. ${opt('Options…')} : hypothèse alternative « Différent de », niveau de signification 0,05.`,`Minitab trace aussi la <b>courbe de puissance</b>.`])}
 ${mtbWin('Puissance et effectif',`<div class="mt">Puissance et effectif de l'échantillon</div><div style="font-size:13px">Test ${name}<br><br>${two?'Test de la moyenne 1 = moyenne 2 (versus ≠)<br>Calcul de la puissance pour la moyenne 1 = moyenne 2 + différence':'Test de la moyenne = moyenne hyp. (versus ≠)<br>Calcul de la puissance pour la moyenne = moyenne hyp. + différence'}<br>α = 0,05 &nbsp; Écart type supposé = ${fmt(s,1)}</div>
 <div class="ms">Résultats</div>${mtbTable(['Différence','Effectif de l\'échantillon'+A(1),'Puissance cible','Puissance réelle'+A(2)],[[fmt(D,1),n,fmt(tgt,2),fmt(pr,6)]])}${two?'<div style="font-size:12.5px;color:var(--muted);margin-top:4px">L\'effectif de l\'échantillon est donné pour chaque groupe.</div>':''}`)}
 ${annList([`<b>${n}</b> ${two?'observations par groupe':'observations'} : plus petit n atteignant ${pct(tgt,0)} de puissance (loi t non centrale).`,`La puissance réelle dépasse un peu la cible car n est entier.`])}${mtbNote}`,
 xl:`<h4>Formules (Δ en B1, σ en B2, n en B3, α en B4, puissance visée en B5)</h4><p class="hint">Excel ne propose pas la loi t non centrale : on utilise l'approximation normale, légèrement optimiste (ajoutez 1 à 2 observations).</p>${xlList([[two?'=ARRONDI.SUP(2*((LOI.NORMALE.STANDARD.INVERSE.N(1-B4/2)+LOI.NORMALE.STANDARD.INVERSE.N(B5))*B2/B1)^2;0)':'=ARRONDI.SUP(((LOI.NORMALE.STANDARD.INVERSE.N(1-B4/2)+LOI.NORMALE.STANDARD.INVERSE.N(B5))*B2/B1)^2;0)',String(nz),`Effectif ${two?'par groupe ':''}(approximation z). Minitab : ${n}.`],[two?'=LOI.NORMALE.STANDARD.N(B1/(B2*RACINE(2/B3))-LOI.NORMALE.STANDARD.INVERSE.N(1-B4/2);VRAI)':'=LOI.NORMALE.STANDARD.N(B1/(B2/RACINE(B3))-LOI.NORMALE.STANDARD.INVERSE.N(1-B4/2);VRAI)',(()=>{ const nn=nNow||n, se=two?s*Math.sqrt(2/nn):s/Math.sqrt(nn); return fmt(Phi(D/se-zcrit(.95)),4); })(),`Puissance approchée pour n = ${nNow||n}${two?' par groupe':''} (on néglige la queue opposée, minuscule).`]])}`}; }
initTools();

/* ---------- Pièges, check-list, quiz, mémo ---------- */
buildPitfalls('#pitfalls',[
 ['Lire l\'IC comme une plage de valeurs individuelles','L\'IC encadre la moyenne. Pour encadrer 95 % des interventions, il faut un intervalle de tolérance, bien plus large.'],
 ['Dire « 95 % de chances que µ soit dedans »','Une fois calculé, l\'intervalle contient µ ou non. Le 95 % décrit la fiabilité de la méthode sur de nombreux échantillons.'],
 ['Utiliser z avec s','Avec σ estimé par s et un petit n, z = 1,96 donne un intervalle trop étroit. Utilisez t à n − 1 ddl.'],
 ['Oublier l\'indépendance','Des mesures successives autocorrélées (même équipe, même jour) sous-estiment l\'erreur type. Vérifiez l\'ordre chronologique.'],
 ['Conclure « pas de différence » sur un test peu puissant','Un p &gt; 0,05 avec une puissance de 40 % ne prouve rien. Calculez la puissance pour le plus petit écart utile.'],
 ['Choisir Δ après coup','Δ se fixe avant l\'étude, d\'après l\'intérêt métier. Le calculer sur l\'écart observé (« puissance observée ») n\'apporte aucune information.']]);
buildChecklist('#checklist','ic-check',[
 ['Données représentatives et indépendantes','Plan d\'échantillonnage écrit, mesures non regroupées artificiellement.'],
 ['Système de mesure validé','R&amp;R ou vérification de la saisie avant d\'interpréter la dispersion.'],
 ['Normalité ou n suffisant vérifiés','Histogramme et test d\'Anderson-Darling ; prudence si forte asymétrie.'],
 ['Bonne loi : t si σ inconnu','z uniquement avec un σ historique stable et documenté.'],
 ['Niveau de confiance et marge annoncés','« IC à 95 % : [86 ; 102] min » plutôt qu\'une moyenne seule.'],
 ['Puissance calculée avant l\'étude','Δ métier, σ estimé, α = 5 %, puissance ≥ 80 %.'],
 ['Conclusion formulée prudemment','Non significatif ≠ absence d\'effet, surtout si la puissance est faible.']],'Tout est vérifié : vos intervalles sont solides.');
buildQuiz([
 ['Un IC à 95 % pour µ vaut [86 ; 102]. Quelle phrase est correcte ?',['95 % des valeurs individuelles sont entre 86 et 102','La méthode utilisée capture µ dans 95 % des échantillons','µ a 95 % de chances d\'être entre 86 et 102 et 5 % d\'être ailleurs','La moyenne de l\'échantillon a 95 % de chances d\'être dans l\'intervalle'],1,'La confiance porte sur la procédure, pas sur cet intervalle-ci ni sur les valeurs individuelles.'],
 ['Pour diviser par 2 la marge d\'erreur, il faut multiplier n par :',['2','√2','4','8'],2,'E varie comme 1/√n : diviser E par 2 demande 4 fois plus de mesures.'],
 ['σ est inconnu et n = 12. Quelle valeur critique pour un IC à 95 % ?',['1,96','t à 11 ddl ≈ 2,201','t à 12 ddl ≈ 2,179','1,645'],1,'On utilise t à n − 1 = 11 degrés de liberté.'],
 ['Que dit le théorème central limite ?',['Les données deviennent normales quand n grandit','La moyenne d\'échantillon tend vers une loi normale quand n grandit','s tend vers 0','Toute population est normale'],1,'C\'est la distribution de <span class="ov">x</span>, pas celle des données, qui devient normale.'],
 ['Le risque α est la probabilité de :',['Rater un effet réel','Rejeter H₀ alors qu\'elle est vraie','Accepter H₁ quand elle est vraie','Se tromper sur σ'],1,'α = fausse alerte (erreur de 1ʳᵉ espèce).'],
 ['La puissance d\'un test est :',['1 − α','La probabilité de rejeter H₀ quand un effet Δ existe','La valeur de p','Le niveau de confiance'],1,'Puissance = 1 − β.'],
 ['Lequel de ces leviers N\'augmente PAS la puissance ?',['Augmenter n','Réduire σ par une meilleure mesure','Diminuer α de 5 % à 1 %','Passer en unilatéral si le sens est connu'],2,'Diminuer α rend le test plus exigeant : la puissance baisse.'],
 ['Un test donne p = 0,30 avec une puissance de 35 % pour l\'écart utile. Conclusion ?',['Il n\'y a pas d\'effet','L\'effet est prouvé','Résultat non concluant : l\'étude manquait de puissance','Il faut changer α à 0,30'],2,'Absence de preuve n\'est pas preuve d\'absence.'],
 ['Avec σ = 20, E = 5 et 95 % (formule z), n vaut environ :',['16','62','8','245'],1,'n = (1,96 × 20 / 5)² = 61,5 → 62 (puis vérification avec t : 64).'],
 ['Dans Excel, la marge d\'erreur d\'un IC t s\'obtient avec :',['INTERVALLE.CONFIANCE.NORMAL','INTERVALLE.CONFIANCE.T','LOI.STUDENT.DROITE','T.TEST'],1,'INTERVALLE.CONFIANCE.T(α ; s ; n) renvoie t × s/√n.']]);
buildMemo('#memo',[
 ['IC σ inconnu','<span class="ov">x</span> ± t<sub>1−α/2 ; n−1</sub> · s/√n','Cas général. Minitab : t à 1 échantillon.'],
 ['IC σ connu','<span class="ov">x</span> ± z<sub>1−α/2</sub> · σ/√n','z<sub>0,975</sub> = 1,96 ; z<sub>0,995</sub> = 2,576.'],
 ['Erreur type','s/√n','Écart type de la distribution de <span class="ov">x</span>.'],
 ['Taille pour une marge E','n = (z · σ / E)²','Arrondir au-dessus, vérifier avec t.'],
 ['Risques α et β','α : fausse alerte ; β : effet raté','Repères : α = 5 %, puissance 1 − β ≥ 80 %.'],
 ['Effectif pour un test','n ≈ (z<sub>1−α/2</sub> + z<sub>1−β</sub>)² σ² / Δ²','×2 par groupe pour 2 échantillons.'],
 ['Leviers de puissance','Δ ↑, σ ↓, n ↑, α ↑, unilatéral','Δ = plus petit écart utile au métier.'],
 ['Excel','INTERVALLE.CONFIANCE.T','Valeur critique : LOI.STUDENT.INVERSE.BILATERALE ; pour z : LOI.NORMALE.STANDARD.INVERSE.N.']]);
buildCorresp('#corresp',[
 ['IC et test sur une moyenne (σ inconnu)',mp('Stat','Statistiques élémentaires','t à 1 échantillon'),'INTERVALLE.CONFIANCE.T, LOI.STUDENT.INVERSE.BILATERALE'],
 ['IC et test avec σ connu',mp('Stat','Statistiques élémentaires','Z à 1 échantillon'),'INTERVALLE.CONFIANCE.NORMAL, Z.TEST'],
 ['Statistiques descriptives et IC',mp('Stat','Statistiques élémentaires','Afficher les statistiques descriptives'),'Utilitaire d\'analyse : Statistiques descriptives'],
 ['Taille pour une précision',mp('Stat','Puissance et effectif de l\'échantillon','Effectif de l\'échantillon pour l\'estimation'),'ARRONDI.SUP et LOI.NORMALE.STANDARD.INVERSE.N (formule n = (z·σ/E)²)'],
 ['Puissance d\'un test t',mp('Stat','Puissance et effectif de l\'échantillon','t à 1 échantillon / t à 2 échantillons'),'Approximation : LOI.NORMALE.STANDARD.N'],
 ['Normalité',mp('Stat','Statistiques élémentaires','Test de normalité'),'Pas d\'équivalent direct (graphique de probabilité à construire)']]);

initCourse(); heroBell($('#heroSvg')); drawPop(); drawTcl(); drawCov(); drawT(); icSetData('delai'); drawW(); drawN(); drawPow(); drawCurve(); drawCas(); finishPage();
