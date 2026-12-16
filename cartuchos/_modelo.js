/* MODELO DE CARTUCHO — copie este arquivo, troque o id e preencha.
   Depois adicione <script src="cartuchos/SEU_ID.js"></script> no index.html, antes de <script>SIM.iniciar()</script>.
   Regras: use rnd()/ri()/pick() (nunca Math.random), pra mesma semente repetir o mesmo resultado.
   Guarde o estado do evento em `e` e o estado de cada pessoa em campos com nome próprio (ex.: p.calor).
   Exemplo completo no formato de vídeo: .claude/skills/mini-cidade/references/exemplos/meteoro_aviso.js

   PERGUNTA DO VÍDEO: ...?   NÚMERO QUE RESPONDE (manchete): ...
   DADOS REAIS (com fonte, aproximados): ...
   PARALELOS REAIS PRA NARRAÇÃO: ... */
SIM.registrar('modelo',api=>{const{S,rnd,ri,pick,clamp,mem,log,kill,caption,marco,addKey,isKey,hh,night,dur,data,fmtR,vr,GOV,VIS,lugar}=api;
return{
 nome:'Nome que aparece no menu',tinta:'#ff9f1c',manchete:'casos_pct',
 desc:'Uma ou duas frases explicando o que acontece. Se usar dados reais, diga de onde vêm e que são aproximados. "Cidade gêmea = 1" roda a mesma cidade sem a intervenção.',
 // mundo:{ano0:2026,mandato:4*365},   // calendário e eleição a cada 4 anos (pra simulações longas). Época: {carros:false,medicina:.1}
 params:[{id:'forca',rot:'Força (1 = normal)',tipo:'num',val:1,min:.1,max:5,step:.1},
         {id:'prazo',rot:'Acontece daqui a',tipo:'tempo',val:3,un:1440},
         {id:'controle',rot:'Cidade gêmea, sem a intervenção (1 = sim)',tipo:'num',val:0,min:0,max:1}],
 inicio(e){e.ctl=e.cfg.controle>=.5;for(const p of S.people)p.mod=null;e.casos=0;
  // protagonistas pelo perfil; {segue:true} = se morrer, a história continua com um herdeiro
  // const cet=S.people.filter(p=>p.alive&&p.age>=25).sort((a,b)=>b.cet-a.cet)[0];addKey(cet,'O cético','#9fb3d9',{segue:true});
  caption('TÍTULO GRANDE','#ff9f1c');marco('Dia zero: o que aconteceu no início, com nome, idade e número.')},
 // querer(p,e){ return 'home' | 'work' | 'plaza' | 'park' | 'edge' | 'patrol' | undefined }  -> muda pra onde a pessoa vai
 // agir(p,dt,e){ return true se você mesmo moveu a pessoa neste passo }
 // grupo(lugar,pessoas,e){ ... }     -> a cada 10 min, pra cada grupo de pessoas no mesmo lugar (contágio, boatos)
 // conversa(a,b,e){ ... }            -> a falou com b. Efeito pequeno (0,0005–0,003): cada um conversa várias vezes por dia
 hora(n,e){/* roda a cada hora (n=1) ou uma vez por dia no modo rápido (n=24) */},
 // dia(e){ ... crença, mercado, obras, marcos ... }  diaRapido(pessoas,e){ ... }  passo(e){ ... }
 // rapidoAte(e){ return minuto em que começa o momento decisivo (passos de 2 min) ou null }
 // plataforma(c,e){ return 'promessa do candidato sobre o tema' }   voto(v,c,e){ return número somado à nota }
 crise(e){if(e.fim||e.ctl)return;return{tipo:'outro',g:0,leis:['toque']}}, // g de 0 a 1: o prefeito reage conforme o estilo
 legenda(e){return `faltam ${dur(Math.max(0,e.t0+e.cfg.prazo-S.t))}`},  // linha embaixo do DIA/ANO
 barra(e){return[['moradores',S.people.filter(p=>p.alive&&!p.fled).length],['casos',e.casos]]}, // 4–5 números da barra de baixo
 stats(e){return[['casos',e.casos,1]]},
 serie(e){return{'casos':e.casos}},                                      // curva diária (gráfico no painel e nos scripts)
 resumo(e){const n=S.people.length;return{casos:e.casos,casos_pct:Math.round(e.casos/n*1000)/10}}, // só números, com recortes
 cor(p,e){/* cor da roupa no modo "cores por estado", ex.: if(p.mod) return 0xff0000 */},
 // cabeca(p,e){ cor da pele }  humor(p,e){ soma na felicidade (moderado) }  status(p,e){ texto curto }  pino(e){ {x,y,h,txt} }  remover(e){ limpar efeitos }
 pensa(p,e){/* balão de pensamento: return 'texto' */}
}});
