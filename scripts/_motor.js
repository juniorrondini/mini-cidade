// Ajudante dos scripts: abre a cidade num navegador invisível e roda sem desenhar a tela.
// Precisa do Playwright (npm install, uma vez). Se o servidor (node serve.js) não estiver rodando, liga um sozinho.
let chromium;try{({chromium}=require('playwright'))}catch(e){console.error('Falta o Playwright. Na pasta do projeto, rode uma vez:  npm install');process.exit(1)}
const http=require('http');
const PORT=process.env.PORT||2800;

// "30" = 30 dias, "10a" = 10 anos, "6m" = 6 meses
function lerDuracao(t){const m=String(t||'30').trim().match(/^([\d.]+)\s*([adm]?)$/i);if(!m)throw new Error('Duração inválida: '+t+' (use 30, 6m ou 10a)');
 const n=+m[1],u=m[2].toLowerCase();return Math.round(u=='a'?n*365:u=='m'?n*30.4:n)}

// --p id=valor --p outro=valor  /  --pop 1000  /  --semente 7  /  flags soltas
function lerArgs(argv){const pos=[],op={p:{}};
 for(let i=0;i<argv.length;i++){const a=argv[i];
  if(a=='--p'){const[k,v]=String(argv[++i]).split('=');op.p[k]=isNaN(+v)?v:+v}
  else if(a.startsWith('--')){const k=a.slice(2),nx=argv[i+1];if(nx!=null&&!nx.startsWith('--')){op[k]=isNaN(+nx)?nx:+nx;i++}else op[k]=true}
  else pos.push(a)}
 return{pos,op}}

// o servidor já está no ar? se não, liga o serve.js aqui mesmo (e ele desliga quando o script termina)
const noAr=()=>new Promise(r=>{const q=http.get(`http://localhost:${PORT}/`,res=>{res.resume();r(true)});q.on('error',()=>r(false));q.setTimeout(1500,()=>{q.destroy();r(false)})});
async function servidor(){if(await noAr())return;const sv=require('../serve.js');await new Promise((r,j)=>{sv.once('error',j);sv.listen(PORT,r)});sv.unref()}

async function abrir(op={}){
 await servidor();
 const args=op.gpu?['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']:[]; // a placa de vídeo deixa a gravação ~15x mais rápida
 let browser;try{browser=await chromium.launch({args})}catch(e){console.error('Falta o navegador do Playwright. Rode uma vez:  npx playwright install chromium');process.exit(1)}
 const erros=[];
 async function pagina(){const page=await browser.newPage();page.on('pageerror',e=>erros.push(e.message));
  await page.goto(`http://localhost:${PORT}/`).catch(()=>{throw new Error(`Não achei a cidade em http://localhost:${PORT}. Confira se outra coisa está usando a porta ${PORT}.`)});
  await page.waitForFunction(()=>window.SIM&&SIM._ok&&!document.querySelector('#loading'),null,{timeout:60000});
  await page.evaluate(()=>{SIM.tela=false});return page}
 return{browser,erros,pagina}}

// roda uma simulação inteira e devolve o resultado (ou o dossiê completo)
async function rodar(page,{cen,cfg,semente,pop,dias,dossie,progresso}){
 const ok=await page.evaluate(c=>c=='cidade'||!!SIM.eventos[c],cen);
 if(!ok){const lista=await page.evaluate(()=>Object.keys(SIM.eventos));throw new Error(`Cenário "${cen}" não existe. Cenários carregados: ${lista.join(', ')||'nenhum'} (confira a tag <script> no index.html).`)}
 await page.evaluate(([c,cfg,s,pop])=>SIM.nova(c,cfg,s,pop),[cen,cfg,semente,pop]);
 const passo=dias>730?365:dias>60?30:dias;
 for(let feito=0;feito<dias;){const n=Math.min(passo,dias-feito);await page.evaluate(n=>SIM.avancar(n),n);feito+=n;if(progresso)progresso(feito,dias)}
 return page.evaluate(d=>d?SIM.dossie():SIM.resultado(),!!dossie)}

module.exports={abrir,rodar,lerArgs,lerDuracao};
