import {DatabaseSync} from 'node:sqlite';
import {resolve} from 'node:path';
import {homedir} from 'node:os';
const path=resolve(process.env.LAB_V2_DB||resolve(homedir(),'.innosocia-lab','pilot02.sqlite'));
const db=new DatabaseSync(path,{readOnly:true});
const rows=db.prepare('SELECT created,payload FROM responses ORDER BY created DESC').all();
const counts=Array.from({length:4},()=>({total:0,needs:[0,0,0],ratings:[0,0,0,0,0],uses:[0,0,0,0,0]}));
for(const r of rows){const a=JSON.parse(r.payload).answers;for(let i=0;i<4;i++){counts[i].total++;counts[i].needs[a[i].need]++;counts[i].ratings[a[i].rating]++;counts[i].uses[a[i].use]++}}
console.log('Innosocia Lab v2 · anonym oversigt · '+rows.length+' indsendelser');
['Samtalen','Faglig analyse','Når sagen går i stå','Mål og opfølgning'].forEach((name,i)=>{const c=counts[i];console.log('\n'+name+' ('+c.total+')');console.log('Behov [0-2]: '+c.needs.join(' / '));console.log('Brugbarhed [direkte,tilpasning,for generelt,mangler,irrelevant]: '+c.ratings.join(' / '));console.log('Anvendelse [samtale,analyse,beslutning,opfølgning,ingen]: '+c.uses.join(' / '))});
console.log('\nKun aggregerede valg. Ingen IP-adresser, borgeroplysninger eller fritekst i databasen.');
db.close();
