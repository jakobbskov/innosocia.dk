import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {homedir} from 'node:os';
import {fileURLToPath,pathToFileURL} from 'node:url';
import vm from 'node:vm';
const base=fileURLToPath(new URL('../landing/public/lab/',import.meta.url));
const mod={exports:{}};
vm.runInNewContext(readFileSync(base+'lab.js','utf8'),{module:mod});
const {questions,options,visible,exclusive}=mod.exports;
export function valid(d){
 if(!d||Object.keys(d).sort().join()!=='answers,id,version'||d.version!=='1.0'||typeof d.id!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(d.id))return false;
 const a=d.answers;
 if(!a||Object.getPrototypeOf(a)!==Object.prototype||!Object.values(a).some(v=>v?.length))return false;
 for(const [k,v] of Object.entries(a)){
 if(!Object.hasOwn(questions,k)||!visible(k,a))return false;
 const [,list,max]=questions[k];
 if(!list){if(typeof v!=='string'||v.length>450)return false;continue}
 if(max&&(!Array.isArray(v)||v.length>max||new Set(v).size!==v.length||(v.some(x=>exclusive(k,x))&&v.length>1)))return false;
 if(!(max?v:[v]).every(x=>options(k,a).includes(x)))return false;
 }
 return true;
}
export function start({port=8765,host='127.0.0.1',origin='http://127.0.0.1:8765',info='Lokal test med opdigtede svar. Testlederen har adgang til svarene på denne maskine. De slettes automatisk ved den første oprydning efter 30 dage.',dbPath=resolve(homedir(),'.innosocia-lab','pilot01.sqlite'),preview=true}={}){
 if(preview&&host!=='127.0.0.1')throw Error('Kun lokal prøve');
 if(!preview&&(!origin.startsWith('https://')||!info||info.startsWith('Lokal test')))throw Error('Angiv domæne og deltagerinformation');
 const dbFile=resolve(dbPath);
 if(dbFile.startsWith(resolve(base,'../..')+'/'))throw Error('Placér databasen privat');
 process.umask(0o077);mkdirSync(dirname(dbFile),{recursive:true,mode:0o700});
 const db=new DatabaseSync(dbFile);
 db.exec('PRAGMA secure_delete=ON;CREATE TABLE IF NOT EXISTS lab(id TEXT PRIMARY KEY, created INTEGER NOT NULL, payload TEXT NOT NULL)');
 const clean=()=>db.prepare('DELETE FROM lab WHERE created<=?').run(Date.now()-30*86400000);
 clean();const timer=setInterval(clean,3600000);timer.unref();
 const server=http.createServer(async(req,res)=>{
 const reply=(status,data={},type='application/json')=>{res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'});res.end(typeof data==='string'?data:JSON.stringify(data))};
 try{
 if(preview&&req.method==='GET'){
 const file=new Map([['/lab/','index.html'],['/lab/lab.css','lab.css'],['/lab/lab.js','lab.js'],['/','../../src/pages/index.astro']]).get(req.url);
 if(file){
   const source=readFileSync(base+file,'utf8');
   const body=file==='index.html'?source.replace('</head>','<meta name="lab-collection" content="enabled"></head>'):source;
   return reply(200,body,file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html');
 }
 }
 if(req.url!=='/api/lab/v1')return reply(404);
 if(req.method==='GET')return reply(200,{version:'1.0',info});
 if(req.method!=='POST')return reply(405);
 if(req.headers.origin!==origin)return reply(403);
 if(req.headers['content-type']?.split(';')[0]!=='application/json')return reply(415);
 const chunks=[];let size=0;
 for await(const b of req){size+=b.length;if(size>32768)return reply(413);chunks.push(b)}
 let d;try{d=JSON.parse(Buffer.concat(chunks).toString());if(!valid(d))return reply(400)}catch{return reply(400)}
 const payload=JSON.stringify(d);
 db.prepare('INSERT OR IGNORE INTO lab VALUES(?,?,?)').run(d.id,Date.now(),payload);
 if(db.prepare('SELECT payload FROM lab WHERE id=?').get(d.id)?.payload!==payload)return reply(409);
 return reply(200,{id:d.id});
 }catch{if(!res.headersSent)reply(503)}
 });
 server.on('close',()=>{clearInterval(timer);db.close()});
 return server.listen(port,host);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const preview=process.env.LAB_MODE!=='collect';
 if(!preview&&(!process.env.LAB_INFO||!process.env.LAB_DB||!process.env.LAB_ORIGIN))throw Error('Mangler driftsopsætning');
 start({preview,origin:process.env.LAB_ORIGIN,info:process.env.LAB_INFO,dbPath:process.env.LAB_DB,host:process.env.LAB_HOST});
 console.log(preview?'Lokal prøve på http://127.0.0.1:8765/':'Lab API · port 8765');
}
