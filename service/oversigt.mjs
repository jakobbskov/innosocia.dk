import {DatabaseSync} from 'node:sqlite';
import {homedir} from 'node:os';
import {resolve} from 'node:path';
const db=new DatabaseSync(process.env.LAB_DB||resolve(homedir(),'.innosocia-lab','pilot01.sqlite'),{readOnly:true});
const rows=db.prepare('SELECT payload FROM lab WHERE created>?').all(Date.now()-30*86400000).map(r=>JSON.parse(r.payload).answers);
db.close();
console.log('Indsendelser seneste 30 dage',rows.length);
for(const k of ['issues','priority','workaround','work','change','u2','when','paper','lens','u3','actor','u4','barrier','goal','activity','follow','u5','tools','form','cost','limits']){
 const entries=rows.filter(a=>a[k]?.length);
 const counts=new Map();
 for(const a of entries)for(const v of [a[k]].flat())counts.set(v,(counts.get(v)||0)+1);
 console.log('\n'+k+' · '+entries.length+' besvaret');
 for(const [text,n] of [...counts].sort((a,b)=>b[1]-a[1]))console.log(n,text);
}
