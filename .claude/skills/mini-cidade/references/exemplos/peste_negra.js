/* CARTUCHO: Peste negra, com valores históricos aproximados (Europa, 1347–1351).
   Exemplo de como transformar dados reais em parâmetros:
   - mortalidade da forma bubônica sem tratamento: ~30% a 75%  -> letB = 60
   - mortalidade da forma pneumônica: perto de 100%             -> letP = 95
   - incubação: 2 a 8 dias                                      -> inc = 4
   - a doença vem de pulgas de ratos (bubônica) e passa de pessoa pra pessoa pela tosse (pneumônica)
   - a Europa perdeu algo entre 30% e 50% da população
   "intensidade" multiplica a força da peste (1 = histórico). */
SIM.registrar('peste_negra',api=>{const{S,rnd,ri,pick,clamp,mem,log,kill,caption,addKey,isKey,hh,vr,GOV}=api;
const ativo=p=>p.pst&&p.pst.st!='rec';
return{
 nome:'Peste negra (dados reais)',tinta:'#c8a27a',
 desc:'Baseada na Peste Negra (1347–1351), com valores aproximados. Ela matou algo entre 30% e 50% da Europa. A forma bubônica, passada por pulgas de ratos, matava uns 30% a 75% sem tratamento. A pneumônica, que passa pela tosse, chegava perto de 100%. A cidade vira medieval (sem carros, medicina fraca). A intensidade multiplica a força da peste.',
 mundo:{carros:false,medicina:.08},
 params:[
  {id:'intens',rot:'Intensidade (1 = histórico)',tipo:'num',val:1,min:.1,max:5,step:.1},
  {id:'letB',rot:'Letalidade bubônica (%)',tipo:'num',val:60,min:0,max:100},
  {id:'letP',rot:'Letalidade pneumônica (%)',tipo:'num',val:95,min:0,max:100},
  {id:'pneu',rot:'Casos que viram pneumônica (%)',tipo:'num',val:15,min:0,max:100},
  {id:'inc',rot:'Incubação (dias)',tipo:'num',val:4,min:1,max:10},
  {id:'dias',rot:'Duração da doença (dias)',tipo:'num',val:6,min:1,max:20},
  {id:'ratos',rot:'Casas com ratos no início',tipo:'num',val:4,min:1,max:60}],
 inicio(e){e.rat=new Map();e.mortos=0;e.tot=0;e.cur=0;e.fug=0;e.pico=0;e.dia=-1;e.pop0=S.people.filter(p=>p.alive&&!p.fled).length;
  for(const p of S.people){p.pst=null;p.pK=false}
  for(let i=0;i<e.cfg.ratos;i++)e.rat.set(pick(S.homes),.6+rnd()*.4);
  caption('A PESTE CHEGOU','#e0c09a');log(`Um navio trouxe ratos doentes. ${e.cfg.ratos} casas já têm ratos infectados.`)},
 pegar(p,e,forma){p.pst={st:'inc',t0:S.t,f:forma};e.tot++;if(e.tot==1)addKey(p,'Primeiro infectado','#e0c09a')},
 grupo(k,arr,e){const tos=arr.filter(p=>p.pst&&p.pst.st=='sint'&&p.pst.f=='p').length;if(!tos)return;
  for(const p of arr){if(p.pst)continue;if(rnd()<1-(1-.02*e.cfg.intens*(1.2-p.saude/120))**tos){this.pegar(p,e,'p');mem(p,'Ficou perto de alguém tossindo sangue.')}}},
 querer(p,e){if(e.fim)return;if(p.flee)return'edge';if(p.pst&&p.pst.st=='sint')return'home';const h=hh();
  if(p.pK&&p.fe>80&&h>=9&&h<16)return'plaza';
  if(p.pK&&p.medo>60&&(h>=17||h<7))return'home'},
 hora(n,e){if(e.fim)return;const I=e.cfg.intens,dia=Math.floor(S.t/1440);
  if(dia!==e.dia||n>1){e.dia=dia;const novos=[];
   for(const[h,l]of e.rat)if(rnd()<.75*I*l){const perto=S.homes.filter(o=>Math.abs(o.cx-h.cx)+Math.abs(o.cy-h.cy)<10);novos.push(perto.length?pick(perto):pick(S.homes))}
   for(const w of novos)e.rat.set(w,Math.min(1,(e.rat.get(w)||0)+.45));
   const devotos=S.people.filter(p=>p.alive&&p.pK&&p.fe>80).length;if(devotos>=6&&!e.proc){e.proc=true;caption('PROCISSÃO NA PRAÇA','#ffd166');log(`${devotos} devotos fazem procissão na praça pedindo o fim da peste.`)}}
  let c=0;
  for(const p of S.people){if(!p.alive||p.fled)continue;
   if(!p.pst&&p.inside&&p.at&&e.rat.has(p.at)&&rnd()<1-(1-.011*I*e.rat.get(p.at)*(1.3-p.saude/100))**n){this.pegar(p,e,rnd()<e.cfg.pneu/100?'p':'b');mem(p,'Foi picado(a) por pulgas.')}
   if(p.pst){const f=p.pst,age=(S.t-f.t0)/1440;
    if(f.st=='inc'&&age>e.cfg.inc*(f.f=='p'?.4:1)){f.st='sint';mem(p,f.f=='p'?'Tosse com sangue. É a peste dos pulmões.':'Ínguas enormes no pescoço. É a peste.');for(const o of p.home.occ)if(o!==p)o.pK=true;p.pK=true;if(isKey(p))log(`${p.name} pegou a peste.`)}
    else if(f.st=='sint'&&age>e.cfg.inc+e.cfg.dias){const L=(f.f=='p'?e.cfg.letP:e.cfg.letB)/100*(1.15-p.saude/300)*(1-(S.mundo.medicina??1)*.3)*Math.min(1.4,.8+I*.2);
     if(rnd()<Math.min(.99,L)){kill(p,'Morreu de peste.');e.mortos++;if(isKey(p)||e.mortos%25==0)log(`${p.name} morreu de peste. Já são ${e.mortos} mortos.`)}
     else{p.pst={st:'rec'};e.cur++;mem(p,'Sobreviveu à peste.')}}}
   if(p.alive&&ativo(p))c++;
   if(p.alive&&p.pK&&!p.flee&&!ativo(p)&&p.din>25000&&p.medo>45&&rnd()<.02*n){p.flee=true;e.fug++;mem(p,'Pegou o dinheiro e fugiu pro campo.');if(e.fug==1){addKey(p,'Primeiro rico a fugir','#ffd166');log(`${p.name}, um dos mais ricos, fugiu pro campo.`)}}}
  {const dd=(S.t-e.t0)/1440,dec=(.025+.012*dd/7)/24*n;for(const[h,l]of e.rat){const nl=l-dec;if(nl<=0)e.rat.delete(h);else e.rat.set(h,nl)}}
  e.pico=Math.max(e.pico,c);
  if(c==0&&e.tot>0&&!e.rat.size&&!e.fim){e.fim=true;caption('A PESTE PASSOU','#e0c09a');log(`A peste acabou. ${e.tot} adoeceram e ${e.mortos} morreram (${Math.round(e.mortos/Math.max(1,e.pop0)*100)}% da cidade).`)}
  else if(!e.fim&&e.tot==0&&!e.rat.size){e.fim=true;log('Os ratos morreram antes de a peste pegar alguém.')}},
 diaRapido(al,e){},
 crise(e){if(e.fim)return;const al=S.people.filter(p=>p.alive&&!p.fled).length||1,c=S.people.filter(p=>p.alive&&ativo(p)).length;return{tipo:'doenca',g:clamp(c/al*4+e.mortos/al*8),leis:['quarentena']}},
 cor(p){if(p.flee)return 0xef476f;if(p.pst){if(p.pst.st=='rec')return 0x90caf9;if(p.pst.st=='inc')return 0xbcaaa4;return p.pst.f=='p'?0x3e2723:0x6d4c41}if(p.pK)return 0xffb703},
 cabeca(p){if(p.pst&&p.pst.st=='sint')return 0xc9b8a0},
 humor(p){return p.pst&&p.pst.st=='sint'?-40:p.pK?-25:0},
 status(p){if(p.pst&&p.pst.st=='sint')return p.pst.f=='p'?'Com peste pneumônica':'Com peste bubônica';if(p.flee)return'Fugindo da peste'},
 pensa(p){if(p.pst&&p.pst.st=='sint')return vr(p,['Que dor… será que eu escapo?','Tragam um padre.','Tô queimando de febre.']);if(p.pst&&p.pst.st=='rec')return'Escapei da peste. Deus quis assim.';if(p.flee)return'Vou pro campo até isso passar.';if(p.pK)return p.fe>80?'É castigo. Temos que rezar.':p.medo>60?'Não saio de casa. Nem pra praça.':'Tem gente morrendo na rua de baixo…'},
 stats(e){const al=S.people.filter(p=>p.alive&&!p.fled);return[['doentes agora',al.filter(ativo).length,1],['casas com ratos',e.rat.size],['mortos',e.mortos,e.mortos>0],['% da cidade morta',Math.round(e.mortos/Math.max(1,e.pop0)*100)+'%'],['sobreviveram',e.cur],['fugiram pro campo',e.fug]]}
}});
