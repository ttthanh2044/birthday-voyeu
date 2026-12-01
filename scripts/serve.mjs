import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const args=process.argv.slice(2), positional=[];let host='0.0.0.0', selectedPort;
for(let i=0;i<args.length;i++){if(args[i]==='--port')selectedPort=args[++i];else if(args[i]==='--host')host=args[++i];else if(args[i]==='--strictPort')continue;else positional.push(args[i]);}
const root=path.resolve(positional[0]||'.');
const port=Number(selectedPort||positional[1]||process.env.PORT||5173);
const types = {'.woff2':'font/woff2','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.wav':'audio/wav','.mp3':'audio/mpeg','.jpg':'image/jpeg','.jpeg':'image/jpeg','.jfif':'image/jpeg','.png':'image/png','.ogg':'audio/ogg','.m4a':'audio/mp4'};
http.createServer((req,res)=>{
  try {
    const name = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const relative = name==='/' ? 'index.html' : name.slice(1);
    if (!(relative==='index.html'||relative.startsWith('src/')||relative.startsWith('assets/')||(root===path.resolve('.')&&relative.startsWith('tests/'))) || relative.split('/').includes('..')) {res.writeHead(404).end();return;}
    const base = root===path.resolve('.')&&relative.startsWith('assets/') ? path.join(root,'public') : root;
    const file = path.resolve(base,relative);
    if (!file.startsWith(base+path.sep) || !fs.statSync(file).isFile()) throw Error();
    const size=fs.statSync(file).size,type=types[path.extname(file)]||'application/octet-stream';
    const match=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
    const headers={'Content-Type':type,'Accept-Ranges':'bytes'};
    if(match){
      const start=+match[1],end=match[2]?Math.min(+match[2],size-1):size-1;
      if(start>end){res.writeHead(416,{'Content-Range':`bytes */${size}`}).end();return;}
      res.writeHead(206,{...headers,'Content-Length':end-start+1,'Content-Range':`bytes ${start}-${end}/${size}`});
      if(req.method==='HEAD')res.end();else fs.createReadStream(file,{start,end}).pipe(res);
    }else{
      res.writeHead(200,{...headers,'Content-Length':size});
      if(req.method==='HEAD')res.end();else fs.createReadStream(file).pipe(res);
    }
  } catch {res.writeHead(404).end('Not found');}
}).listen(port,host,()=>console.log(`http://localhost:${port}`));
