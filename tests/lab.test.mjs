import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {once} from 'node:events';
import {DatabaseSync} from 'node:sqlite';
import {start,valid} from '../service/lab.mjs';
const read=p=>readFileSync(new URL('../landing/'+p,import.meta.url),'utf8');
const js=read('public/lab/lab.js');
function sim(extras={}){
 const fields={};const element=id=>fields[id]??={id,removeAttribute(){},querySelector(){return {focus(){},textContent:''}},querySelectorAll(){return[]}};
 const document={getElementById:element,querySelector:()=>true,querySelectorAll:()=>[]};
 const context={window:{scrollTo(){}},location:{protocol:'file:'},document,confirm:()=>true,module:{exports:{}}};
 Object.assign(context,extras);vm.runInNewContext(js,context);
 const set=(name,value,type='radio')=>fields.app[type==='textarea'?'oninput':'onchange']({target:{name,value,type,checked:true}});
 const click=id=>fields[id].onclick();
 return {fields,set,click,...context.module.exports};
}
test('landing',()=>{
 const s=read('src/pages/index.astro');
 assert.doesNotMatch(s,/bogser|bøger|fagbog|udgivelsesdato/i);
 assert.match(s,/href="\/lab\/"/);
 assert.match(read('public/lab/index.html'),/lab.js/);
});
test('all views, locking, escape, limits, skip, summary and reset',()=>{
 const {fields:f,set,click,questions:q}=sim(),next=()=>click('next'),body=()=>f.app.innerHTML;
 next();for(let x of q.issues[1].slice(0,4))set('issues',x,'checkbox');
 next();assert(!body().includes(q.issues[1][3]));set('priority',q.issues[1][0]);next();
 set('first','<img src=x>','textarea');next();assert.match(body(),/&lt;img/);assert(!body().includes('<img'));
 click('back');assert.match(body(),/disabled/);next();
 set('change',q.change[1][3]);set('rewrite','Test','textarea');set('when',q.when[1][0]);assert.equal(f['f-paper'].hidden,false);
 set('when',q.when[1][3]);assert.equal(f['f-paper'].hidden,true);
 next();set('initial','Hvilken støtte?','textarea');next();set('lens',q.lens[1][1],'checkbox');assert.match(f.probe.innerHTML,/initiativ/);
 next();set('action','Afklaring','textarea');next();set('actor','Lederen');assert.match(f.probe.innerHTML,/mandat/);
 next();set('status','Ved ikke','textarea');next();set('goal',q.goal[1][1]);assert.match(f.probe.innerHTML,/søster/);
 next();set('tools',q.tools[1][0],'checkbox');set('tools',q.tools[1].at(-1),'checkbox');assert(f['f-form'].hidden);
 next();assert.match(body(),/Dine faglige/);assert.match(body(),/Afklaring/);assert(!body().includes('id="send"'));
 click('reset');assert(!body().includes('&lt;img'));
 next();next();assert.match(body(),/indkøbene/);
});
test('server, one receipt per submission, invalid input and cleanup',async()=>{
 const folder=mkdtempSync(tmpdir()+'/inos-'),dbPath=folder+'/data';
 const server=start({port:0,dbPath});await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port;
 const api=base+'/api/lab/v1',post=(data,origin='http://127.0.0.1:8765')=>fetch(api,{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(data)});
 const db=new DatabaseSync(dbPath);
 try{
 for(const route of ['/','/lab/','/lab/lab.js','/lab/lab.css','/api/lab/v1'])assert.equal((await fetch(base+route)).status,200);
 for(const route of ['/private/svar.sqlite','/service/lab.mjs','/api/lab/v1/results'])assert.equal((await fetch(base+route)).status,404);
 const d={id:crypto.randomUUID(),version:'1.0',answers:{first:'Fiktiv',tools:['Ingen af disse']}};
 assert.equal((await post(d,'https://example.org')).status,403);
 assert.equal((await post({...d,answers:{first:'a'.repeat(451)}})).status,400);
 assert.equal((await post({...d,answers:{test:'x'}})).status,400);
 assert.equal((await post({...d,answers:{tools:['Ingen af disse','Finde faglig viden']}})).status,400);
 assert.equal((await post({...d,answers:{first:'a'.repeat(35000)}})).status,413);
 for(let i=0;i<2;i++)assert.equal((await (await post(d)).json()).id,d.id);
 assert.equal(db.prepare('SELECT count(*) n FROM lab').get().n,1);
 d.answers.first='Nyt';assert.equal((await post(d)).status,409);
 db.exec('UPDATE lab SET created=0');
 const other=start({port:0,dbPath});await once(other,'listening');other.close();
 assert.equal(db.prepare('SELECT count(*) n FROM lab').get().n,0);
 }finally{db.close();server.close();rmSync(folder,{recursive:true})}
});
test('simulated participant, six modules to HTTP, receipt and private report', async()=>{
 const folder=mkdtempSync(tmpdir()+'/inos-'),dbPath=folder+'/data';
 const server=start({port:0,dbPath});await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port;
 try{
 let config;
 const request=(path,opts)=>{const response=fetch(base+path,{...opts,headers:{...opts.headers,origin:'http://127.0.0.1:8765'}});
 if(!opts.method)config=response;return response};
 const {fields:f,click,set,questions:q}=sim({location:{protocol:'http:',hostname:'127.0.0.1'},fetch:request,crypto,AbortSignal});
 await config;for(let i=0;i<50&&!f.privacy;i++)await new Promise(r=>setTimeout(r,5));
 assert.match(f.privacy.textContent,/Lokal test/);
 const n=()=>click('next'),one=k=>set(k,q[k][1][0]),many=k=>set(k,q[k][1][0],'checkbox');
 n();many('issues');n();many('workaround');n();set('first','Indkøb?','textarea');n();one('change');one('u2');one('when');many('paper');n();
 set('initial','Hvad skete der?','textarea');n();many('lens');one('u3');n();n();one('actor');one('u4');n();n();one('goal');many('follow');one('u5');n();many('tools');many('form');one('cost');many('limits');n();
 assert.match(f.app.innerHTML,/Send svar/);await click('send');assert.match(f.receipt.textContent,/gemt/);
 const {execFileSync}=await import('node:child_process');
 const report=execFileSync(process.execPath,['service/oversigt.mjs'],{env:{...process.env,LAB_DB:dbPath},encoding:'utf8'});
 assert.match(report,/u5 · 1 besvaret/);assert(!report.includes('Hvad skete der?'));
 }finally{server.close();rmSync(folder,{recursive:true})}
});
