/* CARTUCHO: Gripe. fluDef(false) = gripe comum; fluDef(true) = gripe que sofre mutação.
   Exemplo de doença: contágio por encontros, sintomas, cura ou morte, imunidade por variante. */
(function(){const api=SIM.api;const{S,rnd,ri,pick,clamp,bell,mem,log,kill,caption,addKey,pos,d2,hh,night,dur,GOV,VIS,W,H,B,COLS,ROWS,SPD,vr,lugar}=api;
function fluDef(mut){return{
 nome:mut?'Gripe que sofre mutação':'Gripe rápida',tinta:mut?'#d4ff3a':'#52d273',
 desc:mut?'Começa como uma gripe fraquinha. Depois de alguns dias o vírus muda: fica mais contagioso e mortal, e quem pegou a primeira versão não está protegido. A prefeitura reage do jeito do prefeito.':'Uma pessoa acorda doente. A gripe passa em encontros. Quem tem medo fica em casa; quem é sociável e teimoso sai espalhando. A prefeitura reage do jeito do prefeito.',
 params:mut?[{id:'cont',rot:'Contágio (0 a 100)',tipo:'num',val:55,min:1,max:100},{id:'dias',rot:'Duração (dias)',tipo:'num',val:4,min:1,max:30},{id:'letal',rot:'Letalidade antes (%)',tipo:'num',val:0,min:0,max:100},{id:'muta',rot:'Muta depois de (dias)',tipo:'num',val:6,min:1,max:365},{id:'letal2',rot:'Letalidade depois (%)',tipo:'num',val:12,min:0,max:100},{id:'zero',rot:'Doentes no início',tipo:'num',val:1,min:1,max:20}]
  :[{id:'cont',rot:'Contágio (0 a 100)',tipo:'num',val:60,min:1,max:100},{id:'dias',rot:'Duração (dias)',tipo:'num',val:4,min:1,max:30},{id:'letal',rot:'Letalidade (%)',tipo:'num',val:1,min:0,max:100},{id:'zero',rot:'Doentes no início',tipo:'num',val:1,min:1,max:20}],
 inicio(e){e.mortos=0;e.pico=0;e.tot=0;e.cur=0;e.cepa=1;for(const p of S.people){p.flu=null;p.imune=0;p.fluK=false;p.ficaCasa=null}
  for(let i=0;i<e.cfg.zero;i++){const c=S.people.filter(p=>p.alive&&!p.fled&&!p.flu);if(c.length){const z=pick(c);this.pegar(z,e,1);mem(z,'Acordou meio esquisito(a)…');addKey(z,'Paciente zero',this.tinta)}}
  caption(mut?'VÍRUS NOVO':'SURTO DE GRIPE',this.tinta);log(mut?`Começou uma gripe fraca. O vírus vai mudar em ${e.cfg.muta} dias.`:`Começou uma gripe. Contágio ${e.cfg.cont}, dura ${e.cfg.dias} dias.`)},
 pegar(p,e,c){p.flu={st:'inc',t0:S.t,c};p.ficaCasa=null;e.tot++},
 risco(p,e,c){let r=e.cfg.cont*(c==2?1.6:1)/100*.014*(1.25-p.saude/100);if(GOV.lei('mascara')&&GOV.obedece(p))r*=.5;return r},
 grupo(k,arr,e){const s1=arr.filter(p=>p.flu&&p.flu.c==1).length,s2=arr.filter(p=>p.flu&&p.flu.c==2).length;if(!s1&&!s2)return;const f=k=='plaza'||k=='park'?.6:1,sint=arr.some(s=>s.flu&&s.flu.st=='sint');
  for(const p of arr){if(sint)p.fluK=true;if(p.flu)continue;
   for(const[c,n]of[[2,s2],[1,s1]]){if(!n||(p.imune&c))continue;if(rnd()<1-(1-this.risco(p,e,c)*f)**n){this.pegar(p,e,c);mem(p,`Pegou gripe${c==2?' (a versão nova!)':''}.`);break}}}},
 conversa(a,b){if(a.work&&a.work.type=='hospital'&&a.cet>=70&&b.flu&&b.flu.st=='sint'&&b.ficaCasa&&rnd()<.3){b.ficaCasa=false;mem(b,`O(a) médico(a) ${a.first} disse que é só uma gripezinha.`);if(!S.keys.some(k=>k.role=='Médico cético'))addKey(a,'Médico cético','#9fb3d9')}},
 querer(p){if(!p.flu||p.flu.st!='sint'){if(p.fluK&&p.medo>65){const h=hh();if(h>=17||h<7)return'home'}return}
  if(p.ficaCasa==null)p.ficaCasa=rnd()<(p.medo*.5+(100-p.soc)*.3)/100+(p.age>60?.2:0)+(p.flu.c==2?.25:0)+.15;if(p.ficaCasa)return'home'},
 hora(n,e){
  if(mut&&e.cepa==1&&!e.fim&&S.t-e.t0>=e.cfg.muta*1440){const sick=S.people.filter(p=>p.alive&&p.flu);if(sick.length){e.cepa=2;const z=pick(sick);z.flu.c=2;addKey(z,'Mutação começou aqui','#d4ff3a');for(const p of sick)if(p!==z&&rnd()<.3)p.flu.c=2;caption('MUTAÇÃO!','#d4ff3a');log(`O vírus mudou dentro de ${z.name}. A versão nova é mais forte e mais mortal.`)}}
  let c=0;
  for(const p of S.people){if(!p.alive||!p.flu)continue;const f=p.flu,age=(S.t-f.t0)/60;
   if(f.st=='inc'&&age>12){f.st='sint';mem(p,f.c==2?'Febre alta, falta de ar. É a versão nova.':'Febre e tosse. Tá com gripe.');if(p.star||p.mayor)log(`${p.name} ficou gripado(a).`)}
   else if(f.st=='sint'&&age>e.cfg.dias*24){
    const doc=S.people.filter(d=>d.alive&&d.work&&d.work.type=='hospital'&&!(d.flu&&d.flu.st=='sint'));const crentes=doc.filter(d=>d.cet<70);const cuidado=(S.mundo.medicina??1)*(doc.length?Math.min(1,crentes.length/25)*crentes.reduce((s,d)=>s+d.hab,0)/Math.max(1,crentes.length)/100:0);
    const L=f.c==2?e.cfg.letal2:e.cfg.letal;
    const risk=L/100*(p.age>70?2.5:p.age>55?1.5:p.age<10?1.2:.6)*(1.6-p.saude/100)*(1-cuidado*.5);
    if(rnd()<risk){kill(p,f.c==2?'Morreu da gripe mutante.':'Morreu de gripe.');e.mortos++;log(`${p.name} (${p.age} anos) morreu de gripe${f.c==2?' mutante':''}.`);for(const o of p.home.occ)if(o.alive&&o!==p){o.luto=1;o.fluK=true}}
    else{p.imune|=f.c;p.flu=null;p.ficaCasa=null;e.cur++;mem(p,'Sarou da gripe.')}}
   if(p.alive&&p.flu)c++}
  e.pico=Math.max(e.pico,c);
  if(c==0&&!e.fim&&S.t-e.t0>60){e.fim=true;if(mut&&e.cepa==1){caption('O VÍRUS SUMIU','#52d273');log(`A gripe sumiu antes de mudar. ${e.tot} pegaram, ${e.mortos} morreram.`)}else{caption('A GRIPE PASSOU','#52d273');log(`A gripe acabou. ${e.tot} pegaram, pico de ${e.pico} doentes juntos, ${e.mortos} mortes.`)}}},
 diaRapido(al,e){const sick=al.filter(p=>p.flu);
  for(const s of sick)for(let i=0,n=Math.round(s.soc/12*(s.ficaCasa?.3:1)*(GOV.lei('quarentena')&&GOV.obedece(s)?.35:1));i<n;i++){const o=rnd()<.4?pick(s.home.occ):s.work&&rnd()<.6?pick(s.work.occ):pick(al);if(o&&!o.flu&&o.alive&&!(o.imune&s.flu.c)&&rnd()<this.risco(o,e,s.flu.c)*3)this.pegar(o,e,s.flu.c)}},
 crise(e){if(e.fim)return;const al=S.people.filter(p=>p.alive&&!p.fled).length||1,s=S.people.filter(p=>p.alive&&p.flu).length;return{tipo:'doenca',g:clamp(s/al*4+e.mortos/al*25)}},
 cor(p){if(p.flu){if(p.flu.st=='inc')return 0xb7e4c7;return p.flu.c==2?0xff3d00:0x2dc653}if(p.imune)return 0x5fa8d3},
 cabeca(p){if(p.flu&&p.flu.st=='sint')return p.flu.c==2?0xc9d87a:0x9ad48a},
 humor(p){return p.flu&&p.flu.st=='sint'?-30:p.fluK&&p.medo>60?-10:0},
 status(p){if(p.flu&&p.flu.st=='sint')return(p.flu.c==2?'Gripe mutante':'Gripado(a)')+(p.ficaCasa?' · de molho em casa':' · saiu assim mesmo')},
 pensa(p){if(p.work&&p.work.type=='hospital'&&p.cet>=70&&(p.fluK||p.flu))return'Esse povo exagera. É só uma gripe.';if(!p.flu&&!p.fluK&&!p.imune)return;if(p.flu&&p.flu.st=='sint')return p.flu.c==2?'Essa é diferente… tô muito mal.':p.ficaCasa?'Tô péssimo. Vou ficar quietinho em casa.':'É só um resfriadinho, não vou faltar.';if(p.imune&&!p.flu)return'Ufa, sarei.';if(p.fluK&&p.medo>65)return'Tá todo mundo tossindo. Melhor ficar em casa.'},
 stats(e){const al=S.people.filter(p=>p.alive&&!p.fled),r=[];
  if(mut)r.push(['vírus',e.cepa==2?'MUTANTE':'versão fraca',e.cepa==2]);if(mut&&e.cepa==1&&!e.fim)r.push(['muta em',dur(Math.max(0,e.t0+e.cfg.muta*1440-S.t))]);
  r.push(['doentes agora',al.filter(p=>p.flu).length,1],['já pegaram',e.tot],['curados',e.cur],['mortes',e.mortos,e.mortos>0],['pico',e.pico]);return r}
}}


SIM.registrar('gripe',()=>fluDef(false));
SIM.registrar('gripe_mutante',()=>fluDef(true));
})();
