// Grava o vídeo de uma cidade a partir de uma lista de cenas, sem abrir janela nenhuma (usa a placa de vídeo).
//   node scripts/gravar.js <cenas.json>
// cenas.json:
// { "cenario":"super_imortal", "semente":3, "pop":1000, "params":{}, "largura":1280, "altura":720, "fps":30,
//   "saida":"resultados/videos/teste",
//   "cenas":[ { "dia":3, "hora":8,     (ou "data":"24/12/2051" no lugar de "dia")
//                "segundos":6, "velocidade":"20min", "camera":"seguir", "papel":"O super",
//               "legenda":"texto na tela", "audio":"narracao/01.mp3" }, ... ] }
// Cada cena roda a cidade (rápido, sem tela) até o dia e a hora pedidos e grava dali, na velocidade pedida
// ("2min", "20min", "1h", "5h"). Câmera: "seguir" (com "papel" ou "id"), "cinema" ou "geral".
// Uma cena pode trocar "params" (ex.: {"controle":1} pra gêmea), "semente" ou "cenario".
// Se a cena tem "audio", ela dura o tempo do áudio (no mínimo "segundos"). No fim junta tudo em video.mp4.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const {abrir}=require('./_motor');
const arq=process.argv[2];if(!arq){console.log('Uso: node scripts/gravar.js <cenas.json>');process.exit(1)}
const R=JSON.parse(fs.readFileSync(arq,'utf8')),base=path.dirname(path.resolve(arq));
const W=R.largura||1280,H=R.altura||720,FPS=R.fps||30,saida=path.resolve(base,R.saida||'video');fs.mkdirSync(saida,{recursive:true});
const ff=(...a)=>execFileSync('ffmpeg',['-y','-loglevel','error',...a]);
const dur=f=>+execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f]).toString().trim();

(async()=>{const {browser,erros}=await abrir({gpu:true});const t0=Date.now();const partes=[];
 try{for(let i=0;i<R.cenas.length;i++){const c=R.cenas[i],nome=String(i+1).padStart(2,'0');
  const audio=c.audio?path.resolve(base,c.audio):null,seg=Math.max(c.segundos||5,audio&&fs.existsSync(audio)?dur(audio)+.35:0),n=Math.round(seg*FPS);
  const page=await browser.newPage({viewport:{width:W,height:H}});page.on('pageerror',e=>erros.push(e.message));
  await page.goto(`http://localhost:${process.env.PORT||2800}/`);await page.waitForFunction(()=>window.SIM&&SIM._ok&&!document.querySelector('#loading'),null,{timeout:60000});
  await page.addStyleTag({content:`#fab,#drawer,#play,#speeds,#pbtn,#tag,#loading,#who{display:none!important}
   #legVideo{position:absolute;left:50%;bottom:118px;transform:translateX(-50%);width:84%;text-align:center;font:700 34px/1.25 'Lilita One',sans-serif;color:#fff;
   -webkit-text-stroke:6px #000;paint-order:stroke fill;z-index:50;pointer-events:none}`});
  // roda sem tela até o dia, depois anda em minutos até a hora pedida
  // "data":"24/12/2051" vira o número do dia no calendário da cidade (anos de 365 dias, sem 29 de fevereiro)
  await page.evaluate(()=>{window.diaDe=(t,S)=>{const[dd,mm,aa]=t.split('/').map(Number),DM=[31,28,31,30,31,30,31,31,30,31,30,31];let n=(aa-(S.mundo&&S.mundo.ano0||1))*365+dd-1;for(let i=0;i<mm-1;i++)n+=DM[i];return n}});
  await page.evaluate(({c,R})=>{SIM.tela=false;SIM.nova(c.cenario||R.cenario,Object.assign({},R.params,c.params),c.semente??R.semente,R.pop||1000);const S=SIM.api.S,d=c.data?diaDe(c.data,S):c.dia||0;let alvo;
   if(c.hora==null){let f=0;while(f<d){const k=Math.min(365,d-f);SIM.avancar(k);f+=k}alvo=S.t}
   else{// com hora: anda em dias inteiros sem passar da hora; o resto (menos de um dia) anda de minuto em minuto
    alvo=d*1440+c.hora*60;for(;;){const k=Math.min(365,Math.floor((alvo-S.t)/1440)-1);if(k>=1){SIM.avancar(k);continue}if(S.t+1440>alvo)break;SIM.avancar(1)}}SIM.tela=true;SIM.velocidade('5h');while(S.t<alvo)SIM.quadros(1,30);
   SIM.velocidade(c.velocidade||'20min');SIM.camera(c.camera||'cinema',{papel:c.papel,id:c.id,rad:c.zoom,el:c.altura});
   const d0=document.createElement('div');d0.id='legVideo';document.body.appendChild(d0);SIM.quadros(45,30);SIM.hud()},{c,R});
  const pasta=path.join(saida,'quadros-'+nome);fs.rmSync(pasta,{recursive:true,force:true});fs.mkdirSync(pasta);
  const leg=(c.legenda||'').match(/[^.!?]+[.!?]*\s*/g)||[''];const tot=leg.reduce((a,b)=>a+b.length,0)||1; // uma frase de cada vez, pelo tamanho
  let acum=0,li=0;for(let k=0;k<n;k++){
   while(li<leg.length-1&&k/n>(acum+leg[li].length)/tot){acum+=leg[li].length;li++}
   await page.evaluate(([t,fps])=>{document.getElementById('legVideo').textContent=t;SIM.quadros(1,fps);if(SIM.api&&(window._q=(window._q||0)+1)%15==0)SIM.hud()},[leg[li].trim(),FPS]);
   await page.screenshot({type:'jpeg',quality:88,path:path.join(pasta,String(k).padStart(5,'0')+'.jpg')});
   if(k%30==0)process.stderr.write(`\r  cena ${i+1} de ${R.cenas.length}: ${Math.round(k/n*100)}%   `)}
  await page.close();
  const mp4=path.join(saida,`cena-${nome}.mp4`),v=['-framerate',String(FPS),'-i',path.join(pasta,'%05d.jpg')];
  if(audio&&fs.existsSync(audio))ff(...v,'-i',audio,'-af','apad','-t',String(n/FPS),'-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-c:a','aac','-b:a','192k',mp4);
  else ff(...v,'-f','lavfi','-i','anullsrc=r=44100:cl=stereo','-t',String(n/FPS),'-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-c:a','aac','-b:a','192k',mp4);
  fs.rmSync(pasta,{recursive:true,force:true});partes.push(mp4)}
  const lista=path.join(saida,'lista.txt');fs.writeFileSync(lista,partes.map(p=>`file '${p.replace(/\\/g,'/')}'`).join('\n'));
  const final=path.join(saida,'video.mp4');ff('-f','concat','-safe','0','-i',lista,'-c','copy',final);
  process.stderr.write(`\r  pronto em ${((Date.now()-t0)/60000).toFixed(1)} min: ${final}\n`);
 }catch(e){console.error('ERRO:',e.message);process.exitCode=1}
 if(erros.length)console.log('Erros na página:',[...new Set(erros)].slice(0,5));
 await browser.close()})();
