import {DatabaseSync} from 'node:sqlite';
import {resolve} from 'node:path';
import {homedir} from 'node:os';
const path=resolve(process.env.LAB_SCREEN_DB||resolve(homedir(),'.innosocia-lab','screening.sqlite'));
const db=new DatabaseSync(path,{readOnly:true});
const rows=db.prepare('SELECT created,payload FROM feedback ORDER BY created DESC').all();
const names=['Bolig og hverdagsrammer','Økonomi og administration','Fysisk og psykisk trivsel','Hverdagsfunktion og støtte','Relationer og deltagelse','Arbejde, uddannelse og aktivitet','Rettigheder, kontakt og koordinering','Tryghed og akut bekymring'];
const ratings=[0,0,0,0],clarity=[0,0,0,0],report=[0,0,0,0],domains=names.map(()=>[0,0,0,0,0]);
for(const r of rows){const d=JSON.parse(r.payload);ratings[d.feedback.use]++;clarity[d.feedback.clarity]++;report[d.feedback.report]++;d.statuses.forEach((v,i)=>domains[i][v]++)}
console.log('INNOSOCIA · SCREENING · ANONYM BRUGERTEST\nAntal svar: '+rows.length);
console.log('Anvendelighed [direkte,tilpasning,delvist,nej]: '+ratings.join(' / '));
console.log('Forklaringshjælp [tydeligt,nogen grad,nej,ved ikke]: '+clarity.join(' / '));
console.log('Rapport [arbejdsudkast,bearbejdning,ingen værdi,ved ikke]: '+report.join(' / '));
console.log('\nDomæner [ikke belyst,udfordring,mulig,ressource,ikke relevant]');
names.forEach((name,i)=>console.log(name+': '+domains[i].join(' / ')));
console.log('\nKommentarer (må ikke indeholde borgeroplysninger):');
rows.forEach((r,i)=>{const s=JSON.parse(r.payload).feedback.missing;if(s.trim())console.log((i+1)+'. '+s)});
db.close();
