export const SCHEMA = 1;
export const LIMIT = 500;
const text = (v,n=2000) => {if(typeof v!=='string'||v.length>n)throw Error('Ugyldigt tekstfelt.');return v;};
const choice=(v,values)=>{if(!values.includes(v))throw Error('Ukendt valgmulighed.');return v;};
export const roles=['ukendt','berørt','beslutning','udførelse','rådgivning','andet'];
export const levels=['ukendt','lav','middel','høj'];
export const stances=['ukendt','støtter','afventer','modstand'];
export const paths=['dialog','koordination','beslutningsoplæg','formel eskalering','akut beredskab','andet'];
export const actor=()=>({name:'',role:'ukendt',influence:'ukendt',stance:'ukendt',mandate:'',basis:'',interest:'',next:''});
export const option=()=>({path:'dialog',action:'',benefit:'',risk:'',condition:''});
export const blank=()=>({schema:SCHEMA,module:'system-navigator',goal:'',voice:'',barrier:'',urgency:'uafklaret',actors:[],options:[],decision:'',owner:'',deadline:'',trigger:'',review:''});
export function validate(o){
 if(!o||typeof o!=='object'||o.schema!==SCHEMA||o.module!=='system-navigator'||!Array.isArray(o.actors)||!Array.isArray(o.options)||o.actors.length>50||o.options.length>30)throw Error('Filen passer ikke til System Navigator version 1.');
 const out=blank();for(const k of ['goal','voice','barrier','decision','owner','deadline','trigger','review'])out[k]=text(o[k]);
 out.urgency=choice(o.urgency,['uafklaret','normal','tidskritisk','akut']);
 out.actors=o.actors.map(a=>({name:text(a.name,LIMIT),role:choice(a.role,roles),influence:choice(a.influence,levels),stance:choice(a.stance,stances),mandate:text(a.mandate),basis:text(a.basis),interest:text(a.interest),next:text(a.next)}));
 out.options=o.options.map(a=>({path:choice(a.path,paths),action:text(a.action),benefit:text(a.benefit),risk:text(a.risk),condition:text(a.condition)}));return out;
}
const present=v=>v.trim().length>0;
export function feedback(o){
 const p=validate(o), out=[];
 if(!present(p.goal))out.push('Formulér den konkrete ændring eller beslutning, du forsøger at opnå.');
 if(!present(p.voice)||!p.actors.some(a=>a.role==='berørt'&&present(a.name)))out.push('Gør den berørtes perspektiv og deltagelsesmuligheder synlige, også hvis vedkommende har begrænset organisatorisk magt.');
 if(!p.actors.some(a=>a.role==='beslutning'&&present(a.mandate)))out.push('Afklar, hvem der faktisk har kompetence til at træffe beslutningen. En stillingsbetegnelse er ikke i sig selv dokumentation for mandat.');
 if(p.actors.some(a=>!present(a.basis)||a.influence==='ukendt'||a.stance==='ukendt'))out.push('Nogle aktørvurderinger mangler grundlag eller er uafklarede. Skeln observationer fra antagelser og planlæg afklaring.');
 if(!present(p.barrier))out.push('Beskriv den konkrete barriere, og hvad der tyder på, at den er den afgørende.');
 if(p.options.filter(a=>present(a.action)).length<2)out.push('Overvej mindst to reelle handlemuligheder, herunder eventuelt at afvente med en begrundet frist.');
 if(p.options.some(a=>!present(a.risk)||!present(a.benefit)||!present(a.condition)))out.push('Afvej både gevinst, risiko og forudsætning for hver handlemulighed.');
 if(p.urgency==='akut')out.push('Ved akut fare: følg relevante beredskabsprocedurer og kontakt relevante instanser straks. Brug ikke dette værktøj som erstatning for handling.');
 if(p.urgency==='uafklaret')out.push('Afklar tidskritikalitet og konsekvenserne af at vente.');
 if(p.options.some(a=>a.path==='formel eskalering'))out.push('Ved formel eskalering: kontrollér mandat, retlige rammer, dokumentation og proportionalitet. Overvej også risikoen ved ikke at eskalere.');
 if(!present(p.decision)||!present(p.owner)||!present(p.deadline))out.push('Gør næste skridt konkret: handling, ansvarlig rolle og frist.');
 if(!present(p.trigger)||!present(p.review))out.push('Fastlæg, hvad der udløser revurdering eller eskalering, og hvordan du undersøger virkningen.');
 if(!out.length)out.push('Alle strukturelle felter er udfyldt. Det siger ikke, om vurderingen er fagligt rigtig. Afprøv begrundelser og antagelser kritisk.');
 return out;
}
export function markdown(o){const p=validate(o);return ['# System Navigator – arbejdsnotat','Kun fiktive eller ikke-personhenførbare oplysninger. Ikke en faglig godkendelse.',`\n## Mål\n${p.goal}\n\n## Berørtes perspektiv\n${p.voice}\n\n## Barriere\n${p.barrier}\nTidskritikalitet: ${p.urgency}`, '\n## Aktører',...p.actors.map(a=>`### ${a.name}\nRolle: ${a.role}; indflydelse: ${a.influence}; position: ${a.stance}\nMandat: ${a.mandate}\nGrundlag: ${a.basis}\nInteresse: ${a.interest}\nNæste kontakt: ${a.next}`),'\n## Handlemuligheder',...p.options.map(a=>`### ${a.path}\n${a.action}\nGevinst: ${a.benefit}\nRisiko: ${a.risk}\nForudsætning: ${a.condition}`),`\n## Næste skridt\n${p.decision}\nAnsvar: ${p.owner}\nFrist: ${p.deadline}\nTærskel for eskalering: ${p.trigger}\nOpfølgning: ${p.review}`,'\n## Refleksionspunkter',...feedback(p).map(x=>'- '+x)].join('\n\n');}
export function example(){return {...blank(),goal:'Sikr en sammenhængende overgang fra midlertidigt ophold til egen bolig.',voice:'Personen ønsker egen bolig og kontinuitet i støtten. Det er endnu uklart, hvilken støtteform personen foretrækker.',barrier:'To afdelinger afventer hinandens afklaring af ansvar. Boligtilbuddet er tidsbegrænset.',urgency:'tidskritisk',actors:[{...actor(),name:'Borger (fiktiv)',role:'berørt',influence:'lav',stance:'støtter',mandate:'Egne ønsker og deltagelse',basis:'Fiktiv samtale',interest:'Tryg overgang'},{...actor(),name:'Myndighedsteam',role:'beslutning',influence:'høj',stance:'afventer',mandate:'Afklar delegation og konkret kompetence',basis:'Fiktiv organisatorisk beskrivelse',interest:'Retligt grundlag og kapacitet'},{...actor(),name:'Udførende støtteteam',role:'udførelse',influence:'middel',stance:'afventer',basis:'Fiktivt møde',interest:'Tid og bemanding'}],options:[{...option(),path:'koordination',action:'Indkald til kort afklaringsmøde med relevante roller.',benefit:'Fælles afklaring før fristen',risk:'Mødet kan slutte uden beslutning',condition:'Beslutningskompetent deltager og borgerinddragelse'},{...option(),path:'formel eskalering',action:'Forelæg uafklaret ansvar for kompetent ledelse.',benefit:'Kan afklare ansvar',risk:'Kan øge konflikt og forsinke samarbejde',condition:'Dokumentér forsøg og tidspres; kontroller mandat'}]};}
