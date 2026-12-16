/* CARTUCHO: Apocalipse zumbi (evento surpresa que se espalha por mordida). */
SIM.registrar('zumbi',api=>{const{S,rnd,ri,pick,clamp,bell,mem,log,kill,caption,addKey,pos,d2,hh,night,dur,GOV,VIS,W,H,B,COLS,ROWS,SPD,vr,lugar}=api;
return{
  nome:'Apocalipse zumbi',tinta:'#8bc34a',
  desc:'Alguns moradores viram zumbis e andam atrás de quem está na rua. Quem é corajoso e agressivo enfrenta; quem tem medo se tranca em casa. Quem é mordido pode virar zumbi depois de umas horas.',
  params:[{id:'qtd',rot:'Zumbis no início',tipo:'num',val:2,min:1,max:30},{id:'vel',rot:'Velocidade (1 a 3)',tipo:'num',val:1,min:1,max:3},{id:'vira',rot:'Mordido vira zumbi (%)',tipo:'num',val:80,min:0,max:100}],
  inicio(e){e.vit=0;e.abat=0;for(const p of S.people){p.zk=false;p.zLuta=false;p.zInf=null}
   for(let i=0;i<e.cfg.qtd;i++){const c=S.people.filter(p=>p.alive&&!p.fled&&!p.zumbi&&!p.vamp&&!p.mayor&&p.age>=16);if(!c.length)break;const z=pick(c);this.virar(z);addKey(z,i?'Zumbi':'Zumbi zero','#8bc34a')}
   caption('ZUMBIS!','#8bc34a');log(`${e.cfg.qtd} morador(es) acordaram diferentes. Começou o apocalipse zumbi.`)},
  virar(p){p.zumbi={t0:S.t};p.zInf=null;p.flee=p.hunter=p.stake=p.zLuta=false;if(p.inside&&p.at){p.x=p.at.door.x;p.y=p.at.door.y}p.inside=false;p.at=null;p.goal='zumbi';p.path=[];mem(p,'Virou zumbi.')},
  querer(p){if(p.zumbi)return'zumbi';if(p.zInf)return;if(p.zk){if(p.zLuta)return'patrol';if(p.medo>35)return'home'}},
  agir(p,dt,e){
   if(p.zumbi){if(!p.zt||!p.zt.alive||p.zt.inside||p.zt.zumbi||p.zt.fled||Math.floor(S.t)%10==0){p.zt=null;let bd=196;for(const h of S.people){if(!h.alive||h.fled||h.inside||h.zumbi)continue;const d=d2(p,h);if(d<bd){bd=d;p.zt=h}}}
    let tp=p.zt;if(!tp){if(!p.wp||d2(p,p.wp)<1)p.wp={x:ri(0,COLS)*B+(rnd()-.5)*.6,y:ri(0,ROWS)*B+(rnd()-.5)*.6};tp=p.wp}
    const dx=tp.x-p.x,dy=tp.y-p.y,d=Math.hypot(dx,dy),mv=SPD*dt*(.3+.3*e.cfg.vel);p.moving=true;
    if(p.zt&&d<.5)this.morder(p,p.zt,e);else if(d>0){p.x+=dx/d*Math.min(mv,d);p.y+=dy/d*Math.min(mv,d);p.dir=Math.atan2(dx,dy)}return true}
   if(p.zInf&&S.t-p.zInf>120){this.virar(p);log(`${p.name} virou zumbi.`);return true}
   if(!p.inside)for(const z of S.zs){const d=d2(p,z);if(d<64){if(!p.zk){p.zk=true;mem(p,`Viu ${z.first} virado(a) em zumbi!`)}if(p.zLuta&&d<1.3){this.lutar(p,z,e);break}}}},
  lutar(h,z,e){if(!z.alive)return;if(rnd()<(h.cor*.5+h.agr*.5)/100*.55){kill(z,`Derrubado(a) por ${h.first}.`);e.abat++;mem(h,`Derrubou o zumbi ${z.first}!`);VIS.burst(z.x,z.y,0x4cc9f0);if(h.star||S.keys.some(k=>k.p==h))log(`${h.name} derrubou um zumbi.`)}else{mem(h,`Enfrentou ${z.first} e foi mordido(a).`);this.morder(z,h,e)}},
  morder(z,h,e){e.vit++;z.zt=null;const q=pos(h);VIS.burst(q.x,q.y,0x8bc34a);
   for(const o of S.people)if(o.alive&&!o.zumbi&&o!==h&&!o.inside&&d2(o,h)<64){o.zk=true}
   if(e.vit==1)addKey(h,'Primeira vítima','#ff2d55');
   if(rnd()<e.cfg.vira/100){h.zInf=S.t;h.zk=true;mem(h,`Foi mordido(a) por ${z.first}…`);log(`${h.name} foi mordido(a) por um zumbi.`)}
   else{kill(h,'Atacado(a) por um zumbi.');log(`${h.name} não resistiu a um ataque zumbi.`)}},
  hora(n,e){if(e.fim)return;let zs=0,hum=0;
   for(const p of S.people){if(!p.alive||p.fled)continue;if(p.zumbi){zs++;continue}hum++;
    if(p.zk&&!p.zLuta&&p.age>=16&&!p.zInf&&((p.cor*.6+p.agr*.4)>64||(GOV.lei('patrulha')&&p.cor>55&&GOV.obedece(p)))){p.zLuta=true;mem(p,'Pegou um taco. Vai enfrentar os zumbis.');if(!S.keys.some(k=>k.role=='Primeiro a lutar'))addKey(p,'Primeiro a lutar','#4cc9f0')}}
   if(!zs&&!S.people.some(p=>p.alive&&p.zInf)){e.fim=true;caption('CIDADE SALVA','#4cc9f0');log(`O último zumbi caiu. ${e.vit} mordidas, ${e.abat} zumbis derrubados.`)}
   else if(!hum){e.fim=true;caption('FIM DA HUMANIDADE','#ff2d55');log('Não sobrou nenhum humano na cidade.')}},
  conversa(a,b){if(a.zk&&!b.zk&&!a.zumbi&&!b.zumbi&&rnd()<.5){b.zk=true;mem(b,`${a.first} contou que tem zumbi na rua.`)}},
  diaRapido(al,e){const zs=al.filter(p=>p.zumbi&&p.alive),hum=al.filter(p=>!p.zumbi&&p.alive);
   for(const p of al)if(p.zInf&&p.alive){this.virar(p)}
   for(const z of zs)for(let i=0,n=ri(0,e.cfg.vel+1);i<n;i++){const h=pick(hum);if(h&&h.alive&&!h.zumbi&&!(h.medo>35&&h.zk&&rnd()<.7))this.morder(z,h,e)}
   for(const h of hum)if(h.alive&&h.zLuta&&rnd()<.3){const z=pick(zs);if(z&&z.alive)this.lutar(h,z,e)}
   for(const h of hum)if(rnd()<.5)h.zk=true},
  crise(e){if(e.fim)return;const al=S.people.filter(p=>p.alive&&!p.fled),z=al.filter(p=>p.zumbi).length;return{tipo:'zumbi',g:clamp(z/(al.length||1)*6+e.vit/(al.length||1)*3)}},
  cor(p){if(p.zumbi)return 0x4b5320;if(p.zInf)return 0x9acd32;if(p.zLuta)return 0x4cc9f0;if(p.zk)return 0xffb703},
  cabeca(p){if(p.zumbi)return 0x8fae7a;if(p.zInf)return 0xcfd8a8},
  humor(p){return p.zk&&!p.zumbi&&p.medo>40?-25:0},
  status(p){if(p.zumbi)return'Zumbi · '+(p.zt?'atrás de '+p.zt.first:'vagando');if(p.zInf)return'Mordido(a)… tem algo errado';if(p.zLuta&&!p.inside)return'Caçando zumbis'},
  pensa(p){if(p.zumbi)return vr(p,['Grrr…','Cééérebro…','Uuuhhh…','Fooome…']);if(p.zInf)return'Tô me sentindo estranho… e com muita fome.';if(p.zLuta)return vr(p,['Pode vir, zumbi. Tô pronto.','Mais um pra conta.','Ninguém mexe com a minha rua.']);if(p.zk)return p.medo>60?'Tranquei a porta. Ninguém entra.':'Tem que tomar cuidado lá fora.'},
  stats(e){const al=S.people.filter(p=>p.alive&&!p.fled);return[['zumbis',al.filter(p=>p.zumbi).length,1],['mordidos agora',al.filter(p=>p.zInf).length],['humanos vivos',al.filter(p=>!p.zumbi).length],['lutando',al.filter(p=>p.zLuta&&!p.zumbi).length],['zumbis derrubados',e.abat]]}
 }});
