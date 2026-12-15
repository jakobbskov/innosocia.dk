import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {homedir} from 'node:os';
import {pathToFileURL} from 'node:url';
const dbPath=resolve(process.env.LAB_V2_DB||resolve(homedir(),'.innosocia-lab','pilot02.sqlite'));
const origin=process.env.LAB_V2_ORIGIN||'https://innosocia.dk';
const port=Number(process.env.LAB_V2_PORT||8766);
const host=process.env.LAB_V2_HOST||'127.0.0.1';
const max=[3,3,3,3];
export function valid(d){
 if(!d||Object.keys(d).sort().join()!=='answers,id,version'||d.version!=='2.0'||typeof d.id!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(d.id)||!Array.isArray(d.answers)||d.answers.length!==4)return false;
 return d.answers.every((a,i)=>a&&Object.keys(a).sort().join()==='need,rating,use'&&Number.isInteger(a.need)&&a.need>=0&&a.need<max[i]&&Number.isInteger(a.rating)&&a.rating>=0&&a.rating<5&&Number.isInteger(a.use)&&a.use>=0&&a.use<5);
}
export function start({database=dbPath,listenPort=port,listenHost=host,allowedOrigin=origin}={}){
 process.umask(0o077);mkdirSync(dirname(database),{recursive:true,mode:0o700});
 const db=new DatabaseSync(database);
 db.exec('PRAGMA secure_delete=ON;CREATE TABLE IF NOT EXISTS responses(id TEXT PRIMARY KEY, created INTEGER NOT NULL, payload TEXT NOT NULL)');
 const clean=()=>db.prepare('DELETE FROM responses WHERE created < ?').run(Date.now()-30*86400000);
 clean();const timer=setInterval(clean,3600000);timer.unref();
 const server=http.createServer(async(req,res)=>{
  const reply=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'});res.end(JSON.stringify(data))};
  if(req.url!=='/api/lab/v2')return reply(404,{error:'Not found'});
  if(req.method!=='POST')return reply(405,{error:'Method not allowed'});
  if(req.headers.origin!==allowedOrigin)return reply(403,{error:'Origin not allowed'});
  if(req.headers['content-type']?.split(';')[0]!=='application/json')return reply(415,{error:'Unsupported type'});
  try{
   const chunks=[];let n=0;
   for await(const b of req){n+=b.length;if(n>4096)return reply(413,{error:'Too large'});chunks.push(b)}
   const d=JSON.parse(Buffer.concat(chunks).toString('utf8'));
   if(!valid(d))return reply(400,{error:'Invalid answers'});
   const payload=JSON.stringify(d);
   db.prepare('INSERT OR IGNORE INTO responses VALUES (?,?,?)').run(d.id,Date.now(),payload);
   if(db.prepare('SELECT payload FROM responses WHERE id=?').get(d.id)?.payload!==payload)return reply(409,{error:'Conflict'});
   return reply(200,{received:true,id:d.id});
  }catch{return reply(400,{error:'Invalid request'})}
 });
 server.on('close',()=>{clearInterval(timer);db.close()});
 return server.listen(listenPort,listenHost);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){start();console.log('Lab v2 receiver listening on '+host+':'+port)}
