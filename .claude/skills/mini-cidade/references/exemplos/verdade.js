/* CARTUCHO: Ninguém consegue mentir.
   Durante o período escolhido, todo mundo só fala a verdade. Cada morador começa com segredos sorteados
   a partir da vida dele (traição, dívida escondida, crime que não foi pego, propina, raiva do chefe,
   paixão secreta, o que o prefeito pensa de verdade). Nas conversas os segredos escapam e viram fofoca,
   e cada verdade tem consequência quando chega em quem importa. */
SIM.registrar('verdade',api=>{const{S,rnd,ri,pick,clamp,mem,log,caption,addKey,isKey,dur,vr,hh}=api;
const ativo=e=>!e.fim&&S.t<e.ate;
return{
 nome:'Ninguém consegue mentir',tinta:'#f72585',
 desc:'Durante o período que você escolher, ninguém consegue mentir. Cada um começa com segredos sorteados pela própria vida: traição, dívida escondida, crime que não foi pego, propina, raiva do chefe, paixão secreta. Nas conversas os segredos escapam, viram fofoca e têm consequência quando chegam em quem importa.',
 params:[{id:'periodo',rot:'Dura',tipo:'tempo',val:7,un:1440},{id:'boca',rot:'Língua solta (1 a 3)',tipo:'num',val:1,min:.3,max:3,step:.1}],
 inicio(e){e.ate=S.t+e.cfg.periodo;e.segs=[];e.n={ditas:0,separacoes:0,casais:0,presos:0,demitidos:0,brigas:0,amizades:0};
  for(const p of S.people){p.sabe=new Set();p.revelou=0}
  const al=S.people.filter(p=>p.alive&&!p.fled&&p.age>=16),add=(dono,tipo,txt,alvo,extra={})=>{const s={id:e.segs.length,dono,tipo,txt,alvo,ok:false,...extra};e.segs.push(s);dono.sabe.add(s.id)};
  for(const p of al){
   if(p.par&&p.par.alive&&rnd()<.08+(p.agr-50)/600){const c=al.filter(o=>o!==p&&o!==p.par&&o.sx!=p.sx&&Math.abs(o.age-p.age)<15);if(c.length){const x=pick(c);add(p,'traicao',`${p.first} trai ${p.par.first} com ${x.first}`,p.par,{x})}}
   if(p.din<0&&p.par&&rnd()<.6)add(p,'divida',`${p.first} esconde uma dívida de ${api.fmtR(-p.din)}`,p.par);
   const cr=S.crimes.filter(c=>c.a===p.id&&!c.pego);if(cr.length)add(p,'crime',`${p.first} cometeu ${cr.length} crime(s) e nunca foi pego(a)`,null,{qtd:cr.length});
   if(p.work&&p.work.type=='delegacia'&&p.mem.concat(p.tl.map(x=>x.txt)).some(t=>String(t).includes('propina')))add(p,'propina',`O(a) policial ${p.first} aceita propina`,null);
   if(p.work&&p.agr>60&&p.hab<50&&rnd()<.5)add(p,'chefe',`${p.first} odeia o trabalho na ${p.work.type} e fala mal do chefe`,null);
   if(!p.par&&p.age>=18&&rnd()<.3){const c=al.filter(o=>o!==p&&!o.par&&o.sx!=p.sx&&Math.abs(o.age-p.age)<10);if(c.length){const x=pick(c);add(p,'amor',`${p.first} é apaixonado(a) por ${x.first}`,x)}}
   if(p.mayor)add(p,'prefeito',{honesto:'Diz que está fazendo o melhor que pode, e é verdade',populista:'Admite que só pensa na próxima eleição',autoritario:'Admite que adora mandar e não liga pra opinião de ninguém',medroso:'Admite que não sabe o que fazer e tem medo de errar',cetico:'Admite que não acredita em metade dos problemas da cidade'}[p.estilo]||'Fala o que pensa da cidade',null);
   if(p.vamp)add(p,'vampiro',`${p.first} é vampiro`,null);
   if(p.zumbi===undefined&&p.zInf)add(p,'mordida',`${p.first} foi mordido(a) e escondeu`,null)}
  e.total=e.segs.length;
  caption('NINGUÉM PODE MENTIR','#f72585');log(`A partir de agora, e por ${dur(e.cfg.periodo)}, ninguém na cidade consegue mentir. Há ${e.total} segredos guardados.`)},
 contar(a,b,s,e){if(b.sabe.has(s.id))return;b.sabe.add(s.id);
  if(s.dono===a&&!s.dito){s.dito=true;a.revelou++;e.n.ditas++;mem(a,`Não conseguiu esconder: contou pra ${b.first} que ${s.txt.replace(a.first+' ','')}.`);if(e.n.ditas==1)addKey(a,'Primeiro a confessar','#f72585')}
  else mem(b,`Ficou sabendo por ${a.first}: ${s.txt}.`);
  this.efeito(s,b,e)},
 efeito(s,quem,e){if(s.ok)return;const d=s.dono;if(!d.alive)return;
  if(s.tipo=='traicao'&&quem===s.alvo&&d.par===s.alvo){s.ok=true;const p2=s.alvo;d.par=null;p2.par=null;p2.luto=Math.max(p2.luto,.7);d.am[p2.id]=0;p2.am[d.id]=0;e.n.separacoes++;
   mem(p2,`Descobriu a traição de ${d.first} com ${s.x.first}. Acabou.`);mem(d,`${p2.first} descobriu tudo e terminou.`);
   if(d.home===p2.home&&d.home.occ.length>1){const nova=pick(S.homes.filter(h=>h!==d.home));d.home.occ=d.home.occ.filter(o=>o!==d);d.home=nova;nova.occ.push(d)}
   if(e.n.separacoes==1){caption('TRAIÇÃO REVELADA','#f72585');addKey(d,'Traiu e foi descoberto(a)','#f72585')}
   log(`${p2.name} descobriu que ${d.name} traía com ${s.x.name}. O casal acabou.`)}
  else if(s.tipo=='divida'&&quem===s.alvo){s.ok=true;s.alvo.luto=Math.max(s.alvo.luto,.3);mem(s.alvo,`Descobriu que ${d.first} escondia uma dívida.`);if(rnd()<.25&&d.par===s.alvo){d.par=null;s.alvo.par=null;e.n.separacoes++;log(`${s.alvo.name} largou ${d.name} por causa de uma dívida escondida.`)}}
  else if((s.tipo=='crime'||s.tipo=='propina')&&(quem.work&&quem.work.type=='delegacia'&&quem!==d||rnd()<.04)){s.ok=true;const dias=ri(5,30);d.preso=S.t+dias*1440;d.inside=true;d.at=api.lugar('delegacia');d.path=[];d.goal='cadeia';e.n.presos++;
   if(s.tipo=='propina'&&d.work){d.work.occ=d.work.occ.filter(o=>o!==d);d.work=null;d.job='desempregado(a)';e.n.demitidos++}
   mem(d,`Foi preso(a) depois que a verdade veio à tona (${dias} dias).`);log(`${d.name} foi preso(a): ${s.txt}.`);if(e.n.presos==1)caption('PRESO PELA VERDADE','#f72585')}
  else if(s.tipo=='chefe'&&quem.work===d.work&&quem.hab>d.hab&&rnd()<.4){s.ok=true;if(d.work){d.work.occ=d.work.occ.filter(o=>o!==d);d.work=null;d.job='desempregado(a)'}e.n.demitidos++;mem(d,'Foi demitido(a) depois de falar o que pensava do chefe.');log(`${d.name} foi demitido(a) por falar a verdade sobre o chefe.`)}
  else if(s.tipo=='amor'&&quem===s.alvo){s.ok=true;const x=s.alvo;
   if(!x.par&&!d.par&&rnd()<.35+(100-Math.abs(x.soc-d.soc))/250){d.par=x;x.par=d;d.amores++;x.amores++;e.n.casais++;mem(x,`${d.first} se declarou. Agora estão juntos.`);mem(d,`Se declarou pra ${x.first}, e deu certo!`);log(`${d.name} se declarou pra ${x.name}, e agora estão juntos.`);if(e.n.casais==1){caption('DECLARAÇÃO DE AMOR','#ff8fab');addKey(d,'Se declarou','#ff8fab')}}
   else{mem(x,`${d.first} se declarou, mas não rolou.`);mem(d,`Se declarou pra ${x.first} e levou um fora.`);d.luto=Math.max(d.luto,.2)}}
  else if(s.tipo=='prefeito'&&!s.ok){s.ok=true;const G=S.gov;if(G){const dv=d.estilo=='honesto'?6:-8;G.ap=clamp(G.ap+dv,0,100);log(`Sem conseguir mentir, o(a) prefeito(a) ${d.name}: "${s.txt}". Aprovação ${dv>0?'subiu':'caiu'}.`);caption(dv>0?'PREFEITO SINCERO':'PREFEITO SE ENTREGOU','#f72585')}}
  else if(s.tipo=='vampiro'&&quem.vp&&!quem.vamp){quem.vp.k=true;quem.vp.b=1;quem.vp.sus=d.id;if(!s.log){s.log=true;log(`${d.name} não conseguiu esconder que é vampiro.`);caption('O VAMPIRO CONFESSOU','#b15cff')}}},
 conversa(a,b,e){if(!ativo(e)||a.zumbi||b.zumbi)return;if(!a.sabe)a.sabe=new Set();if(!b.sabe)b.sabe=new Set();const L=e.cfg.boca;
  {const am=e.segs.find(s=>s.dono===a&&s.tipo=='amor'&&s.alvo===b&&!s.ok);if(am&&rnd()<.5*L){this.contar(a,b,am,e);return}}
  // opinião sincera sobre a pessoa na frente
  if(rnd()<.06*L){const am=a.am[b.id]||0,gosta=am>=4||(Math.abs(a.soc-b.soc)<25&&Math.abs(a.fe-b.fe)<30);
   if(gosta){a.am[b.id]=am+3;b.am[a.id]=(b.am[a.id]||0)+3;if(am+3>=6&&am<6)e.n.amizades++;mem(b,`${a.first} disse, com toda sinceridade, que gosta muito dele(a).`)}
   else if(a.agr>45||rnd()<.3){a.am[b.id]=0;b.am[a.id]=0;e.n.brigas++;mem(b,`${a.first} disse na cara que não suporta ele(a).`);mem(a,`Falou pra ${b.first} que não suporta ele(a).`);if(a.agr>75&&b.agr>70&&rnd()<.3)log(`${a.name} e ${b.name} brigaram feio depois de umas verdades.`)}}
  // segredos e fofoca
  const meus=e.segs.filter(s=>s.dono===a&&!b.sabe.has(s.id));if(meus.length&&rnd()<(.18+a.soc/400)*L)this.contar(a,b,pick(meus),e);
  else if(a.sabe.size>1&&rnd()<(.1+a.soc/300)*L){const ids=[...a.sabe].filter(i=>!b.sabe.has(i));if(ids.length){const s=e.segs[pick(ids)];if(s.dono!==b)this.contar(a,b,s,e)}}},
 querer(p,e){if(!ativo(e)||!p.sabe)return;const h=hh();const meus=e.segs.filter(s=>s.dono===p&&!s.dito).length;if(meus>=2&&p.medo>55&&p.soc<50&&h>=17&&h<22)return'home'},
 hora(n,e){if(!e.fim&&S.t>=e.ate){e.fim=true;caption('AS MENTIRAS VOLTARAM','#f72585');log(`Acabou o período da verdade. ${e.n.ditas} segredos confessados, ${e.n.separacoes} casais desfeitos, ${e.n.casais} casais novos, ${e.n.presos} presos, ${e.n.demitidos} demitidos.`)}},
 crise(e){if(!ativo(e))return;const al=S.people.filter(p=>p.alive).length||1;return{tipo:'verdade',g:clamp((e.n.brigas+e.n.presos*3)/al)}},
 cor(p){const e=S.evs.find(x=>x.id=='verdade');if(!e||!p.sabe)return;if(e.segs.some(s=>s.dono===p&&s.ok))return 0xf72585;if(p.revelou)return 0xffb703;if(e.segs.some(s=>s.dono===p))return 0x9fb3d9},
 humor(p){return p.revelou?-8:0},
 pensa(p,e){if(!p.sabe)return;if(!ativo(e))return;const meus=e.segs.filter(s=>s.dono===p&&!s.dito).length;
  if(p.luto>.5)return'Eu preferia não ter sabido.';if(p.revelou)return vr(p,['Falei demais… não consegui segurar.','Pelo menos agora não tenho mais nada a esconder.','Por que eu fui abrir a boca?']);
  if(meus)return vr(p,['Se alguém me perguntar, eu tô perdido(a).','Melhor nem conversar com ninguém hoje.','Não consigo mentir! Que agonia.']);
  return vr(p,['Até que é bom todo mundo sendo sincero.','Cada coisa que eu ouvi hoje…','A cidade inteira tá falando a verdade.'])},
 stats(e){return[['acaba em',ativo(e)?dur(e.ate-S.t):'acabou',ativo(e)&&e.ate-S.t<1440],['segredos confessados',`${e.n.ditas} de ${e.total}`],['casais desfeitos',e.n.separacoes,e.n.separacoes>0],['casais novos',e.n.casais],['presos',e.n.presos],['demitidos',e.n.demitidos],['brigas',e.n.brigas]]}
}});
