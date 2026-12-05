/* ===== Tests d'hypothèse ===== */
const ONE=DATA.one.vals, TWA=DATA.two.a, TWB=DATA.two.b, PB=DATA.paired.before, PA=DATA.paired.after, PRP=DATA.prop, CHI=DATA.chi, KW=DATA.kw;
CSV.one=csvCols('delai-raccordement.csv',DATA.one.cols,[ONE.map((_,i)=>i+1),ONE]);
CSV.two=csvCols('methodes-intervention.csv',DATA.two.cols,[TWA,TWB]);
CSV.paired=csvCols('diagnostic-avant-apres.csv',DATA.paired.cols,[PB.map((_,i)=>'T'+String(i+1).padStart(2,'0')),PB,PA]);
CSV.prop=()=>({name:'audit-elagage.csv',headers:['Prestataire','Conformes','Audites'],rows:[['A',PRP.a[0],PRP.a[1]],['B',PRP.b[0],PRP.b[1]]]});
CSV.chi=()=>({name:'causes-par-zone.csv',headers:['Cause',...CHI.cols],rows:CHI.rows.map((r,i)=>[r,...CHI.table[i]])});
CSV.kw=csvStacked('delais-voirie.csv',KW.groups,KW.vals,'Delai_jours','Entreprise');
const altTxt={ne:'≠',gt:'&gt;',lt:'&lt;'};
const vTxt=(p,a,rej,keep)=>verdictH(p<a,`p = ${fmtP(p)} ${p<a?'&lt;':'≥'} α = ${fmt(a,2)} : ${p<a?rej:keep}`);

/* ---------- Lab 1 : valeur de p ---------- */
const PV={law:'z',alt:'ne'};
const pStat=bindRange('pStat',v=>fmt(v,2),()=>drawP()), pDf=bindRange('pDf',v=>v,()=>drawP()), pAl=bindRange('pA',v=>fmt(v,2),()=>drawP());
seg($('#pLaw'),v=>{ PV.law=v; drawP(); }); seg($('#pAlt'),v=>{ PV.alt=v; drawP(); });
function drawP(){ const s=pStat(), df=pDf(), a=pAl(), isT=PV.law==='t', f=isT?(x=>tpdf(x,df)):normPdf, cdf=isT?(x=>tCdf(x,df)):Phi, inv=isT?(q=>tInv(q,df)):zInv, alt=PV.alt;
 const p=pAlt(s,alt,cdf), P=plot($('#cvP'),{x:[-4.5,4.5],y:[0,0.43],noY:true,xlabel:isT?`Statistique t (${df} ddl)`:'Statistique z'}); P.clip();
 const cr=alt==='ne'?inv(1-a/2):alt==='gt'?inv(1-a):inv(a);
 if(alt==='ne'){ shade(P,f,-4.5,-cr,alpha(COL.red,.22)); shade(P,f,cr,4.5,alpha(COL.red,.22)); } else if(alt==='gt') shade(P,f,cr,4.5,alpha(COL.red,.22)); else shade(P,f,-4.5,cr,alpha(COL.red,.22));
 if(alt==='ne'){ const k=Math.abs(s); shade(P,f,-4.5,-k,alpha(COL.blue,.55)); shade(P,f,k,4.5,alpha(COL.blue,.55)); } else if(alt==='gt') shade(P,f,s,4.5,alpha(COL.blue,.55)); else shade(P,f,-4.5,s,alpha(COL.blue,.55));
 curve(P,f,-4.5,4.5,COL.text,2.2);
 (alt==='ne'?[-cr,cr]:[cr]).forEach(c=>P.line(c,0,c,0.4,COL.red,1.3,[4,4]));
 P.line(s,0,s,0.41,COL.blue,2.4); P.unclip(); P.label('observé : '+fmt(s,2),P.X(s)+(s>2.5?-6:6),P.m.t+8,COL.blue,s>2.5?'right':'left',700);
 $('#pStats').innerHTML=statH('Valeur de p',fmtP(p).replace('< ','&lt; '),'accent',false)+statH('Valeur critique',alt==='ne'?'± '+fmt(cr,3):fmt(cr,3))+statH('Décision au risque α',p<a?'<span style="color:var(--green-d)">Rejet de H₀</span>':'<span style="color:var(--orange)">Pas de rejet de H₀</span>')+statH('Lecture',`Si H₀ était vraie, ${fmt(p*100,p<0.01?2:1)} % des échantillons donneraient un écart au moins aussi extrême.`); }
reg($('#cvP'),drawP);

/* ---------- Lab 2 : arbre ---------- */
const TREE={
 start:{q:'Quel est le type de la variable de sortie Y ?',a:[['Continue (durée, délai, tension…)','cont'],['Attribut binaire (conforme / non conforme)','prop'],['Catégories croisées (cause × zone)','R:chi']]},
 prop:{q:'Combien de groupes compare-t-on ?',a:[['1 groupe vs une cible','R:p1'],['2 groupes','R:p2'],['Plus de 2 groupes','R:chi']]},
 cont:{q:'Que veut-on comparer ?',a:[['La position (moyenne, médiane)','pos'],['La dispersion (variances)','disp'],['La forme (normalité)','R:ad']]},
 disp:{q:'Combien de groupes ?',a:[['2 groupes','R:f2'],['Plus de 2 groupes','R:lev']]},
 pos:{q:'Combien de groupes ?',a:[['1 groupe vs une cible','n1'],['2 groupes','pair'],['Plus de 2 groupes','nk']]},
 n1:{q:'Données à peu près normales, ou n ≥ 30 ?',a:[['Oui','R:t1'],['Non','R:w1']]},
 pair:{q:'Les mesures sont-elles appariées (mêmes unités mesurées deux fois) ?',a:[['Oui, appariées','np'],['Non, groupes indépendants','n2']]},
 np:{q:'Les différences sont-elles à peu près normales (ou n ≥ 30) ?',a:[['Oui','R:tp'],['Non','R:wp']]},
 n2:{q:'Chaque groupe est-il à peu près normal (ou n ≥ 30 par groupe) ?',a:[['Oui','R:t2'],['Non','R:mw']]},
 nk:{q:'Les résidus sont-ils à peu près normaux ?',a:[['Oui','R:anova'],['Non','R:kw']]}};
const RES={
 chi:['Test du khi-deux d\'indépendance','Compare des effectifs croisés. Condition : effectifs attendus ≥ 5.',['Stat','Tableaux','Test du khi-deux d\'association'],'CHISQ.TEST','#s5'],
 p1:['Test pour 1 proportion','Compare un taux à une cible.',['Stat','Statistiques élémentaires','1 proportion'],'LOI.NORMALE.STANDARD.N (approximation)','#s5'],
 p2:['Test pour 2 proportions','Compare deux taux (conformité A vs B).',['Stat','Statistiques élémentaires','2 proportions'],'Formule z + LOI.NORMALE.STANDARD.N','#s5'],
 ad:['Test de normalité d\'Anderson-Darling','H₀ : les données sont normales. À compléter par la droite de Henry.',['Stat','Statistiques élémentaires','Test de normalité'],'Pas de fonction native','#s6'],
 f2:['Test F ou Levene (2 variances)','F si les données sont normales, Levene sinon.',['Stat','Statistiques élémentaires','2 variances'],'F.TEST','#s6'],
 lev:['Bartlett ou Levene (k variances)','Bartlett si normal, Levene (robuste) sinon.',['Stat','ANOVA','Test d\'égalité des variances'],'Pas de fonction native','anova-un-facteur.html'],
 t1:['t à 1 échantillon','Compare une moyenne à une cible.',['Stat','Statistiques élémentaires','t à 1 échantillon'],'LOI.STUDENT.BILATERALE','#s4'],
 w1:['Wilcoxon à 1 échantillon (ou test des signes)','Compare une médiane à une cible.',['Stat','Non paramétrique','Wilcoxon à 1 échantillon'],'Pas de fonction native','#s7'],
 tp:['t apparié','Test t sur les différences avant / après.',['Stat','Statistiques élémentaires','t apparié'],'T.TEST(… ; … ; 2 ; 1)','#s4'],
 wp:['Wilcoxon sur les différences','Calculez les différences, puis Wilcoxon à 1 échantillon (médiane = 0).',['Stat','Non paramétrique','Wilcoxon à 1 échantillon'],'Pas de fonction native','#s7'],
 t2:['t à 2 échantillons (Welch)','Compare deux moyennes indépendantes, sans supposer les variances égales.',['Stat','Statistiques élémentaires','t à 2 échantillons'],'T.TEST(… ; … ; 2 ; 3)','#s4'],
 mw:['Mann-Whitney','Compare la position de deux groupes indépendants.',['Stat','Non paramétrique','Mann-Whitney'],'Pas de fonction native (rangs avec RANG.MOYEN)','#s7'],
 anova:['ANOVA à un facteur','Compare plus de deux moyennes, puis Tukey pour savoir lesquelles diffèrent.',['Stat','ANOVA','À un facteur'],'Utilitaire d\'analyse : Analyse de variance : un facteur','anova-un-facteur.html'],
 kw:['Kruskal-Wallis (ou Mood)','Compare plus de deux groupes sans normalité ; Mood si valeurs aberrantes.',['Stat','Non paramétrique','Kruskal-Wallis'],'Pas de fonction native','#s7']};
const TR={path:['start'],ans:[]};
function drawTree(){ let h=''; TR.path.forEach((id,i)=>{ if(id.startsWith('R:')){ const r=RES[id.slice(2)];
  h+=`<div class="tree-res"><h4>${r[0]}</h4><p>${r[1]}</p><div class="tags"><span>Minitab : ${r[2].join(' › ')}</span><span>Excel : ${r[3]}</span></div><p style="margin-top:10px"><a href="${r[4]}" style="color:#fff;text-decoration:underline">${r[4].startsWith('#')?'Voir le chapitre correspondant':'Voir le cours ANOVA à un facteur'}</a></p></div>`; return; }
  const n=TREE[id]; h+=`<div class="tree-q" data-i="${i}"><div class="qq"><span>${i+1}</span>${n.q}</div><div class="ans">${n.a.map(([l,nx],j)=>`<button data-j="${j}" class="${TR.ans[i]===j?'on':''}">${l}</button>`).join('')}</div></div>`; });
 $('#tree').innerHTML=h; }
$('#tree').addEventListener('click',e=>{ const b=e.target.closest('.ans button'); if(!b) return; const i=+b.closest('.tree-q').dataset.i, j=+b.dataset.j; TR.path=TR.path.slice(0,i+1); TR.ans=TR.ans.slice(0,i); TR.ans[i]=j; TR.path.push(TREE[TR.path[i]].a[j][1]); drawTree(); });
$('#treeReset').addEventListener('click',()=>{ TR.path=['start']; TR.ans=[]; drawTree(); }); drawTree();

/* ---------- Lab 3 : t1 ---------- */
$('#t1Data').value=listFr(ONE);
function calcT1(){ const x=parseNums($('#t1Data').value), mu=+String($('#t1Mu').value).replace(',','.'), alt=$('#t1Alt').value, a=+$('#t1A').value; if(x.length<2) return null; return {x,mu,alt,a,R:t1(x,mu,alt),C:t1(x,mu,'ne')}; }
function drawT1(){ const o=calcT1(); if(!o){ $('#t1Res').innerHTML=statH('Erreur','Au moins 2 valeurs'); return; } const {R,C}=o;
 drawICLine($('#cvT1'),o.x,R.mean,C.lo,C.hi,o.mu,'µ₀ = '+fmt(o.mu,1));
 $('#t1Res').innerHTML=statH('Valeur de p',fmtP(R.p),'accent')+statH('T · ddl',`${fmt(R.t,3)} · ${R.df}`)+statH('n · moyenne',`${R.n} · ${fmt(R.mean,2)}`)+statH('Écart type s',fmt(R.sd,3))+statH('IC à 95 % (bilatéral)',`[${fmt(C.lo,2)} ; ${fmt(C.hi,2)}]`);
 $('#t1V').innerHTML=vTxt(R.p,o.a,`on rejette H₀ ; la moyenne diffère de ${fmt(o.mu,1)} dans le sens ${altTxt[o.alt]}.`,`on ne rejette pas H₀ ; pas de preuve que la moyenne soit ${altTxt[o.alt]} ${fmt(o.mu,1)}.`); refreshTool('t1'); }
['t1Data','t1Mu','t1Alt','t1A'].forEach(id=>$('#'+id).addEventListener('input',drawT1)); reg($('#cvT1'),drawT1);

/* ---------- Lab 4 : t2 ---------- */
$('#t2A').value=listFr(TWA); $('#t2B').value=listFr(TWB); const T2S={pool:false};
seg($('#t2Pool'),v=>{ T2S.pool=v==='p'; drawT2(); });
function drawT2(){ const a=parseNums($('#t2A').value), b=parseNums($('#t2B').value); if(a.length<2||b.length<2) return; const R=t2(a,b,T2S.pool);
 boxDots($('#cvT2'),[a,b],['Méthode A','Méthode B'],[COL.navy,COL.blue],'Durée (min)');
 $('#t2Res').innerHTML=statH('Valeur de p (bilatérale)',fmtP(R.p),'accent')+statH('Différence A − B',fmt(R.diff,2)+' min')+statH('IC à 95 % de la différence',`[${fmt(R.lo,2)} ; ${fmt(R.hi,2)}]`)+statH('T · ddl',`${fmt(R.t,3)} · ${T2S.pool?R.df:fmt(R.df,2)}`)+statH('s<sub>A</sub> · s<sub>B</sub>',`${fmt(R.a.sd,2)} · ${fmt(R.b.sd,2)}`);
 $('#t2V').innerHTML=vTxt(R.p,.05,'les durées moyennes des deux méthodes diffèrent significativement.',`pas de preuve d'une différence de durée moyenne. Notez que B est nettement plus <b>dispersée</b> (s = ${fmt(R.b.sd,1)} contre ${fmt(R.a.sd,1)}) : voir le chapitre 6.`); }
['t2A','t2B'].forEach(id=>$('#'+id).addEventListener('input',()=>{ drawT2(); refreshTool('t2'); })); reg($('#cvT2'),drawT2);

/* ---------- Lab 5 : apparié ---------- */
$('#prB').value=listFr(PB); $('#prA').value=listFr(PA);
function pairData(){ const b=parseNums($('#prB').value), a=parseNums($('#prA').value); return b.length===a.length&&b.length>1?{b,a,d:b.map((v,i)=>v-a[i])}:null; }
function drawPair(){ const o=pairData(); if(!o){ $('#prRes').innerHTML=statH('Erreur','Les deux colonnes doivent avoir le même nombre de valeurs (au moins 2).'); return; }
 const R=t1(o.d,0), W=t2(o.b,o.a,false), [lo,hi]=niceRange([...o.b,...o.a],.1); const P=plot($('#cvPair'),{x:[-0.3,1.3],y:[lo,hi],noX:true,ylabel:'Temps de diagnostic (min)'}); P.clip();
 o.b.forEach((v,i)=>{ const c=o.a[i]<v?COL.blue:COL.red; P.line(0,v,1,o.a[i],alpha(c,.6),2); P.dot(0,v,4.5,COL.navy,COL.card,1.2); P.dot(1,o.a[i],4.5,c,COL.card,1.2); P.hit(0,v,`Technicien ${i+1}<br>Avant : <b>${fmt(v,0)}</b>`); P.hit(1,o.a[i],`Technicien ${i+1}<br>Après : <b>${fmt(o.a[i],0)}</b><br>Écart : ${fmt(o.a[i]-v,0)}`); });
 P.unclip(); P.label('Avant',P.X(0),P.H-10,COL.muted,'center',700); P.label('Après',P.X(1),P.H-10,COL.muted,'center',700);
 $('#prRes').innerHTML=statH('Valeur de p (t apparié)',fmtP(R.p),'accent')+statH('Baisse moyenne d = avant − après',fmt(R.mean,2)+' min')+statH('IC à 95 % de d',`[${fmt(R.lo,2)} ; ${fmt(R.hi,2)}]`)+statH('T · ddl',`${fmt(R.t,3)} · ${R.df}`)+statH('Si l\'on oubliait l\'appariement',`t à 2 échantillons : p = ${fmtP(W.p)}`,'green');
 $('#prV').innerHTML=vTxt(R.p,.05,`la formation réduit significativement le temps de diagnostic (environ ${fmt(R.mean,1)} min en moyenne).`,'pas de preuve d\'une réduction.'); }
['prB','prA'].forEach(id=>$('#'+id).addEventListener('input',()=>{ drawPair(); refreshTool('paired'); })); reg($('#cvPair'),drawPair);

/* ---------- Lab 6 : proportions ---------- */
const PR={mode:'2'};
seg($('#prMode'),v=>{ PR.mode=v; $$('.p2').forEach(e=>e.style.display=v==='2'?'':'none'); $$('.p1').forEach(e=>e.style.display=v==='1'?'':'none'); drawProp(); });
const gi=id=>+String($('#'+id).value).replace(',','.');
function drawProp(){ const x1=gi('pX1'),n1=gi('pN1'),x2=gi('pX2'),n2=gi('pN2'),p0=gi('pP0'); if(!(n1>0&&x1>=0&&x1<=n1)) return; const two=PR.mode==='2'; if(two&&!(n2>0&&x2>=0&&x2<=n2)) return;
 const bars=two?[['A',x1,n1],['B',x2,n2]]:[['A',x1,n1]], c=zcrit(.95); const ps=bars.map(([l,x,n])=>{ const p=x/n,se=Math.sqrt(p*(1-p)/n); return {l,p,lo:p-c*se,hi:p+c*se}; });
 const ylo=Math.max(0,Math.min(...ps.map(o=>o.lo),two?1:p0)-.08), P=plot($('#cvProp'),{x:[0.3,bars.length+0.7],y:[ylo,1],noX:true,ylabel:'Taux de conformité'}); P.clip();
 ps.forEach((o,i)=>{ const X=P.X(i+1), w=Math.min(70,P.pw/5); P.ctx.fillStyle=alpha(i?COL.blue:COL.navy,.75); P.ctx.fillRect(X-w/2,P.Y(o.p),w,P.Y(ylo)-P.Y(o.p)); P.line(i+1,o.lo,i+1,o.hi,COL.text,2); P.line(i+0.93,o.lo,i+1.07,o.lo,COL.text,2); P.line(i+0.93,o.hi,i+1.07,o.hi,COL.text,2); P.hit(i+1,o.p,`Prestataire ${o.l}<br>p̂ = <b>${pct(o.p)}</b><br>IC 95 % : [${pct(o.lo)} ; ${pct(o.hi)}]`); });
 if(!two) P.hline(p0,COL.orange,[6,4]); P.unclip(); ps.forEach((o,i)=>{ P.label('Prestataire '+o.l,P.X(i+1),P.H-10,COL.muted,'center',700); P.label(pct(o.p),P.X(i+1),P.Y(o.p)-12,COL.text,'center',700); });
 if(two){ const R=prop2(x1,n1,x2,n2), F=fisher2x2(x1,n1-x1,x2,n2-x2);
  $('#propRes').innerHTML=statH('Valeur de p (approx. normale)',fmtP(R.p),'accent')+statH('Différence p̂<sub>A</sub> − p̂<sub>B</sub>',pct(R.diff))+statH('IC à 95 % de la différence',`[${pct(R.lo)} ; ${pct(R.hi)}]`)+statH('Z (estimation groupée)',fmt(R.z,3))+statH('Test exact de Fisher',`p = ${fmtP(F)}`);
  $('#propV').innerHTML=vTxt(R.p,.05,'les taux de conformité des deux prestataires diffèrent significativement.','l\'écart de conformité n\'est pas statistiquement significatif avec ces effectifs.'); }
 else { const R=prop1(x1,n1,p0), ok=n1*p0>=5&&n1*(1-p0)>=5;
  $('#propRes').innerHTML=statH('Valeur de p (approx. normale)',fmtP(R.p),'accent')+statH('p̂',pct(R.ph))+statH('IC à 95 %',`[${pct(R.lo)} ; ${pct(R.hi)}]`)+statH('Z',fmt(R.z,3))+statH('Condition n·p₀ et n·(1 − p₀) ≥ 5',ok?'Respectée':'<span style="color:var(--red)">Non respectée</span>');
  $('#propV').innerHTML=vTxt(R.p,.05,`le taux diffère significativement de la cible ${pct(p0,0)}.`,`pas de preuve d'un écart à la cible ${pct(p0,0)}.`); } refreshTool('prop'); }
['pX1','pN1','pX2','pN2','pP0'].forEach(id=>$('#'+id).addEventListener('input',drawProp)); reg($('#cvProp'),drawProp);

/* ---------- Lab 7 : khi-deux ---------- */
const CT=CHI.table.map(r=>[...r]);
$('#chiIn').innerHTML=`<thead><tr><th>Cause \\ Zone</th>${CHI.cols.map(c=>`<th>${c}</th>`).join('')}<th>Total</th></tr></thead><tbody>${CHI.rows.map((r,i)=>`<tr><td>${r}</td>${CHI.cols.map((_,j)=>`<td><input class="inp" style="width:72px;height:32px;text-align:right" type="number" min="0" data-i="${i}" data-j="${j}" value="${CT[i][j]}"></td>`).join('')}<td class="rt" data-r="${i}"></td></tr>`).join('')}<tr><td><b>Total</b></td>${CHI.cols.map((_,j)=>`<td class="ct" data-c="${j}"></td>`).join('')}<td class="nt"></td></tr></tbody>`;
$('#chiIn').addEventListener('input',e=>{ const t=e.target; if(t.dataset.i==null) return; CT[+t.dataset.i][+t.dataset.j]=Math.max(0,Math.round(+t.value||0)); drawChi(); refreshTool('chi'); });
function drawChi(){ if(CT.some(r=>sum(r)===0)||CT[0].some((_,j)=>sum(CT.map(r=>r[j]))===0)) return; const R=chi2Indep(CT), L=chi2LR(CT), mx=Math.max(...R.contrib.flat());
 $$('#chiIn .rt').forEach(td=>td.textContent=R.rs[+td.dataset.r]); $$('#chiIn .ct').forEach(td=>td.textContent=R.cs[+td.dataset.c]); $('#chiIn .nt').textContent=R.N;
 $('#chiOut').innerHTML=`<thead><tr><th>Cause</th>${CHI.cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${CHI.rows.map((r,i)=>`<tr><td style="text-align:left!important">${r}</td>${R.contrib[i].map((c,j)=>`<td style="background:${alpha(CT[i][j]>R.E[i][j]?COL.blue:COL.orange,0.08+0.5*c/mx)}">${fmt(c,2)}<br><small style="font-weight:500;color:var(--muted)">E = ${fmt(R.E[i][j],1)}</small></td>`).join('')}</tr>`).join('')}</tbody>`;
 const cols=[COL.navy,COL.blue,COL.green], P=plot($('#cvChi'),{x:[0.4,CHI.cols.length+0.6],y:[0,1],noX:true,ylabel:'Part des causes'}); P.clip();
 CHI.cols.forEach((z,j)=>{ let acc=0; const X=P.X(j+1), w=Math.min(80,P.pw/5); CHI.rows.forEach((r,i)=>{ const f=CT[i][j]/R.cs[j]; P.ctx.fillStyle=alpha(cols[i],.8); P.ctx.fillRect(X-w/2,P.Y(acc+f),w,P.Y(acc)-P.Y(acc+f)-1); P.hit(j+1,acc+f/2,`${z} · ${r}<br>${CT[i][j]} incidents (<b>${pct(f)}</b>)`); acc+=f; }); });
 P.unclip(); CHI.cols.forEach((z,j)=>P.label(z,P.X(j+1),P.H-10,COL.muted,'center',700));
 $('#chiLeg').innerHTML=CHI.rows.map((r,i)=>`<span><i style="background:${cols[i]}"></i>${r}</span>`).join('');
 $('#chiRes').innerHTML=statH('Valeur de p',fmtP(R.p),'accent')+statH('χ² de Pearson · ddl',`${fmt(R.chi,3)} · ${R.df}`)+statH('Rapport de vraisemblance',`G² = ${fmt(L.G,3)} ; p = ${fmtP(L.p)}`)+statH('Plus petit effectif attendu',R.minE<5?`<span style="color:var(--red)">${fmt(R.minE,1)} (&lt; 5)</span>`:fmt(R.minE,1));
 let best=[0,0]; R.contrib.forEach((r,i)=>r.forEach((c,j)=>{ if(c>R.contrib[best[0]][best[1]]) best=[i,j]; }));
 $('#chiV').innerHTML=vTxt(R.p,.05,`la répartition des causes dépend de la zone. La plus forte contribution : « ${CHI.rows[best[0]]} » en ${CHI.cols[best[1]]} (${CT[best[0]][best[1]]} observés pour ${fmt(R.E[best[0]][best[1]],1)} attendus).`,'pas de preuve d\'un lien entre cause et zone.'); }
reg($('#cvChi'),drawChi);

/* ---------- Lab 8 : normalité et variances ---------- */
const ADS={a:[TWA,'Méthode A'],b:[TWB,'Méthode B'],k:[KW.vals[2],'Entreprise 3'],r:[ONE,'Délai de raccordement']}; let adCur='a';
seg($('#adSet'),v=>{ adCur=v; drawAD(); });
function drawAD(){ const [x,name]=ADS[adCur], R=adTest(x), [lo,hi]=niceRange(x,.1), P=plot($('#cvAD'),{x:[lo,hi],y:[-2.6,2.6],xlabel:name,ylabel:'Quantile normal'}); P.clip();
 P.line(R.mean-2.6*R.sd,-2.6,R.mean+2.6*R.sd,2.6,COL.red,2); probPlot(P,x,COL.blue); P.unclip();
 $('#adRes').innerHTML=statH('Anderson-Darling : valeur de p',fmtP(R.p),'accent')+statH('AD (A²)',fmt(R.A2,3))+statH('n · moyenne · s',`${R.n} · ${fmt(R.mean,2)} · ${fmt(R.sd,2)}`);
 $('#adV').innerHTML=vTxt(R.p,.05,`la normalité de « ${name} » est rejetée : préférez un test non paramétrique ou une transformation (log).`,`pas de preuve de non-normalité pour « ${name} ».`); }
function drawVar(){ boxDots($('#cvVar'),[TWA,TWB],['Méthode A','Méthode B'],[COL.navy,COL.blue],'Durée (min)'); const F=fTest2(TWA,TWB), L=leveneBF([TWA,TWB]);
 $('#varRes').innerHTML=statH('Test F : valeur de p',fmtP(F.p),'accent')+statH('F = s²<sub>A</sub> / s²<sub>B</sub>',`${fmt(F.F,3)} (${F.d1} ; ${F.d2} ddl)`)+statH('Levene : valeur de p',`${fmtP(L.p)} (W = ${fmt(L.W,3)})`); }
reg($('#cvAD'),drawAD); reg($('#cvVar'),drawVar);

/* ---------- Lab 9 : non paramétrique ---------- */
let npMode='kw'; seg($('#npMode'),v=>{ npMode=v; drawNP(); });
function drawNP(){ const g=KW.vals, names=['Entreprise 1','Entreprise 2','Entreprise 3'], cols=[COL.navy,COL.blue,COL.green];
 if(npMode==='wx'){ const d=PB.map((v,i)=>v-PA[i]), W=wilcoxonSR(d), T=t1(d,0); const [lo,hi]=niceRange([0,...d],.15), P=plot($('#cvNP'),{x:[lo,hi],y:[0,1],noY:true,xlabel:'Différences avant − après (min)'}); P.clip(); const r=rng(5); P.line(0,0,0,1,COL.orange,2,[5,4]); d.forEach((v,i)=>{ const y=.2+r()*.6; P.dot(v,y,5,COL.blue,COL.card,1.2); P.hit(v,y,`Technicien ${i+1} : ${fmt(v,0)}`); }); P.line(W.med,0.05,W.med,0.95,COL.green,2.4); P.unclip();
  $('#npRes').innerHTML=statH('Wilcoxon : valeur de p',fmtP(W.p),'accent')+statH('Médiane des différences',fmt(W.med,1))+statH('W⁺ (somme des rangs positifs)',fmt(W.Tp,1))+statH('Pour comparaison : t apparié',`p = ${fmtP(T.p)}`); $('#npTab').innerHTML='';
  $('#npV').innerHTML=vTxt(W.p,.05,'la médiane des différences est significativement non nulle : la conclusion du t apparié est confirmée sans hypothèse de normalité.','pas de preuve d\'un changement de médiane.'); return; }
 const P=boxDots($('#cvNP'),g,names,cols,'Délai (jours)'); const M=g.map(median);
 if(npMode==='kw'){ const K=kruskal(g), N=g.flat().length, Z=K.meanRanks.map((r,i)=>(r-(N+1)/2)/Math.sqrt(N*(N+1)/12*(1/g[i].length-1/N))), Av=anova1(g);
  $('#npRes').innerHTML=statH('Kruskal-Wallis : valeur de p',fmtP(K.p),'accent')+statH('H (ajusté pour les ex aequo) · ddl',`${fmt(K.H,3)} · ${K.df}`)+statH('Pour comparaison : ANOVA',`p = ${fmtP(Av.p)}`);
  $('#npTab').innerHTML=`<table class="t"><thead><tr><th>Groupe</th><th>N</th><th>Médiane</th><th>Rang moyen</th><th>Valeur de Z</th></tr></thead><tbody>${g.map((x,i)=>`<tr><td>${names[i]}</td><td>${x.length}</td><td>${fmt(M[i],2)}</td><td>${fmt(K.meanRanks[i],1)}</td><td>${fmt(Z[i],2)}</td></tr>`).join('')}</tbody></table>`;
  $('#npV').innerHTML=vTxt(K.p,.05,'au moins une entreprise a des délais systématiquement différents (ici l\'entreprise 3, rang moyen le plus élevé).','pas de preuve d\'une différence de position.'); }
 else if(npMode==='mood'){ const Mo=moodMedian(g);
  $('#npRes').innerHTML=statH('Mood : valeur de p',fmtP(Mo.p),'accent')+statH('Khi-deux · ddl',`${fmt(Mo.chi,3)} · ${Mo.df}`)+statH('Médiane globale',fmt(Mo.M,2));
  $('#npTab').innerHTML=`<table class="t"><thead><tr><th>Groupe</th><th>N ≤ médiane</th><th>N &gt; médiane</th><th>Médiane</th></tr></thead><tbody>${g.map((x,i)=>`<tr><td>${names[i]}</td><td>${Mo.T[0][i]}</td><td>${Mo.T[1][i]}</td><td>${fmt(M[i],2)}</td></tr>`).join('')}</tbody></table>`;
  $('#npV').innerHTML=vTxt(Mo.p,.05,'les médianes diffèrent.','le test de Mood, moins puissant, ne conclut pas avec 9 chantiers par entreprise : il ne regarde que la position par rapport à la médiane globale.'); }
 else { const R=mannWhitney(g[0],g[2]);
  $('#npRes').innerHTML=statH('Mann-Whitney : valeur de p',fmtP(R.p),'accent')+statH('W (somme des rangs, entreprise 1)',fmt(R.W,1))+statH('Médianes 1 · 3',`${fmt(R.medX,2)} · ${fmt(R.medY,2)}`);
  $('#npTab').innerHTML='';
  $('#npV').innerHTML=vTxt(R.p,.05,'les délais de l\'entreprise 3 sont significativement plus longs que ceux de l\'entreprise 1.','pas de preuve d\'une différence.'); } }
reg($('#cvNP'),drawNP);

/* ---------- Lab 10 : simulation ---------- */
const SIM={p:[],seed:7,hack:null,runs:0,hits:0};
function simTests(k,r){ const out=[]; for(let j=0;j<k;j++){ const a=Array.from({length:15},()=>50+10*randn(r)), b=Array.from({length:15},()=>50+10*randn(r)); out.push(t2(a,b).p); } return out; }
function drawSim(){ const H=histo(SIM.p,0,1,20), P=plot($('#cvSim'),{x:[0,1],y:[0,Math.max(80,...H.c)*1.15],xlabel:'Valeur de p',ylabel:'Nombre de tests'}); P.clip();
 if(SIM.p.length){ const ctx=P.ctx; H.c.forEach((c,i)=>{ const xa=P.X(i*.05), xb=P.X((i+1)*.05), y=P.Y(c); ctx.fillStyle=alpha(i===0?COL.red:COL.blue,i===0?.75:.35); ctx.fillRect(xa+1,y,xb-xa-2,P.Y(0)-y); }); P.hline(SIM.p.length/20,COL.green,[5,4]); }
 P.unclip(); const fp=SIM.p.filter(p=>p<.05).length;
 $('#simRes').innerHTML=statH('Faux positifs (p &lt; 0,05)',SIM.p.length?`${fp} sur ${SIM.p.length} (${pct(fp/SIM.p.length)})`:'—','accent')+statH('Attendu','5 % (soit 50 sur 1 000)'); }
$('#simGo').addEventListener('click',()=>{ const r=rng(SIM.seed++); SIM.p=[]; let k=0; const st=()=>{ SIM.p.push(...simTests(100,r)); drawSim(); if(++k<10) requestAnimationFrame(st); }; st(); });
function drawHack(){ const bonf=$('#hackBonf').checked, a=bonf?.05/20:.05, ps=SIM.hack||Array(20).fill(null);
 $('#hackGrid').innerHTML=ps.map((p,i)=>`<div style="padding:8px 6px;border-radius:10px;text-align:center;font-size:12px;font-weight:700;border:1px solid var(--line);background:${p!=null&&p<a?'color-mix(in srgb,var(--red) 22%,var(--card))':'var(--bg-2)'};color:${p!=null&&p<a?'var(--red)':'var(--muted)'}">X${i+1}<br><span style="font-size:13px;color:var(--text)">${p==null?'—':'p = '+fmt(p,3)}</span></div>`).join('');
 const sig=SIM.hack?SIM.hack.filter(p=>p<a).length:0;
 $('#hackRes').innerHTML=statH('« Découvertes » dans ce tirage',SIM.hack?`${sig} sur 20`:'—','accent')+statH('Séries avec au moins un faux positif',SIM.runs?`${SIM.hits} sur ${SIM.runs} (${pct(SIM.hits/SIM.runs,0)})`:'—')+statH('Théorie',bonf?'1 − (1 − 0,0025)²⁰ ≈ 4,9 %':'1 − 0,95²⁰ ≈ 64 %'); }
function hackRun(k){ const r=rng(SIM.seed++*31+7), a=$('#hackBonf').checked?.05/20:.05; for(let i=0;i<k;i++){ SIM.hack=simTests(20,r); SIM.runs++; if(SIM.hack.some(p=>p<a)) SIM.hits++; } drawHack(); }
$('#hackGo').addEventListener('click',()=>hackRun(1)); $('#hack100').addEventListener('click',()=>hackRun(100)); $('#hackBonf').addEventListener('change',()=>{ SIM.runs=0; SIM.hits=0; drawHack(); });
reg($('#cvSim'),drawSim); drawHack();

/* ---------- Cas pratique ---------- */
(function(){ const R=prop2(PRP.a[0],PRP.a[1],PRP.b[0],PRP.b[1]), C=chi2Indep(CHI.table), nn=nProp2(R.p1,R.p2,.05,.8);
 $('#casA').innerHTML=`<div class="grid2" style="align-items:start"><div><h4 style="margin-top:0">Question 1 : conformité A vs B</h4>${steps([
  `<b>Question et hypothèses</b> : H₀ : p<sub>A</sub> = p<sub>B</sub> ; H₁ : p<sub>A</sub> ≠ p<sub>B</sub>.`,
  `<b>α = 5 %</b> ; écart utile : 5 points de conformité.`,
  `<b>Test</b> : Y binaire, 2 groupes indépendants → test pour 2 proportions.`,
  `<b>Conditions</b> : audits indépendants, effectifs n·p et n·(1 − p) tous ≥ 5 : respectées.`,
  `<b>Calcul</b> : p̂<sub>A</sub> = ${pct(R.p1)}, p̂<sub>B</sub> = ${pct(R.p2)}, Z = ${fmt(R.z,2)}, p = ${fmtP(R.p)} ; IC de la différence [${pct(R.lo)} ; ${pct(R.hi)}].`,
  `<b>Conclusion</b> : p ${R.p<.05?'&lt;':'&gt;'} 0,05, ${R.p<.05?'différence significative.':'pas de différence significative. L\'IC, qui va de '+pct(R.lo,0)+' à '+pct(R.hi,0)+', reste compatible avec un écart nul comme avec un écart de plus de 10 points : l\'audit manque de puissance.'}`])}</div>
  <div><h4 style="margin-top:0">Question 2 : causes × zone</h4>${steps([
  `<b>H₀</b> : la cause d'incident est indépendante de la zone.`,`<b>α = 5 %</b>.`,`<b>Test</b> : deux variables qualitatives → khi-deux d'indépendance.`,`<b>Conditions</b> : plus petit effectif attendu = ${fmt(C.minE,1)} ≥ 5.`,
  `<b>Calcul</b> : χ² = ${fmt(C.chi,2)}, ${C.df} ddl, p = ${fmtP(C.p)}.`,`<b>Conclusion</b> : ${C.p<.05?'la répartition des causes dépend de la zone ; les arbres tombés sont surreprésentés en montagne (lab 7). Les actions doivent être différenciées par zone.':'pas de lien démontré.'}`])}</div></div>`;
 $('#casI').innerHTML=`<ul class="clean"><li><b>Montagne</b> : priorité aux arbres hors emprise susceptibles de tomber (diagnostic des lisières, travaux en concertation avec les propriétaires).</li><li><b>Plaine et bocage</b> : respect du cycle d'élagage sur les branches surplombantes.</li><li><b>Conformité des prestataires</b> : avant toute décision contractuelle, porter l'audit à <b>${nn} chantiers par prestataire</b> pour détecter un écart de ${pct(R.p1-R.p2,1)} avec 80 % de puissance (formule pour 2 proportions).</li></ul>`; })();
seg($('#casSteps'),v=>{ $$('.step-pane').forEach(p=>p.classList.toggle('on',p.dataset.p===v)); requestAnimationFrame(redrawAll); });

/* ---------- Modules Minitab | Excel ---------- */
const H01=(h0,h1)=>`<div style="font-size:13px">Hypothèse nulle &nbsp; ${h0}<br>Hypothèse alternative &nbsp; ${h1}</div>`;
Object.assign(TOOLS,{
 t1:()=>{ const o=calcT1()||{x:ONE,mu:30,alt:'ne'}, R=t1(o.x,o.mu,o.alt), C=t1(o.x,o.mu,'ne'), n=o.x.length; return {title:'t à 1 échantillon : délai de raccordement',csv:'one',
  mtb:`<h4>Dans Minitab</h4>${steps([`${mp('Stat','Statistiques élémentaires','t à 1 échantillon…')}`,`${opt('Un ou plusieurs échantillons, chacun dans une colonne')} : <b>Delai_jours</b>.`,`Cochez ${opt('Effectuer un test d\'hypothèse')}, moyenne hypothétique <b>${fmt(o.mu,1)}</b>.`,`${opt('Options…')} : hypothèse alternative « Moyenne ${altTxt[o.alt]} moyenne hypothétique ».`])}
  ${mtbWin('t à 1 échantillon',`<div class="mt">T à 1 échantillon : Delai_jours</div><div class="ms">Statistiques descriptives</div>${mtbTable(['N','Moyenne','EcTyp','ErT moyenne',o.alt==='ne'?'IC à 95 % pour μ':o.alt==='gt'?'Borne inférieure de 95 % pour μ':'Borne supérieure de 95 % pour μ'],[[n,fmt(R.mean,2),fmt(R.sd,2),fmt(R.se,2),o.alt==='ne'?`(${fmt(R.lo,2)}; ${fmt(R.hi,2)})`:fmt(o.alt==='gt'?R.lo:R.hi,2)]])}<div class="ms">Test</div>${H01(`H₀ : μ = ${fmt(o.mu,1)}`,`H₁ : μ ${altTxt[o.alt]} ${fmt(o.mu,1)}`)}${mtbTable(['Valeur de T'+A(1),'Valeur de p'+A(2)],[[fmt(R.t,2),mp3(R.p)]])}`)}
  ${annList([`T = (${fmt(R.mean,2)} − ${fmt(o.mu,1)}) / ${fmt(R.se,3)} = ${fmt(R.t,3)}, à ${n-1} ddl.`,`p = ${mp3(R.p)} : ${R.p<.05?'rejet de H₀':'pas de rejet de H₀'} au risque de 5 %.`])}${mtbNote}`,
  xl:`<h4>Formules (données en B2:B${n+1}, statistique T en D2)</h4>${xlList([[`=(MOYENNE(B2:B${n+1})-${frNum(o.mu)})/(ECARTYPE.STANDARD(B2:B${n+1})/RACINE(NB(B2:B${n+1})))`,fmt(R.t,4),'Statistique T (à placer en D2).'],[`=LOI.STUDENT.BILATERALE(ABS(D2);NB(B2:B${n+1})-1)`,fmt(C.p,4),'Valeur de p bilatérale.'],[`=LOI.STUDENT.DROITE(D2;NB(B2:B${n+1})-1)`,fmt(tSf(R.t,n-1),4),'Valeur de p unilatérale pour H₁ : µ &gt; µ₀.']])}${csvNote}`}; },
 t2:()=>{ const a=parseNums($('#t2A').value), b=parseNums($('#t2B').value), R=t2(a,b,false), dfm=Math.floor(R.df), pm=2*tSf(Math.abs(R.t),dfm), cm=tcrit(.95,dfm), Rp=t2(a,b,true); return {title:'t à 2 échantillons : méthodes A et B',csv:'two',
  mtb:`<h4>Dans Minitab</h4>${steps([`${mp('Stat','Statistiques élémentaires','t à 2 échantillons…')}`,`Choisissez ${opt('Chaque échantillon est dans sa propre colonne')} : <b>Methode_A</b> et <b>Methode_B</b>.`,`${opt('Options…')} : différence hypothétique 0, alternative « ≠ ». Laissez ${opt('Supposer des variances égales')} décoché (Welch).`])}
  ${mtbWin('t à 2 échantillons',`<div class="mt">T à 2 échantillons : Methode_A; Methode_B</div><div class="ms">Méthode</div><div style="font-size:13px">μ₁ : moyenne de Methode_A<br>µ₂ : moyenne de Methode_B<br>Différence : μ₁ - µ₂<br><br>L'hypothèse d'égalité des variances n'est pas émise pour cette analyse.</div><div class="ms">Statistiques descriptives</div>${mtbTable(['Échantillon','N','Moyenne','EcTyp','ErT moyenne'],[['Methode_A',a.length,fmt(R.a.mean,2),fmt(R.a.sd,2),fmt(R.a.se,2)],['Methode_B',b.length,fmt(R.b.mean,2),fmt(R.b.sd,2),fmt(R.b.se,2)]])}<div class="ms">Estimation de la différence</div>${mtbTable(['Différence','IC à 95 % pour la différence'+A(1)],[[fmt(R.diff,2),`(${fmt(R.diff-cm*R.se,2)}; ${fmt(R.diff+cm*R.se,2)})`]])}<div class="ms">Test</div>${H01('H₀ : μ₁ - µ₂ = 0','H₁ : μ₁ - µ₂ ≠ 0')}${mtbTable(['Valeur de T','DL'+A(2),'Valeur de p'+A(3)],[[fmt(R.t,2),dfm,mp3(pm)]])}`)}
  ${annList([`L'IC de la différence contient 0 si et seulement si p &gt; 0,05 (test bilatéral).`,`DL de Welch = ${fmt(R.df,2)}, tronqué à ${dfm} par Minitab.`,`p = ${mp3(pm)}. Avec variances supposées égales (test groupé) : p = ${mp3(Rp.p)}.`])}${mtbNote}`,
  xl:`<h4>Formules (A en A2:A${a.length+1}, B en B2:B${b.length+1})</h4>${xlList([[`=T.TEST(A2:A${a.length+1};B2:B${b.length+1};2;3)`,'≈ '+fmt(R.p,4),'Welch (type 3), bilatéral (2). Le résultat peut différer à la 3ᵉ décimale selon la gestion des ddl.'],[`=T.TEST(A2:A${a.length+1};B2:B${b.length+1};2;2)`,fmt(Rp.p,4),'Variances supposées égales (type 2).'],[`=MOYENNE(A2:A${a.length+1})-MOYENNE(B2:B${b.length+1})`,fmt(R.diff,3),'Différence des moyennes.']])}
  <p class="hint">T.TEST renvoie directement la valeur de p, pas la statistique T.</p>${csvNote}<h4>Avec l'Utilitaire d'analyse</h4>${steps([`${mp('Données','Analyse','Utilitaire d\'analyse')} puis <b>Test d'égalité des espérances : deux observations de variances différentes</b>.`,`Plages A1:A${a.length+1} et B1:B${b.length+1}, ${opt('Intitulés')}, différence hypothétique 0.`,`Lisez « P(T&lt;=t) bilatéral ».`])}`}; },
 paired:()=>{ const o=pairData()||{b:PB,a:PA,d:PB.map((v,i)=>v-PA[i])}, R=t1(o.d,0), n=o.d.length, db=desc(o.b), da=desc(o.a); return {title:'t apparié : temps de diagnostic avant et après formation',csv:'paired',
  mtb:`<h4>Dans Minitab</h4>${steps([`${mp('Stat','Statistiques élémentaires','t apparié…')}`,`${opt('Chaque échantillon est dans une colonne')} : échantillon 1 <b>Avant</b>, échantillon 2 <b>Apres</b>.`,`${opt('Options…')} : différence hypothétique 0, alternative « ≠ ».`])}
  ${mtbWin('t apparié',`<div class="mt">Test t apparié et IC : Avant; Apres</div><div class="ms">Statistiques descriptives</div>${mtbTable(['Échantillon','N','Moyenne','EcTyp','ErT moyenne'],[['Avant',n,fmt(db.mean,2),fmt(db.sd,2),fmt(db.se,2)],['Apres',n,fmt(da.mean,2),fmt(da.sd,2),fmt(da.se,2)]])}<div class="ms">Estimation de la différence appariée</div>${mtbTable(['Moyenne','EcTyp','ErT moyenne','IC à 95 % pour μ_différence'+A(1)],[[fmt(R.mean,3),fmt(R.sd,3),fmt(R.se,3),`(${fmt(R.lo,3)}; ${fmt(R.hi,3)})`]])}<div style="font-size:12.5px;color:var(--muted);margin-top:4px">μ_différence : moyenne de la population de (Avant - Apres)</div><div class="ms">Test</div>${H01('H₀ : μ_différence = 0','H₁ : μ_différence ≠ 0')}${mtbTable(['Valeur de T','Valeur de p'+A(2)],[[fmt(R.t,2),mp3(R.p)]])}`)}
  ${annList([`IC de la baisse moyenne : ${fmt(R.lo,1)} à ${fmt(R.hi,1)} min, entièrement au-dessus de 0.`,`p = ${mp3(R.p)} : la baisse est significative.`])}${mtbNote}`,
  xl:`<h4>Formules (Avant en B2:B${n+1}, Après en C2:C${n+1})</h4>${xlList([[`=T.TEST(B2:B${n+1};C2:C${n+1};2;1)`,fmt(R.p,5),'Type 1 = apparié, bilatéral.'],[`=MOYENNE(B2:B${n+1})-MOYENNE(C2:C${n+1})`,fmt(R.mean,3),'Baisse moyenne d.']])}${csvNote}<h4>Avec l'Utilitaire d'analyse</h4>${steps([`<b>Test d'égalité des espérances : observations pairées</b>.`,`Plages B1:B${n+1} et C1:C${n+1}, ${opt('Intitulés')}.`])}`}; },
 prop:()=>{ const x1=gi('pX1'),n1=gi('pN1'),x2=gi('pX2'),n2=gi('pN2'), R=prop2(x1,n1,x2,n2), F=fisher2x2(x1,n1-x1,x2,n2-x2); return {title:'Test pour 2 proportions : conformité des prestataires',csv:'prop',
  mtb:`<h4>Dans Minitab</h4>${steps([`${mp('Stat','Statistiques élémentaires','2 proportions…')}`,`Choisissez ${opt('Données récapitulatives')} : événements ${x1} et ${x2}, essais ${n1} et ${n2}.`,`${opt('Options…')} : différence hypothétique 0, alternative « ≠ », ${opt('Méthode de test')} : <b>utiliser l'estimation groupée de la proportion</b>.`])}
  ${mtbWin('2 proportions',`<div class="mt">Test et IC pour deux proportions</div><div class="ms">Statistiques descriptives</div>${mtbTable(['Échantillon','N','Événement','Échantillon p'],[['Échantillon 1',n1,x1,fmt(R.p1,6)],['Échantillon 2',n2,x2,fmt(R.p2,6)]])}<div class="ms">Estimation de la différence</div>${mtbTable(['Différence','IC à 95 % pour la différence'+A(1)],[[fmt(R.diff,6),`(${fmt(R.lo,6)}; ${fmt(R.hi,6)})`]])}<div class="ms">Test</div>${H01('H₀ : p₁ - p₂ = 0','H₁ : p₁ - p₂ ≠ 0')}${mtbTable(['Méthode','Valeur de Z','Valeur de p'+A(2)],[['Approximation normale',fmt(R.z,2),mp3(R.p)],['Exacte de Fisher','',mp3(F)]])}<div style="font-size:12.5px;color:var(--muted);margin-top:4px">L'estimation groupée de la proportion (${fmt(R.pp,6)}) est utilisée pour le test.</div>`)}
  ${annList([`L'IC de la différence utilise les proportions séparées ; il contient 0.`,`Les deux méthodes concluent de même : p &gt; 0,05. Par défaut, certaines versions de Minitab estiment les proportions séparément pour le test : Z diffère alors légèrement.`])}${mtbNote}`,
  xl:`<h4>Formules (conformes en B2:B3, audités en C2:C3)</h4>${xlList([['=(B2+B3)/(C2+C3)',fmt(R.pp,4),'Proportion groupée (en E2).'],['=(B2/C2-B3/C3)/RACINE(E2*(1-E2)*(1/C2+1/C3))',fmt(R.z,4),'Statistique Z (en E3).'],['=2*(1-LOI.NORMALE.STANDARD.N(ABS(E3);VRAI))',fmt(R.p,4),'Valeur de p bilatérale.']])}${csvNote}`}; },
 chi:()=>{ const R=chi2Indep(CT), L=chi2LR(CT); return {title:'Khi-deux d\'indépendance : causes × zones',csv:'chi',
  mtb:`<h4>Dans Minitab</h4>${steps([`Collez le tableau croisé (une colonne par zone).`,`${mp('Stat','Tableaux','Test du khi-deux d\'association…')}`,`Choisissez ${opt('Données récapitulatives dans un tableau à double entrée')}, colonnes <b>Plaine Bocage Montagne</b>, étiquettes de lignes : <b>Cause</b>.`,`${opt('Statistiques…')} : cochez effectifs attendus et contributions au khi-deux.`])}
  ${mtbWin('Khi-deux d\'association',`<div class="mt">Test du khi-deux d'association : Cause; Zone</div><div class="ms">Lignes : Cause &nbsp; Colonnes : Zone</div>${mtbTable(['',...CHI.cols,'Tous'],[...CHI.rows.map((r,i)=>[r,...CT[i].map((o,j)=>`${o}<br>${fmt(R.E[i][j],2)}<br>${fmt(R.contrib[i][j],4)}`),R.rs[i]]),['Tous',...R.cs,R.N]])}<div style="font-size:12.5px;color:var(--muted);margin-top:4px">Contenu de la cellule : Effectif · Effectif attendu · Contribution au khi-deux${A(1)}</div><div class="ms">Test du khi-deux</div>${mtbTable(['','Khi deux','DL','Valeur de p'+A(2)],[['Pearson',fmt(R.chi,3),R.df,mp3(R.p)],['Rapport de vraisemblance',fmt(L.G,3),R.df,mp3(L.p)]])}`)}
  ${annList([`Les contributions les plus fortes désignent les cellules qui « font » le khi-deux.`,`p = ${mp3(R.p)} : ${R.p<.05?'rejet de l\'indépendance':'pas de rejet'}. Minitab signale si des effectifs attendus sont &lt; 5.`])}${mtbNote}`,
  xl:`<h4>Formules (observés en B2:D4, totaux en E2:E4 et B5:D5, N en E5)</h4>${xlList([['=B$5*$E2/$E$5','E = '+fmt(R.E[0][0],2),'Effectif attendu (en H2, à recopier sur H2:J4).'],['=CHISQ.TEST(B2:D4;H2:J4)',fmt(R.p,6),'Valeur de p du khi-deux de Pearson.'],['=SOMMEPROD((B2:D4-H2:J4)^2/H2:J4)',fmt(R.chi,4),'Statistique χ².'],[`=LOI.KHIDEUX.DROITE(${frNum(+R.chi.toFixed(4))};${R.df})`,fmt(R.p,6),'Même valeur de p à partir de χ².']])}${csvNote}`}; },
 var:()=>{ const F=fTest2(TWA,TWB), L=leveneBF([TWA,TWB]); return {title:'Test d\'égalité des variances : méthodes A et B',csv:'two',
  mtb:`<h4>Dans Minitab</h4>${steps([`${mp('Stat','Statistiques élémentaires','2 variances…')}`,`${opt('Chaque échantillon est dans sa propre colonne')} : <b>Methode_A</b>, <b>Methode_B</b>.`,`${opt('Options…')} : rapport hypothétique 1, alternative « ≠ ». Cochez ${opt('Utiliser le test et les intervalles de confiance basés sur la loi normale')} pour obtenir le test F.`])}
  ${mtbWin('2 variances',`<div class="mt">Test et IC pour deux variances : Methode_A; Methode_B</div><div class="ms">Statistiques descriptives</div>${mtbTable(['Variable','N','EcTyp','Variance'],[['Methode_A',TWA.length,fmt(sdev(TWA),3),fmt(variance(TWA),3)],['Methode_B',TWB.length,fmt(sdev(TWB),3),fmt(variance(TWB),3)]])}<div class="ms">Test</div>${H01('H₀ : σ₁ / σ₂ = 1','H₁ : σ₁ / σ₂ ≠ 1')}${mtbTable(['Méthode','Statistique de test','DL1','DL2','Valeur de p'],[['F'+A(1),fmt(F.F,2),F.d1,F.d2,mp3(F.p)],['Levene'+A(2),fmt(L.W,2),L.df1,L.df2,mp3(L.p)]])}`)}
  ${annList([`<b>Test F</b> : valable seulement si les deux séries sont normales.`,`<b>Levene</b> (écarts à la médiane) : robuste à la non-normalité. Selon les options, Minitab affiche le test F ou les tests de Bonett et de Levene.`])}${mtbNote}`,
  xl:`<h4>Formules</h4>${xlList([[`=F.TEST(A2:A${TWA.length+1};B2:B${TWB.length+1})`,fmt(F.p,4),'Valeur de p bilatérale du test F.'],[`=VAR.S(A2:A${TWA.length+1})/VAR.S(B2:B${TWB.length+1})`,fmt(F.F,4),'Statistique F.']])}<p class="hint">Levene n'existe pas en fonction native : il s'agit d'une ANOVA sur les écarts absolus à la médiane de chaque groupe (colonnes d'aide avec ABS et MEDIANE, puis Utilitaire d'analyse).</p>${csvNote}`}; },
 normal:()=>{ const [x,name]=ADS[adCur], R=adTest(x), n=x.length; return {title:'Test de normalité d\'Anderson-Darling : '+name,csv:null,
  mtb:`<h4>Dans Minitab</h4>${steps([`${mp('Stat','Statistiques élémentaires','Test de normalité…')}`,`Variable : la colonne à tester ; méthode ${opt('Anderson-Darling')}.`,`Minitab trace le graphique de probabilité avec une légende résumant le test.`])}
  ${mtbWin('Test de normalité',`<div class="mt">Graphique de probabilité de ${name}</div><div style="font-size:13px;color:var(--muted)">Loi normale</div>${mtbTable(['Moyenne','EcTyp','N','AD'+A(1),'Valeur de p'+A(2)],[[fmt(R.mean,2),fmt(R.sd,3),n,fmt(R.A2,3),R.p<0.005?'&lt;0,005':mp3(R.p)]])}`)}
  ${annList([`AD mesure l'écart entre les points et la droite, en insistant sur les queues.`,`p ${R.p<.05?'&lt;':'≥'} 0,05 : ${R.p<.05?'normalité rejetée':'normalité non rejetée'}. Le graphique du lab 8 est identique dans son principe.`])}${mtbNote}`,
  xl:`<h4>Construire la droite de Henry dans Excel (données en B2:B${n+1})</h4>${xlList([[`=LOI.NORMALE.STANDARD.INVERSE.N((RANG.MOYEN(B2;$B$2:$B$${n+1};1)-0,3)/(NB($B$2:$B$${n+1})+0,4))`,'','Quantile normal de chaque valeur (en C2, à recopier).']])}${steps([`Tracez un nuage de points avec B en abscisse et C en ordonnée.`,`Ajoutez une courbe de tendance linéaire : des points alignés indiquent une normalité plausible.`,`Excel n'a pas de test d'Anderson-Darling natif : utilisez Minitab pour la valeur de p.`])}`}; },
 np:()=>{ const g=KW.vals, K=kruskal(g), N=27, Z=K.meanRanks.map((r,i)=>(r-(N+1)/2)/Math.sqrt(N*(N+1)/12*(1/9-1/N))), Mo=moodMedian(g), MW=mannWhitney(g[0],g[2]); return {title:'Tests non paramétriques : délais de voirie',csv:'kw',
  mtb:`<h4>Dans Minitab (données empilées : Delai_jours, Entreprise)</h4>${steps([`${mp('Stat','Non paramétrique','Kruskal-Wallis…')} : réponse <b>Delai_jours</b>, facteur <b>Entreprise</b>.`,`Médianes avec valeurs aberrantes : ${mp('Stat','Non paramétrique','Test de la médiane de Mood…')}.`,`Deux groupes : ${mp('Stat','Non paramétrique','Mann-Whitney…')} (une colonne par groupe).`])}
  ${mtbWin('Kruskal-Wallis',`<div class="mt">Test de Kruskal-Wallis : Delai_jours en fonction de Entreprise</div><div class="ms">Statistiques descriptives</div>${mtbTable(['Entreprise','N','Médiane','Rang moyen','Valeur de Z'+A(1)],[...KW.groups.map((n,i)=>[n,9,fmt(median(g[i]),2),fmt(K.meanRanks[i],1),fmt(Z[i],2)]),['Global',N,'',fmt(14,1),'']])}<div class="ms">Test</div>${H01('H₀ : toutes les médianes sont égales','H₁ : au moins une médiane est différente')}${mtbTable(['Méthode','DL','Valeur H','Valeur de p'+A(2)],[['Non ajusté pour les ex aequo',2,fmt(K.H0,2),mp3(chi2Sf(K.H0,2))],['Ajusté pour les ex aequo',2,fmt(K.H,2),mp3(K.p)]])}`)}
  ${annList([`Z &gt; 0 : rangs plus élevés que la moyenne globale. L'entreprise 3 se distingue (Z = ${fmt(Z[2],2)}).`,`p = ${mp3(K.p)}. Mood : p = ${mp3(Mo.p)} ; Mann-Whitney 1 vs 3 : p = ${mp3(MW.p)}.`])}${mtbNote}`,
  xl:`<h4>Kruskal-Wallis pas à pas (délais en B2:B28, entreprise en A2:A28)</h4>${xlList([['=RANG.MOYEN(B2;$B$2:$B$28;1)','','Rang de chaque délai (en C2, à recopier).'],['=SOMME.SI($A$2:$A$28;"Entreprise_1";$C$2:$C$28)',fmt(K.meanRanks[0]*9,1),'Somme des rangs R₁ (idem pour 2 et 3).'],['=12/(27*28)*(F2^2/9+F3^2/9+F4^2/9)-3*28',fmt(K.H0,3),'H (non ajusté), avec R₁ à R₃ en F2:F4.'],[`=LOI.KHIDEUX.DROITE(${frNum(+K.H0.toFixed(4))};2)`,fmt(chi2Sf(K.H0,2),4),'Valeur de p.']])}${csvNote}`}; }
});
initTools();
$('#adSet').addEventListener('click',()=>setTimeout(()=>refreshTool('normal'),0));

/* ---------- Pièges, check-list, quiz, mémo ---------- */
buildPitfalls('#pitfalls',[
 ['« p &gt; 0,05 donc H₀ est vraie »','On ne prouve jamais H₀. Avec peu de données, l\'absence de preuve est la règle : regardez l\'IC et la puissance.'],
 ['Confondre significatif et important','Avec n = 10 000, un écart de 0,2 min devient significatif. Jugez la taille de l\'effet et son IC au regard du métier.'],
 ['Oublier l\'appariement','Comparer avant / après sur les mêmes unités avec un t à 2 échantillons fait perdre presque toute la puissance.'],
 ['Choisir l\'unilatéral après coup','Le sens de H₁ se décide avant de voir les données, sinon α réel double.'],
 ['Multiplier les tests','20 tests à 5 % donnent 64 % de chances d\'au moins une fausse découverte. Corrigez ou confirmez.'],
 ['Ignorer les conditions','Normalité pour les petits n, indépendance, effectifs attendus ≥ 5 pour le khi-deux, variances pour le t groupé.']]);
buildChecklist('#checklist','tests-check',[
 ['Question pratique, H₀ et H₁ écrites avant la collecte','Avec le sens de H₁ justifié.'],
 ['α et écart utile Δ fixés, puissance vérifiée','Effectif suffisant pour détecter Δ.'],
 ['Test choisi avec l\'arbre','Type de Y, nombre de groupes, appariement, normalité.'],
 ['Conditions vérifiées','Normalité (AD + graphique), variances, effectifs attendus, indépendance.'],
 ['Valeur de p ET intervalle de confiance rapportés','L\'IC donne la taille et l\'incertitude de l\'effet.'],
 ['Conclusion pratique formulée','Décision métier, pas seulement « significatif ».'],
 ['Tests multiples maîtrisés','Correction ou confirmation sur de nouvelles données.']],'Tout est vérifié : votre conclusion tiendra en revue de projet.');
buildQuiz([
 ['La valeur de p est :',['La probabilité que H₀ soit vraie','La probabilité d\'observer un écart au moins aussi extrême si H₀ est vraie','La probabilité de se tromper en rejetant H₀ dans ce cas précis','La taille de l\'effet'],1,'C\'est une probabilité calculée sous H₀, sur les données.'],
 ['p = 0,003 avec α = 0,05. Décision ?',['On ne rejette pas H₀','On rejette H₀','On accepte H₀','On ne peut pas conclure'],1,'p &lt; α : rejet de H₀.'],
 ['Mêmes 12 techniciens mesurés avant et après formation. Quel test ?',['t à 2 échantillons','t apparié','ANOVA','Khi-deux'],1,'Mêmes unités mesurées deux fois : test apparié sur les différences.'],
 ['Comparer les causes d\'incident (3 catégories) entre 3 zones :',['ANOVA','t à 2 échantillons','Khi-deux d\'indépendance','Test F'],2,'Deux variables qualitatives croisées.'],
 ['Les délais sont très asymétriques et on compare 3 entreprises :',['ANOVA sans précaution','Kruskal-Wallis','t apparié','Test pour 1 proportion'],1,'Alternative non paramétrique à l\'ANOVA.'],
 ['Avec 20 tests indépendants à α = 5 % et aucun effet réel, la probabilité d\'au moins un faux positif est d\'environ :',['5 %','20 %','64 %','100 %'],2,'1 − 0,95²⁰ ≈ 0,64.'],
 ['Pour comparer deux dispersions sans supposer la normalité :',['Test F','Levene','Test t','Anderson-Darling'],1,'Levene est robuste à la non-normalité.'],
 ['Anderson-Darling donne p = 0,01. Conclusion ?',['Les données sont normales','La normalité est rejetée','Les variances sont égales','Le test est invalide'],1,'H₀ du test AD : la loi est normale.'],
 ['Dans Excel, =T.TEST(A2:A16;B2:B19;2;3) renvoie :',['La statistique T de Welch','La valeur de p bilatérale du test de Welch','La valeur de p du test apparié','Les ddl'],1,'Type 3 = variances inégales ; T.TEST renvoie une valeur de p.'],
 ['Un t à 2 échantillons donne p = 0,40 et l\'IC de la différence va de −4 à +10 min. Le bon message :',['Les méthodes sont équivalentes','Aucune différence démontrée ; l\'écart réel peut aller de −4 à +10 min','La méthode B est meilleure','Il faut passer en unilatéral'],1,'L\'IC montre l\'étendue des écarts compatibles avec les données.']]);
buildMemo('#memo',[
 ['Démarche','H₀/H₁ → α → test → conditions → calcul → conclusion','Toujours conclure en termes métier.'],
 ['Décision','p &lt; α ⇒ rejet de H₀','p ≥ α : on ne rejette pas (on ne « prouve » pas H₀).'],
 ['t à 1 échantillon','t = (<span class="ov">x</span> − µ₀) / (s/√n)','ddl = n − 1.'],
 ['t à 2 échantillons (Welch)','t = (<span class="ov">x</span>₁ − <span class="ov">x</span>₂) / √(s₁²/n₁ + s₂²/n₂)','Excel : T.TEST(…;…;2;3).'],
 ['t apparié','t = <span class="ov">d</span> / (s<sub>d</sub>/√n)','Excel : T.TEST(…;…;2;1).'],
 ['2 proportions','z = (p̂₁ − p̂₂) / √[p̂(1 − p̂)(1/n₁ + 1/n₂)]','n·p ≥ 5 dans chaque groupe.'],
 ['Khi-deux','χ² = Σ (O − E)²/E ; ddl = (L − 1)(C − 1)','E ≥ 5. Excel : CHISQ.TEST.'],
 ['Non paramétrique','Mann-Whitney · Wilcoxon · Kruskal-Wallis · Mood','Quand la normalité manque et n est petit.']]);
buildCorresp('#corresp',[
 ['t à 1 échantillon',mp('Stat','Statistiques élémentaires','t à 1 échantillon'),'LOI.STUDENT.BILATERALE'],
 ['t à 2 échantillons',mp('Stat','Statistiques élémentaires','t à 2 échantillons'),'T.TEST(…;…;2;3) ou (…;2;2)'],
 ['t apparié',mp('Stat','Statistiques élémentaires','t apparié'),'T.TEST(…;…;2;1)'],
 ['1 et 2 proportions',mp('Stat','Statistiques élémentaires','1 proportion / 2 proportions'),'Formule z + LOI.NORMALE.STANDARD.N'],
 ['Khi-deux d\'indépendance',mp('Stat','Tableaux','Test du khi-deux d\'association'),'CHISQ.TEST, LOI.KHIDEUX.DROITE'],
 ['2 variances',mp('Stat','Statistiques élémentaires','2 variances'),'F.TEST'],
 ['Normalité',mp('Stat','Statistiques élémentaires','Test de normalité'),'Droite de Henry (RANG.MOYEN, LOI.NORMALE.STANDARD.INVERSE.N)'],
 ['Non paramétrique',mp('Stat','Non paramétrique','Mann-Whitney / Kruskal-Wallis / Mood'),'RANG.MOYEN puis formules']]);

initCourse(); heroBell($('#heroSvg')); drawP(); drawT1(); drawT2(); drawPair(); drawProp(); drawChi(); drawAD(); drawVar(); drawNP(); drawSim(); finishPage();
