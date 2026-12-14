'use strict';
// Samme feltdefinitioner bruges i browseren og ved modtagelse på serveren.
const title=['Din arbejdsdag','Samtalen','Faglig analyse','Når sagen går i stå','Fra mål til opfølgning','Din prioritering'];
const tasks=['Forberede en udredningssamtale','Stille uddybende spørgsmål','Afgøre, hvornår sagen er belyst nok','Håndtere modstridende oplysninger','Skelne mellem beskrivelse og vurdering','Begrunde en faglig vurdering','Vælge en relevant indsats','Formulere meningsfulde mål','Få en anbefaling behandlet af ledelsen','Få afklaret en sag i visitationsudvalget','Afstemme bestilling og levering','Følge op på borgerens udbytte','Afklare ansvar på tværs af sektorer','Finde forskning, regler eller praksis','Noget andet','Ingen af disse'];
const actors=['Borgeren','Rådgiveren','Koordinatoren','Visitationsudvalget','Udføreren','Lederen'];
const lenses=['Borgeren har fået en rutine, der fungerer','Den ugentlige gennemgang gør en forskel','Det er især bestemte slags post, der er vanskelige','En anden forklaring'];
const formats=['I mit nuværende fagsystem','Ved siden af fagsystemet','På en fælles skærm med borgeren','På papir til mig selv','Et ark til borgeren og mig','På en anden måde'];
const benefits=['Jeg fik en ny idé','Jeg blev bekræftet i mit valg','Det tilføjede ikke noget','Det gjorde opgaven sværere','Jeg er i tvivl'];
const products=['Forberede spørgsmål til samtalen','Undersøge alternative forklaringer','Afgrænse sagsoplysningen','Formulere en faglig vurdering','Forbinde behov, mål og opfølgning','Få en fastlåst sag videre','Finde faglig viden','Øve mig på fiktive situationer','Ingen af disse'];
const questions={
 issues:['Hvilke opgaver har været sværest at løse tilfredsstillende de seneste fire uger?',tasks,3],
 priority:['Hvilken af dine valgte opgaver fyldte mest?',tasks],
 workaround:['Hvad gjorde du sidste gang?',['Spurgte en kollega','Brugte en skabelon eller instruks','Søgte faglig eller juridisk viden','Brugte AI','Bad en leder om afklaring','Gik videre med det, jeg havde','Noget andet'],3],
 obstacle:['Hvad gjorde opgaven svær? Beskriv kun arbejdsgangen.'],
 first:['Du har tid til ét spørgsmål. Hvad vil du sige direkte til borgeren?'],
 work:['Hvordan arbejdede du ved din seneste lignende samtale?',['Talte uden at skrive','Noterede i fagsystemet','Delte skærm med borgeren','Brugte forberedte spørgsmål','Brugte papir','Andet','Ingen lignende samtale'],6],
 change:['Hvilket spørgsmål vælger du nu?',['Jeg beholder mit eget','Hvordan finder du ud af, hvad du skal købe?','Hvordan foregik det, da du sidst skulle købe ind?','Jeg vil spørge på en anden måde']],
 rewrite:['Hvordan vil du formulere det?'],
 u2:['Hvad gav huskesedlen dig?',benefits],
 when:['Hvornår ville du selv bruge forslagene?',['Inden samtalen','Under samtalen','Bagefter som tjek','Jeg ville undvære dem','Ved ikke']],
 paper:['Hvilken form ville passe til din hverdag?',formats,2],
 initial:['Hvad vil du først undersøge, og hvorfor?'],
 lens:['Hvilke to mulige forklaringer vil du helst kunne skelne mellem?',lenses,2],
 evidence:['Hvilken oplysning kan skelne mellem forklaringerne?'],
 stop:['Hvornår ville du have oplysninger nok til at gå videre?'],
 u3:['Hvad gav sammenligningen dig?',benefits],
 action:['Hvad gør du som det næste?'],
 actor:['Hvem vil du gå til først?',actors],
 next:['Hvad skal den valgte aktør konkret tage stilling til?'],
 deadline:['Hvad vil du aftale med borgeren, mens sagen afklares?'],
 u4:['Hvad gav overblikket dig?',benefits],
 status:['Hvad kan du på det foreliggende grundlag sige om borgerens udbytte?'],
 barrier:['Hvad vil du undersøge med borgeren først?',['Vejen til stoppestedet','Usikkerhed ved skift','Muligheden for at komme hjem','Om transport overhovedet er den største hindring']],
 goal:['Hvilket mål vil du drøfte med borgeren?',['At blive mere selvstændig','At kunne besøge sin søster, når de ønsker det','At øve et konkret led på rejsen','At fastholde to ugentlige aftaler']],
 activity:['Hvad vil du foreslå, at udføreren gør?',['Aftaler en prøvetur med borgeren','Øver et bestemt skift sammen','Taler med borgeren om sidste forsøg og andre muligheder','Fortsætter den nuværende støtte']],
 follow:['Hvad vil du især bede om ved opfølgning?',['Antal gennemførte støttetimer','Hvilke dele af turen borgeren gennemførte og med hvilken hjælp','Om besøgene sker som ønsket, og hvad der stadig står i vejen','Hvordan samarbejdet fungerer'],2],
 u5:['Hvad gav arbejdet med sammenhængen dig?',benefits],
 tools:['Hvis du kunne vælge to funktioner fra i morgen, hvilke ville du så prøve?',products,2],
 form:['Hvilken form foretrækker du til de valgte funktioner?',formats,2],
 cost:['Hvor meget tid ville du sætte af pr. gang?',['Under ét minut','1–3 minutter','4–10 minutter','Mere end 10 minutter','Det afhænger af opgaven']],
 limits:['Hvad kan stå i vejen for brug?',['Endnu et skærmbillede','Begrænset adgang til hjemmesider','Ingen mulighed for udskrift','Tidspres','Jeg har allerede noget bedre','Svært at anvende sammen med borgeren','Andet','Ingen af disse'],3],
 comment:['Hvad bruger du allerede, og hvad ville du ændre eller helt undvære?']
};
const stages=[[],['issues'],['priority','workaround','obstacle'],['first','work'],['change','rewrite','u2','when','paper'],['initial'],['lens','evidence','stop','u3'],['action'],['actor','next','deadline','u4'],['status'],['barrier','goal','activity','follow','u5'],['tools','form','cost','limits','comment'],[]];
function options(k,a){
 const list=questions[k][1]||[];
 if(k==='priority')return list.filter(t=>a.issues?.includes(t));
 if(k==='change')return list.filter((t,i)=>i===0?Boolean(a.first?.trim()):!(i===1||i===2)||t.toLowerCase().replace(/[?.! ]+$/,'')!==a.first?.trim().toLowerCase().replace(/[?.! ]+$/,''));
 return list;
}
const exclusive=(k,v)=>v==='Ingen af disse'||(k==='work'&&v==='Ingen lignende samtale');
function visible(k,a){
 if(k==='priority')return Boolean(a.issues?.length&&!a.issues.includes('Ingen af disse'));
 if(k==='workaround'||k==='obstacle')return visible('priority',a);
 if(k==='rewrite')return a.change===questions.change[1][3];
 if(k==='paper')return Boolean(a.when&&a.when!==questions.when[1][3]);
 if(k==='form'||k==='cost')return Boolean(a.tools?.length&&!a.tools.includes('Ingen af disse'));
 return true;
}
if(typeof module!=='undefined')module.exports={questions,options,visible,exclusive};
if(typeof document!=='undefined'){
const $=id=>document.getElementById(id);
const app=$('app'),api='/api/lab/v1';
let step=0,a={},locked=new Set(),mode=null,pending=null,sent=false,busy=false;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ans=k=>esc((Array.isArray(a[k])?a[k].join(' · '):a[k])||'Ikke besvaret');
const box=(cls,label,body)=>'<div class="box '+cls+'"><span class="cap">'+label+'</span>'+body+'</div>';
const before=k=>box('before','Dit første svar','<p>'+ans(k)+'</p>');
const story=(who,t)=>box('case',who,'<p>'+t+'</p>');
const tool=(label,t)=>box('tool',label,'<p>'+t+'</p>');
const summary=(label,t)=>'<details><summary>'+label+'</summary>'+t+'</details>';
function field(k){
 const [q,list,max]=questions[k],disabled=locked.has(step)?' disabled':'';
 const html=list?'<div class="choices">'+options(k,a).map(v=>{
 const check=max?a[k]?.includes(v):a[k]===v;
 return '<label><input name="'+k+'" type="'+(max?'checkbox':'radio')+'" value="'+esc(v)+'"'+(check?' checked':'')+'>'+esc(v)+'</label>';
 }).join('')+'</div>':'<textarea autocomplete="off" name="'+k+'" maxlength="450" aria-label="'+esc(q)+'">'+esc(a[k])+'</textarea>';
 return '<fieldset id="f-'+k+'"'+disabled+(visible(k,a)?'':' hidden')+'><legend>'+q+'</legend><small>'+(max?'Vælg op til '+max:list?'Vælg ét svar':'Valgfrit · højst 450 tegn · ingen personoplysninger')+'</small>'+html+'<div role="status" class="warn"></div></fieldset>';
}
const fields=(...keys)=>keys.map(field).join('');
const travel=()=>box('before','Dit forslag til samtalen med borgeren',['barrier','goal','activity','follow'].map((k,i)=>'<p><b>'+['Afklar','Mål','Indsats','Følg op på'][i]+'</b> · '+ans(k)+'</p>').join(''));
const finance=story('Økonomi · fiktiv situation','En borger vil afslutte bostøtten, fordi hun oplever den som kontrollerende. Hun siger, at hun selv styrer sin økonomi. Bostøtten fortæller, at alle regninger er betalt til tiden i tre måneder. Hver mandag gennemgår de Digital Post og Betalingsservice sammen.');
const waiting=story('Seks ugers ventetid · fiktiv situation','Din koordinator er enig i din vurdering af støttebehovet. Visitationsudvalget vil have indsatsen beskrevet mere præcist. Udfører ønsker først en økonomisk ramme. Lederen vil have sagen afsluttet inden månedens udgang. Borgeren venter stadig.');
const visit=story('Borgerens ønske','“Jeg vil gerne kunne besøge min søster oftere.”')+box('','Fiktiv bestilling','<p><b>Vanskelighed</b> · At bruge offentlig transport.</p><p><b>Mål</b> · Borgeren bliver mere selvstændig i hverdagen.</p><p><b>Indsats</b> · Socialpædagogisk støtte to gange ugentligt.</p><p><b>Status efter tre måneder</b> · Borgeren deltager positivt og har en god relation til medarbejderne.</p>');
const map=['Hvad har ventetiden betydet, og hvad kan ikke vente?','Hvilken konkret oplysning mangler for at beskrive indsatsen?','Hvor er der behov for faglig sparring?','Hvilket spørgsmål skal beskrivelsen gøre det muligt at afgøre?','Hvad kan beskrives nu, og hvad afhænger af rammerne?','Hvem har mandat til at afklare rækkefølge og ramme?'];
const prompts=['Hvad gør hun, når rutinen brydes?','Hvem tager initiativ, og hvad sker der om mandagen?','Hvad kendetegner de breve, der blev liggende?','Hvilken anden omstændighed kunne forklare forskellen?'];
function selected(k,items){
 return questions[k][1].map((v,i)=>(Array.isArray(a[k])?a[k].includes(v):a[k]===v)?'<p><b>'+v+'</b><br>'+items[i]+'</p>':'').join('');
}
function intro(){
return '<h1>Hvad ville du gøre?</h1><p class="hero">Fire situationer fra voksenområdet. Hvor kan et fagligt redskab hjælpe dig, og hvor er det i vejen?</p><p>Du er myndighedsrådgiver. Prøv først med din egen tilgang. Bagefter får du et konkret forslag, du kan bruge, ændre eller fravælge.</p><div class="grid">'+title.map((v,i)=>'<div class="box"><span class="number">0'+(i+1)+'</span> &nbsp; <b>'+v+'</b><br>'+['Hvor bliver arbejdet svært?','Indkøb og hjælp fra andre','Styr på økonomien?','Hvem kan flytte sagen?','Et besøg hos søsteren','Hvad skal udvikles først?'][i]+'</div>').join('')+'</div>'+
box('tool','Ca. 12–15 minutter · frivillig prøve','<p>Du kan springe spørgsmål over. Dine første svar i situationerne låses, når du ser forslagene. Til sidst får du en opsamling til udskrift. Genindlæsning rydder dine valg.</p><p>Brug kun fiktive oplysninger. Undlad navne og detaljer fra sager. Forslagene er til faglig refleksion og giver ingen bedømmelse.</p><p id="privacy">'+privacy()+'</p>');
}
function privacy(){return mode?esc(mode.info)+' Kun ved dit tryk på “Send svar” deles de viste besvarelser.':'Øveversion · Svar bliver i fanen. Der kan ikke indsendes svar i denne visning.'}
const views=[intro,
()=>'<h1>Hvor trykker det?</h1><p>Tænk på den tid og de rammer, du faktisk havde til rådighed.</p>'+field('issues'),
()=>'<h1>Hvordan kom du videre?</h1>'+before('issues')+fields('priority','workaround','obstacle'),
()=>'<h1>Hvordan går det med indkøbene?</h1><p>Først formulerer du dit eget spørgsmål. Bagefter kan du sammenligne det med to forslag på en huskeseddel.</p><p>Du er i en samtale om hverdagen. Du vil forstå, hvordan en indkøbstur foregår fra start til slut.</p>'+story('Borgeren','“Jeg køber selv ind hver torsdag.”')+story('En medarbejder','“Vi taler altid om indkøbene om onsdagen.”')+fields('first','work'),
()=>'<h1>Tilbage til samtalen</h1>'+before('first')+'<p>Du sidder stadig over for borgeren. Før du spørger, ser du på en lille huskeseddel, du har åbnet ved siden af fagsystemet. Den giver to forslag. Du vælger selv, om du vil bruge dem.</p>'+tool('Huskeseddel · indkøb','Hvordan finder du ud af, hvad du skal købe?</p><p><b>Mulig opfølgning</b><br>Hvordan foregik det, da du sidst skulle købe ind?')+'<hr><span class="cap">Dit valg · ét spørgsmål</span>'+fields('change','rewrite','u2')+'<hr><h2>Tilbage til din egen hverdag</h2><p>Læg eksemplet med skærmen til side.</p>'+fields('when','paper'),
()=>'<h1>Kan støtten afsluttes?</h1>'+finance+field('initial'),
()=>'<h1>To regninger og tre breve</h1>'+before('initial')+summary('Læs situationen igen',finance)+story('Ny oplysning','Mens bostøtten havde ferie, betalte borgeren selv to uventede regninger. Tre breve fra kommunen blev ikke åbnet.')+tool('Prøv at sammenligne forklaringer','Du forbereder næste samtale. Vælg to mulige forklaringer. Under valgene får du et spørgsmål til hver. Overvej, hvad der kunne tale imod din første antagelse.')+field('lens')+'<div id="probe" aria-live="polite"></div>'+fields('evidence','stop','u3'),
()=>'<h1>Alle venter på hinanden</h1>'+waiting+field('action'),
()=>'<h1>Hvem kan afklare hvad?</h1>'+before('action')+summary('Læs situationen igen',waiting)+tool('Et overblik til sagsdrøftelsen','Forestil dig, at du skal forberede en kort drøftelse med din leder. Åbn de relevante aktører, og se, hvad de hver især kan bidrage med. Afklar det lokale mandat.')+actors.map((v,i)=>summary(v,'<p>'+map[i]+'</p>')).join('')+field('actor')+'<div id="probe" aria-live="polite"></div>'+fields('next','deadline','u4'),
()=>'<h1>Kommer borgeren på besøg?</h1>'+visit+field('status'),
()=>'<h1>Gør opfølgningen konkret</h1>'+before('status')+summary('Læs bestillingen igen',visit)+tool('Forbered næste møde','Borgeren vil gerne besøge sin søster oftere. Sammensæt et forslag, du kan drøfte med borgeren og udføreren. Se derefter, om opfølgningen faktisk fortæller noget om besøgene.')+fields('barrier','goal','activity','follow')+'<div id="probe" aria-live="polite"></div>'+field('u5'),
()=>'<h1>Hvad fortjener din tid?</h1><p>Du har prøvet en huskeseddel, alternative forklaringer, et overblik over aktører og en sammenhæng mellem mål og opfølgning. Tænk også på de opgaver, du allerede løser godt.</p>'+fields('tools','form','cost','limits','comment'),()=>finish()];
function probe(){
 const el=$('probe');if(!el)return;
 const html=step===6?selected('lens',prompts):step===8?selected('actor',map):'';
 el.innerHTML=step===10?travel():(html?box('tool','Til overvejelse',html):'');
}
function record(e){
 const x=e.target,k=x.name;if(!questions[k]||locked.has(step))return;
 if(x.type==='textarea'){a[k]=x.value;return}
 const [q,list,max]=questions[k];
 if(max){
 const warn=$('f-'+k).querySelector('.warn');warn.textContent='';
 let v=(a[k]||[]).filter(s=>!exclusive(k,s)&&s!==x.value);
 if(x.checked){
 if(exclusive(k,x.value))v=[];
 if(v.length>=max){x.checked=false;warn.textContent='Vælg først en anden mulighed fra.';return}
 v.push(x.value)}
 a[k]=v;
 document.querySelectorAll('input[name="'+k+'"]').forEach(y=>y.checked=v.includes(y.value));
 }else a[k]=x.value;
 if(k==='issues') {if(a.issues.length===1)a.priority=a.issues[0];else if(!a.issues.includes(a.priority))delete a.priority}
 for(const key of Object.keys(questions))if(!visible(key,a)){
 delete a[key];const el=$('f-'+key);if(el)el.querySelectorAll('input,textarea').forEach(y=>{if(y.type==='textarea')y.value='';else y.checked=false});
 }
 for(const key of stages[step])$('f-'+key).hidden=!visible(key,a);
 probe();
}
function review(){
 return Object.keys(questions).filter(k=>a[k]?.length).map(k=>'<p class="note"><b>'+esc(questions[k][0])+'</b><br>'+ans(k)+'</p>').join('')||'<p>Ingen svar valgt.</p>';
}
function finish(){
 const picked=a.change===questions.change[1][0]?ans('first'):a.change===questions.change[1][3]?ans('rewrite'):ans('change');
 return '<h1>Dine faglige overvejelser</h1><p>Her er dine valg og nogle mulige perspektiver til faglig sparring. Der er ingen point eller personprofil.</p>'+
 box('','Din arbejdsdag','<p>Opgaver · '+ans('issues')+'</p><p>Førsteprioritet · '+ans('priority')+'</p><p>Du greb det an sådan · '+ans('workaround')+'</p>')+
 box('','01 / Samtalen','<p>Dit første spørgsmål · '+ans('first')+'</p><p>Dit valg bagefter · '+picked+'</p><p><b>Et andet spor</b> · To personer kan tale om indkøb, selv om borgeren selv planlægger hele turen. Hvad ville afklare, hvem der fik overblikket?</p>')+
 box('','02 / Økonomi','<p>Først · '+ans('initial')+'</p><p>Du ville skelne mellem · '+ans('lens')+'</p><p>Det vil du undersøge · '+ans('evidence')+'</p><p><b>Et andet spor</b> · Hvilken del af gennemgangen opleves som kontrol? En mulighed er at aftale med borgeren, hvad hun selv vil håndtere, og hvordan hun kan bede om hjælp.</p>')+
 box('','03 / Ventetid','<p>Først · '+ans('action')+'</p><p>Valgt aktør · '+ans('actor')+'</p><p>Afklaring · '+ans('next')+'</p><p>Aftale med borgeren · '+ans('deadline')+'</p><p><b>Et andet spor</b> · Hvem kan træffe den udestående beslutning? En aftale om næste kontakt kan holdes, selv når ingen kender afgørelsesdatoen.</p>')+
 box('','04 / Besøg','<p>Din vurdering af status · '+ans('status')+'</p><p><b>Et andet spor</b> · En god relation fortæller ikke, hvor ofte borgeren besøger sin søster. Spørg hvad borgeren selv oplever at kunne nu, og om der er andre grunde til, at et besøg ikke bliver til noget.</p>')+travel()+
 tool('Din prioritering',ans('tools'))+
 '<button id="print">Udskriv opsamling / gem som PDF</button><div class="noprint"><hr><h2>Vil du dele dine svar?</h2><p>'+privacy()+'</p>'+summary('Gennemse alle dine svar',review())+
 (mode&&Object.values(a).some(v=>v.length)?'<p>Kontrollér, at dine svar er uden personoplysninger. Du kan afslutte uden at sende.</p><button class="primary" id="send">Send svar</button>':'')+'<p id="receipt" role="status"></p></div>';
}
function move(n){
 step=n;const mod=Math.ceil(n/2);
 $('trail').innerHTML=n&&n<12?'<div class="line"><span class="cap">'+mod+' / 6 · '+title[mod-1]+'</span><small>'+(mod<6?(n%2?'Del 1 af 2':'Del 2 af 2'):'Sidste modul')+'</small></div><div class="steps">'+title.map((_,i)=>'<i class="'+(i<mod-1?'done':i===mod-1?'now':'')+'"></i>').join('')+'</div>':'';
 let next=['Begynd','Næste','Til samtalen','Se forslagene','Til økonomi','Se ny oplysning','Til visitation','Se aktørerne','Til opfølgning','Sammensæt et forslag','Til prioritering','Se min opsamling'][step];
 app.innerHTML=views[n]()+([3,5,7,9].includes(n)?'<small>Dit første svar låses, når du går videre.</small>':'')+(locked.has(n)?'<p class="hint">Du har set næste del. Det første svar er låst.</p>':'')+'<nav>'+(n&&!sent&&!pending?'<button id="back">← Tilbage</button>':'<span></span>')+(next?'<button class="primary" id="next">'+next+' →</button>':'')+'</nav>';
 probe();
 if($('next'))$('next').onclick=()=>{if([3,5,7,9].includes(n))locked.add(n);move(n===1&&!visible('priority',a)?3:n+1)};
 if($('back'))$('back').onclick=()=>move(n===3&&!visible('priority',a)?1:n-1);
 if($('print'))$('print').onclick=()=>window.print();
 if($('send'))$('send').onclick=send;
 const heading=app.querySelector('h1');heading.tabIndex=-1;heading.focus();window.scrollTo(0,0);
}
async function send(){
 if(!mode||sent||busy)return;
 pending??={id:crypto.randomUUID(),version:'1.0',answers:a};
 busy=true;$('send').disabled=$('reset').disabled=true;if($('back'))$('back').hidden=true;
 $('receipt').textContent='Sender …';
 try{
 const r=await fetch(api,{credentials:'omit',method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(pending),signal:AbortSignal.timeout(12000)});
 if(!r.ok||(await r.json()).id!==pending.id)throw Error();
 sent=true;$('receipt').textContent='Tak. Svarene er gemt. Du kan nu lukke fanen.';$('send').hidden=true;
 }catch{$('receipt').textContent='Ingen kvittering. Du kan sende samme svar igen. En gentagelse gemmes kun én gang.'}
 finally{busy=false;$('send').disabled=$('reset').disabled=false}
}
$('reset').onclick=()=>{if(!busy&&confirm('Ryd svar i denne fane? Det påvirker ikke indsendte svar.')){a={};locked.clear();pending=null;sent=false;move(0)}};
app.oninput=e=>{if(e.target.type==='textarea')record(e)};
app.onchange=e=>{if(e.target.type!=='textarea')record(e)};
if(location.protocol==='file:'||window.labOffline)$('brand').removeAttribute('href');
move(0);
if(location.protocol!=='file:'&&!window.labOffline&&document.querySelector('meta[name=lab-collection][content=enabled]'))fetch(api,{credentials:'omit',cache:'no-store'}).then(r=>r.ok?r.json():null).then(cfg=>{
 if(step===0&&cfg?.version==='1.0'&&typeof cfg.info==='string'&&cfg.info){mode=cfg;$('privacy').textContent=privacy()}
}).catch(()=>{});
}
