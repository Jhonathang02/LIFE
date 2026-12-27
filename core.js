/* Dados, datas e cálculos. Tudo fica no próprio aparelho (IndexedDB). */
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const num=v=>{let s=String(v??'').trim().replace(/\s/g,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');const n=parseFloat(s);return isFinite(n)?n:0};
const nf=(v,d=0)=>Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:0,maximumFractionDigits:d});
const sum=a=>a.reduce((x,y)=>x+y,0),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),pl=(n,a,b)=>`${nf(n)} ${n==1?a:b}`;
const ymd=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dt=s=>new Date(s+'T12:00:00'),addD=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return ymd(d)},diff=(a,b)=>Math.round((dt(b)-dt(a))/864e5),wd=s=>dt(s).getDay();
const DS=['dom','seg','ter','qua','qui','sex','sáb'],DL=['domingo','segunda','terça','quarta','quinta','sexta','sábado'],DI='DSTQQSS',MS=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const dshort=s=>`${dt(s).getDate()} ${MS[dt(s).getMonth()]}`,cap=s=>s[0].toUpperCase()+s.slice(1),monday=s=>addD(s,-((wd(s)+6)%7));
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

const EX=(s,r=3)=>s.split(';').map(n=>({id:uid(),name:n.trim(),sets:r,reps:'8 a 12'}));
const fresh=()=>{const t=ymd(),P=[['Peito e tríceps',[1],'Crucifixo;Supino inclinado no Smith;Cable fly;Tríceps baixo;Tríceps alto'],['Costas e bíceps',[2],'Puxada alta;Remada unilateral;Voador invertido;Rosca Scott;Rosca baixa na polia'],['Pernas',[4],'Cadeira extensora;Mesa flexora;Leg press;Agachamento no Smith'],['Superiores',[5],'Desenvolvimento com halter;Elevação frontal com corda;Elevação unilateral na polia;Abdômen']].map(([name,days,e])=>({id:uid(),name,days,ex:EX(e)}));
 const s={v:1,start:t,on:false,name:'',goals:{kcal:0,p:0,c:0,f:0,water:2000,eng:120,pages:10,kg:0,min:10,rest:90},plans:P,sched:[],days:{},sessions:[],cardio:[],body:[],photos:[],foods:[],combos:[],books:[],todos:[],ideas:[],aims:[],active:null,eng:null,
 rem:[{id:'treino',t:'Hora do treino',h:'18:00',d:[1,2,4,5],on:true},{id:'agua',t:'Beber água',h:'10:00',d:[0,1,2,3,4,5,6],on:false},{id:'agua2',t:'Beber água',h:'15:00',d:[0,1,2,3,4,5,6],on:false},{id:'ingles',t:'Estudar inglês',h:'09:00',d:[1,2,3,4,5,6],on:true},{id:'peso',t:'Registrar o peso',h:'08:00',d:[1],on:true},{id:'resumo',t:'Ver o resumo da semana',h:'20:00',d:[0],on:true}],bk:null};
 s.sched=[{from:t,m:schedOf(P)}];return s};
const schedOf=P=>{const m={};P.forEach(p=>p.days.forEach(d=>m[d]=p.id));return m};
let S=fresh();

/* ---- armazenamento ---- */
const DB=(()=>{let p;const open=()=>p||=new Promise((ok,no)=>{const r=indexedDB.open('minha-vida',1);r.onupgradeneeded=()=>{r.result.createObjectStore('kv');r.result.createObjectStore('fotos')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 const tx=(st,m,f)=>open().then(d=>new Promise((ok,no)=>{const t=d.transaction(st,m),q=f(t.objectStore(st));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)}));
 return{get:(s,k)=>tx(s,'readonly',o=>o.get(k)),put:(s,k,v)=>tx(s,'readwrite',o=>o.put(v,k)),del:(s,k)=>tx(s,'readwrite',o=>o.delete(k)),clear:s=>tx(s,'readwrite',o=>o.clear())}})();
let saveErr=false,pend=false;
const save=()=>{if(pend)return;pend=true;queueMicrotask(()=>{pend=false;DB.put('kv','S',JSON.parse(JSON.stringify(S))).then(()=>saveErr=false).catch(()=>{if(!saveErr){saveErr=true;toast('Não consegui salvar neste navegador. Faça um backup em Mais.')}})})};
const URLS={};async function photoURL(id){if(URLS[id])return URLS[id];try{const b=await DB.get('fotos',id);if(b)return URLS[id]=URL.createObjectURL(b)}catch(e){}return''}
function shrink(file,max=1280){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(),'image/jpeg',.85)};im.onerror=()=>no();im.src=u})}

/* ---- cálculos ---- */
const day=d=>S.days[d]||{water:[],meals:[],eng:[],pages:0};
const dayW=d=>S.days[d]||=({water:[],meals:[],eng:[],pages:0});
const plan=id=>S.plans.find(p=>p.id===id);
const plannedId=d=>{let r=null;for(const s of S.sched)if(s.from<=d)r=s;return(r||S.sched[0])?.m[wd(d)]||null};
const cardioMin=d=>sum(S.cardio.filter(c=>c.date===d).map(c=>c.min));
const moved=d=>S.sessions.some(s=>s.date===d)||cardioMin(d)>=S.goals.min;
const dayOk=d=>d>=S.start&&(moved(d)||!plannedId(d));
function streak(){const t=ymd();let d=dayOk(t)?t:addD(t,-1),n=0;while(d>=S.start&&dayOk(d)){n++;d=addD(d,-1)}return n}
function record(){let b=0,n=0;const t=ymd();for(let d=S.start;d<=t;d=addD(d,1)){if(dayOk(d))b=Math.max(b,++n);else if(d!==t)n=0}return b}
const waterOf=d=>sum(day(d).water),engOf=d=>sum(day(d).eng.map(e=>e.m)),mealsTot=d=>['kcal','p','c','f'].reduce((o,k)=>(o[k]=sum(day(d).meals.map(m=>m[k])),o),{});
function score(d){if(d<S.start)return .05;const g=S.goals,m=mealsTot(d),mv=moved(d)?1:plannedId(d)?0:.6;
 const o=[g.water&&waterOf(d)/g.water,m.kcal?(g.p?m.p/g.p:1):0,g.eng&&engOf(d)/g.eng,g.pages&&day(d).pages/g.pages].map(x=>clamp(x||0));return .4*mv+.6*sum(o)/o.length}
const setVol=s=>s.kg*s.reps,sesVol=s=>sum(s.ex.flatMap(e=>e.sets.map(setVol)));
const volBetween=(a,b)=>sum(S.sessions.filter(s=>s.date>=a&&s.date<=b).map(sesVol));
const exKey=n=>norm(n).trim();
const exHist=n=>S.sessions.filter(s=>s.ex.some(e=>exKey(e.name)===exKey(n)&&e.sets.length)).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.at-b.at).map(s=>{const st=s.ex.filter(e=>exKey(e.name)===exKey(n)).flatMap(e=>e.sets);const m=st.reduce((a,b)=>b.kg>a.kg||(b.kg===a.kg&&b.reps>a.reps)?b:a);return{d:s.date,v:m.kg,reps:m.reps,sets:st}});
const best=n=>exHist(n).reduce((a,b)=>!a||b.v>a.v?b:a,null);
const pace=c=>{if(!c.km)return'';const s=Math.round(c.min*60/c.km);return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')} /km`};
const hm=m=>m<60?`${Math.round(m)} min`:`${Math.floor(m/60)}h${Math.round(m%60)?String(Math.round(m%60)).padStart(2,'0'):''}`;
const weights=()=>S.body.filter(b=>b.kg).sort((a,b)=>a.date<b.date?-1:1).map(b=>({d:b.date,v:b.kg}));
const avg7=w=>w.map(p=>{const a=w.filter(q=>q.d<=p.d&&diff(q.d,p.d)<7);return{d:p.d,v:sum(a.map(q=>q.v))/a.length}});
const stale=t=>!t.done&&diff(t.moved||t.created,ymd())>7&&!(t.due&&t.due>=ymd());

const TOP=['Ovo, de galinha, inteiro, cozido','Feijão, carioca, cozido','Banana, prata, crua','Leite integral (valor aproximado)','Frango, peito, sem pele, grelhado','Arroz, tipo 1, cozido','Pão, trigo, francês','Carne, bovina, patinho, sem gordura, grelhado','Batata, inglesa, cozida','Maçã, Fuji, com casca, crua','Tomate, com semente, cru','Queijo, minas, frescal','Aveia, flocos, crua'];
function searchFood(q){const w=norm(q).split(/\s+/).filter(Boolean);const mine=S.foods.map(f=>({...f,mine:1}));if(!w.length)return mine.sort((a,b)=>(b.n||0)-(a.n||0)).slice(0,30);
 const all=mine.concat(TACO.map((r,i)=>({id:'t'+i,name:r[0],k:r[1],p:r[2],c:r[3],f:r[4]})));
 return all.map(f=>{const n=norm(f.name);if(!w.every(x=>n.includes(x)))return null;let s=n.length*.3;if(!n.startsWith(w[0]))s+=30;if(new RegExp('\\b'+w[0].replace(/[^\w]/g,'')+'\\b').test(n))s-=8;if(/\bcru[a]?\b/.test(n)&&/carne|frango|arroz|feijao|macarrao|peixe|porco|batata/.test(n))s+=12;if(f.mine)s-=100;if(TOP.includes(f.name))s-=40;return{f,s}}).filter(Boolean).sort((a,b)=>a.s-b.s).slice(0,40).map(x=>x.f)}

function week(from){const to=addD(from,6),t=ymd(),end=to<t?to:t,ds=[];for(let d=from;d<=end;d=addD(d,1))if(d>=S.start)ds.push(d);
 const pd=ds.filter(d=>plannedId(d)),fd=ds.filter(d=>day(d).meals.length),n=fd.length||1;
 const w=weights(),wa=w.filter(x=>x.d>=from&&x.d<=to),wb=w.filter(x=>x.d>=addD(from,-7)&&x.d<from),mean=a=>a.length?sum(a.map(x=>x.v))/a.length:null;
 return{from,to,ds,train:S.sessions.filter(s=>s.date>=from&&s.date<=to).length,plan:pd.length,hit:pd.filter(moved).length,vol:volBetween(from,to),km:sum(S.cardio.filter(c=>c.date>=from&&c.date<=to).map(c=>c.km)),fd:fd.length,kcal:sum(fd.map(d=>mealsTot(d).kcal))/n,p:sum(fd.map(d=>mealsTot(d).p))/n,water:ds.filter(d=>S.goals.water&&waterOf(d)>=S.goals.water).length,eng:sum(ds.map(engOf)),pages:sum(ds.map(d=>day(d).pages)),kg:mean(wa),dk:mean(wa)!=null&&mean(wb)!=null?mean(wa)-mean(wb):null}}
function weekRead(w){const g=S.goals,n=w.ds.length||1,a=[];if(w.plan)a.push([w.hit/w.plan,`Você cumpriu ${w.hit} de ${w.plan} treinos planejados.`,'Marque agora o horário do próximo treino e deixe a roupa separada.']);
 if(g.water)a.push([w.water/n,`Bateu a meta de água em ${w.water} de ${n} dias.`,'Beba um copo logo ao acordar e outro antes de cada refeição.']);
 if(g.eng)a.push([w.eng/(g.eng*n),`Fez ${hm(w.eng)} de inglês, de ${hm(g.eng*n)} previstas.`,'Comece o cronômetro com só 15 minutos, no mesmo horário todo dia.']);
 if(g.pages)a.push([w.pages/(g.pages*n),`Leu ${pl(w.pages,'página','páginas')}.`,'Deixe o livro na cama e leia antes de dormir.']);
 a.push([w.fd/n,`Registrou a comida em ${w.fd} de ${n} dias.`,'Salve suas refeições repetidas para registrar com um toque.']);
 if(g.p&&w.fd)a.push([w.p/g.p,`Média de ${nf(w.p)} g de proteína por dia registrado, meta de ${nf(g.p)} g.`,'Planeje a proteína do almoço e do jantar primeiro.']);
 a.sort((x,y)=>y[0]-x[0]);return{good:a[0],bad:a[a.length-1]}}
function motivation(){const t=ymd(),o=[],st=streak(),rc=record(),names=new Set(S.sessions.flatMap(s=>s.ex.map(e=>e.name)));
 for(const n of names){const h=exHist(n);if(h.length>1){const a=h[0],b=h.reduce((x,y)=>y.v>x.v?y:x);if(b.v-a.v>=2)o.push([3,`${n}: ${nf(b.v-a.v,1)} kg a mais do que em ${dshort(a.d)}.`])}}
 if(st>1&&st>=rc)o.push([4,`${st} dias seguidos. Este é o seu recorde, e ele cresce hoje.`]);else if(rc-st>0&&rc-st<=5&&st)o.push([5,`Faltam ${pl(rc-st,'dia','dias')} para igualar seu recorde de ${rc}.`]);
 const w=avg7(weights());if(w.length>5){const a=w[0],b=w[w.length-1],dv=b.v-a.v;if(Math.abs(dv)>=.4)o.push([3,`Sua média de peso ${dv<0?'desceu':'subiu'} ${nf(Math.abs(dv),1)} kg desde ${dshort(a.d)}.`])}
 const e=sum(Object.keys(S.days).map(engOf));if(e>=300)o.push([2,`Você já somou ${hm(e)} de inglês.`]);const k=sum(S.cardio.map(c=>c.km));if(k>=5)o.push([2,`Já são ${nf(k,1)} km de corrida e caminhada registrados.`]);
 if(S.sessions.length>=3)o.push([1,`${S.sessions.length} treinos feitos e ${nf(sum(S.sessions.map(sesVol))/1000,1)} toneladas levantadas até aqui.`]);
 if(!o.length)return S.sessions.length?'O primeiro treino já está registrado. O próximo mostra a carga que você precisa bater.':'Registre um treino e sua serra começa a subir.';
 return o[(dt(t).getDate()*7+dt(t).getMonth())%o.length][1]}

/* ---- exemplo (só na prévia) ---- */
function seed(){const s=fresh(),t=ymd();let r=11;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;s.on=true;s.demo=true;s.start=addD(t,-58);s.sched=[{from:s.start,m:schedOf(s.plans)}];
 Object.assign(s.goals,{kcal:2300,p:160,c:240,f:70,kg:76});const base={'Crucifixo':14,'Supino inclinado no Smith':40,'Cable fly':15,'Tríceps baixo':25,'Tríceps alto':20,'Puxada alta':50,'Remada unilateral':22,'Voador invertido':25,'Rosca Scott':20,'Rosca baixa na polia':25,'Cadeira extensora':45,'Mesa flexora':35,'Leg press':120,'Agachamento no Smith':40,'Desenvolvimento com halter':16,'Elevação frontal com corda':15,'Elevação unilateral na polia':7,'Abdômen':0};
 const F=[['Café da manhã','Ovo, de galinha, inteiro, cozido',150],['Café da manhã','Pão, trigo, francês',50],['Almoço','Arroz, tipo 1, cozido',180],['Almoço','Feijão, carioca, cozido',120],['Almoço','Frango, peito, sem pele, grelhado',180],['Lanche','Banana, prata, crua',90],['Jantar','Arroz, tipo 1, cozido',150],['Jantar','Carne, bovina, patinho, sem gordura, grelhado',160]];
 const mk=(sl,n,g)=>{const x=TACO.find(z=>z[0]===n)||[n,150,20,5,5];return{id:uid()+Math.floor(rnd()*1e6),slot:sl,name:n,g,kcal:x[1]*g/100,p:x[2]*g/100,c:x[3]*g/100,f:x[4]*g/100}};
 for(let i=58;i>=0;i--){const d=addD(t,-i),pid=s.sched[0].m[wd(d)],p=s.plans.find(x=>x.id===pid),skip=i===17||i===44;
  if(p&&!skip&&i>0)s.sessions.push({id:uid()+i,at:i,date:d,pid,name:p.name,min:48+Math.floor(rnd()*20),ex:p.ex.map(e=>({name:e.name,sets:[0,1,2].map(k=>({kg:base[e.name]?Math.round((base[e.name]*(1+(58-i)/58*.24)+(k-1)*0)/ (base[e.name]>30?2.5:1))*(base[e.name]>30?2.5:1):0,reps:12-k-Math.floor(rnd()*2)}))}))});
  if(!p&&rnd()>.42&&i>0){const run=rnd()>.45,km=run?3+rnd()*2.6+(58-i)/40:2+rnd()*2;s.cardio.push({id:uid()+i,date:d,type:run?'Corrida':'Caminhada',km:Math.round(km*10)/10,min:Math.round(km*(run?6.7-(58-i)/90:10.6))})}
  if(i%2===0)s.body.push({id:uid()+i,date:d,kg:Math.round((81.4-(58-i)*.045+(rnd()-.5)*1.1)*10)/10,waist:i%14===0?Math.round((89-(58-i)*.05)*10)/10:0,arm:i%14===0?Math.round((34.5+(58-i)*.012)*10)/10:0});
  const D=s.days[d]={water:[],meals:[],eng:[],pages:0},f=i?.45+rnd()*.7:.6;for(let k=0;k<Math.round(6*f);k++)D.water.push([300,500,300][k%3]);(i?F:F.slice(0,6)).forEach(x=>{if(i&&rnd()<.12)return;D.meals.push(mk(...x))});const m=Math.round(rnd()*9)*15;if(m&&i<30)D.eng.push({m:i?m:45,k:['Listening','Speaking','Writing'][Math.floor(rnd()*3)]});D.pages=i?Math.round(rnd()*18):6}
 s.books=[{id:uid(),title:'Livro em leitura',author:'Exemplo',page:132,total:256,at:t},{id:uid(),title:'Livro concluído',author:'Exemplo',page:210,total:210,done:addD(t,-20)},{id:uid(),title:'Outro livro concluído',author:'Exemplo',page:320,total:320,done:addD(t,-41)}];
 s.todos=[{id:uid(),text:'Marcar consulta com médico',created:addD(t,-11)},{id:uid(),text:'Renovar documento',created:addD(t,-2),due:addD(t,6)},{id:uid(),text:'Comprar tênis de corrida',created:addD(t,-1)}];
 s.ideas=[{id:uid(),text:'Ideia de exemplo: testar treino pela manhã',created:addD(t,-4)}];s.aims=[{id:uid(),title:'Chegar a 76 kg',from:81.4,now:78.8,to:76,unit:'kg',due:addD(t,60)},{id:uid(),title:'Ler 12 livros',from:0,now:2,to:12,unit:'livros',due:addD(t,365)}];return s}
