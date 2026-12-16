/* CARTUCHO: Meteoro com aviso (evento com prazo avisado).
   Um relógio mágico aparece na praça. Cada morador acredita ou não pela personalidade. */
SIM.registrar('meteoro',api=>{const{S,rnd,ri,pick,clamp,bell,mem,log,kill,caption,addKey,pos,d2,hh,night,dur,GOV,VIS,W,H,B,COLS,ROWS,SPD,vr,lugar}=api;
return{
  nome:'Meteoro com aviso',tinta:'#ff8c42',
  desc:'Um relógio mágico surge na praça com a contagem. Quem passa vê; o resto só sabe se alguém contar. Cada um acredita ou não pelo próprio jeito.',
  params:[{id:'prazo',rot:'Cai daqui a',tipo:'tempo',val:10,un:1440},{id:'raio',rot:'Raio da destruição',tipo:'num',val:24,min:5,max:60}],
  inicio(e){
   e.impact=S.t+e.cfg.prazo;e.x=ri(14,W-14);e.y=ri(10,H-10);e.r=e.cfg.raio;e.pct=-1;
   for(const p of S.people){p.met={k:false,b:0};p.flee=false}
   for(const p of S.people)if(p.alive&&p.goal=='plaza'&&!p.path.length)this.ver(p);
   VIS.clock(true);caption('RELÓGIO DO FIM','#ff8c42');log(`Um relógio mágico apareceu na praça: o meteoro cai em ${dur(e.cfg.prazo)}.`);
  },
  base:p=>clamp(.45+(p.fe-p.cet)/90+(p.medo-50)/250+rnd()*.3-.15),
  ver(p){p.met.k=true;p.met.b=this.base(p);if(p.met.b>.75&&!S.keys.some(k=>k.role=='Primeiro a acreditar'))addKey(p,'Primeiro a acreditar','#ff8c42');mem(p,`Viu o relógio na praça. ${p.met.b>.6?'Acreditou.':p.met.b<.35?'Riu da cara dele.':'Ficou cismado.'}`)},
  querer(p,e){if(!e.done&&p.flee)return'edge'},
  grupo(k,arr,e){if(k=='plaza'&&!e.done)for(const p of arr)if(!p.met.k)this.ver(p)},
  conversa(a,b,e){if(e.done||!a.met.k||rnd()>.3+Math.abs(a.met.b-.5))return;
   if(!b.met.k){b.met.k=true;b.met.b=clamp(.5*this.base(b)+.5*a.met.b);mem(b,`${a.first} contou do meteoro. ${b.met.b>.6?'Acreditou.':b.met.b<.35?'Achou bobagem.':'Ficou na dúvida.'}`)}
   else b.met.b=clamp(b.met.b+(a.met.b-b.met.b)*.05*(1.1-b.cet/100))},
  hora(n,e){if(e.done)return;const left=(e.impact-S.t)/60;
   for(const p of S.people){if(!p.alive||p.fled||p.vamp)continue;
    if(left<24&&rnd()<(p.inside?.15:.6)*n){if(!p.met.k){p.met.k=true;mem(p,'Viu uma bola de fogo no céu.')}p.met.b=Math.max(p.met.b,.3+(1-p.cet/100)*.6)}
    const lim=4+(p.medo/100)**1.5*120+(p.met.b-.6)*60;
    if(p.met.k&&p.met.b>.6&&!p.flee&&left<lim&&!(p.cor>75&&p.medo<35)){p.flee=true;p.hunter=false;mem(p,'Decidiu fugir da cidade.');if(!S.keys.some(k=>k.role=='Primeiro a fugir'))addKey(p,'Primeiro a fugir','#ef476f');if(p.star)log(`${p.name} decidiu fugir.`)}}},
  dia(e){if(e.done)return;const left=(e.impact-S.t)/1440;
   for(const p of S.people)if(p.alive&&p.met.k&&left>30)p.met.b=clamp(p.met.b-.012*(.3+p.cet/100));
   const al=S.people.filter(p=>p.alive&&!p.fled),b=al.filter(p=>p.met.k&&p.met.b>.6).length,pct=Math.round(b/al.length*100);
   if(Math.abs(pct-e.pct)>=10){e.pct=pct;log(`${pct}% acreditam no meteoro. Faltam ${dur(e.impact-S.t)}.`)}},
  diaRapido(al,e){if(e.done)return;for(const p of al)if(!p.met.k&&p.soc>45&&rnd()<.3)this.ver(p)},
  rapidoAte:e=>e.done?null:e.impact-3*1440,
  passo(e){if(!e.done&&S.t>=e.impact)this.impacto(e)},
  impacto(e){e.done=true;let k=0,s=0;
   for(const p of S.people){if(!p.alive||p.fled)continue;const q=pos(p);if((q.x-e.x)**2+(q.y-e.y)**2<e.r*e.r){kill(p,'Atingido(a) pelo meteoro.');k++}else s++}
   const f=S.people.filter(p=>p.fled).length;VIS.impact(e);caption('IMPACTO!','#ff5a36');
   log(`O meteoro caiu. ${k} morreram, ${f} fugiram, ${s} ficaram e sobreviveram.`);e.res={k,f,s}},
  crise(e){if(e.done)return;return{tipo:'meteoro',g:e.impact-S.t<7*1440?.6:.3}},
  cor(p){if(p.flee||p.goal=='edge')return 0xef476f;if(p.met&&p.met.k)return p.met.b>.6?0xffb703:0x9fb3d9},
  humor(p){return p.met&&p.met.k&&p.met.b>.6?-30:0},
  pensa(p,e){if(e.done||!p.met||!p.met.k)return;const left=e.impact-S.t;
   if(p.flee)return`Faltam ${dur(left)}. Vou embora antes que seja tarde.`;
   if(p.met.b>.6)return p.cor>75&&p.medo<35?'Vai cair, sim. E eu quero ver de perto.':`Aquele relógio não mente. Faltam ${dur(left)}.`;
   if(p.met.b<.35)return'Relógio mágico? Isso é pegadinha de alguém.';return'Não sei o que pensar desse relógio…'},
  stats(e){const al=S.people.filter(p=>p.alive&&!p.fled);
   if(e.done)return[['caiu','sim'],['mortos',e.res.k,1],['fugiram',e.res.f],['sobreviveram',e.res.s]];
   return[['cai em',dur(e.impact-S.t),e.impact-S.t<1440],['sabem',al.filter(p=>p.met.k).length],['acreditam',al.filter(p=>p.met.k&&p.met.b>.6).length],['fugindo / fugiram',S.people.filter(p=>p.flee).length]]},
  visual(e,now){VIS.meteor(e,now)},
  pino(e){if(e.done)return;const pz=lugar('praca');return{x:pz.ix+3,y:pz.iy+1.2,h:4.5,txt:dur(e.impact-S.t)}},
  remover(){VIS.limparMeteoro()}
 }});
