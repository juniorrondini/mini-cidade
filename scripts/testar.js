// Teste rápido sem abrir a tela:
//   node scripts/testar.js <cenario> [duração] [semente] [--pop 1000] [--p id=valor] [--gemea] [--dossie]
// duração: 30 (dias), 6m (meses) ou 10a (anos). --p muda um parâmetro do menu (na unidade do menu).
// --gemea roda a mesma cidade com controle=1 (sem a intervenção). --dossie imprime tudo (logs, marcos, linhas do tempo).
// Precisa do servidor rodando (node serve.js) e do Playwright (npm i -D playwright && npx playwright install chromium).
const {abrir,rodar,lerArgs,lerDuracao}=require('./_motor');
const {pos,op}=lerArgs(process.argv.slice(2));
const [cen='cidade',dur='30',seed='']=pos;
(async()=>{const {browser,erros,pagina}=await abrir();
 try{const page=await pagina(),dias=lerDuracao(dur),t0=Date.now();
  const cfg=Object.assign({},op.p);if(op.gemea)cfg.controle=1;
  const r=await rodar(page,{cen,cfg,semente:seed?+seed:'',pop:op.pop||1000,dias,dossie:!!op.dossie,progresso:(f,t)=>process.stderr.write(`\r  dia ${f} de ${t}   `)});
  process.stderr.write(`\r  pronto em ${((Date.now()-t0)/1000).toFixed(1)} s            \n`);
  if(!op.dossie){r.ultimos_marcos=await page.evaluate(()=>SIM.api.S.marcos.slice(-12).map(m=>m.s+' · '+m.txt))}
  console.log(JSON.stringify(r,null,2));
 }catch(e){console.error('ERRO:',e.message);process.exitCode=1}
 if(erros.length){console.log('ERROS NA PÁGINA:',erros);process.exitCode=1}
 await browser.close()})();
