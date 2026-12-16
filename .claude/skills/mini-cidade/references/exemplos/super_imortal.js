/* CARTUCHO: O imortal com superpoderes — formato "uma vida acompanhada", com 10 cidades e cidade gêmea.
   Pergunta do vídeo: "Uma pessoa comum acorda com superpoderes e para de envelhecer. Ela vira herói ou vilão?"
   Manchete: virou_vilao (0 ou 1). Nas 10 cidades: "em X de 10, ele virou vilão".
   Poderes de herói clássico, num personagem original (sem nome, roupa ou símbolo de personagem de marca):
   voa, supervelocidade, superforça, invulnerável, visão de calor, visão de raio-x, e não envelhece.
   Ingredientes: desastres que ele salva ou não (a gêmea, sem ele, mostra quantos morreriam), crimes impedidos,
   justiça com as próprias mãos, fama e medo, prefeito que quer controlar, dinheiro fácil, quem ele ama
   envelhecendo e morrendo enquanto ele continua igual, solidão, a primeira pessoa que ele salvou crescendo.
   Ninguém decide no código se ele vira herói ou vilão: a moral começa pelo jeito dele e muda com o que ele vive.

   Fatos reais pra narrar (aproximados):
   - Efeito espectador (Darley e Latané, 1968): quanto mais gente pode ajudar, menos cada um ajuda.
   - Lord Acton, 1887: "o poder tende a corromper, e o poder absoluto corrompe absolutamente".
   - Experimento da prisão de Stanford (1971): quem ganhou poder sobre os outros ficou abusivo em dias
     (o estudo é muito criticado hoje; use como comparação, não como prova).
   - Escala de Holmes e Rahe (1967): a morte do parceiro é o maior fator de estresse da vida medido na escala.
   Hipóteses do modelo (ajuste nos params): desastres a cada ~2 meses; sem ajuda, ~30% das pessoas em risco morrem;
   gratidão e aprovação sobem a moral; medo da cidade, perdas e dinheiro fácil descem. */
SIM.registrar('super_imortal',api=>{const{S,rnd,ri,pick,clamp,mem,log,kill,caption,marco,addKey,data,fmtR,GOV,VIS,W,H,lugar,night}=api;
const ANO=525600,DIA=1440;
const DES=[['incêndio','num prédio'],['desabamento','de uma obra no centro'],['enchente','do rio'],['acidente','de ônibus na ponte'],['vazamento de gás','na fábrica']];
const FASE={descobrindo:'descobrindo os poderes',heroi:'herói',justiceiro:'justiceiro',comum:'vida comum',recluso:'recluso',vilao:'vilão'};
const G_=(p,m,f)=>p.sx=='f'?f:m; // ele/ela, herói/heroína
const FASEG=(f,p)=>p&&p.sx=='f'&&{heroi:'heroína',vilao:'vilã',justiceiro:'justiceira',recluso:'reclusa'}[f]||FASE[f];
const NO=['hospital','escritório','mercado','restaurante'],emprego=p=>{const j=p.job||'';if(j.startsWith('trabalha: ')){const t=j.slice(10);return`trabalha ${NO.includes(t)?'no':'na'} ${t}`}const f=p.sx=='f';return j.replace(/o\(a\)/g,f?'a':'o').replace(/\(a\)/g,f?'a':'')};
const DO={incêndio:'do',desabamento:'do',enchente:'da',acidente:'do','vazamento de gás':'do'};
const COR={heroi:0x2f6bff,justiceiro:0x6a4c93,comum:0x2f6bff,descobrindo:0x2f6bff,recluso:0x8d99ae,vilao:0x8b0000};
// efeitos na tela (só desenho: não sorteiam nada e não mudam a história)
const{THREE,scene,X,Z,posV,altV}=api,tela=()=>!(window.SIM&&SIM.tela===false);
let GLOW=null;const glow=()=>{if(GLOW)return GLOW;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
 r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.6)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return GLOW=new THREE.CanvasTexture(c)};
const SPR=(cor,s,op=1,add=true)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glow(),color:cor,transparent:true,opacity:op,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));m.scale.set(s,s,1);return m};
const V3=(o,dy=.4)=>{if(o.alive!==undefined){const q=posV(o);return new THREE.Vector3(X(q.x),dy+(o.inside?0:altV(o)),Z(q.y))}return new THREE.Vector3(X(o.x),dy+(o.alt||0),Z(o.y))};
const fx=(e,o)=>{if(tela())(e.fxq||(e.fxq=[])).push(o)};
const praca=()=>{const b=lugar('praca');return b&&{cx:b.ix+3,cy:b.iy+3}}; // o centro da praça (o bloco guarda o canto)
return{
 nome:'Superpoderes e imortal',tinta:'#2f6bff',manchete:'virou_vilao',
 desc:'Uma pessoa comum da cidade acorda voando, com superforça, supervelocidade, visão de calor e de raio-x, invulnerável, e para de envelhecer. Ninguém decide se ela vira herói ou vilão: o jeito dela e o que ela vive (gratidão, medo da cidade, poder, perdas) decidem. Desastres acontecem de tempos em tempos. "Cidade gêmea = 1" roda a mesma cidade com a mesma pessoa, sem poderes. A moral do modelo é hipótese.',
 mundo:{ano0:2026,mandato:4*365},
 params:[{id:'duracao',rot:'Acompanhar por',tipo:'tempo',val:50,un:ANO},
  {id:'controle',rot:'Cidade gêmea, sem poderes (1 = sim)',tipo:'num',val:0,min:0,max:1},
  {id:'perfil',rot:'Quem ganha os poderes (0 = sorteio, 1 = bondoso, 2 = ressentido)',tipo:'num',val:0,min:0,max:2},
  {id:'desastres',rot:'Frequência de desastres (1 = normal)',tipo:'num',val:1,min:0,max:5,step:.5}],

 /* ---------- estado ---------- */
 inicio(e){const c=e.cfg;e.ctl=c.controle>=.5;e.fimT=S.t+c.duracao;
  e.salvos=0;e.mortosDes=0;e.desN=0;e.impedidos=0;e.mortosPorEle=0;e.extorquiu=0;e.perdas=0;e.fugiram=0;e.solo=0;e.rep=0;
  e.dias={};e.virou={};e.anoVilao=0;e.amados=new Set();e.enterrados=new Set();e.ultCrime=S.t;e.proxDes=S.t+3*DIA+ri(2,8)*60;e.des=null;e.desLog=[];e.voo=null;e.pend=[];e.conf=null;
  for(const p of S.people)p.sh=null;
  const ad=S.people.filter(p=>p.alive&&!p.mayor&&p.age>=20&&p.age<=35);
  const h=c.perfil==1?ad.reduce((a,b)=>b.soc+b.fe-b.agr>a.soc+a.fe-a.agr?b:a):c.perfil==2?ad.reduce((a,b)=>b.agr-b.soc+b.cet>a.agr-a.soc+a.cet?b:a):pick(ad);
  e.h=h;e.ageF0=h.ageF;e.idade=h.age;e.shirt0=h.shirt;
  e.m=clamp((h.soc-50)/110+(h.fe-50)/220-(h.agr-50)/90+(rnd()-.5)*.35,-1,1);e.m0=e.m;e.fase=e.ctl?'comum':'descobrindo';
  addKey(h,e.ctl?(h.sx=='f'?'Ela, sem poderes':'Ele, sem poderes'):(h.sx=='f'?'A super':'O super'),'#2f6bff',{segue:true});
  this.amados(e);
  for(const p of S.people)if(p.alive)this.O(p);
  if(e.ctl){log(`Cidade gêmea: ${h.name} vive a vida sem poderes.`);return}
  h.shirt=COR.heroi;
  marco(`Dia zero. ${h.name}, ${h.age} anos, ${emprego(h)}, acorda e entorta a maçaneta sem querer. Ainda não sabe, mas parou de envelhecer.`,'#2f6bff')},
 O(p){if(p.sh)return p.sh;return p.sh={op:clamp((rnd()-.5)*.2),salvo:false,vit:false}},
 vivos:()=>S.people.filter(p=>p.alive&&!p.fled),
 aprov(){const ad=S.people.filter(p=>p.alive&&!p.fled&&p.age>=16&&p.sh);return ad.length?Math.round(ad.filter(p=>p.sh.op>.1).length/ad.length*100):0},
 medo(){const ad=S.people.filter(p=>p.alive&&!p.fled&&p.age>=16&&p.sh);return ad.length?Math.round(ad.filter(p=>p.sh.op<-.3).length/ad.length*100):0},
 anos(e){return Math.floor((S.t-e.t0)/ANO)},

 // quem ele ama: par, filhos, netos e amigos próximos (pra saber quem ele enterra)
 amados(e){const h=e.h;if(h.par&&h.par.alive)e.amados.add(h.par.id);
  for(const o of S.people){if(!o.alive)continue;const filho=o.mae===h||o.pai===h,neto=o.mae&&(o.mae.mae===h||o.mae.pai===h)||o.pai&&(o.pai.mae===h||o.pai.pai===h);
   if(filho||neto)e.amados.add(o.id)}
  const am=Object.keys(h.am).map(Number).filter(id=>S.people[id]&&S.people[id].alive&&h.am[id]>=10).sort((a,b)=>h.am[b]-h.am[a]||a-b).slice(0,5);for(const id of am)e.amados.add(id)},
 perdas(e){const h=e.h;
  for(const id of e.amados){const o=S.people[id];if(!o||o.alive||o.fled||e.enterrados.has(id))continue;e.enterrados.add(id);e.perdas++;
   const rel=h.par===o||o.par===h&&!h.par?'par':o.mae===h||o.pai===h?'filho':(o.mae&&(o.mae.mae===h||o.mae.pai===h))||(o.pai&&(o.pai.mae===h||o.pai.pai===h))?'neto':'amigo';
   const peso={par:.3,filho:.25,neto:.15,amigo:.08}[rel];e.solo=clamp(e.solo+peso);if(!e.ctl)e.m=clamp(e.m-peso*.15,-1,1);
   const quem={par:`o grande amor, ${o.first}`,filho:`${o.sx=='f'?'a filha':'o filho'}, ${o.first}`,neto:`${o.sx=='f'?'a neta':'o neto'}, ${o.first}`,amigo:`${o.sx=='f'?'a amiga':'o amigo'} de toda a vida, ${o.first}`}[rel];
   if(rel!='amigo'||e.perdas<=3)marco(e.ctl?`${h.name} enterra ${quem}, aos ${o.age} anos.`:`${h.name} enterra ${quem}, aos ${o.age} anos. ${G_(h,'Ele','Ela')} continua com ${e.idade}. (${e.perdas==1?'É a primeira pessoa que '+G_(h,'ele','ela')+' amava a ir embora':e.perdas+' pessoas que '+G_(h,'ele','ela')+' amava já se foram'}.)`,'#9fb3d9');
   if(rel=='par'&&!e.ctl)caption(`${h.first.toUpperCase()}: ${e.idade} ANOS PRA SEMPRE`,'#9fb3d9')}},

 /* ---------- o dia a dia ---------- */
 dia(e){if(e.fim)return;const h=e.h,c=e.cfg;this.passo(e);
  for(const p of S.people)if(p.alive&&!p.fled)this.O(p);
  if(!e.ctl&&h.alive){h.ageF=e.ageF0;h.age=e.idade;h.saude=100} // não envelhece
  if(Math.floor((S.t-e.t0)/DIA)%30==0)this.amados(e);
  if(h.alive&&h.par&&h.par.alive&&!e.amados.has(h.par.id)){e.amados.add(h.par.id);e.solo=clamp(e.solo-.3); // um amor novo
   if(!e.ctl){e.m=clamp(e.m+.04,-1,1);if(this.anos(e)>=5)marco(`${h.name} se apaixona de novo: ${h.par.first}, ${h.par.age} anos. ${h.par.sx=='f'?'Ela':'Ele'} vai envelhecer; ${h.sx=='f'?'ela':'ele'} não.`,'#ff8fab')}}
  if(h.alive)this.perdas(e);e.solo=clamp(e.solo-.00025);
  if(!e.ctl)this.moral(e);
  if(!e.ctl){this.crimes(e);if(Math.floor((S.t-e.t0)/DIA)%30==0)this.mes(e)}
  e.dias[e.fase]=(e.dias[e.fase]||0)+1;
  if(S.t>=e.fimT-DIA/2)this.fim(e)},
 hora(n,e){if(!e.fim&&S.t>=e.proxDes)this.desastre(e)}, // desastres numa hora do dia (dá pra filmar)
 // o primeiro salvamento e o primeiro confronto na praça são momentos decisivos: passos de 2 min no script, na tela e no gravador (o vídeo repete o relatório)
 rapidoAte(e){if(e.fim)return null;if(e.desN==0)return e.proxDes-DIA;if(e.desN==1&&e.des&&S.t<e.des.t+e.des.dura)return e.des.t;if(e.conf&&!e.virou.matou)return e.conf.t-DIA;return null},
 // a cada passo (e uma vez por dia no modo rápido): mortes que estavam para acontecer, vítimas liberadas, confronto
 passo(e){if(e.fim)return;
  if(e.pend.length){const fica=[];for(const k of e.pend){if(S.t<k.t){fica.push(k);continue}const p=S.people[k.id];
    if(p&&p.alive&&!p.fled){const q={x:p.x,y:p.y,alt:p._alt||0};kill(p,k.why);fx(e,{tipo:'puff',x:q.x,y:q.y,alt:q.alt,cor:0x3a3a3a,ms:1800})}if(p){p._alt=0;if(p.sh)p.sh.preso=null}}e.pend=fica}
  const d=e.des;if(d&&!d.solto&&S.t-d.t>=d.dura){d.solto=true;for(const id of d.ids){const p=S.people[id];if(p&&p.sh&&p.sh.preso){p.sh.preso=null;p.sh.carregado=false;p._alt=0}}}
  const c=e.conf;if(!c||S.t<c.t)return;const h=e.h,v=S.people[c.v];
  if(!c.raio){c.raio=1;if(v&&v.alive&&!v.fled&&h.alive)fx(e,{tipo:'raio',de:h,para:v,cor:0xff2a1a,ms:2400})}
  if(S.t>=c.t+4&&!c.feito){c.feito=1;if(v&&v.alive&&!v.fled&&h.alive){const q={x:v.x,y:v.y};kill(v,`Morto(a) por ${h.first} depois de enfrentá-${G_(h,'lo','la')} em público.`);e.mortosPorEle++;
    fx(e,{tipo:'puff',x:q.x,y:q.y,alt:0,cor:0xff3b1f,ms:1800});if(tela())VIS.burst(q.x,q.y,0xff3b1f,3,1800);
    for(const o of this.vivos())if(o.sh)o.sh.op=clamp(o.sh.op-.03,-1,1);
    if(!e.virou.matou){e.virou.matou=1;marco(`${v.name}, ${v.age} anos, enfrenta ${h.first} na praça. É a última coisa que faz.`,'#ff4d4d');caption(`${v.first.toUpperCase()}: ${v.sx=='f'?'MORTA':'MORTO'} NA PRAÇA`,'#ff4d4d')}}}
  if(S.t>=c.t+40)e.conf=null},
 // quem está na cena do confronto fica parado na praça (a vítima no meio, gente em volta)
 naCena(p,e){const c=e.conf;if(!c||c.feito||S.t<c.t-90)return false;const pz=praca();if(!pz)return false;
  if(p.id===c.v){p.x=pz.cx+2.4;p.y=pz.cy+.3;p.inside=false;p.path=[];p.moving=false;return true} // ao lado da fonte, de frente pra ele
  const i=c.ol.indexOf(p.id);if(i<0)return false;const a=Math.PI*(-.45+.9*i/Math.max(1,c.ol.length-1));
  p.x=pz.cx+2.4+Math.cos(a)*1.7;p.y=pz.cy+.3+Math.sin(a)*1.7;p.inside=false;p.path=[];p.moving=false;return true},
 conversa(a,b,e){if(e.ctl||!a.sh||!b.sh)return;b.sh.op=clamp(b.sh.op+(a.sh.op-b.sh.op)*.0008,-1,1)},

 // a moral muda com o que ele vive; a fase sai da moral, do jeito dele e da solidão
 moral(e){const h=e.h,ap=this.aprov()/100;
  e.m+=(ap-.5)*.0004;                                              // amado → melhora; temido/odiado → piora
  e.m-=.00002*(h.agr/50)*(1.5-h.fe/100);                           // poder sem limite, dinheiro fácil (Lord Acton)
  if(this.anos(e)>=20)e.m-=.00001;                                 // o tempo longo afasta dos humanos
  if(e.fase=='vilao')e.m-=.0001;                                    // quem já cruzou a linha tende a ir mais longe
  // acasos da vida (uns 2 por ano): uma humilhação em público ou um gesto de gratidão
  if(e.fase!='descobrindo'&&rnd()<.006){const G=S.gov,al=this.vivos().filter(p=>p!==h&&p.age>=18);
   if(rnd()<.5){const q=pick(al.filter(p=>p.agr>60))||pick(al);const d=.03+.05*(h.agr/100);e.m-=d;
    if(q&&d>.06&&!(S.t-(e.ultHum??-1e9)<3*ANO)){e.ultHum=S.t;marco(`${q.name} cospe no chão quando ${h.first} passa: "ninguém pediu herói". ${h.first} fica com aquilo na cabeça.`,'#ffb347')}}
   else{const q=pick(al.filter(p=>p.sh&&p.sh.salvo&&p.first!==h.first))||pick(al);e.m+=.04*(1.2-h.agr/100);
    if(q&&q.sh&&q.sh.de&&e.fase!='vilao'&&rnd()<.25)marco(`${q.name} bate na porta de ${h.first} com um bolo: "obrigado por aquele dia ${q.sh.de}".`,'#ffd166')}}
  e.m=clamp(e.m,-1,1);
  let f=e.m<=-.25?'vilao':e.solo>.6?'recluso':e.m>=.25?'heroi':h.agr>55?'justiceiro':'comum';
  if(e.fase=='descobrindo'&&S.t-e.t0<20*DIA)f='descobrindo';
  if(f!==e.fase){const de=e.fase;e.fase=f;h.shirt=COR[f];
   if(!e.virou[f]){e.virou[f]=S.t;if(f=='vilao')e.anoVilao=this.anos(e)+1}
   const ano=data(S.t).slice(-4),txt={heroi:`${h.name} vira ${FASEG('heroi',h)} da cidade. ${this.aprov()}% aprovam.`,
    vilao:`${ano}: ${h.name} cruza a linha. Ninguém pode prender quem não pode ser ferido. Até a véspera, ${this.aprov()}% da cidade ${G_(h,'o','a')} aprovava.`,
    justiceiro:`${h.name} passa a fazer justiça com as próprias mãos.`,recluso:`${h.name} some. Depois de enterrar ${e.perdas} pessoas que amava, para de sair de casa.`,comum:`${h.name} tenta voltar a ter uma vida comum.`}[f];
   if(txt&&de!='descobrindo'||f=='vilao'||f=='heroi')marco(txt,f=='vilao'?'#ff4d4d':'#2f6bff');
   if(f=='vilao'||f=='heroi'&&!e.virou.capHeroi){if(f=='heroi')e.virou.capHeroi=1;caption(`${h.first.toUpperCase()}: ${FASEG(f,h).toUpperCase()}`,f=='vilao'?'#ff4d4d':'#2f6bff')}}},

 // desastres: com ele (e sem ele, na gêmea)
 desastre(e){const c=e.cfg,h=e.h;e.proxDes=S.t+Math.round(ri(40,100)*DIA/Math.max(.2,c.desastres||1))+ri(-4,8)*60;if(!c.desastres)return;
  const al=this.vivos().filter(p=>p!==h),n=ri(4,14),risco=[];for(let i=0;i<n*3&&risco.length<n;i++){const p=pick(al);if(p&&!risco.includes(p))risco.push(p)}
  if(e.desN==0&&!risco.some(p=>p.age>=6&&p.age<=10)){const k=al.find(p=>p.age>=6&&p.age<=10);if(k)risco[0]=k}
  e.desN++;const[tipo,onde]=pick(DES),altos=tipo=='incêndio'?S.builds.filter(b=>!b.ruin&&b.cx!=null&&(b.type=='prédio'||b.type=='escritório')):[];
  const b=altos.length?pick(altos):pick(S.builds.filter(b=>!b.ruin&&b.cx!=null));
  const chance=e.ctl?0:{descobrindo:1,heroi:.95,justiceiro:.8,comum:.6,recluso:.2,vilao:.08}[e.fase];
  const veio=!e.ctl&&h.alive&&rnd()<chance,pm=veio?.03:.3;let mortos=0;
  // as vítimas ficam presas no lugar (no telhado, se é incêndio num prédio) até alguém tirar; quem não aguenta morre 20 min depois
  const teto=altos.length&&b?api.SL+api.FH*(b.h||Math.max(1,(b.inst||[]).length-1))+.06:0,sg=b&&b.door.y<b.cy?-1:1,fila=[];
  const L=i=>teto?{x:b.cx+((i%4)-1.5)*.42,y:b.cy+(Math.floor(i/4)-1.5)*.42,alt:teto}:b?{x:b.door.x+((i%5)-2)*.38,y:b.door.y+sg*(.35+Math.floor(i/5)*.38),alt:0}:{x:W/2,y:H/2,alt:0};
  for(let i=0;i<risco.length;i++){const p=risco[i],o=this.O(p),l=L(i);o.preso={t:S.t,x:l.x,y:l.y,alt:l.alt};o.carregado=false;p.inside=false;p.path=[];p.x=l.x;p.y=l.y;p._alt=l.alt;
   if(rnd()<pm){e.pend.push({id:p.id,t:S.t+20,why:`Morreu no ${tipo} ${onde}.`});mortos++}
   else if(veio){o.salvo=true;o.de=`${DO[tipo]} ${tipo} ${onde}`;o.op=clamp(o.op+.5,-1,1);mem(p,`Foi salvo(a) por ${h.first} no ${tipo} ${onde}.`);fila.push(p.id)}}
  e.mortosDes+=mortos;const salvos=veio?n-mortos:0;e.salvos+=salvos;
  e.des={t:S.t,x:b?b.cx:W/2,y:b?b.cy:H/2,tipo,topo:teto||1.3,ids:risco.map(p=>p.id),fila,veio,dura:150,safe:b?{x:b.door.x,y:b.door.y+sg*1.9}:{x:W/2,y:H/2+2}};e.desLog.push({t:S.t,dia:Math.floor((S.t-e.t0)/DIA),tipo,n,salvos,mortos,veio});
  const cans=1+this.anos(e)/8; // a cidade se acostuma: cada salvamento vale menos com os anos
  if(veio){e.rep=clamp(e.rep+.012*salvos/cans,-1,1);e.m=clamp(e.m+.0008*salvos/cans,-1,1)}else if(!e.ctl&&h.alive){e.rep=clamp(e.rep-.05,-1,1);if(e.fase!='vilao')e.m=clamp(e.m-.01,-1,1)} // "onde você estava?"
  VIS.burst(e.des.x,e.des.y,0xff5a36,4,2500);
  if(e.desN==1&&!e.ctl){const k=risco.find(p=>p.alive&&p.age>=6&&p.age<=10);if(k)addKey(k,`Primeira pessoa que ${h.sx=='f'?'ela':'ele'} salvou`,'#ffd166',{segue:true});
   marco(`Dia ${Math.floor((S.t-e.t0)/DIA)}. ${tipo[0].toUpperCase()+tipo.slice(1)} ${onde}, ${n} pessoas presas. A cidade inteira vê ${h.first} voar. Tira ${salvos} de lá${k?`, entre elas ${k.first}, de ${k.age} anos`:''}.`,'#2f6bff');caption(`${h.first.toUpperCase()} VOA`,'#2f6bff');return}
  if(e.desN==1&&e.ctl){marco(`${tipo[0].toUpperCase()+tipo.slice(1)} ${onde}: ${n} pessoas presas, ${mortos} mortos. Na gêmea, ninguém voa.`,'#ff5a36');return}
  if(e.ctl?mortos>=6:veio?n>=13&&e.desN%4==0:mortos>=6)marco(e.ctl?`${tipo[0].toUpperCase()+tipo.slice(1)} ${onde}: ${mortos} mortos.`:veio?`${tipo[0].toUpperCase()+tipo.slice(1)} ${onde}: ${h.first} tira ${salvos} de ${n} pessoas.`:`${tipo[0].toUpperCase()+tipo.slice(1)} ${onde}: ${h.first} não aparece. ${mortos} mortos.`,veio?'#2f6bff':'#ff5a36')},

 // crimes do dia: com raio-x e supervelocidade ele chega antes da polícia
 crimes(e){const h=e.h;const novos=S.crimes.filter(c=>c.t>e.ultCrime);e.ultCrime=S.t;if(!h.alive)return;
  for(const c of novos){const a=S.people[c.a],v=S.people[c.v];if(!a||!a.alive||a===h)continue;
   if(e.fase=='heroi'&&rnd()<.35||e.fase=='justiceiro'&&rnd()<.3||e.fase=='comum'&&rnd()<.08){e.impedidos++;
    if(c.val&&v){v.din+=c.val;a.din-=c.val}
    if(e.fase=='justiceiro'&&rnd()<.12){fx(e,{tipo:'raio',de:h,para:{x:api.pos(a).x,y:api.pos(a).y},cor:0xc040ff,ms:1600});kill(a,`Morto(a) por ${h.first} com a visão de calor, pego(a) em flagrante (${c.tipo}).`);e.mortosPorEle++;e.rep=clamp(e.rep-.04,-1,1);
     for(const o of this.vivos())if(o.sh)o.sh.op=clamp(o.sh.op+(o.agr>55?.04:-.05),-1,1);
     if(e.mortosPorEle==1){marco(`${h.name} mata ${a.name} em flagrante com a visão de calor. Metade da cidade aplaude, a outra metade tranca a porta.`,'#6a4c93');caption('JUSTIÇA OU ASSASSINATO?','#6a4c93')}}
    else if(!(a.preso>S.t)){fx(e,{tipo:'zap',de:h,para:{x:api.pos(a).x,y:api.pos(a).y},cor:0x6fb6ff,ms:700});a.preso=S.t+ri(5,30)*DIA;a.inside=true;a.at=S.delegacia;a.path=[];a.goal='cadeia';mem(a,`Foi pego(a) por ${h.first} e entregue à polícia.`);e.rep=clamp(e.rep+.004,-1,1)}}}},

 // o mês: vilania, política e opinião da cidade
 mes(e){const h=e.h,G=S.gov,al=this.vivos();if(!h.alive)return;
  if(e.fase=='vilao'){
   const ricos=al.filter(p=>p!==h&&p.age>=18&&p.din>20000).sort((a,b)=>b.din-a.din).slice(0,3);let tot=0;
   for(const r of ricos){const v=Math.round(Math.min(r.din*.2,ri(2000,10000)));r.din-=v;h.din+=v;tot+=v;r.sh.op=clamp(r.sh.op-.3,-1,1);r.sh.vit=true;mem(r,`Pagou ${fmtR(v)} pra ${h.first} não destruir a loja.`)}
   e.extorquiu+=tot;e.rep=clamp(e.rep-.05,-1,1);if(tot)fx(e,{tipo:'moedas',de:ricos.map(r=>({x:api.pos(r).x,y:api.pos(r).y})),para:h,ms:2600});
   if(!e.virou.extorsao&&tot){e.virou.extorsao=1;marco(`${h.name} passa nas lojas mais ricas e cobra "proteção". Neste mês, ${fmtR(tot)}. A polícia assiste.`,'#ff4d4d')}
   // quem enfrenta: marca um encontro na praça daqui a 2 dias, às 15h, com gente olhando
   const crit=al.filter(p=>p!==h&&p.sh&&p.sh.op<-.6&&p.agr>65&&p.cor>55);if(crit.length&&!e.conf&&rnd()<.25){const v=pick(crit),ol=[];
    for(let i=0;i<14&&ol.length<9;i++){const q=pick(al);if(q&&q!==h&&q!==v&&q.age>=12&&!ol.includes(q.id))ol.push(q.id)}
    e.conf={v:v.id,t:S.t-S.t%DIA+2*DIA+15*60,ol}}
   if(S.t-e.virou.vilao<10*ANO)for(const p of al)if(p!==h&&p.age>=18&&p.sh&&p.sh.op<-.5&&!p.flee&&rnd()<.0015){p.flee=true;e.fugiram++} // nos primeiros anos, quem pode vai embora
   if(!e.virou.prefeito&&G&&G.mayor!==h&&S.t-e.virou.vilao>ANO&&rnd()<.08){e.virou.prefeito=S.t;GOV.posse(h,100,true);G.ap=20;if(S.pref){fx(e,{tipo:'puff',x:S.pref.cx,y:S.pref.cy,alt:2,cor:0xff2020,ms:2500});VIS.burst(S.pref.cx,S.pref.cy,0xff2020,6,2500)}marco(`${h.name} entra na prefeitura e se senta na cadeira do prefeito. Ninguém consegue tirá-${G_(h,'lo','la')} de lá.`,'#ff4d4d');caption(`${h.first.toUpperCase()} TOMA A PREFEITURA`,'#ff4d4d')}}
  // o prefeito quer controlar (registro de super-humano)
  if(!e.virou.registro&&G&&G.mayor&&G.mayor!==h&&(G.mayor.estilo=='autoritario'||G.mayor.estilo=='medroso')&&this.anos(e)>=1&&e.fase!='vilao'){e.virou.registro=S.t;
   if(h.agr+h.cet>110){e.m=clamp(e.m-.12,-1,1);e.rep=clamp(e.rep-.05,-1,1);marco(`O prefeito ${G.mayor.first} manda ${h.first} se registrar na prefeitura e avisar antes de voar. ${h.first} rasga o papel na frente das câmeras.`,'#ffb347')}
   else{e.m=clamp(e.m+.02,-1,1);marco(`O prefeito ${G.mayor.first} manda ${h.first} se registrar na prefeitura. ${h.first} aceita e ganha um crachá.`,'#ffb347')}}
  if(e.fase=='heroi'&&!e.virou.chave&&this.aprov()>=80){e.virou.chave=S.t;marco(`${this.aprov()}% da cidade aprova ${h.first}. Ganha a chave da cidade numa festa na praça.`,'#2f6bff')}
  // opinião: cada um puxa pra fama dele, pelo que viveu e pelo próprio jeito
  e.rep*=.985;const just=e.fase=='justiceiro';
  for(const p of al){if(!p.sh||p===h)continue;const alvo=clamp(e.rep+(p.sh.salvo?.4:0)-(p.sh.vit?.6:0)+(just?(p.agr-50)/150:0)-(p.cet-50)/400,-1,1);p.sh.op=clamp(p.sh.op+(alvo-p.sh.op)*.1,-1,1)}
  // um marco por ano com os números
  e.mesN=(e.mesN||0)+1;if(e.mesN%61==0)marco(`Ano ${this.anos(e)+1}: ${h.first} continua com ${e.idade} anos. ${e.salvos} vidas salvas, ${FASEG(e.fase,e.h)}, ${this.aprov()}% aprovam e ${this.medo()}% têm medo.`,'#2f6bff')},

 // eleições: com ele vilão, os candidatos prometem enfrentar ou não provocar; quem tem medo vota em quem não provoca
 plataforma(c,e){if(e.ctl||e.fase!='vilao'||c===e.h)return;c.sh=c.sh||this.O(c);c.sh.prom=c.cor>60&&c.agr>50?'enfrentar':'acalmar';return c.sh.prom=='enfrentar'?`enfrentar ${e.h.first}`:`não provocar ${e.h.first}`},
 voto(v,c,e){if(e.ctl||e.fase!='vilao'||!v.sh)return;if(c===e.h)return v.sh.op<-.3?35:-40;const med=v.sh.op<-.3;return c.sh&&c.sh.prom=='acalmar'?(med?15:0):c.sh&&c.sh.prom=='enfrentar'?(med?-10:15):0},

 fim(e){e.res=this.resumo(e);e.fim=true;const r=e.res,h=e.h;
  marco(e.ctl?`${this.anos(e)} anos depois, na gêmea: ${h.name} ${h.alive?`tem ${h.age} anos`:'já morreu'}. ${r.mortos_em_desastres} pessoas morreram em ${r.desastres} desastres.`
   :`${this.anos(e)} anos depois: ${h.name} ainda tem ${e.idade} anos. Terminou como ${FASEG(e.fase,e.h)}. ${r.vidas_salvas} vidas salvas, ${r.mortos_por_ele} mortos por ${h.sx=='f'?'ela':'ele'}, ${r.perdas} pessoas que amava enterradas.`,'#2f6bff')},

 /* ---------- o que aparece na tela ---------- */
 querer(p,e){if(e.ctl||p!==e.h||e.fim)return;if(e.fase=='recluso')return'home';if(e.voo)return'voando';
  if(e.fase=='vilao')return night()?'home':'plaza';if(night())return'home'},
 destino(p,g,e){if(g=='voando')return{x:p.x,y:p.y}},
 // voo: no modo de minutos ele voa em linha reta até o desastre ou pela cidade (só visual, quem decide é o dia)
 agir(p,dt,e){const o=p.sh;
  if(o&&o.preso){if(o.carregado)return true;p.x=o.preso.x;p.y=o.preso.y;p._alt=o.preso.alt;p.inside=false;p.path=[];p.moving=false;return true}
  if(e.conf&&p!==e.h&&this.naCena(p,e))return true;
  if(e.ctl||p!==e.h||e.fim||e.fase=='recluso')return;
  const d=e.des&&S.t-e.des.t<e.des.dura?e.des:null,c=e.conf,pz=c&&!c.feito&&S.t>=c.t-30&&praca();
  if(d&&d.veio&&e.vooDes!==d.t){e.vooDes=d.t;e.resg={fila:d.fila.slice(),k:0,leva:null};e.voo={x:d.x,y:d.y,ate:S.t+d.dura,resg:true}}
  if(pz&&!(e.voo&&e.voo.resg))e.voo={x:pz.cx-.6,y:pz.cy+.3,ate:c.t+10,pairar:1.1};
  if(!e.voo){
   if((e.fase=='heroi'||e.fase=='descobrindo'||e.fase=='justiceiro')&&!night()&&rnd()<.004*dt){e.voo={x:ri(2,W-2),y:ri(2,H-2),ate:S.t+ri(20,60)}}
   if(!e.voo){p._alt=Math.max(0,(p._alt||0)-.05*dt);return}
   }
  if(p.inside){const q=api.pos(p);p.x=q.x;p.y=q.y;p.inside=false}p.path=[];
  if(e.voo.resg)return this.resgate(p,dt,e,d);
  const v=e.voo,dx=v.x-p.x,dy=v.y-p.y,dd=Math.hypot(dx,dy),sp=9*dt;
  if(dd>sp){p.x+=dx/dd*sp;p.y+=dy/dd*sp;p._alt=Math.min(2.4,(p._alt||0)+.6*dt);p.moving=true}
  else{p.x=v.x;p.y=v.y;p.moving=false;p._alt=v.pairar??Math.max(.6,(p._alt||0)-.3*dt);if(S.t>=v.ate){e.voo=null;p._alt=0}}
  return true},
 // resgate: voa até cada vítima, pega, leva pro lado seguro, solta e volta
 resgate(h,dt,e,d){const r=e.resg;if(!d){e.voo=null;h._alt=0;return true}
  let alvo,altA;
  if(r.leva!=null){alvo=d.safe;altA=.8}
  else{while(r.k<r.fila.length){const q=S.people[r.fila[r.k]];if(q&&q.alive&&q.sh&&q.sh.preso)break;r.k++}
   if(r.k>=r.fila.length){e.voo={x:d.safe.x+1.6,y:d.safe.y,ate:S.t+20,pairar:.6};return true}
   const q=S.people[r.fila[r.k]];alvo={x:q.x,y:q.y};altA=q.sh.preso.alt+.4}
  const dx=alvo.x-h.x,dy=alvo.y-h.y,dist=Math.hypot(dx,dy),sp=(r.leva!=null?4:9)*dt;
  if(dist>sp){h.x+=dx/dist*sp;h.y+=dy/dist*sp;h._alt=altA+Math.min(1.4,dist*.25);h.moving=true}
  else{h.x=alvo.x;h.y=alvo.y;h._alt=altA;h.moving=false;
   if(r.leva==null){const q=S.people[r.fila[r.k]];q.sh.carregado=true;r.leva=q.id}
   else{const q=S.people[r.leva];if(q&&q.sh){q.sh.carregado=false;q.sh.preso=null;q._alt=0;q.x=d.safe.x+((r.k%5)-2)*.36;q.y=d.safe.y+Math.floor(r.k/5)*.36;q.path=[];
     fx(e,{tipo:'puff',x:q.x,y:q.y,alt:0,cor:0x7fb2ff,ms:700})}r.leva=null;r.k++}}
  if(r.leva!=null){const q=S.people[r.leva];if(q&&q.alive){q.x=h.x;q.y=h.y+.12;q._alt=Math.max(0,h._alt-.32)}}
  return true},
 legenda(e){if(e.fim)return'fim da história';const h=e.h,m=S.gov&&S.gov.mayor,a=this.anos(e);
  return e.ctl?`cidade gêmea · ${h.first} sem poderes · ${h.alive?h.age+' anos':'já morreu'}${m?` · prefeito(a) ${m.first}`:''}`
   :`${h.first}: ${e.idade} anos${a<1?` · dia ${Math.floor((S.t-e.t0)/DIA)} dos poderes`:` há ${a} ${a==1?'ano':'anos'}`} · ${FASEG(e.fase,e.h)}${m?` · prefeito(a) ${m.first}`:''}`},
 barra(e){const h=e.h;if(e.ctl)return[[G_(h,'idade dele','idade dela'),h.alive?h.age:'morreu'],['desastres',e.desN],['mortos em desastres',e.mortosDes],['quem amava e enterrou',e.perdas]];
  return[['idade',`${e.idade} pra sempre`],['vidas salvas',e.salvos],['mortos por '+(h.sx=='f'?'ela':'ele'),e.mortosPorEle],['quem amava e enterrou',e.perdas],['a cidade aprova',this.aprov()+'%']]},
 stats(e){const h=e.h;if(e.ctl)return[['desastres',e.desN,1],['mortos em desastres',e.mortosDes],[h.first,h.alive?h.age+' anos':'morreu']];
  return[['fase',FASEG(e.fase,e.h),1],['vidas salvas',e.salvos],['mortos em desastres',e.mortosDes],['crimes impedidos',e.impedidos],['mortos por '+(h.sx=='f'?'ela':'ele'),e.mortosPorEle],['aprovam',this.aprov()+'%'],['têm medo',this.medo()+'%'],['quem amava e enterrou',e.perdas]]},
 serie(e){if(e.fim)return;const s={'mortos em desastres':e.mortosDes};if(!e.ctl){s['aprovam (%)']=this.aprov();s['moral (-100 a 100)']=Math.round(e.m*100)}return s},
 resumo(e){if(e.fim&&e.res)return e.res;const d=e.dias,A=k=>Math.round((d[k]||0)/365*10)/10;
  return{virou_vilao:e.virou.vilao?1:0,virou_heroi:e.virou.heroi?1:0,ano_que_virou_vilao:e.anoVilao,
   terminou_heroi:e.fase=='heroi'?1:0,terminou_vilao:e.fase=='vilao'?1:0,terminou_recluso:e.fase=='recluso'?1:0,terminou_justiceiro:e.fase=='justiceiro'?1:0,
   anos_como_heroi:A('heroi'),anos_como_vilao:A('vilao'),anos_como_justiceiro:A('justiceiro'),anos_recluso:A('recluso'),
   vidas_salvas:e.salvos,desastres:e.desN,mortos_em_desastres:e.mortosDes,crimes_impedidos:e.impedidos,mortos_por_ele:e.mortosPorEle,
   extorquiu:e.extorquiu,perdas:e.perdas,fugiram_de_medo:e.fugiram,tomou_a_prefeitura:e.virou.prefeito?1:0,
   aprovacao_final_pct:e.ctl?0:this.aprov(),medo_final_pct:e.ctl?0:this.medo(),moral_inicial:Math.round(e.m0*100),moral_final:Math.round(e.m*100)}},
 humor(p,e){if(e.ctl||!p.sh||p===e.h)return 0;if(e.fase=='vilao')return p.sh.op<-.3?-8:-3;return p.sh.op>.3?2:0},
 status(p,e){if(p.sh&&p.sh.preso&&e.des)return`Presa(o) no ${e.des.tipo}`;if(e.ctl||p!==e.h)return;if(e.voo)return'Voando';return FASEG(e.fase,e.h)[0].toUpperCase()+FASEG(e.fase,e.h).slice(1)},
 pensa(p,e){if(e.fim||!p.sh)return;const h=e.h;
  if(p.sh.preso)return p.sh.carregado?'Eu tô voando!':e.des&&e.des.veio?`Socorro! Olha, ${G_(h,'ele','ela')} tá vindo!`:'Socorro! Alguém!';
  const c=e.conf;if(c&&!c.feito&&S.t>=c.t-90){if(p.id===c.v)return`Alguém tem que dizer não pra ${G_(h,'ele','ela')}.`;if(c.ol.includes(p.id))return'Não faz isso...';if(p===h)return'Vão aprender a não me enfrentar.'}
  if(e.ctl)return;
  if(p===h){if(e.voo&&e.des&&S.t-e.des.t<120)return'Aguenta firme, tô chegando!';
   return{descobrindo:'O que tá acontecendo comigo?',heroi:e.perdas?'Salvo todo mundo. Menos quem eu amo, do tempo.':'Se eu posso ajudar, eu tenho que ajudar.',justiceiro:'A polícia solta. Eu não solto.',
    comum:'Eu só queria um dia normal.',recluso:`Já enterrei ${e.perdas}. Não quero conhecer mais ninguém.`,vilao:'Eles me devem tudo. Agora vão pagar.'}[e.fase]}
  if(p.sh.salvo&&p.sh.op>0)return`${h.first} me tirou de lá. Devo a vida a ${h.sx=='f'?'ela':'ele'}.`;
  if(e.fase=='vilao'&&p.sh.op<-.3)return`Fala baixo. ${G_(h,'Ele','Ela')} escuta tudo.`;
  if(p.sh.op>.5)return`Com ${h.first} aqui, nada de ruim acontece.`;
  if(p.sh.op<-.5)return`Ninguém devia ter esse poder.`},
 pino(e){if(!e.des||S.t-e.des.t>e.des.dura)return;return{x:e.des.x,y:e.des.y,h:3,txt:e.des.tipo.toUpperCase()}},
 remover(e){if(e.h){e.h.shirt=e.shirt0;e.h._alt=0}if(e._g){scene.remove(e._g);e._g=null}},

 /* ---------- efeitos (só desenho) ---------- */
 visual(e,now){
  if(!e._g){e._g=new THREE.Group();scene.add(e._g);e._fx=[];e._trT=0}
  const g=e._g,h=e.h;
  // brilho em volta dele e rastro quando voa
  if(!e.ctl&&!e.fim&&h.alive&&!h.fled&&!h.inside){if(!e._aura){e._aura=SPR(0x7fb2ff,1.2,.55);g.add(e._aura)}
   const c=e.fase=='vilao'?0xff2a2a:e.fase=='justiceiro'?0xb070ff:e.fase=='recluso'?0x9aa7b8:0x7fb2ff,al=altV(h),v=V3(h,.36);
   e._aura.visible=true;e._aura.material.color.setHex(c);e._aura.position.copy(v);const s=(al>.1?1.5:1.05)+Math.sin(now/180)*.12;e._aura.scale.set(s,s,1);
   if(al>.15&&now-e._trT>35){e._trT=now;const t=SPR(c,.5,.5);t.position.copy(v);g.add(t);e._fx.push({tipo:'rastro',m:t,n0:now,ms:420})}}
  else if(e._aura)e._aura.visible=false;
  this.cenaDes(e,now);
  if(e.fxq&&e.fxq.length){for(const o of e.fxq.splice(0))this.novoFx(e,o,now)}
  e._fx=e._fx.filter(f=>{const a=(now-f.n0)/f.ms;if(a>=1||a<0){g.remove(f.m);f.m.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});return false}this.anima(f,a,now);return true})},
 novoFx(e,o,now){const g=e._g,f={...o,n0:now};
  if(o.tipo=='raio'||o.tipo=='zap'){const m=new THREE.Group(),w=o.tipo=='raio'?1:.45;
   const geo=r=>{const c=new THREE.CylinderGeometry(r,r,1,8,1,true);c.translate(0,.5,0);return c};
   f.core=new THREE.Mesh(geo(.05*w),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
   f.halo=new THREE.Mesh(geo(.2*w),new THREE.MeshBasicMaterial({color:o.cor,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));
   f.s1=SPR(o.cor,.6*w,.9);f.s2=SPR(o.cor,1.4*w,.9);m.add(f.core,f.halo);g.add(f.s1,f.s2);f.extra=[f.s1,f.s2];f.m=m}
  else if(o.tipo=='moedas'){const m=new THREE.Group();f.itens=[];o.de.forEach((d,j)=>{for(let i=0;i<9;i++){const s=SPR(0xffc83a,.62,1);m.add(s);f.itens.push({s,de:d,atraso:j*.1+i*.035})}});f.m=m}
  else{const m=new THREE.Group();f.itens=[];for(let i=0;i<7;i++){const s=SPR(o.cor,.8,.8,o.cor!==0x3a3a3a);m.add(s);f.itens.push({s,a:i/7*6.283})}m.position.copy(V3(o,.3));f.m=m}
  g.add(f.m);e._fx.push(f)},
 anima(f,a,now){
  if(f.tipo=='rastro'){f.m.material.opacity=.5*(1-a);const s=.5*(1-a*.6);f.m.scale.set(s,s,1);return}
  if(f.tipo=='raio'||f.tipo=='zap'){const A=V3(f.de,.62),B=V3(f.para,.42),d=B.clone().sub(A),L=d.length();
   for(const x of[f.core,f.halo]){x.position.copy(A);x.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());x.scale.set(1,L,1)}
   const op=(a<.8?1:(1-a)/.2)*(.75+.25*Math.sin(now/22));f.core.material.opacity=op;f.halo.material.opacity=.55*op;
   f.s1.position.copy(A);f.s1.material.opacity=op;f.s2.position.copy(B);f.s2.material.opacity=op;const k=1+.35*Math.sin(now/40);f.s2.scale.set(1.4*k,1.4*k,1);
   if(a>.97)for(const s of f.extra)s.parent&&s.parent.remove(s);return}
  if(f.tipo=='moedas'){const B=V3(f.para,.5);for(const it of f.itens){const t=Math.min(1,Math.max(0,(a-it.atraso)/.55));const A=V3(it.de,.4);
    it.s.visible=t>0&&t<1;it.s.position.lerpVectors(A,B,t);it.s.position.y+=Math.sin(t*Math.PI)*2.6}return}
  for(const it of f.itens){const r=.2+a*1.1;it.s.position.set(Math.cos(it.a)*r,a*1.2,Math.sin(it.a)*r);const s=.6+a*1.4;it.s.scale.set(s,s,1);it.s.material.opacity=.8*(1-a)}},
 // fogo e fumaça (ou água, ou poeira) enquanto o desastre dura
 cenaDes(e,now){const d=e.des,g=e._g,ativo=d&&S.t-d.t<d.dura;
  if(e._des&&(!ativo||e._des.t!==d.t)){g.remove(e._des.m);e._des.m.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});e._des=null}
  if(!ativo)return;
  if(!e._des){const m=new THREE.Group(),fogo=[],fum=[],agua=d.tipo=='enchente',poeira=d.tipo=='desabamento';
   if(agua){const w=new THREE.Mesh(new THREE.CircleGeometry(3.4,32),new THREE.MeshBasicMaterial({color:0x2f78d8,transparent:true,opacity:.55,depthWrite:false}));w.rotation.x=-Math.PI/2;w.position.y=.17;m.add(w);fogo.push(w)}
   else if(!poeira)for(let i=0;i<16;i++){const s=i%4?SPR(i%2?0xff4a00:0xff7b00,1,.9,false):SPR(0xffd84a,1,.8);m.add(s);fogo.push(s)}
   for(let i=0;i<12;i++){const s=SPR(poeira?0xb8a58c:d.tipo=='vazamento de gás'?0x9fb36a:0x4a4a4a,1.4,.5,false);m.add(s);fum.push(s)}
   m.position.set(X(d.x),0,Z(d.y));g.add(m);e._des={t:d.t,m,fogo,fum,agua}}
  const D=e._des,k=Math.max(0,Math.min(1,1-(S.t-d.t-d.dura*.6)/(d.dura*.4))),top=d.topo;
  D.fogo.forEach((s,i)=>{if(D.agua){const q=1+.05*Math.sin(now/380);s.scale.set(q,q,q);s.material.opacity=.55*k;return}
   const a=i/16*6.283,r=.8+.25*Math.sin(i*1.7),fl=((now/700)+i*.37)%1;s.position.set(Math.cos(a)*r,.25+((i*.37)%1)*top+fl*.5,Math.sin(a)*r);const f=(.32+.3*Math.abs(Math.sin(now/85+i*1.3)))*(1-fl*.5)*k;s.scale.set(f,f*1.6,1)});
  D.fum.forEach((s,i)=>{const c=((now/2800)+i/12)%1;s.position.set(Math.sin(i*2.1)*.7+c*1,top+.3+c*4.5,Math.cos(i*1.3)*.7);const sc=(1+c*2.4)*Math.max(.2,k);s.scale.set(sc,sc,1);s.material.opacity=.5*(1-c)*k})}
}});
