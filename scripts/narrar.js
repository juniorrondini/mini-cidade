// Narra as legendas de um cenas.json com a voz do Windows (grátis, sem internet) e liga cada áudio à sua cena.
//   node scripts/narrar.js <cenas.json> [voz] [velocidade]
// voz: "Microsoft Maria Desktop" (padrão, pt-BR). velocidade: -10 a 10 (padrão 1).
// Cria narracao/01.wav, 02.wav... ao lado do cenas.json e põe "audio" em cada cena (se a cena ainda não tem áudio de outra voz).
// Depois rode: node scripts/gravar.js <cenas.json>   (cada cena dura o tempo da fala)
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const arq=process.argv[2];if(!arq){console.log('Uso: node scripts/narrar.js <cenas.json> [voz] [velocidade]');process.exit(1)}
const voz=process.argv[3]||'Microsoft Maria Desktop',vel=process.argv[4]||'1';
const R=JSON.parse(fs.readFileSync(arq,'utf8')),base=path.dirname(path.resolve(arq)),pasta=path.join(base,'narracao');fs.mkdirSync(pasta,{recursive:true});
// números e símbolos que a voz lê mal
const falar=t=>t.replace(/(\d+)%/g,'$1 por cento').replace(/\bR\$\s?/g,'').replace(/\s+/g,' ').trim();
R.cenas.forEach((c,i)=>{if(!c.legenda)return;const nome=String(i+1).padStart(2,'0')+'.wav',saida=path.join(pasta,nome),txt=path.join(pasta,nome+'.txt');
 fs.writeFileSync(txt,falar(c.legenda),'utf8');
 const ps=`Add-Type -AssemblyName System.Speech;$s=New-Object System.Speech.Synthesis.SpeechSynthesizer;$s.SelectVoice('${voz}');$s.Rate=${+vel};`+
  `$s.SetOutputToWaveFile('${saida.replace(/'/g,"''")}');$s.Speak([IO.File]::ReadAllText('${txt.replace(/'/g,"''")}',[Text.Encoding]::UTF8));$s.Dispose()`;
 execFileSync('powershell',['-NoProfile','-Command',ps]);fs.rmSync(txt);
 if(!c.audio||/narracao\/\d+\.wav$/.test(c.audio))c.audio='narracao/'+nome;console.log(`  cena ${i+1}: ${nome}`)});
fs.writeFileSync(arq,JSON.stringify(R,null,1));
console.log(`Pronto. Agora: node scripts/gravar.js ${arq}`);
