// Confere um cartucho antes de usar num vídeo:
//   node scripts/verificar.js <cenario> [duração=1a] [semente=1]
// 1) olha o arquivo: id, tag no index.html, Math.random, sorteio dentro de sort;
// 2) roda a mesma semente duas vezes e pelo link da tela: os resultados têm que ser idênticos;
// 3) confere o que todo cartucho de vídeo precisa (cidade gêmea, manchete, resumo, legenda, barra, série, protagonistas, marcos);
// 4) roda a cidade gêmea e mostra a manchete das duas.
// Precisa do Playwright (npm install, uma vez). O servidor liga sozinho se não estiver rodando.
const fs=require('fs'),path=require('path');
const {abrir,rodar,lerArgs,lerDuracao}=require('./_motor');
const {pos,op}=lerArgs(process.argv.slice(2));
const [cen,dur='1a',seedTxt='1']=pos;
if(!cen){console.log('Uso: node scripts/verificar.js <cenario> [duração=1a] [semente=1]');process.exit(1)}
const dias=lerDuracao(dur),semente=+seedTxt,pop=op.pop||1000,RAIZ=path.join(__dirname,'..');
let falhas=0,avisos=0;
const ok=t=>console.log('  ok     '+t),aviso=t=>{avisos++;console.log('  aviso  '+t)},falha=t=>{falhas++;console.log('  FALHA  '+t)};

function arquivo(){console.log('\nO arquivo');
 const f=path.join(RAIZ,'cartuchos',cen+'.js');if(!fs.existsSync(f)){falha(`não achei cartuchos/${cen}.js`);return}
 const src=fs.readFileSync(f,'utf8'),cod=src.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/.*$/gm,''); // sem comentários
 const id=(cod.match(/SIM\.registrar\(\s*['"]([^'"]+)/)||[])[1];id===cen?ok(`id "${id}" igual ao nome do arquivo`):falha(`o id em SIM.registrar é "${id}", mas o arquivo é ${cen}.js`);
 fs.readFileSync(path.join(RAIZ,'index.html'),'utf8').includes(`cartuchos/${cen}.js`)?ok('ligado no index.html'):falha(`falta <script src="cartuchos/${cen}.js"></script> no index.html`);
 /Math\.random/.test(cod)?falha('usa Math.random: troque por rnd(), ri() ou pick(), senão a semente não repete a história'):ok('sem Math.random');
 const ruins=[...cod.matchAll(/\.sort\(\s*(?:\([^)]*\)|\w+)\s*=>([^;]*)/g)].filter(m=>/\b(rnd|ri|pick)\s*\(/.test(m[1].split(/\)\s*[\[.;]/)[0]));
 ruins.length?falha(`sorteio dentro de sort (${ruins.length}x): sorteie a nota antes, guarde num Map e ordene por ela`):ok('nenhum sorteio dentro de sort');
 /\bfunction\s*\(|=>/.test(cod)||aviso('arquivo estranho: sem funções?')}

(async()=>{arquivo();
 const {browser,erros,pagina}=await abrir();
 try{
  const p=await pagina();
  const def=await p.evaluate(c=>{const d=SIM.eventos[c];if(!d)return null;return{params:d.params.map(x=>x.id),manchete:d.manchete,mundo:d.mundo||null,
   ganchos:Object.keys(d).filter(k=>typeof d[k]=='function')}},cen);
  if(!def){falha(`o cenário "${cen}" não carregou na página (erro de sintaxe? veja abaixo)`);throw new Error('sem cenário')}

  console.log(`\nA semente repete a mesma história (${dias} dias, semente ${semente})`);
  const t0=Date.now();
  const a=await rodar(p,{cen,cfg:{},semente,pop,dias});
  const b=await rodar(await pagina(),{cen,cfg:{},semente,pop,dias});
  const lk=await browser.newPage();lk.on('pageerror',e=>erros.push(e.message));
  await lk.goto(`http://localhost:${process.env.PORT||2800}/#cenario=${cen}&semente=${semente}&pop=${pop}`);
  await lk.waitForFunction(()=>window.SIM&&SIM._ok&&!document.querySelector('#loading'),null,{timeout:60000});
  const c=await lk.evaluate(d=>{SIM.tela=false;let f=0;while(f<d){const n=Math.min(365,d-f);SIM.avancar(n);f+=n}return SIM.resultado()},dias);
  const J=r=>JSON.stringify(r);
  J(a)===J(b)?ok('duas rodadas com a mesma semente deram o mesmo resultado'):falha('a mesma semente deu resultados diferentes: há sorteio fora do rnd() ou dependência de algo que muda');
  J(a)===J(c)?ok('o link da tela repete a história dos scripts'):falha('o link da tela dá outro resultado: confira sorteios dentro de sort e estado guardado fora de "e" e das pessoas');
  console.log(`  (${((Date.now()-t0)/1000).toFixed(0)} s)`);

  console.log('\nO que um cartucho de vídeo precisa');
  const g=new Set(def.ganchos),ev=a.eventos.find(e=>e.id==cen)||{};
  def.params.includes('controle')?ok('tem cidade gêmea (parâmetro controle)'):aviso('sem parâmetro "controle": não dá pra comparar com a cidade gêmea');
  def.manchete?(ev.resumo&&ev.resumo[def.manchete]!=null?ok(`manchete "${def.manchete}" aparece no resumo`):aviso(`a manchete "${def.manchete}" ainda não está no resumo com ${dias} dias: rode com a duração do vídeo (ex.: 10a)`)):aviso('sem manchete (o número que responde à pergunta do vídeo)');
  for(const[k,t]of[['resumo','números do resultado'],['legenda','linha embaixo do ano'],['barra','barra de baixo'],['serie','curva no painel'],['pensa','balões de pensamento'],['stats','quadro do evento']])
   g.has(k)?ok(`${k}: ${t}`):aviso(`sem "${k}" (${t})`);
  if(dias>180&&!(def.mundo&&def.mundo.ano0))aviso('passa de 6 meses sem mundo.ano0: a tela mostra "DIA 200" em vez do ano');
  const d=await p.evaluate(()=>SIM.dossie());
  const seg=(d.personagens||[]).length;seg>=3?ok(`${seg} personagens na tela`):aviso(`só ${seg} personagens: os vídeos seguem 3 a 5 pessoas (addKey com {segue:true})`);
  const mc=(d.marcos||[]).length;mc>=6?ok(`${mc} marcos (viradas da história)`):aviso(`só ${mc} marcos: use marco() em cada virada, com nome, idade e número`);

  if(def.params.includes('controle')&&def.manchete){
   console.log('\nCidade gêmea');
   const gm=await rodar(await pagina(),{cen,cfg:{controle:1},semente,pop,dias});
   const v1=ev.resumo&&ev.resumo[def.manchete],v2=((gm.eventos.find(e=>e.id==cen)||{}).resumo||{})[def.manchete];
   console.log(`  ${def.manchete}: com a intervenção ${v1??'-'}, gêmea ${v2??'-'}`);
   if(v1!=null&&v1===v2)aviso('a manchete deu igual na gêmea: o efeito pode ser fraco ou a duração curta')}
 }catch(e){if(e.message!='sem cenário')falha(e.message)}
 if(erros.length){falha('erros na página:');for(const m of[...new Set(erros)].slice(0,8))console.log('         '+m)}
 console.log(`\n${falhas?falhas+' falha(s)':'nenhuma falha'}, ${avisos} aviso(s).`);process.exitCode=falhas?1:0;
 await browser.close()})();
