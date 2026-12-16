// Servidor local simples: node serve.js  ->  http://localhost:2800  (cidade)  e  http://localhost:2800/#painel  (painel)
const http=require('http'),fs=require('fs'),path=require('path');
const PORT=process.env.PORT||2800,ROOT=__dirname;
const TIPOS={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.png':'image/png','.md':'text/markdown; charset=utf-8'};
const server=http.createServer((req,res)=>{let u=decodeURIComponent(req.url.split('?')[0]);if(u=='/')u='/index.html';
 const f=path.join(ROOT,path.normalize(u));if(!f.startsWith(ROOT)){res.writeHead(403);return res.end()}
 fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);return res.end('não encontrado')}res.writeHead(200,{'Content-Type':TIPOS[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(d)})
});
if(require.main===module)server.listen(PORT,()=>console.log(`Cidade:  http://localhost:${PORT}\nPainel:  http://localhost:${PORT}/#painel`));
module.exports=server; // os scripts ligam o servidor sozinhos quando ele não está rodando
