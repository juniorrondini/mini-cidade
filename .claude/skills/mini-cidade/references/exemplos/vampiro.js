/* CARTUCHO: Vampiro solto (evento surpresa, um agente com personalidade própria). */
SIM.registrar('vampiro',api=>{const{S,rnd,ri,pick,clamp,bell,mem,log,kill,caption,addKey,pos,d2,hh,night,dur,GOV,VIS,W,H,B,COLS,ROWS,SPD,vr,lugar}=api;
return{
  nome:'Vampiro solto',tinta:'#b15cff',
  desc:'Um morador qualquer vira vampiro, com cautela, crueldade e carisma sorteados. Ninguém controla o que ele faz; a cidade reage do jeito de cada um.',
  params:[{id:'qtd',rot:'Quantos vampiros',tipo:'num',val:1,min:1,max:10}],
  inicio(e){for(const p of S.people){if(!p.vp)p.vp={k:false,b:0,sus:-1}}
   S.vampVit=0;for(let i=0;i<e.cfg.qtd;i++){const c=S.people.filter(p=>p.alive&&!p.fled&&!p.vamp&&p.age>=16&&!p.mayor);if(c.length){const v=pick(c);this.virar(v);addKey(v,e.cfg.qtd>1?'Vampiro original':'O vampiro','#c77dff')}}
   caption('VAMPIRO À SOLTA','#c77dff')},
  virar(h,by){h.vamp={caut:ri(0,100),cru:ri(0,100),car:ri(0,100),fome:0};h.vamp.lim=40+h.vamp.caut*.4;h.hunter=h.stake=h.flee=false;h.goal=null;
   mem(h,by?`Mordido(a) por ${by.first}. Virou vampiro.`:'Acordou com sede de sangue.');log(by?`${h.name} foi mordido(a) por ${by.name} e virou vampiro.`:`${h.name} virou vampiro. Ninguém sabe.`)},
  baseV:p=>clamp(.4+(p.fe-p.cet)/90+(p.medo-50)/250+rnd()*.3-.15),
  querer(p){if(p.vamp)return night()&&p.vamp.fome>p.vamp.lim?'hunt':'home';
   if(!p.vp)return;if(p.hunter&&night())return'patrol';if(p.stake&&!night())return'stake';
   const h=hh();if(p.vp.b>.6&&p.medo>40&&(h>=18||h<7))return'home'},
  destino(p,g){if(g=='stake'){const s=S.people[p.vp.sus];return s?s.home.door:p.home.door}},
  chegou(p,g){if(g=='stake'){this.estaca(p);return true}},
  agir(p,dt){
   if(p.vamp&&p.goal=='hunt'){this.cacar(p,dt);return true}
   if(p.hunter&&!p.inside&&night())for(const v of S.vamps)if(v.alive&&!v.inside&&d2(p,v)<1.6){this.lutar(p,v);break}
  },
  escolher(v){const c=v.vamp,out=S.people.filter(h=>h.alive&&!h.fled&&!h.inside&&!h.vamp);let best=null,bd=1e9;
   for(const h of out){if(c.caut>50&&out.some(o=>o!==h&&d2(o,h)<25))continue;const d=d2(v,h);if(d<bd){bd=d;best=h}}
   if(!best&&c.fome>85&&c.cru>55){const ins=S.people.filter(h=>h.alive&&!h.vamp&&h.inside&&h.at&&h.at.kind=='home');if(ins.length)best=pick(ins)}return best},
  cacar(v,dt){
   if(v.inside&&v.at){v.x=v.at.door.x;v.y=v.at.door.y;v.inside=false;v.at=null}
   if(!v.tgt||!v.tgt.alive||v.tgt.fled||v.tgt.vamp||Math.floor(S.t)%15==0)v.tgt=this.escolher(v);
   let tp=v.tgt?pos(v.tgt):null;if(!tp){if(!v.wp||d2(v,v.wp)<1)v.wp={x:rnd()*W,y:rnd()*H};tp=v.wp}
   const dx=tp.x-v.x,dy=tp.y-v.y,d=Math.hypot(dx,dy),mv=SPD*dt*1.4;v.moving=true;
   if(d<=mv+.4&&v.tgt){v.x=tp.x;v.y=tp.y;this.morder(v,v.tgt)}else if(d>0){v.x+=dx/d*Math.min(mv,d);v.y+=dy/d*Math.min(mv,d);v.dir=Math.atan2(dx,dy)}},
  morder(v,h,rapido){v.vamp.fome=0;v.tgt=null;const q=pos(h);VIS.burst(q.x,q.y,0xff2d55);
   let wit;if(rapido){wit=[];for(let i=0,n=ri(0,Math.max(0,3-Math.floor(v.vamp.caut/35)));i<n;i++)wit.push(pick(S.people))}
   else wit=S.people.filter(o=>o!==h&&o!==v&&o.alive&&!o.fled&&(h.inside?o.inside&&o.at===h.at:!o.inside&&d2(o,v)<49));
   if(rnd()<v.vamp.car/100*.45)this.virar(h,v);
   else{kill(h,`Atacado(a) por ${v.first}, o vampiro.`);S.vampVit=(S.vampVit||0)+1;if(S.vampVit==1)addKey(h,'Primeira vítima','#ff2d55');log(`${h.name} foi atacado(a) por ${v.name}.`);
    for(const o of h.home.occ)if(o.alive&&!o.vamp&&o!==h){o.vp.k=true;o.vp.b=Math.max(o.vp.b,.55);o.luto=1;mem(o,`${h.first} foi encontrado(a) morto(a). Marcas no pescoço.`)}}
   for(const o of wit){if(!o.alive||o.vamp||o===h||o===v)continue;o.vp.k=true;o.vp.b=Math.max(o.vp.b,.9);if(rnd()<.6)o.vp.sus=v.id;mem(o,`Viu ${o.vp.sus==v.id?v.first:'um vulto'} atacar ${h.first}!`)}},
  lutar(h,v){
   if(rnd()<(h.cor*.6+h.agr*.4)/100*.5){kill(v,`Destruído(a) por ${h.first}.`);h.vp.b=1;mem(h,`Enfrentou ${v.first} e venceu!`);log(`${h.name} destruiu o vampiro ${v.name}!`);VIS.burst(v.x,v.y,0x4cc9f0);caption('VAMPIRO DESTRUÍDO','#4cc9f0')}
   else{mem(h,`Enfrentou ${v.first} e perdeu.`);this.morder(v,h)}},
  estaca(p){const s=S.people[p.vp.sus];p.stake=false;p.goal=null;if(!s||!s.alive)return;
   if(s.vamp){if(s.inside&&rnd()<.75){kill(s,`Destruído(a) por ${p.first} enquanto dormia.`);mem(p,`Achou ${s.first} dormindo e acabou com ele(a).`);log(`${p.name} achou ${s.name} de dia e destruiu o vampiro.`);caption('VAMPIRO DESTRUÍDO','#4cc9f0')}else mem(p,`Foi atrás de ${s.first}, mas não achou.`)}
   else{p.vp.sus=-1;mem(p,`Foi atrás de ${s.first}… era inocente.`);mem(s,`${p.first} me acusou de ser vampiro!`);log(`${p.name} acusou ${s.name} por engano.`)}},
  conversa(a,b){if(!a.vp||!b.vp)return;
   if(b.vamp){if(a.vp.sus==b.id)b.vamp.caut=Math.min(100,b.vamp.caut+4);return}
   if(a.vamp){if(b.vp.k){b.vp.b=clamp(b.vp.b*(1-a.vamp.car/350));if(b.vp.sus==a.id&&rnd()<a.vamp.car/200){b.vp.sus=-1;mem(b,`${a.first} me convenceu que é inocente.`)}}return}
   if(a.vp.k&&rnd()<.3+Math.abs(a.vp.b-.5)){
    if(!b.vp.k){b.vp.k=true;b.vp.b=clamp(.5*this.baseV(b)+.5*a.vp.b);mem(b,`${a.first} falou de um vampiro na cidade.`)}
    else b.vp.b=clamp(b.vp.b+(a.vp.b-b.vp.b)*.05*(1.1-b.cet/100));
    if(a.vp.sus>=0&&a.vp.b>.6&&b.vp.sus<0&&rnd()<.3+b.agr/300){b.vp.sus=a.vp.sus;mem(b,`Ouviu que o vampiro é ${S.people[a.vp.sus].first}.`)}}},
  hora(n,e){for(const p of S.people){if(!p.alive||p.fled)continue;
   if(p.vamp){p.vamp.fome=Math.min(100,p.vamp.fome+3*n);continue}
   if(!p.hunter&&!p.flee&&((p.vp.b>.6&&(p.cor*.7+p.agr*.3)>62)||(GOV.lei('patrulha')&&p.vp.k&&p.cor>55&&p.age>=18&&GOV.obedece(p)))){p.hunter=true;mem(p,GOV.lei('patrulha')?'Entrou na patrulha da prefeitura.':'Resolveu caçar o vampiro.');if(!S.keys.some(k=>k.role=='Primeiro caçador'))addKey(p,'Primeiro caçador','#4cc9f0');if(p.star)log(`${p.name} virou caçador(a).`)}
   if(p.hunter&&!p.stake&&p.vp.sus>=0&&S.people[p.vp.sus].alive&&rnd()<.3*n)p.stake=true}},
  dia(){for(const p of S.people)if(p.alive&&p.vp&&p.vp.k)p.vp.b=clamp(p.vp.b-.008*p.cet/100)},
  diaRapido(al,e){for(const v of al.filter(p=>p.vamp&&p.alive)){v.vamp.fome=Math.min(100,v.vamp.fome+60);
    if(v.vamp.fome>v.vamp.lim&&!(v.vamp.caut>60&&rnd()<.4)){const hs=al.filter(h=>h.alive&&!h.vamp);if(hs.length)this.morder(v,pick(hs),1)}}
   for(const p of al)if(p.alive&&p.stake&&rnd()<.5){const s=S.people[p.vp.sus];if(s&&s.alive&&s.vamp){if(rnd()<.6){kill(s,`Destruído(a) por ${p.first}.`);log(`${p.name} destruiu o vampiro ${s.name}.`)}}else if(s){p.vp.sus=-1;mem(p,`Acusou ${s.first} por engano.`)}p.stake=false}},
  crise(){const al=S.people.filter(p=>p.alive&&!p.fled),v=al.filter(p=>p.vamp).length;if(!v)return;const k=al.filter(p=>p.vp&&p.vp.k&&!p.vamp).length;return{tipo:'vampiro',g:clamp((S.vampVit||0)/al.length*25+k/al.length*.5)}},
  cor(p){if(p.vamp)return 0x6a1b9a;if(p.hunter)return 0x4cc9f0;if(p.vp&&p.vp.k)return p.vp.b>.6?0xffb703:0x9fb3d9},
  humor(p){return p.vp&&p.vp.k&&p.vp.b>.6&&p.medo>50?-25:0},
  status(p){if(p.vamp)return p.goal=='hunt'?'Vampiro · caçando':'Vampiro · '+(p.inside?'dormindo':'voltando pra casa');if(p.goal=='patrol')return'Patrulhando a noite';if(p.goal=='stake')return'Indo atrás do suspeito'},
  pensa(p){if(p.vamp){const v=p.vamp;if(night()&&v.fome>v.lim)return v.caut>50?'A fome aperta. Preciso de alguém sozinho.':'Qualquer um serve. Tô com fome.';return v.caut>60?'Ninguém pode desconfiar de mim.':v.cru>60?'Essa cidade é um banquete.':'Durmo de dia, caço à noite.'}
   if(p.hunter)return p.vp.sus>=0?`Eu sei que é ${S.people[p.vp.sus].first}. Vou atrás.`:'Se esse vampiro aparecer, eu enfrento.';
   if(p.vp&&p.vp.k){if(p.vp.b>.6)return p.medo>40?'À noite eu não saio de casa nem a pau.':'Tem um vampiro aqui. Fico de olho.';return'Vampiro? O povo inventa cada coisa.'}},
  stats(){const al=S.people.filter(p=>p.alive&&!p.fled),hum=al.filter(p=>!p.vamp);
   return[['vampiros vivos',al.filter(p=>p.vamp).length,1],['sabem do vampiro',hum.filter(p=>p.vp.k).length],['com medo',hum.filter(p=>p.vp.k&&p.vp.b>.6).length],['caçadores',hum.filter(p=>p.hunter).length]]}
 }});
