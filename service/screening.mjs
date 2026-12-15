import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {homedir} from 'node:os';
import {pathToFileURL} from 'node:url';
export function valid(d){
 if(!d||Object.keys(d).sort().join()!=='feedback,id,statuses,version'||d.version!=='screening-1'||typeof d.id!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(d.id))return false;
 if(!Array.isArray(d.statuses)||d.statuses.length!==8||!d.statuses.every(n=>Number.isInteger(n)&&n>=0&&n<=4))return false;
 const f=d.feedback;
 return f&&Object.keys(f).sort().join()==='clarity,missing,report,use'&&Number.isInteger(f.use)&&f.use>=0&&f.use<=3&&Number.isInteger(f.clarity)&&f.clarity>=0&&f.clarity<=3&&Number.isInteger(f.report)&&f.report>=0&&f.report<=3&&typeof f.missing==='string'&&f.missing.length<=600;
}
export function start({port=Number(process.env.LAB_SCREEN_PORT||8767),host='127.0.0.1',origin=process.env.LAB_SCREEN_ORIGIN||'https://innosocia.dk',dbPath=process.env.LAB_SCREEN_DB||resolve(homedir(),'.innosocia-lab','screening.sqlite')}={}){
 process.umask(0o077);const file=resolve(dbPath);mkdirSync(dirname(file),{recursive:true,mode:0o700});
 const db=new DatabaseSync(file);db.exec('PRAGMA secure_delete=ON;CREATE TABLE IF NOT EXISTS feedback(id TEXT PRIMARY KEY, created INTEGER NOT NULL, payload TEXT NOT NULL)');
 const clean=()=>db.prepare('DELETE FROM feedback WHERE created < ?').run(Date.now()-30*86400000);clean();const timer=setInterval(clean,3600000);timer.unref();
 const server=http.createServer(async(req,res)=>{
  const reply=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'});res.end(JSON.stringify(data))};
  if(req.url!=='/api/lab/screening')return reply(404,{error:'Not found'});
  if(req.method!=='POST')return reply(405,{error:'Method not allowed'});
  if(req.headers.origin!==origin)return reply(403,{error:'Origin not allowed'});
  if(req.headers['content-type']?.split(';')[0]!=='application/json')return reply(415,{error:'Unsupported type'});
  try{
   let size=0;const chunks=[];for await(const b of req){size+=b.length;if(size>4096)return reply(413,{error:'Too large'});chunks.push(b)}
   const d=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!valid(d))return reply(400,{error:'Invalid response'});
   const payload=JSON.stringify(d);db.prepare('INSERT OR IGNORE INTO feedback VALUES (?,?,?)').run(d.id,Date.now(),payload);
   if(db.prepare('SELECT payload FROM feedback WHERE id=?').get(d.id)?.payload!==payload)return reply(409,{error:'Conflict'});
   return reply(200,{received:true,id:d.id});
  }catch{return reply(400,{error:'Invalid request'})}
 });
 server.on('close',()=>{clearInterval(timer);db.close()});return server.listen(port,host);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){start();console.log('Screening receiver on 127.0.0.1:'+ (process.env.LAB_SCREEN_PORT||8767))}
