/* CARTUCHO: Viajante do tempo com Bitcoin.
   Uma pessoa volta no tempo pra época em que o Bitcoin valia centavos, compra, e a gente vê o que ela faz
   até a data escolhida. A personalidade decide: vender no pânico, gastar, perder a senha, confiar em corretora...
   Se ela morrer, as moedas vão de herança pra família, e o herdeiro (que NÃO sabe do futuro) decide do jeito dele.

   PREÇOS (aproximados, em dólar), pontos marcantes da história do Bitcoin:
   2010: ~US$ 0,05 em julho, quando surgiu a primeira corretora (o famoso pizza day, em maio, foi a ~US$ 0,004)
   2011: pico de ~US$ 30 em junho e queda pra ~US$ 2 em novembro
   2013: ~US$ 230 em abril, pico de ~US$ 1.150 no fim do ano
   2014: quebra da corretora Mt. Gox (fevereiro), ~US$ 320 no fim do ano
   2017: pico de ~US$ 19.500 em dezembro;  2018: ~US$ 3.200 em dezembro
   2020: queda pra ~US$ 4.900 em março (covid), ~US$ 29.000 em dezembro
   2021: ~US$ 64.000 em abril e ~US$ 69.000 em novembro;  2022: quebra da FTX em novembro, ~US$ 15.700
   2024: ~US$ 73.000 em março, ~US$ 106.000 em dezembro
   Dólar em reais: média aproximada de cada ano. Entre os pontos, o preço é interpolado.
   No Claude Code com busca na web, dá pra trocar por uma série diária real. */
SIM.registrar('bitcoin',api=>{const{S,rnd,ri,pick,clamp,mem,log,caption,addKey,fmtR,vr,dur}=api;
const PTS=[['2010-07-17',.05],['2010-11-06',.39],['2011-02-09',1],['2011-06-08',29.6],['2011-11-18',2.05],['2012-08-16',13.5],['2012-12-31',13.5],['2013-04-09',230],['2013-07-05',68],['2013-11-30',1150],['2014-02-25',535],['2014-12-31',320],['2015-01-14',172],['2015-12-31',430],['2016-06-17',750],['2016-12-31',960],['2017-06-12',2950],['2017-12-17',19500],['2018-02-06',6900],['2018-12-15',3200],['2019-06-26',13000],['2019-12-31',7200],['2020-03-12',4900],['2020-12-31',29000],['2021-04-14',64000],['2021-07-20',29800],['2021-11-10',69000],['2022-06-18',17600],['2022-11-21',15700],['2023-12-31',42300],['2024-03-14',73000],['2024-08-05',54000],['2024-12-17',106000],['2024-12-31',93400]].map(([d,v])=>[Date.parse(d+'T12:00:00Z'),Math.log(v)]);
const FX=[[2010,1.76],[2011,1.67],[2012,1.95],[2013,2.16],[2014,2.35],[2015,3.33],[2016,3.49],[2017,3.19],[2018,3.65],[2019,3.94],[2020,5.16],[2021,5.4],[2022,5.16],[2023,5],[2024,5.39],[2025,5.6]];
const DIA=864e5,MESES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const usd=ms=>{if(ms<=PTS[0][0])return Math.exp(PTS[0][1]);for(let i=1;i<PTS.length;i++)if(ms<=PTS[i][0]){const[a,va]=PTS[i-1],[b,vb]=PTS[i];return Math.exp(va+(vb-va)*(ms-a)/(b-a))}return Math.exp(PTS[PTS.length-1][1])};
const fx=ms=>{const y=new Date(ms).getUTCFullYear()+new Date(ms).getUTCMonth()/12;for(let i=1;i<FX.length;i++)if(y<FX[i][0])return FX[i-1][1]+(FX[i][1]-FX[i-1][1])*(y-FX[i-1][0]);return FX[FX.length-1][1]};
const quando=e=>e.ms0+(S.t-e.t0)*60000;
const dataTxt=ms=>{const d=new Date(ms);return`${MESES[d.getUTCMonth()]}/${d.getUTCFullYear()}`};
const usdTxt=v=>'US$ '+(v<1?v.toFixed(2).replace('.',','):v<100?v.toFixed(1).replace('.',','):Math.round(v).toLocaleString('pt-BR'));
const PERFIS=[null,{nome:'medroso',medo:90,cor:20,cet:50,soc:40,hab:60,fe:40,agr:30},{nome:'gastador',medo:40,cor:60,cet:40,soc:92,hab:45,fe:40,agr:60},{nome:'desligado',medo:40,cor:50,cet:30,soc:50,hab:12,fe:50,agr:40},{nome:'paciente',medo:15,cor:80,cet:80,soc:35,hab:85,fe:60,agr:25}];
return{
 nome:'Viajante do tempo com Bitcoin',tinta:'#f7931a',
 desc:'Uma pessoa da cidade volta no tempo pra quando o Bitcoin valia centavos e compra. Os preços são reais e aproximados, de 2010 a 2024. A personalidade decide o resto: segurar, vender no pânico, gastar com luxo, perder a senha, confiar numa corretora que quebra. Se ela morrer, as moedas vão de herança, e o herdeiro não sabe do futuro.',
 params:[
  {id:'ano',rot:'Volta pro ano (2010 a 2023)',tipo:'num',val:2010,min:2010,max:2023},
  {id:'ate',rot:'Acompanhar até o ano (até 2024)',tipo:'num',val:2024,min:2011,max:2024},
  {id:'inv',rot:'Investe no início (R$)',tipo:'num',val:1000,min:10,max:1000000,step:10},
  {id:'perfil',rot:'Perfil: 0 sorteado, 1 medroso, 2 gastador, 3 desligado, 4 paciente',tipo:'num',val:0,min:0,max:4},
  {id:'idade',rot:'Idade do viajante',tipo:'num',val:35,min:18,max:90}],
 inicio(e){const c=e.cfg;e.ms0=Date.parse(`${Math.round(c.ano)}-${c.ano==2010?'07-18':'01-02'}T12:00:00Z`);e.msF=Date.parse(`${Math.round(Math.max(c.ate,c.ano+1))}-12-31T12:00:00Z`);
  const al=S.people.filter(p=>p.alive&&!p.fled&&!p.vamp&&!p.zumbi&&p.age>=18&&!p.mayor);const v=al.reduce((a,b)=>Math.abs(b.age-c.idade)<Math.abs(a.age-c.idade)?b:a);
  const pf=PERFIS[Math.round(c.perfil)];if(pf)for(const k of['medo','cor','cet','soc','hab','fe','agr'])v[k]=clamp(pf[k]+ri(-8,8),0,100);
  v.age=Math.round(c.idade);v.ageF=v.age+.5;v.viajante=true;
  const p0=usd(e.ms0)*fx(e.ms0);e.btc=c.inv/p0;e.btc0=e.btc;e.dono=v;e.gen=1;e.pk=usd(e.ms0);e.vend=0;e.perd=0;e.marcos={};e.panico=false;e.amigos=new Map();e.donos=[v.name];
  v.din-=c.inv;addKey(v,'Viajante do tempo','#f7931a');if(api.seguir)api.seguir(v);
  mem(v,`Acordou em ${dataTxt(e.ms0)}, lembrando do futuro. Comprou ${e.btc.toLocaleString('pt-BR',{maximumFractionDigits:0})} bitcoins com ${fmtR(c.inv)} (${usdTxt(usd(e.ms0))} cada).`);
  caption('DE VOLTA PRA '+new Date(e.ms0).getUTCFullYear(),'#f7931a');log(`${v.name} (${pf?'perfil '+pf.nome:'perfil sorteado'}) voltou pra ${dataTxt(e.ms0)} e comprou ${Math.round(e.btc).toLocaleString('pt-BR')} bitcoins por ${fmtR(c.inv)}.`)},
 valor(e,ms){return e.btc*usd(ms)*fx(ms)},
 vender(e,fr,motivo){const ms=quando(e),q=e.btc*fr,r=q*usd(ms)*fx(ms),d=e.dono;e.btc-=q;e.vend+=r;d.din+=r;mem(d,`${motivo} Vendeu ${Math.round(q).toLocaleString('pt-BR')} BTC a ${usdTxt(usd(ms))} e recebeu ${fmtR(r)}.`);log(`${d.name} vendeu ${Math.round(fr*100)}% dos bitcoins (${motivo.toLowerCase().replace(/\.$/,'')}): ${fmtR(r)}.`)},
 dia(e){if(e.fim)return;const ms=quando(e),u=usd(ms)*(1+(rnd()-.5)*.04),d=e.dono;
  if(ms>=e.msF){this.encerrar(e);return}
  if(!d.alive){const her=S.people.filter(o=>o.alive&&!o.fled&&(o.mae===d||o.pai===d)).sort((a,b)=>b.age-a.age)[0]||(d.par&&d.par.alive?d.par:null)||S.people.filter(o=>o.alive&&o.home===d.home)[0];
   if(her&&e.btc>0){e.dono=her;e.gen++;e.donos.push(her.name);addKey(her,`Herdeiro(a) ${e.gen}ª geração`,'#f7931a');mem(her,`Herdou ${Math.round(e.btc).toLocaleString('pt-BR')} bitcoins de ${d.first}. Não faz ideia do que vem pela frente.`);caption('HERANÇA','#f7931a');log(`${her.name} herdou os bitcoins de ${d.name}.`);if(api.seguir)api.seguir(her)}
   else if(e.btc>0){e.perd+=e.btc;e.btc=0;log(`${d.name} morreu sem herdeiros. As moedas ficaram perdidas pra sempre.`)}return}
  if(e.btc<=0)return;
  const sabe=d.viajante,conf=(100-d.medo)*.5+d.fe*.15+d.hab*.2+d.cet*.15+(sabe?25:0);
  if(u>e.pk){e.pk=u;e.panico=false}
  const dd=1-u/e.pk;
  if(dd>.5&&!e.panico){e.panico=true;if(rnd()<d.medo/100*(1-conf/130)){this.vender(e,.5+rnd()*.5,'Entrou em pânico com a queda.');caption('VENDEU NO PÂNICO','#ff7b8a')}else mem(d,sabe?'O preço despencou, mas eu sei que volta.':'O preço despencou. Segurou o coração e não vendeu.')}
  const V=e.btc*u*fx(ms);
  for(const[lim,o]of[[1e4,'Comprou uma moto.'],[1e5,'Comprou um carro novo.'],[1e6,'Comprou uma casa e deu festa pra rua inteira.'],[1e7,'Comprou meio bairro.'],[1e8,'Virou a pessoa mais rica da região.']])
   if(V>=lim&&!e.marcos[lim]){e.marcos[lim]=1;const fr=clamp(d.soc/100*.35+(d.agr>60?.1:0)-(sabe?.15:0)+(d.medo>70?.15:0),.02,.8);if(rnd()<.35+d.soc/200){this.vender(e,fr,o)}else mem(d,`Já tem ${fmtR(V)} em bitcoin. Não vendeu nada.`);if(lim>=1e6)caption(fmtR(V).toUpperCase().replace('R$ ','R$ ')+' EM BITCOIN','#f7931a')}
  if(d.hab<30&&rnd()<.1/365){e.perd+=e.btc;mem(d,'Perdeu o HD com a carteira. Todos os bitcoins sumiram.');log(`${d.name} perdeu a senha da carteira. ${Math.round(e.btc).toLocaleString('pt-BR')} bitcoins perdidos pra sempre.`);caption('PERDEU A SENHA','#ff2d55');e.btc=0;return}
  for(const[q,nome,perda]of[['2014-02-25','Mt. Gox',.65],['2022-11-11','FTX',.5]]){const t=Date.parse(q+'T12:00:00Z');if(ms>=t&&ms-t<DIA*1.5&&!e.marcos[nome]){e.marcos[nome]=1;if(d.cet<50&&!(sabe&&d.hab>50)){const pq=e.btc*perda;e.btc-=pq;e.perd+=pq;mem(d,`A corretora ${nome} quebrou com parte das moedas dele(a) dentro.`);log(`A ${nome} quebrou. ${d.name} perdeu ${Math.round(perda*100)}% dos bitcoins.`);caption(nome.toUpperCase()+' QUEBROU','#ff7b8a')}else mem(d,`A ${nome} quebrou, mas as moedas estavam guardadas fora dela.`)}}
  if(d.soc>60&&rnd()<.004){const am=Object.keys(d.am).filter(i=>d.am[i]>=6).map(i=>S.people[i]).filter(o=>o&&o.alive);if(am.length){const o=pick(am);if(!e.amigos.has(o.id)){const g=Math.min(Math.max(0,o.din)*.1,5000);if(g>50){const q=g/(u*fx(ms));o.din-=g;e.amigos.set(o.id,q);mem(o,`${d.first} convenceu a comprar bitcoin.`)}}}}
  if(d.din>2e5){d.din-=d.din*.0004*(d.soc/50);if(d.soc>55&&rnd()<.002){const l=pick(S.people.filter(o=>o.alive&&o.agr>70&&o!==d));if(l){const r=d.din*.05;d.din-=r;l.din+=r;mem(d,`Foi roubado(a): levaram ${fmtR(r)}.`);mem(l,`Roubou ${d.first}, o(a) ricaço(a) do bitcoin.`)}}}
  if(d.fe>75&&d.din>5e5&&rnd()<1/365){const fam=S.people.filter(o=>o.alive&&(o.home===d.home||o.mae===d||o.pai===d)&&o!==d);if(fam.length){const r=d.din*.05;d.din-=r;for(const o of fam)o.din+=r/fam.length;mem(d,`Doou ${fmtR(r)} pra família.`)}}},
 encerrar(e){e.fim=true;const ms=Math.min(quando(e),e.msF),V=e.btc*usd(ms)*fx(ms),seg=e.btc0*usd(ms)*fx(ms);
  e.res={V,seg};caption('FIM DA VIAGEM','#f7931a');
  log(`Fim em ${dataTxt(ms)}. Passou por ${e.gen} geração(ões) (${e.donos.join(' → ')}). Vendeu ${fmtR(e.vend)} ao todo, ainda tem ${fmtR(V)} em bitcoin e perdeu ${Math.round(e.perd).toLocaleString('pt-BR')} BTC. Se tivesse segurado tudo: ${fmtR(seg)}.`)},
 rapidoAte(){return null},
 cor(p){if(p.viajante)return 0xf7931a;const e=S.evs.find(x=>x.id=='bitcoin');if(e&&e.dono===p)return 0xffd166;if(e&&e.amigos.has(p.id))return 0xffe8b0},
 humor(p){const e=S.evs.find(x=>x.id=='bitcoin');if(!e||e.dono!==p)return 0;return e.panico?-15:10},
 status(p){const e=S.evs.find(x=>x.id=='bitcoin');if(e&&e.dono===p&&!e.fim)return`Dono de ${Math.round(e.btc).toLocaleString('pt-BR')} BTC`},
 pensa(p,e){if(e.dono!==p||e.fim)return;const ms=quando(e),u=usd(ms),dd=1-u/e.pk;
  if(e.btc<=0)return'Se eu tivesse segurado…';
  if(dd>.5)return p.viajante?vr(p,['Calma. Eu sei como essa história termina.','Todo mundo vendendo… e eu comprando mais fé.']):vr(p,['Será que eu vendo tudo antes de virar zero?','Meu avô dizia que ia subir. Será?']);
  if(u<10)return p.viajante?'Ninguém aqui faz ideia do que é isso.':'Que moeda de internet é essa?';
  return vr(p,[`Hoje 1 bitcoin vale ${usdTxt(u)}.`,p.soc>70?'Tô pensando em comprar um carro…':'Não vou vender nada.','Ninguém pode saber quanto eu tenho.'])},
 stats(e){const ms=Math.min(quando(e),e.msF),u=usd(ms),f=fx(ms),V=e.btc*u*f;
  return[['data',dataTxt(ms)],['1 bitcoin',usdTxt(u)],['moedas',Math.round(e.btc).toLocaleString('pt-BR')],['valem hoje',fmtR(V),1],['já vendeu',fmtR(e.vend)],['se tivesse segurado',fmtR(e.btc0*u*f)],['dono atual',`${e.dono.first} (${e.gen}ª geração)`]]}
}});
