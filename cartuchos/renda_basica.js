/* CARTUCHO: Renda básica por 10 anos — formato "regra nova por anos, com cidade gêmea".
   Pergunta do vídeo: "Dei R$ 600 por mês pra cada adulto de uma cidade, por 10 anos. Eles pararam de trabalhar?"
   Manchete: % dos adultos de 18 a 64 trabalhando no fim, ao lado da cidade gêmea (a mesma cidade, sem a renda).
   Ingredientes: quem largou o emprego e quem voltou a estudar, negócios próprios que abrem e quebram,
   imposto sobre salário que paga a conta, quem mais paga e vai embora, eleições que podem aumentar ou acabar
   com a renda, boato x realidade ("ninguém mais quer trabalhar"), dívidas e crimes, protagonistas com herdeiros.
   Cidade gêmea: controle=1 roda a mesma cidade, com o mesmo mercado de trabalho, sem a renda e sem o imposto.

   Fatos reais pra calibrar e narrar (aproximados):
   - Finlândia, 2017–2018: 2.000 desempregados receberam €560 por mês, sem condição. No 2º ano trabalharam
     uns 6 dias a mais que o grupo de controle e relataram menos estresse e mais confiança (Kela, relatório final, 2020).
   - Stockton (EUA), 2019–2021: 125 pessoas, US$ 500 por mês por 2 anos. O emprego em tempo integral foi de
     28% para 40%; no grupo de controle, de 32% para 37% (SEED, 2021).
   - Alasca, desde 1982: dividendo do petróleo de US$ 1.000 a 2.000 por pessoa por ano. Não reduziu o emprego;
     o trabalho em meio período subiu uns 17% (Jones e Marinescu, 2022).
   - Quênia (GiveDirectly), desde 2018: renda básica por 12 anos em vilas inteiras. Ninguém passou a trabalhar
     menos; mais gente trocou o emprego por negócio próprio (Banerjee e outros, 2023). Os preços locais quase
     não subiram (Egger e outros, 2022).
   - Maricá (RJ): renda básica de cidadania paga em moeda local (mumbuca), de R$ 130 a 200 por pessoa por mês.
   Hipóteses do modelo (sem dado firme, ajuste nos params): a chance de largar o emprego, quem paga muito imposto
   mudar de cidade, e o boato que faz cada caso de "largou o emprego" parecer muito mais comum do que é. */
SIM.registrar('renda_basica',api=>{const{S,rnd,ri,pick,clamp,mem,log,caption,marco,addKey,data,fmtR,feliz,salario}=api;
const ANO=525600,DIA=1440,MES=30;
const trab=p=>!!(p.work&&(p.work.type!='escola'||p.job=='professor(a)')); // tem trabalho (professor trabalha na escola)
const NEG=['loja','restaurante','padaria','oficina','mercado'];
const pct=(a,b)=>b?Math.round(a/b*1000)/10:0,pc=v=>String(v).replace('.',',')+'%'; // na tela, vírgula decimal
const M_=(t,c)=>marco(t.replace(/(\d)\.(\d+%)/g,'$1,$2'),c); // marco com vírgula decimal
return{
 nome:'Renda básica por 10 anos',tinta:'#06d6a0',manchete:'trabalhando_pct',
 desc:'Cada adulto da cidade recebe um valor por mês, sem condição, por 10 anos. Quem paga é um imposto sobre os salários. Cada um decide se continua no emprego, larga, volta a estudar ou abre um negócio, e nas eleições os candidatos prometem aumentar ou acabar com a renda. "Cidade gêmea = 1" roda a mesma cidade sem a renda, pra comparar. Calibrado de forma aproximada com Finlândia, Stockton, Alasca e Quênia; a vontade de largar o emprego é hipótese.',
 mundo:{ano0:2026,mandato:4*365},
 params:[{id:'valor',rot:'Renda por adulto, por mês (R$)',tipo:'num',val:600,min:0,max:5000,step:50},
  {id:'duracao',rot:'Dura',tipo:'tempo',val:10,un:ANO},
  {id:'controle',rot:'Cidade gêmea, sem a renda (1 = sim)',tipo:'num',val:0,min:0,max:1},
  {id:'largar',rot:'Vontade de largar o emprego (1 = normal)',tipo:'num',val:1,min:0,max:10,step:.5},
  {id:'eleicao',rot:'Candidatos prometem mudar a renda (1 = sim)',tipo:'num',val:1,min:0,max:1}],

 /* ---------- estado ---------- */
 inicio(e){const c=e.cfg;e.ctl=c.controle>=.5;e.ativa=!e.ctl;e.valor=c.valor;e.fimT=S.t+c.duracao;e.tx=0;e.mes=0;e.anos=0;e.boato=0;
  e.n={largou:0,estudou:0,negocio:0,faliu:0,foram:0,demitidos:0,contratados:0};e.cr0=this.crimes();e.pref=S.gov&&S.gov.mayor;
  for(const p of S.people)p.rb=null;
  for(const p of S.people)if(p.alive)this.R(p);
  e.trab0=this.trabPct();
  // protagonistas escolhidos pelo perfil (iguais nas duas cidades, pra comparar a mesma pessoa com e sem a renda)
  const ad=S.people.filter(p=>p.alive&&!p.mayor&&p.age>=18&&p.age<65),menor=(l,f)=>l.reduce((a,b)=>f(b)<f(a)?b:a,l[0]);
  const maes=ad.filter(p=>p.sx=='f'&&p.age<=40&&!p.par&&S.people.some(o=>o.alive&&o.mae===p&&o.age<12));
  const mae=menor(maes.length?maes:ad.filter(p=>p.sx=='f'&&p.age<=40),p=>p.din);if(mae)addKey(mae,'A mãe solo','#ff8fab',{segue:true});
  const ric=menor(ad.filter(p=>p!==mae&&trab(p)),p=>-salario(p));if(ric)addKey(ric,ric.sx=='f'?'A que mais paga imposto':'O que mais paga imposto','#ffd166',{segue:true});
  const eco=menor(ad.filter(p=>p.age>=30&&trab(p)&&p.work.type!='escola'&&p!==ric&&p!==mae),p=>-(p.hab+p.cet));
  if(eco){eco.job=eco.sx=='f'?'economista':'economista';eco.rb.fixo=true;eco.rb.op=.12;eco.rb.ach=.4;addKey(eco,eco.sx=='f'?'A economista cética':'O economista cético','#9fb3d9',{segue:true})}
  const jov=menor(ad.filter(p=>p.age<=24&&p!==mae),p=>(trab(p)?100:0)+p.hab);if(jov)addKey(jov,jov.sx=='f'?'A jovem':'O jovem','#7bdff2',{segue:true});
  const na=S.people.filter(p=>p.alive&&p.age>=18).length;
  if(e.ctl){log(`Cidade gêmea: a mesma cidade, sem renda básica. ${e.trab0}% dos adultos trabalham.`);return}
  M_(`Dia zero. Cada um dos ${na} adultos vai receber ${fmtR(e.valor)} por mês, sem condição, por ${Math.round(c.duracao/ANO)} anos. Quem paga é um imposto sobre os salários. Hoje ${e.trab0}% dos adultos de 18 a 64 trabalham.`,'#06d6a0');
  if(eco)M_(`${eco.name}, ${eco.age} anos, economista: "em dois anos, metade da cidade para de trabalhar".`,'#9fb3d9');
  caption(`${fmtR(e.valor)} POR MÊS PRA TODO MUNDO`,'#06d6a0')},

 // estado de cada pessoa (quem nasce depois ganha na hora em que aparece)
 R(p){if(p.rb)return p.rb;return p.rb={op:clamp(.55+(p.soc-50)/200-(p.cet-50)/250+(p.din<5000?.08:0)+(rnd()-.5)*.3),ach:clamp(.12+(p.cet-50)/250+rnd()*.1),
  liq:0,recebido:0,pagou:0,folga:0,curso:0,neg:false,largou:false}},
 crimes:()=>Object.values(S.crimesTot).reduce((a,b)=>a+b,0),
 ativos:()=>S.people.filter(p=>p.alive&&!p.fled&&p.age>=18&&p.age<65&&!p.mayor),
 trabPct(){const at=this.ativos();return pct(at.filter(trab).length,at.length)},
 achPct(){const ad=S.people.filter(p=>p.alive&&!p.fled&&p.age>=18&&p.rb);return ad.length?Math.round(ad.reduce((s,p)=>s+p.rb.ach,0)/ad.length*100):0},
 paradosPct(){const at=this.ativos();return pct(at.filter(p=>p.rb&&(p.rb.folga>S.t||p.rb.curso)).length,at.length)},
 endPct(){const ad=S.people.filter(p=>p.alive&&!p.fled&&p.age>=18);return pct(ad.filter(p=>p.din<0).length,ad.length)},
 negocios:()=>S.people.filter(p=>p.alive&&!p.fled&&p.rb&&p.rb.neg).length,

 /* ---------- o dia a dia ---------- */
 conversa(a,b,e){if(e.ctl||e.fim||!a.rb||!b.rb||b.rb.fixo||b.age<16)return;
  if(a.rb.folga>S.t)b.rb.ach=clamp(b.rb.ach+.01*(1-b.rb.ach)); // "conheço um que largou o emprego pra viver da renda"
  b.rb.op=clamp(b.rb.op+(a.rb.op-b.rb.op)*.0006)},
 dia(e){if(e.fim)return;
  for(const p of S.people)if(p.alive&&!p.fled)this.R(p);
  this.posse(e);
  const m=Math.floor((S.t-e.t0)/(MES*DIA));if(m>e.mes){e.mes=m;this.mesN(e)}
  if(S.t>=e.fimT-DIA/2)this.fim(e)},

 // o mês: pagamento, imposto, mercado de trabalho, decisões, opinião
 mesN(e){const c=e.cfg,al=S.people.filter(p=>p.alive&&!p.fled),ad=al.filter(p=>p.age>=18),at=ad.filter(p=>p.age<65&&!p.mayor);
  // 1) a renda e o imposto que paga a conta
  if(e.ativa&&e.valor>0){const folha=ad.reduce((s,p)=>s+salario(p)*MES,0);let custo=e.valor*ad.length;
   if(custo>folha*.4){const v=Math.max(50,Math.floor(folha*.4/ad.length/50)*50);if(v<e.valor){M_(`O dinheiro não fecha: com menos gente pagando imposto, a renda cai de ${fmtR(e.valor)} pra ${fmtR(v)}.`,'#ff7b8a');caption('A RENDA DIMINUIU','#ff7b8a');e.valor=v;custo=v*ad.length}}
   e.tx=custo/Math.max(1,folha);
   for(const p of ad){const r=p.rb,t=salario(p)*MES*e.tx;p.din+=e.valor-t;r.recebido+=e.valor;r.pagou+=t;r.liq=e.valor-t}}
  else{e.tx=0;for(const p of ad)p.rb.liq=0}
  // 2) trabalho: demissões e contratações acontecem nas duas cidades; largar, estudar e empreender mudam com a renda
  const k=e.ativa?1+e.valor/1500:1;
  for(const p of at){const r=p.rb;
   if(r.curso){if(S.t>=r.curso){r.curso=0;p.hab=Math.min(100,p.hab+ri(8,20));this.sair(p);mem(p,'Terminou o curso técnico. Agora é procurar um emprego melhor.')}continue}
   if(r.neg){const l=Math.round((p.hab-50)*60+ri(-2500,2500));p.din+=l;
    if(rnd()<.012*(1.3-p.hab/100)){r.neg=false;const dv=ri(5000,20000);p.din-=dv;this.sair(p);e.n.faliu++;mem(p,`O negócio quebrou. Ficou devendo ${fmtR(dv)}.`);
     if(e.n.faliu==1)M_(`${p.name} fecha as portas: o primeiro negócio aberto na cidade quebra e deixa ${fmtR(dv)} de dívida.`,'#ff7b54')}
    continue}
   if(r.folga>S.t)continue;
   if(trab(p)){
    if(rnd()<.006){this.sair(p);e.n.demitidos++;mem(p,'Foi demitido(a).');continue}
    if(e.ativa&&p.age<45&&salario(p)<130&&p.hab<50&&rnd()<.004*c.largar*k){this.sair(p);r.largou=true;r.folga=S.t+ri(2,14)*MES*DIA;e.n.largou++;
     mem(p,'Largou o emprego. Com a renda dá pra respirar uns meses e procurar coisa melhor.');
     if(e.n.largou==1){addKey(p,'Largou o emprego','#ff7b54');e.boato+=.1;for(const o of ad)if(!o.rb.fixo)o.rb.ach=clamp(o.rb.ach+.08);
      M_(`${p.name}, ${p.age} anos, larga o emprego. No dia seguinte, a cidade inteira comenta: "ganhou a renda e parou de trabalhar".`,'#ff7b54');caption(`${p.first.toUpperCase()}: LARGOU O EMPREGO`,'#ff7b54')}
     continue}
    if(e.ativa&&p.age<=30&&p.hab<65&&rnd()<.003*k){this.sair(p);const sc=S.works.filter(w=>w.type=='escola');p.work=pick(sc);if(p.work)p.work.occ.push(p);p.job='estudando (curso técnico)';
     r.curso=S.t+ri(12,24)*MES*DIA;e.n.estudou++;mem(p,'Saiu do emprego pra fazer um curso técnico. A renda paga o ônibus e o lanche.');
     if(e.n.estudou==1){addKey(p,'Voltou a estudar','#4cc9f0');M_(`${p.name}, ${p.age} anos, sai do emprego pra fazer um curso técnico. "Antes eu não podia ficar um mês sem salário."`,'#4cc9f0')}
     continue}
    if(p.age>=23&&p.age<=55&&p.hab>55&&p.cor>50&&p.din>2000&&rnd()<.0008*(e.ativa?1+e.valor/300:1)){const ws=S.works.filter(w=>NEG.includes(w.type));const w=pick(ws);
     if(w){this.sair(p);p.work=w;w.occ.push(p);r.neg=true;p.job=`dono(a) de ${w.type}`;e.n.negocio++;mem(p,`Abriu o próprio negócio: ${w.type}.`);
      if(e.n.negocio==1)M_(`${p.name} ${e.ativa?'junta a renda de uns meses e ':''}abre o primeiro negócio próprio da cidade: ${w.type}.`,'#ffd166');
      if(e.n.negocio==1&&e.ativa)addKey(p,'Abriu um negócio','#ffd166')}}
   }else{ // procurando emprego: com a renda dá pra pagar ônibus, currículo e curso (Stockton, Finlândia)
    if(rnd()<.1*(.5+p.hab/100)*(e.ativa?1.3:1)){const w=this.vaga();if(w){p.work=w;w.occ.push(p);p.job='trabalha: '+w.type;e.n.contratados++;mem(p,`Conseguiu emprego na ${w.type}.`)}}}}
  // 3) quem mais paga imposto pode ir embora
  if(e.ativa)for(const p of ad)if(p.rb.liq<-900&&!p.mayor&&rnd()<.003*(-p.rb.liq/1000)*(1.2-p.soc/100)){p.flee=true;e.n.foram++;mem(p,`Mudou de cidade: pagava ${fmtR(-p.rb.liq)} por mês de imposto.`);
   if(e.n.foram==1)M_(`${p.name} vende a casa e muda de cidade: "pago ${fmtR(-p.rb.liq)} por mês pra sustentar quem não trabalha".`,'#ffd166')}
  // 4) opinião sobre a renda e o que cada um acha que está acontecendo
  const real=(e.n.largou+e.n.estudou)/Math.max(1,at.length);e.boato*=.97; // cada caso vira história: a percepção soma todos os casos desde o começo
  for(const p of ad){const r=p.rb;if(r.fixo)continue;
   const alvo=clamp(real*(2+(p.cet-50)/25)+e.boato+(r.liq<-300?.08:0));r.ach=clamp(r.ach+(alvo-r.ach)*.08);
   const opA=clamp(.5+clamp((r.liq||0)/3000,-.3,.3)+(p.soc-50)/250-(p.cet-50)/300-(r.ach-.1)*.6);r.op=clamp(r.op+(opA-r.op)*.05)}
  // 5) um marco por ano, com os números da cidade
  if(e.mes%12==0){e.anos++;const tp=this.trabPct();
   marco(e.ctl?`Ano ${e.anos}: ${tp}% dos adultos trabalham, ${this.negocios()} negócios próprios, ${this.endPct()}% endividados.`
    :`Ano ${e.anos}: ${tp}% dos adultos trabalham (eram ${e.trab0}%), ${this.negocios()} negócios próprios, ${this.endPct()}% endividados. Na rua, acham que ${this.achPct()}% pararam de trabalhar; pararam ${this.paradosPct()}%.`,'#06d6a0')}},
 sair(p){if(p.work)p.work.occ=p.work.occ.filter(o=>o!==p);p.work=null;p.job='desempregado(a)'},
 vaga(){const ws=S.works.filter(w=>w.type!='escola'&&w.type!='prefeitura');let w=pick(ws);for(let i=0;i<10&&w&&w.occ.filter(o=>o.alive&&!o.fled).length>=w.cap;i++)w=pick(ws);return w},

 // eleições: o candidato promete aumentar, manter, acabar ou trazer de volta; o eleito cumpre
 plataforma(c,e){if(e.ctl||e.fim||!e.cfg.eleicao||!c.rb)return;const o=c.rb.op;
  if(e.ativa){c.rb.prom=o>.68?'aumentar':o<.4?'acabar':'manter';return{aumentar:`aumentar a renda pra ${fmtR(Math.round(e.valor*1.25/50)*50)}`,acabar:'acabar com a renda básica',manter:'manter a renda como está'}[c.rb.prom]}
  c.rb.prom=o>.55?'voltar':'manter';return c.rb.prom=='voltar'?'trazer a renda básica de volta':'deixar como está'},
 voto(v,c,e){if(e.ctl||e.fim||!e.cfg.eleicao||!v.rb||!c.rb)return;return 30*(1-Math.abs(v.rb.op-c.rb.op)*2)},
 posse(e){const m=S.gov&&S.gov.mayor;if(!m||m===e.pref)return;e.pref=m;const pr=m.rb&&m.rb.prom;if(!pr||e.ctl)return;m.rb.prom=null;
  const anos=Math.round((S.t-e.t0)/ANO*10)/10;
  if(pr=='acabar'&&e.ativa){e.ativa=false;e.acabou=S.t;e.tx=0;M_(`${m.name} toma posse e cumpre a promessa: a renda básica acaba depois de ${String(anos).replace('.',',')} anos. ${this.achPct()}% achavam que a cidade tinha parado de trabalhar; tinham parado ${this.paradosPct()}%.`,'#ff7b8a');caption('A RENDA ACABOU','#ff7b8a')}
  else if(pr=='aumentar'&&e.ativa){const v=Math.round(e.valor*1.25/50)*50;M_(`${m.name} toma posse e aumenta a renda de ${fmtR(e.valor)} pra ${fmtR(v)}. O imposto sobe junto.`,'#06d6a0');e.valor=v;caption(`RENDA: ${fmtR(v)}`,'#06d6a0')}
  else if(pr=='voltar'&&!e.ativa&&S.t<e.fimT){e.ativa=true;e.voltou=(e.voltou||0)+1;M_(`${m.name} toma posse e traz a renda básica de volta: ${fmtR(e.valor)} por mês.`,'#06d6a0');caption('A RENDA VOLTOU','#06d6a0')}},

 fim(e){e.res=this.resumo(e);e.fim=true;const r=e.res;
  marco(e.ctl?`Fim dos ${Math.round(e.cfg.duracao/ANO)} anos na cidade sem renda: ${r.trabalhando_pct}% dos adultos trabalham.`
   :`Fim dos ${Math.round(e.cfg.duracao/ANO)} anos. ${r.trabalhando_pct}% dos adultos trabalham (no começo eram ${r.trabalhando_no_inicio_pct}%). ${r.largaram_emprego} largaram o emprego, ${r.voltaram_a_estudar} voltaram a estudar, ${r.negocios_abertos} abriram um negócio.`,'#06d6a0')},

 /* ---------- o que aparece na tela ---------- */
 legenda(e){if(e.fim)return'fim do experimento';const m=S.gov&&S.gov.mayor,ano=Math.min(Math.round(e.cfg.duracao/ANO),Math.floor((S.t-e.t0)/ANO)+1);
  return`${e.ctl?'cidade gêmea, sem renda':e.ativa?`renda de ${fmtR(e.valor)} por mês`:'a renda acabou'} · ano ${ano} de ${Math.round(e.cfg.duracao/ANO)}${m?` · prefeito(a) ${m.first}`:''}`},
 barra(e){if(e.fim){const r=e.res;return[['adultos trabalhando',pc(r.trabalhando_pct)],['negócios abertos',r.negocios_abertos],['endividados',pc(r.endividados_pct)],['crimes em 10 anos',r.crimes]]}
  if(e.ctl)return[['adultos trabalhando',pc(this.trabPct())],['negócios próprios',this.negocios()],['endividados',pc(this.endPct())],['crimes',this.crimes()-e.cr0]];
  return[['adultos trabalhando',pc(this.trabPct())],['renda',e.ativa?fmtR(e.valor):'acabou'],['imposto sobre salário',pc(Math.round(e.tx*100))],['negócios próprios',this.negocios()],['acham que pararam',pc(this.achPct())]]},
 stats(e){const r=e.fim?e.res:null;if(r)return[['trabalhando',pc(r.trabalhando_pct),1],['largaram o emprego',r.largaram_emprego],['voltaram a estudar',r.voltaram_a_estudar],['negócios abertos',`${r.negocios_abertos} (${r.negocios_fechados} quebraram)`],['endividados',pc(r.endividados_pct)],['foram embora pelo imposto',r.foram_embora_pelo_imposto]];
  if(e.ctl)return[['trabalhando',pc(this.trabPct()),1],['negócios próprios',this.negocios()],['endividados',pc(this.endPct())]];
  return[['trabalhando',pc(this.trabPct()),1],['renda por mês',e.ativa?fmtR(e.valor):'acabou'],['imposto sobre salário',pc(Math.round(e.tx*100))],['parados por causa da renda',pc(this.paradosPct())],['acham que pararam',pc(this.achPct())],['negócios próprios',this.negocios()],['foram embora pelo imposto',e.n.foram]]},
 serie(e){if(e.fim)return;const s={'trabalhando (%)':this.trabPct(),'endividados (%)':this.endPct()};if(!e.ctl)s['acham que pararam (%)']=this.achPct();return s},
 resumo(e){if(e.fim&&e.res)return e.res; // congelado no fim dos 10 anos
  const al=S.people.filter(p=>p.alive&&!p.fled),at=this.ativos(),pobres=[...at].sort((a,b)=>a.din-b.din).slice(0,Math.ceil(at.length/5));
  return{trabalhando_pct:this.trabPct(),trabalhando_no_inicio_pct:e.trab0,endividados_pct:this.endPct(),crimes:this.crimes()-e.cr0,
   felicidade:al.length?Math.round(al.reduce((s,p)=>s+feliz(p),0)/al.length)/10:0,
   largaram_emprego:e.n.largou,voltaram_a_estudar:e.n.estudou,negocios_abertos:e.n.negocio,negocios_fechados:e.n.faliu,negocios_no_fim:this.negocios(),
   demitidos:e.n.demitidos,contratados:e.n.contratados,foram_embora_pelo_imposto:e.n.foram,
   parados_pela_renda_pct:e.ctl?0:this.paradosPct(),acham_que_pararam_pct:e.ctl?0:this.achPct(),
   trabalhando_entre_os_20pct_mais_pobres:pct(pobres.filter(trab).length,pobres.length),
   renda_final:e.ativa?e.valor:0,imposto_pct:Math.round(e.tx*100),anos_de_renda:e.ctl?0:Math.round(((e.acabou||Math.min(S.t,e.fimT))-e.t0)/ANO*10)/10,
   eleicoes:S.gov?S.gov.eleicoes:0}},
 cor(p){const r=p.rb;if(!r||p.age<18)return;if(r.neg)return 0xffd166;if(r.curso)return 0x4cc9f0;if(r.folga>S.t)return 0xff7b54;if(trab(p))return 0x06d6a0;return p.age<65?0x9fb3d9:undefined},
 humor(p,e){const r=p.rb;if(!r||p.age<18)return 0;let h=p.din<0?-8:p.din<3000?-3:0; // dívida pesa nas duas cidades
  if(e.ativa&&r.liq)h+=r.liq>0?Math.min(6,r.liq/150):Math.max(-6,r.liq/400);return h},
 status(p,e){const r=p.rb;if(!r||e.fim)return;if(r.curso)return'Fazendo curso técnico';if(r.folga>S.t)return'Largou o emprego, dando um tempo';if(r.neg)return'No próprio negócio'},
 pensa(p,e){const r=p.rb;if(!r||e.fim||p.age<18)return;
  if(r.fixo)return`Escreve o que eu tô dizendo: ${e.ctl?'aqui ninguém precisa de esmola.':'essa conta não fecha.'}`;
  if(r.curso)return'Voltei a estudar. Antes eu não podia ficar um mês sem salário.';
  if(r.folga>S.t)return'Larguei aquele emprego. Vou achar coisa melhor.';
  if(r.neg)return p.din<0?'O negócio tá no vermelho. Mais um mês e fecho.':'Meu negócio, meu horário. Tá dando certo.';
  if(p.din<0)return'Tô devendo até a alma.';
  if(e.ctl)return;
  if(r.liq<-1000)return`Pago ${fmtR(-r.liq)} por mês de imposto pra sustentar os outros.`;
  if(!trab(p)&&p.age<65)return'Procurando emprego. Pelo menos a renda paga a luz.';
  if(r.ach>.35)return'Ninguém mais quer trabalhar nessa cidade.';
  if(r.op>.65)return`Esses ${fmtR(e.valor)} mudaram o mês lá de casa.`}
}});
