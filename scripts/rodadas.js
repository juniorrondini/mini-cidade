// Roda o mesmo cenário em várias cidades (sementes diferentes) e, se o cartucho tiver o parâmetro "controle",
// roda também a CIDADE GÊMEA de cada uma: mesma semente, mesmas pessoas, sem a intervenção.
//   node scripts/rodadas.js <cenario> <duração> [rodadas=10] [--semente 1] [--pop 1000] [--p id=valor] [--sem-gemea] [--paralelo 3]
// duração: 30 (dias), 6m (meses) ou 10a (anos).
// Saída: tabela com média, menor e maior de cada número, "em quantas das N" a cidade com evento ficou acima da gêmea,
// e uma pasta resultados/<cenario>-<data>/ com resumo.json e o dossiê de cada cidade (marcos, logs, linhas do tempo)
// pra escrever o roteiro.
const fs=require('fs'),path=require('path'),os=require('os');
const {abrir,rodar,lerArgs,lerDuracao}=require('./_motor');
const {pos,op}=lerArgs(process.argv.slice(2));
const [cen,dur,nTxt='10']=pos;
if(!cen||!dur){console.log('Uso: node scripts/rodadas.js <cenario> <duração: 30 | 6m | 10a> [rodadas=10] [--semente 1] [--pop 1000] [--p id=valor] [--sem-gemea]');process.exit(1)}
const N=+nTxt,dias=lerDuracao(dur),base=op.semente||1,pop=op.pop||1000;
const BASE=['comecaram','vivos','mortes','de_velhice','nasceram','fugiram','felicidade','crimes','patrimonio_medio','desemprego_pct','eleicoes','protestos','revoltas'];

function numeros(r){const m={};for(const k of BASE)m[k]=r[k];
 for(const e of r.eventos){const fonte=e.resumo||e.stats;for(const[k,v]of Object.entries(fonte||{}))if(typeof v=='number'&&isFinite(v))m[k]=v}return m}
const br=v=>v==null?'-':(Math.round(v*10)/10).toLocaleString('pt-BR');

(async()=>{const {browser,erros,pagina}=await abrir();const t0=Date.now();
 try{
  const p0=await pagina();
  const temControle=await p0.evaluate(c=>!!(SIM.eventos[c]&&SIM.eventos[c].params.some(p=>p.id=='controle')),cen);
  const gemea=temControle&&!op['sem-gemea'];
  if(!temControle&&!op['sem-gemea'])console.log('Aviso: o cartucho não tem o parâmetro "controle", então não dá pra rodar a cidade gêmea. Rodando só a versão com evento.');
  const jobs=[];for(let i=0;i<N;i++){jobs.push({semente:base+i,g:false});if(gemea)jobs.push({semente:base+i,g:true})}
  const par=Math.max(1,Math.min(op.paralelo||Math.min(4,Math.floor(os.cpus().length/2)),jobs.length));
  const pages=[p0];for(let i=1;i<par;i++)pages.push(await pagina());
  const pasta=path.join(__dirname,'..','resultados',`${cen}-${new Date().toISOString().slice(0,16).replace(/[-:T]/g,'').replace(/^(\d{8})/,'$1-')}`);fs.mkdirSync(pasta,{recursive:true});
  const res={};let feitos=0;
  const fila=jobs.slice();
  await Promise.all(pages.map(async page=>{for(let j;(j=fila.shift());){
   const cfg=Object.assign({},op.p);if(temControle)cfg.controle=j.g?1:0;
   const d=await rodar(page,{cen,cfg,semente:j.semente,pop,dias,dossie:true});
   fs.writeFileSync(path.join(pasta,`${j.g?'gemea':'rodada'}-${j.semente}.json`),JSON.stringify(d,null,1));
   delete d.logs;delete d.linhas_do_tempo;delete d.marcos;delete d.prefeitura;
   (res[j.semente]||(res[j.semente]={}))[j.g?'gemea':'com']=d;
   process.stderr.write(`\r  ${++feitos} de ${jobs.length} simulações prontas (${((Date.now()-t0)/60000).toFixed(1)} min)   `)}}));
  process.stderr.write('\n');

  // resumo
  const sem=Object.keys(res).map(Number).sort((a,b)=>a-b);
  const C=sem.map(s=>({s,m:numeros(res[s].com)})),G=gemea?sem.map(s=>({s,m:numeros(res[s].gemea)})):null;
  const chaves=[...new Set(C.flatMap(x=>Object.keys(x.m)))];
  const ev0=res[sem[0]].com.eventos[0],manchete=ev0&&ev0.manchete;
  const tab={};
  for(const k of chaves){const v=C.map(x=>({s:x.s,v:x.m[k]})).filter(x=>x.v!=null);if(!v.length)continue;
   const mn=v.reduce((a,b)=>b.v<a.v?b:a),mx=v.reduce((a,b)=>b.v>a.v?b:a),md=v.reduce((a,b)=>a+b.v,0)/v.length;
   const t={media:+md.toFixed(2),menor:mn,maior:mx};
   if(G){const g=G.map(x=>x.m[k]).filter(x=>x!=null);if(g.length){t.gemea_media=+(g.reduce((a,b)=>a+b,0)/g.length).toFixed(2);
    t.com_acima_da_gemea=C.filter((x,i)=>x.m[k]!=null&&G[i].m[k]!=null&&x.m[k]>G[i].m[k]).length;t.com_abaixo_da_gemea=C.filter((x,i)=>x.m[k]!=null&&G[i].m[k]!=null&&x.m[k]<G[i].m[k]).length}}
   tab[k]=t}
  const resumo={cenario:cen,nome:ev0?ev0.nome:'Só a cidade',rodadas:N,dias,pop,parametros:op.p,gemea,manchete,tabela:tab,por_rodada:sem.map(s=>({semente:s,com:numeros(res[s].com),gemea:gemea?numeros(res[s].gemea):null,personagens:res[s].com.personagens}))};
  fs.writeFileSync(path.join(pasta,'resumo.json'),JSON.stringify(resumo,null,1));

  // tabela na tela
  const w=Math.max(18,...Object.keys(tab).map(k=>k.length))+2;
  console.log(`\n${resumo.nome} · ${N} cidades · ${dias} dias · ${pop} pessoas${gemea?' · com cidade gêmea (sem a intervenção)':''}\n`);
  console.log('número'.padEnd(w)+'média'.padStart(10)+'   menor–maior (semente)'.padEnd(30)+(gemea?'gêmea'.padStart(10)+'   com > gêmea':''));
  const ordem=[...(manchete?[manchete]:[]),...Object.keys(tab).filter(k=>k!=manchete&&!BASE.includes(k)),...BASE.filter(k=>tab[k])];
  for(const k of ordem){const t=tab[k];if(!t)continue;
   console.log((k==manchete?'★ ':'')+k.padEnd(w-(k==manchete?2:0))+br(t.media).padStart(10)+`   ${br(t.menor.v)} (${t.menor.s}) – ${br(t.maior.v)} (${t.maior.s})`.padEnd(30)+(gemea&&t.gemea_media!=null?br(t.gemea_media).padStart(10)+`   ${t.com_acima_da_gemea} de ${N}`:''))}
  if(manchete&&tab[manchete])console.log(`\nManchete "${manchete}": maior na cidade ${tab[manchete].maior.s} (${br(tab[manchete].maior.v)}), menor na cidade ${tab[manchete].menor.s} (${br(tab[manchete].menor.v)}).`);
  console.log(`\nArquivos: ${pasta}\n  resumo.json, rodada-<semente>.json${gemea?' e gemea-<semente>.json':''} (dossiê de cada cidade pra escrever o roteiro)`);
  const qs=Object.entries(op.p).map(([k,v])=>`&${k}=${v}`).join('');
  console.log(`\nPra ver uma cidade na tela (mesma história, use 1 dia/s ou mais até o momento decisivo):`);
  for(const s of sem.slice(0,3))console.log(`  cidade ${s}: http://localhost:${process.env.PORT||2800}/#cenario=${cen}&semente=${s}&pop=${pop}${qs}`+(gemea?`   gêmea: ...&controle=1`:''));
  console.log(`Tempo total: ${((Date.now()-t0)/60000).toFixed(1)} min`);
 }catch(e){console.error('\nERRO:',e.message);process.exitCode=1}
 if(erros.length){console.log('ERROS NA PÁGINA:',[...new Set(erros)].slice(0,10));process.exitCode=1}
 await browser.close()})();
