/* CARTUCHO: Meteoro com 10 anos de aviso — formato completo de vídeo (aviso longo + cidade gêmea).
   Pergunta do vídeo: "Quantos sobrevivem com 10 anos de aviso?"
   Ingredientes: crença que cai com o tempo (viés de normalidade), falso profeta, alarme falso, um pedaço que cai antes,
   abrigos de quintal, bunker particular (mercado de vagas), bunker público pago com imposto prometido na eleição,
   lista de prioridade, gastança do fim do mundo, festa na praça, inverno de impacto e protagonistas com herdeiros.
   Cidade gêmea: controle=1 roda a mesma cidade sem aviso (o meteoro cai do mesmo jeito).

   Fatos reais pra calibrar e narrar (aproximados):
   - Chelyabinsk, Rússia, 2013: meteoro explodiu no céu, ~1.500 feridos, quase todos por vidro de janela.
   - Apophis, 2004: chegou a ~2,7% de chance de bater na Terra em 2029; dias depois, novas medidas zeraram o risco.
   - Suíça: abrigos antiaéreos com vaga pra praticamente toda a população desde a Guerra Fria.
   - EUA, anos 1960: o governo incentivou cada família a ter seu abrigo; pouquíssimas construíram.
   - Viés de normalidade: diante de um aviso distante, a maioria age como se nada fosse mudar.
   Sobrevivência por lugar (hipótese do modelo, ajuste nos params): bunker público 98%, particular 95%,
   abrigo de quintal 25–70% (pior perto do centro), dentro de casa 3%, na rua 2%. */
SIM.registrar('meteoro_aviso',api=>{const{S,rnd,ri,pick,clamp,mem,log,kill,caption,marco,addKey,dur,data,fmtR,GOV,VIS,W,H,lugar,night}=api;
const ANO=525600,DIA=1440;
return{
 nome:'Meteoro com 10 anos de aviso',tinta:'#ff8c42',manchete:'sobreviventes_pct',
 desc:'Todo mundo recebe o aviso: um meteoro cai no centro da cidade daqui a 10 anos, com data marcada. Cada um decide no que acredita, se cava abrigo, compra vaga ou gasta tudo. A prefeitura só constrói o bunker se o prefeito eleito prometer. "Cidade gêmea = 1" roda a mesma cidade sem aviso, pra comparar. Números de sobrevivência por abrigo são hipóteses aproximadas.',
 mundo:{ano0:2026,mandato:4*365},
 params:[{id:'prazo',rot:'Cai daqui a',tipo:'tempo',val:10,un:ANO},
  {id:'controle',rot:'Cidade gêmea, sem aviso (1 = sim)',tipo:'num',val:0,min:0,max:1},
  {id:'pedaco',rot:'Um pedaço cai antes (1 = sim)',tipo:'num',val:1,min:0,max:1},
  {id:'profeta',rot:'Aparece falso profeta (1 = sim)',tipo:'num',val:1,min:0,max:1},
  {id:'alarme',rot:'Alarme falso de uma cientista (1 = sim)',tipo:'num',val:1,min:0,max:1},
  {id:'custo',rot:'Custo da vaga no bunker público (R$)',tipo:'num',val:16000,min:1000,max:100000,step:1000},
  {id:'quintal',rot:'Custo do abrigo de quintal (R$)',tipo:'num',val:38000,min:5000,max:200000,step:1000}],

 /* ---------- estado ---------- */
 inicio(e){const c=e.cfg;e.ctl=c.controle>=.5;
  e.impact=S.t+c.prazo+ri(5,50)*DIA+ri(9*60,17*60)-6*60;e.x=W/2;e.y=H/2;e.r=24;
  e.abr=new Set();e.pub={vagas:0,verba:0,ini:null};e.bp=null;e.desc=0;e.sinal=0;e.pct=[];e.gast=0;e.tomadas=0;e.feridos=0;
  for(const p of S.people)p.ma=null;
  if(e.ctl){log(`Ninguém sabe, mas um meteoro vai cair no centro da cidade em ${data(e.impact,true)}.`);return}
  VIS.clock(true);
  // protagonistas escolhidos pelo perfil (os vídeos seguem 3 a 5 pessoas bem diferentes)
  const ad=S.people.filter(p=>p.alive&&p.age>=28&&p.age<=50&&!p.mayor);
  const ast=ad.reduce((a,b)=>b.hab+b.cet*.5>a.hab+a.cet*.5?b:a);ast.job=ast.sx=='f'?'astrônoma do observatório':'astrônomo do observatório';
  this.M(ast).b=.97;ast.ma.fixo=true;addKey(ast,ast.sx=='f'?'A astrônoma':'O astrônomo','#ff8c42',{segue:true});
  const ric=S.people.filter(p=>p.alive&&p.age>=30&&p.age<=62&&p.hab>50&&!p.mayor&&p!==ast).sort((a,b)=>b.din-a.din)[0];
  if(ric){ric.din=Math.max(ric.din,250000);ric.job=ric.sx=='f'?'dona da maior construtora':'dono da maior construtora';addKey(ric,ric.sx=='f'?'A empresária':'O empresário','#ffd166',{segue:true});
   const w=[...S.works].filter(w=>w.type!='escola'&&w!==S.pref).sort((a,b)=>((b.cx-e.x)**2+(b.cy-e.y)**2)-((a.cx-e.x)**2+(a.cy-e.y)**2))[0];e.bp={dona:ric,vagas:40,vendidas:0,preco:45000,b:w,ini:S.t+ri(20,40)*DIA}}
  const teen=S.people.filter(p=>p.alive&&p.age>=12&&p.age<=15).sort((a,b)=>b.cet-a.cet)[0];
  if(teen){this.M(teen).b=Math.min(teen.ma.b,.2);addKey(teen,teen.sx=='f'?'A adolescente cética':'O adolescente cético','#7bdff2',{segue:true})}
  const al=S.people.filter(p=>p.alive);for(const p of al)this.M(p);
  const pc=this.crenca();e.pct0=pc;
  caption('O METEORO CAI EM '+data(e.impact).slice(-4),'#ff8c42');
  marco(`Dia zero: todo mundo recebe o aviso. O meteoro cai no centro da cidade em ${data(e.impact,true)}. ${pc}% acreditam.`,'#ff8c42');
  marco(`Quem achou foi ${ast.name}, ${ast.age} anos, ${ast.job}.`,'#ff8c42')},

 // estado de cada pessoa (quem nasce depois ganha na hora em que aparece)
 M(p){if(p.ma)return p.ma;const b0=clamp(.6+(p.fe-p.cet)/160+(p.medo-50)/220+(rnd()-.5)*.35);
  return p.ma={b0,b:p.age<3?0:b0,vp:false,lista:false,est:false,festa:false}},
 urg(e){const anos=Math.max(0,(e.impact-S.t)/ANO);return 1/(1+anos/1.2)},
 crer:p=>p.ma&&p.ma.b>.5,
 vivos:()=>S.people.filter(p=>p.alive&&!p.fled&&p.age>=12),
 crenca(){const al=this.vivos();return al.length?Math.round(al.filter(p=>this.crer(p)).length/al.length*100):0},
 temAbrigo(p,e){return p.ma&&(p.ma.vp||e.abr.has(p.home.id))},

 /* ---------- o dia a dia ---------- */
 conversa(a,b,e){if(e.ctl||e.done||!a.ma||!b.ma||b.ma.fixo||b.age<8)return;b.ma.b=clamp(b.ma.b+(a.ma.b-b.ma.b)*.0006*(1.1-b.cet/100))}, // conformidade fraca: cada um conversa várias vezes por dia; se for forte, a cidade inteira vira a casaca junta
 dia(e){if(e.ctl){if(e.done)this.inverno(e);return}
  if(e.done){this.inverno(e);return}
  // crença puxada pra um alvo: longe da data o alvo é baixo (viés de normalidade); boatos mexem no descrédito, sinais reais no 'sinal'
  const u=this.urg(e),al=S.people.filter(p=>p.alive&&!p.fled);e.desc*=.999;
  for(const p of al){const m=this.M(p);if(m.fixo||p.age<8)continue;
   const alvo=clamp(m.b0*(.78+.5*u)*(1-e.desc)+e.sinal);m.b=clamp(m.b+(alvo-m.b)*.003*(1.4-p.cet/100)*(1+3*u))}
  this.fatos(e,u,al);this.obras(e,u);this.decisoes(e,u,al);
  const pc=this.crenca(),last=e.pct[e.pct.length-1];if(last==null||Math.abs(pc-last)>=8){e.pct.push(pc);log(`${pc}% acreditam no meteoro. Faltam ${dur(e.impact-S.t)}.`)}
  e.cmin=Math.min(e.cmin??100,pc)},
 diaRapido(){},

 // acontecimentos que mexem com a crença
 fatos(e,u,al){const c=e.cfg,frac=1-(e.impact-S.t)/c.prazo,ad=al.filter(p=>p.age>=18);
  if(c.profeta&&!e.prof&&frac>.25&&frac<.6&&rnd()<.004){const pr=ad.filter(p=>p.fe>65&&p.cet<40).sort((a,b)=>b.fe-a.fe)[0];
   if(pr){e.prof={p:pr,ate:S.t+365*DIA};addKey(pr,'Falso profeta','#c77dff');for(const p of al)if(p.ma&&!p.ma.fixo)p.ma.b=clamp(p.ma.b+.14*(1-p.cet/100));
    marco(`${pr.name} jura que a conta está errada: o meteoro cai em 12 meses. Corrida ao mercado. ${this.crenca()}% acreditam.`,'#c77dff');caption('FALSO PROFETA','#c77dff')}}
  if(e.prof&&!e.prof.fim&&S.t>=e.prof.ate){e.prof.fim=true;e.desc+=.08;for(const p of al)if(p.ma&&!p.ma.fixo)p.ma.b=clamp(p.ma.b-.16*(.5+p.cet/100));
   marco(`12 meses depois, nada caiu do céu. A cidade ri de ${e.prof.p.first}. ${this.crenca()}% acreditam.`,'#c77dff')}
  if(c.alarme&&!e.alarme&&frac>.38&&frac<.6&&rnd()<.004){e.alarme=true;e.desc+=.12;for(const p of al)if(p.ma&&!p.ma.fixo)p.ma.b=clamp(p.ma.b-.12*(.5+p.cet/100));
   const ast=S.keys.find(k=>k.role.startsWith('A astr')||k.role.startsWith('O astr'));
   marco(`Uma astrônoma famosa da capital refaz a conta: "o meteoro vai passar longe, foi alarme falso". ${ast&&ast.p.alive?ast.p.first+' diz que ela usou a órbita errada, mas ninguém quer ouvir. ':''}${this.crenca()}% acreditam.`,'#9fb3d9');caption('ALARME FALSO?','#9fb3d9')}
  if(c.pedaco&&!e.pedaco&&e.impact-S.t<c.prazo*.27){e.pedaco=true;e.sinal=.35;e.desc=0;
   const fer=[];for(let i=0;i<7;i++){const p=pick(al);if(p&&p.alive){p.saude=Math.max(5,p.saude-ri(10,25));mem(p,'Ferido(a) por vidro quebrado quando o pedaço do meteoro caiu.');fer.push(p)}}e.feridos+=fer.length;
   for(const p of al)if(p.ma&&!p.ma.fixo&&rnd()<.9)p.ma.b=Math.max(p.ma.b,.75+rnd()*.25);
   VIS.burst(W+6,H/2,0xff5a36,6,2500);caption('O CÉU AVISOU','#ff5a36');
   if(e.bp)e.bp.preco=Math.round(e.bp.preco*1.8);
   marco(`Um pedaço do meteoro cai num pasto a 3 km do centro. Cratera de 20 m, ${fer.length} feridos por vidro quebrado. ${this.crenca()}% voltam a acreditar.`,'#ff5a36')}},

 // dinheiro vira concreto: bunker público (imposto) e bunker particular (mercado)
 obras(e,u){const G=S.gov,m=G&&G.mayor&&G.mayor.alive?G.mayor:null;
  const promessa=m&&m.ma?m.ma.prom||0:0,crençaPref=m?this.M(m).b:0;
  let tx=Math.max(promessa,crençaPref>.75?.02:crençaPref>.55?.01:0);if(u>.5&&crençaPref>.5)tx=Math.max(tx,.05);e.tx=tx;
  const pib=S.hist.length?S.hist[S.hist.length-1].pib:0;
  if(tx>0){e.pub.verba+=pib*tx;if(G)G.ap=clamp(G.ap-tx*.8,0,100);
   const nv=Math.floor(e.pub.verba/e.cfg.custo);if(nv>e.pub.vagas){if(!e.pub.ini){e.pub.ini=S.t;marco(`${m?'O(a) prefeito(a) '+m.first:'A prefeitura'} começa o bunker público embaixo da prefeitura: ${fmtR(e.cfg.custo)} por vaga.`,'#4cc9f0');caption('BUNKER PÚBLICO','#4cc9f0')}
    const marcos=[100,200,400,600,800];for(const k of marcos)if(e.pub.vagas<k&&nv>=k)marco(`O bunker público chega a ${k} vagas.`,'#4cc9f0');e.pub.vagas=nv}}
  const bp=e.bp;if(bp&&S.t>=bp.ini&&!bp.aberto&&bp.dona.alive){bp.aberto=true;marco(`${bp.dona.name} enxerga um negócio: começa um bunker particular na beira da cidade. Vaga a ${fmtR(bp.preco)} por pessoa.`,'#ffd166')}},

 decisoes(e,u,al){const ad=al.filter(p=>p.age>=18),bp=e.bp;
  for(const p of ad){const m=p.ma;if(!m)continue;
   // abrigo de quintal (só casa, não prédio)
   if(m.b>.6&&p.home.type=='casa'&&!e.abr.has(p.home.id)&&p.din>=e.cfg.quintal&&rnd()<.0001*(1+6*u)*(m.b-.5)*2){p.din-=e.cfg.quintal;e.abr.add(p.home.id);mem(p,`Pagou ${fmtR(e.cfg.quintal)} e cavou um abrigo no quintal.`);
    if(e.abr.size==1){addKey(p,'Primeiro abrigo','#06d6a0');marco(`${p.name} paga ${fmtR(e.cfg.quintal)} e cava o primeiro abrigo da cidade, no quintal.`,'#06d6a0')}}
   // vaga no bunker particular
   if(bp&&bp.aberto&&!m.vp&&bp.vendidas<bp.vagas&&m.b>.65&&p.din>=bp.preco&&!e.abr.has(p.home.id)&&rnd()<.003*(1+4*u)){p.din-=bp.preco;bp.dona.din+=bp.preco;m.vp=true;bp.vendidas++;mem(p,`Comprou uma vaga no bunker de ${bp.dona.first} por ${fmtR(bp.preco)}.`);
    if(bp.vendidas==1)marco(`${p.name} compra a primeira vaga do bunker particular.`,'#ffd166');bp.preco=Math.round(bp.preco*1.03)}
   // estoque de comida
   if(!m.est&&m.b>.6&&u>.3&&rnd()<.004){m.est=true;p.din-=3000}
   // gastar tudo: "pagar com o quê? o mundo acaba"
   if(!m.gast&&m.b>.75&&u>.35&&p.cet<45&&p.agr>50&&rnd()<.0004*u){m.gast=true;e.gast++;p.din=-ri(10000,40000);mem(p,'Pegou empréstimo e gastou tudo em viagem e festa. O mundo vai acabar mesmo.');
    if(e.gast==1){addKey(p,'Gastou tudo','#ff7b54');marco(`${p.name} pega dinheiro no banco e gasta tudo em viagem e festa. Pagar com o quê? O mundo acaba.`,'#ff7b54')}}
   if(!m.festa&&m.b<.3&&p.soc>60&&e.impact-S.t<30*DIA)m.festa=true}
  if(bp&&bp.dona.ma)bp.dona.ma.vp=true;
  // a lista do bunker público, 3 meses antes
  if(!e.lista&&e.impact-S.t<90*DIA){e.lista=true;const sem=S.people.filter(p=>p.alive&&!p.fled&&!this.temAbrigo(p,e));
   const pri=p=>p.age<12?0:(p.sx=='f'&&S.people.some(o=>o.alive&&o.mae===p&&o.age<12))?1:p.age>=65?2:3;
   const ord=sem.map(p=>({p,k:pri(p)*10+rnd()*10})).sort((a,b)=>a.k-b.k);ord.slice(0,e.pub.vagas).forEach(o=>o.p.ma&&(o.p.ma.lista=true));
   const fora=Math.max(0,sem.length-e.pub.vagas);e.fora=fora;
   marco(`Sai a lista do bunker público: ${e.pub.vagas} vagas para ${sem.length} pessoas sem abrigo. Primeiro crianças, mães e idosos; o resto, sorteio. ${fora} ficam de fora.`,'#4cc9f0');caption(`${fora} FORA DA LISTA`,'#4cc9f0');
   for(const k of S.keys)if(k.p.alive&&k.p.ma&&!k.p.ma.lista&&!this.temAbrigo(k.p,e))mem(k.p,'Ficou fora da lista do bunker público.')}
  if(e.lista)for(const p of ad)if(p.ma&&!p.ma.lista&&!this.temAbrigo(p,e)&&p.agr>72&&p.ma.b>.6&&rnd()<.01){const v=ad.find(o=>o.ma&&o.ma.lista&&o.agr<45&&rnd()<.05);if(v){v.ma.lista=false;p.ma.lista=true;e.tomadas++;mem(v,`${p.first} ameaçou e tomou minha vaga no bunker.`);mem(p,`Ameaçou ${v.first} e ficou com a vaga dele(a) no bunker.`)}}},

 /* ---------- os últimos dias, a pé ---------- */
 rapidoAte:e=>e.done?null:e.impact-3*DIA,
 onde(p,e){const m=p.ma;if(!m||e.ctl)return'casa';
  if(m.vp&&m.b>.25)return'particular';if(m.lista&&m.b>.25)return'publico';if(e.abr.has(p.home.id)&&m.b>.2)return'quintal';
  if(m.festa)return'festa';if(m.b>.6)return'fila';return'casa'},
 querer(p,e){if(e.done||e.ctl||e.impact-S.t>36*60)return;const o=this.onde(p,e);
  return{particular:'bunkerP',publico:'bunkerPub',fila:'bunkerPub',quintal:'home',casa:'home',festa:night()||e.impact-S.t<6*60?'plaza':'home'}[o]},
 destino(p,g,e){if(g=='bunkerP')return e.bp?e.bp.b.door:p.home.door;if(g=='bunkerPub')return lugar('prefeitura').door},
 chegou(p,g,e){if(g=='bunkerP'||g=='bunkerPub'){p.inside=true;p.at=g=='bunkerP'&&e.bp?e.bp.b:lugar('prefeitura');return true}},
 passo(e){if(!e.done&&S.t>=e.impact)this.impacto(e)},

 impacto(e){e.done=true;const al=S.people.filter(p=>p.alive&&!p.fled),L={};
  const pub=[],fila=[];for(const p of al){const o=this.onde(p,e);p._onde=o;if(o=='publico')pub.push(p);if(o=='fila')fila.push(p)}
  let livres=Math.max(0,e.pub.vagas-pub.length);e.naoApareceram=al.filter(p=>p.ma&&p.ma.lista&&p._onde!='publico').length;e.entraramDaFila=0;
  for(const p of fila){if(livres>0){p._onde='publico';livres--;e.entraramDaFila++}else p._onde='rua'}
  const chance={publico:.98,particular:.95,casa:.03,rua:.02,festa:.02};
  for(const p of al){const o=p._onde,l=L[o]||(L[o]={total:0,salvos:0});l.total++;
   let ch=chance[o];if(o=='quintal'){const d=Math.sqrt((p.home.cx-e.x)**2+(p.home.cy-e.y)**2);ch=.15+.45*clamp(d/35)}
   if(rnd()<ch){l.salvos++;mem(p,{publico:'Sobreviveu no bunker público.',particular:'Sobreviveu no bunker particular.',quintal:'Sobreviveu no abrigo do quintal.'}[o]||'Sobreviveu ao impacto, por pouco.')}
   else{const cr=p.ma&&p.ma.b>.5;p._cria=cr;kill(p,o=='quintal'?'Morreu no abrigo do quintal: perto do centro, não aguentou.':`Morreu no impacto do meteoro${o=='festa'?', na festa da praça':o=='rua'?', na fila do bunker':''}.`);
    (e.mortosQ||(e.mortosQ=[])).push({cr,velho:p.age>=65,o})}}
  e.L=L;e.mortosImpacto=(e.mortosQ||[]).length;e.antes=al.length;
  VIS.impact(e);caption('IMPACTO','#ff5a36');
  const sv=al.length-e.mortosImpacto;marco(`${data(e.impact,true)}: o meteoro cai. Sobrevivem ${sv} de ${al.length}.`,'#ff5a36')},
 inverno(e){if(!e.done||e.fim)return;const dd=(S.t-e.impact)/DIA;
  if(dd<45){for(const p of S.people)if(p.alive&&!p.fled&&!(p.ma&&p.ma.est)&&rnd()<.0025){kill(p,'Morreu no frio e na fome depois do impacto: a poeira tapou o sol.');e.inv=(e.inv||0)+1}}
  else{e.fim=true;e.res=this.resumo(e);marco(`A poeira baixa. No fim, sobraram ${e.res.sobreviventes} de ${e.antes}: ${e.res.sobreviventes_pct}%.`,'#ff8c42')}},

 /* ---------- o que aparece na tela ---------- */
 crise(e){if(e.done)return;if(e.ctl)return;return{tipo:'meteoro',g:clamp(this.urg(e)*.55)}},
 plataforma(c,e){if(e.done||e.ctl)return;const b=this.M(c).b;c.ma.prom=b>.7?.03:b>.45?.01:0;return b>.7?'bunker para todos, imposto de 3%':b>.45?'obra sem pressa, imposto de 1%':'nada de imposto do meteoro'},
 voto(v,c,e){if(e.done||e.ctl||!v.ma||!c.ma)return;return 24*(1-Math.abs(v.ma.b-c.ma.b)*2)-(v.din<5000?(c.ma.prom||0)*400:0)},
 legenda(e){if(e.done)return'depois do impacto';const m=S.gov&&S.gov.mayor;return`${e.ctl?'ninguém sabe · ':''}impacto: ${data(e.impact,true)} · faltam ${dur(e.impact-S.t)}${m?` · prefeito(a) ${m.first}`:''}`},
 barra(e){const al=S.people.filter(p=>p.alive&&!p.fled);if(e.done)return[['moradores',al.length],['mortos no impacto',e.mortosImpacto],['depois, de fome e frio',e.inv||0],['sobreviveram',(e.res?e.res.sobreviventes_pct:Math.round(al.length/e.antes*100))+'%']];
  if(e.ctl)return[['moradores',al.length],['sabem do meteoro',0],['faltam',dur(e.impact-S.t)]];
  return[['moradores',al.length],['acreditam',this.crenca()+'%'],['casas com abrigo',e.abr.size],['bunker público',e.pub.vagas+' vagas'],['vaga particular',e.bp?fmtR(e.bp.preco):'-']]},
 stats(e){if(e.done){const r=e.res||this.resumo(e);return[['sobreviveram',r.sobreviventes_pct+'%',1],['mortos no impacto',e.mortosImpacto],['bunker público',`${r.publico_salvos} de ${r.publico_total}`],['abrigos de quintal',`${r.quintal_salvos} de ${r.quintal_total}`],['na rua ou em casa',`${r.fora_salvos} de ${r.fora_total}`]]}
  if(e.ctl)return[['cai em',dur(e.impact-S.t),1],['avisados',0]];
  return[['cai em',dur(e.impact-S.t),e.impact-S.t<ANO],['acreditam',this.crenca()+'%'],['casas com abrigo',e.abr.size],['vagas no bunker público',e.pub.vagas],['vagas particulares vendidas',e.bp?`${e.bp.vendidas} de ${e.bp.vagas}`:'-'],['imposto do bunker',Math.round((e.tx||0)*100)+'%']]},
 serie(e){if(e.done||e.ctl)return;return{'acreditam (%)':this.crenca(),'casas com abrigo':e.abr.size,'vagas no bunker público':e.pub.vagas}},
 resumo(e){if(e.fim&&e.res)return e.res; // resultado congelado quando a poeira baixa (quem nasce depois não conta)
  const L=e.L||{},g=k=>L[k]||{total:0,salvos:0},vivos=S.people.filter(p=>p.alive&&!p.fled).length,M=e.mortosQ||[];
  const fora=['casa','rua','festa'].reduce((a,k)=>({total:a.total+g(k).total,salvos:a.salvos+g(k).salvos}),{total:0,salvos:0});
  if(!e.done)return{acreditam_pct:this.crenca(),casas_com_abrigo:e.abr.size,vagas_publicas:e.pub.vagas};
  return{sobreviventes_pct:Math.round(vivos/e.antes*1000)/10,sobreviventes:vivos,mortos_impacto:e.mortosImpacto,mortos_inverno:e.inv||0,
   mortos_que_acreditavam:M.filter(x=>x.cr).length,mortos_que_nao_acreditavam:M.filter(x=>!x.cr).length,mortos_65_mais:M.filter(x=>x.velho).length,
   publico_total:g('publico').total,publico_salvos:g('publico').salvos,particular_total:g('particular').total,particular_salvos:g('particular').salvos,
   quintal_total:g('quintal').total,quintal_salvos:g('quintal').salvos,fora_total:fora.total,fora_salvos:fora.salvos,
   crenca_inicial:e.pct0??0,crenca_minima:e.ctl?0:(e.cmin??0),crenca_final:e.ctl?0:(e.pct[e.pct.length-1]??0),casas_com_abrigo:e.abr.size,vagas_publicas:e.pub.vagas,
   ano_inicio_bunker:e.pub.ini?Math.floor((e.pub.ini-e.t0)/ANO)+1:0,gastaram_tudo:e.gast,vagas_tomadas:e.tomadas,lista_nao_apareceu:e.naoApareceram||0,entraram_da_fila:e.entraramDaFila||0}},
 cor(p,e){if(!p.ma)return;if(p.ma.vp)return 0xffd166;if(e&&e.abr&&e.abr.has(p.home.id))return 0x06d6a0;if(p.ma.lista)return 0x4cc9f0;return p.ma.b>.5?0xff8c42:0x9fb3d9},
 humor(p,e){return p.ma&&!e.done&&!e.ctl&&p.ma.b>.6?-(4+14*this.urg(e)):0},
 status(p,e){if(e.done||!p.ma||e.ctl)return;if(p.goal=='bunkerP')return'Indo pro bunker particular';if(p.goal=='bunkerPub')return p.ma.lista?'Indo pro bunker público':'Na fila do bunker, sem vaga'},
 pensa(p,e){if(e.done||e.ctl||!p.ma)return;const m=p.ma,f=dur(e.impact-S.t);
  if(m.fixo)return`A conta está certa. Faltam ${f}.`;
  if(e.impact-S.t<36*60){if(m.festa)return'Se é o fim, que seja dançando!';if(m.vp)return'Ainda bem que eu paguei a vaga.';if(m.lista)return'Tô na lista. Vou pro bunker.';if(m.b>.6)return'Não tô na lista… vou tentar a fila.';return'Isso é bobagem. Amanhã é um dia normal.'}
  if(m.gast)return'Pagar com o quê? O mundo acaba.';
  if(m.b>.75)return e.abr.has(p.home.id)?'Pelo menos a gente tem o abrigo.':`Faltam ${f}. Preciso de um abrigo.`;
  if(m.b>.5)return'E se for verdade? Melhor guardar um dinheiro.';
  if(m.b>.3)return`Daqui a ${f}? Tenho boleto vencendo amanhã.`;
  return'Meteoro? Já disseram isso antes.'},
 pino(e){if(e.done||e.ctl)return;const pz=lugar('praca');return{x:pz.ix+3,y:pz.iy+1.2,h:4.5,txt:dur(e.impact-S.t)}},
 visual(e,now){VIS.meteor(e,now)},
 remover(){VIS.limparMeteoro()}
}});
