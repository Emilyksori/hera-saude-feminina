import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {join,extname} from 'node:path'
const root=fileURLToPath(new URL('../public/',import.meta.url))
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.wasm':'application/wasm','.traineddata':'application/octet-stream','.txt':'text/plain; charset=utf-8','.md':'text/plain; charset=utf-8'}
export function makeServer(){
 return createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Cache-Control','no-cache')
  res.setHeader('X-Frame-Options','DENY')
  if(!['GET','HEAD'].includes(req.method))return res.writeHead(405,{Allow:'GET, HEAD'}).end()
  const path=req.url.split('?')[0]
  if(path==='/healthz')return res.writeHead(200,{'Content-Type':'text/plain'}).end('ok')
  const rel=path==='/'?'index.html':path.slice(1)
  if(!/^(ocr\/)?[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)*$/.test(rel))return res.writeHead(404).end()
  try{
   const buf=await readFile(join(root,rel))
   res.writeHead(200,{'Content-Type':types[extname(rel)]||'application/octet-stream','Content-Length':buf.length})
   res.end(req.method==='HEAD'?undefined:buf)
  }catch{res.writeHead(404).end()}
 })
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
 const host=process.env.HOST||'127.0.0.1', port=Number(process.env.PORT||3000)
 makeServer().listen(port,host,()=>console.log('HERA http://'+host+':'+port))
}
