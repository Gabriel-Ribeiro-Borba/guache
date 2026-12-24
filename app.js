{
'use strict';
/* ---------- utilidades ---------- */
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dt=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const add=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
const diff=(a,b)=>Math.round((dt(b)-dt(a))/864e5);
const today=()=>iso(new Date());
const nf=(x,d=1)=>Number(x).toLocaleString('pt-BR',{maximumFractionDigits:d});
const nf2=x=>Number(x).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const fd=(s,o={day:'numeric',month:'short'})=>dt(s).toLocaleDateString('pt-BR',o).replace(/\./g,'');
const DOW=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],DW=['dom','seg','ter','qua','qui','sex','sáb'];
const hm=u=>{const m=u*30;return m<60?m+' min':(m%60?Math.floor(m/60)+'h'+m%60:m/60+'h')};
const sum=a=>a.reduce((x,y)=>x+y,0);
const src=k=>{const f=FONTES[k];return f?`<a href="${f.u}" target="_blank" rel="noopener">${esc(f.n)}</a>`:''};
const pl=(n,a,b)=>n===1?a:b;
const D0='2020-01-01',D1='2035-12-31',dOk=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&x>=D0&&x<=D1;

/* ---------- estado ---------- */
const KEY='gabarita-v1';
const ZERO=()=>({v:1,cfg:null,base:null,log:{},top:{},sims:[],reds:[],errs:[],quiz:{},sim2:{},rq:{},sem:{},prazos:[],at:0});
/* um ano digitado pela metade (0002) não pode entrar no cronograma */
function arrumar(s){const c=s.cfg,b=s.base;if(c&&b&&!(dOk(c.date)&&dOk(c.start)&&dOk(b.start))){const o=getOp(c);if(!dOk(c.date))c.date=o?EX[o.ex].data:EX.fuvest.data;if(!dOk(c.start))c.start=today();if(!dOk(b.start))b.start=c.start>today()?c.start:today()}return s}
let S=ZERO(), draft=null, view='', ui={week:0,ex:null,d:null,q:'',ord:'inc',open:null,vex:'fuvest',cq:'',perfD:null,quiz:null,arm:0,cx:null,cd:null,co:null,cAll:0,mini:0,sub:0};
let plan=null, timer=null, remote=null, saving=false, dirty=false;
function save(){S.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}push()}
let pushT=0;
function push(){if(!remote)return;dirty=true;clearTimeout(pushT);pushT=setTimeout(flush,1200)}
async function flush(){if(saving||!dirty||!remote)return;saving=true;dirty=false;try{await remote.set(JSON.parse(JSON.stringify(S)));note('Progresso salvo na sua conta')}catch(e){note('Progresso salvo só neste aparelho');if(e&&(e.code==='invalid_argument'||e.code==='revoked'||e.code==='not_granted'))remote=null}saving=false;if(dirty)push()}
function note(t){const n=$('#salvo');if(n)n.textContent=t}
async function connect(){
  try{const c=window.claude;if(!c||!c.use)return;const[db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;
    const ref=db.doc('data/users/'+id+'/estado');let first=true;
    ref.onSnapshot(s=>{const d=s.exists?s.data():null;
      if(d&&d.v===1&&d.at>S.at){S=arrumar(Object.assign(ZERO(),JSON.parse(JSON.stringify(d))));try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}plan=null;if(S.cfg)draft=null;render()}
      if(first&&!s.metadata.fromCache){first=false;remote=ref;if(S.cfg&&(!d||d.at<S.at))push();else note('Progresso salvo na sua conta')}
    },()=>{remote=null;note('Progresso salvo só neste aparelho')});
  }catch(e){}
}

/* ---------- incidência ---------- */
const memo={};
function topics(ex,d){
  const k=ex+d;if(memo[k])return memo[k];
  const e=EX[ex],r=(e.rec[d]||null),o=(e.old&&e.old[d])||null,T=DISC[d].t,out=[],est={};
  if(o)for(const l in o){const ids=(MAPA[d][l]||'').split(' ').filter(Boolean);ids.forEach(i=>est[i]=(est[i]||0)+o[l]/ids.length)}
  let rest=0;
  if(r){for(const i in r)out.push({id:i,p:r[i],s:'r'});
    let R=Math.max(0,100-sum(Object.values(r)));const cap=Math.min(...Object.values(r));
    if(R>1.5){let c=o?Object.keys(est).filter(i=>!(i in r)):Object.keys(T).filter(i=>!(i in r)&&!(ex!=='ufrgs'&&/^(explog|guerras)$/.test(i)));
      const w={},p={};c.forEach(i=>{w[i]=o?est[i]:1;p[i]=0});
      let left=R,act=[...c];for(let n=0;n<8&&left>.01&&act.length;n++){const W=sum(act.map(i=>w[i]));let used=0;const nx=[];act.forEach(i=>{const g=Math.min(cap-p[i],left*w[i]/W);p[i]+=g;used+=g;if(p[i]<cap-.001)nx.push(i)});left-=used;act=nx}
      c.forEach(i=>out.push({id:i,p:p[i],s:o?'e':'n'}));rest=left}else rest=R}
  else if(o){for(const i in est)out.push({id:i,p:est[i],s:'o'});rest=Math.max(0,100-sum(Object.values(est)))}
  else Object.keys(T).forEach((i,_,a)=>out.push({id:i,p:100/a.length,s:'n'}));
  out.sort((a,b)=>b.p-a.p);return memo[k]={items:out,rest}
}
const discs=(ex,lang)=>{const q={...EX[ex].q};if(lang==='esp'&&EX[ex].rec.esp){q.esp=q.ing;delete q.ing}return q};
function discW(o,lang){const q=discs(o.ex,lang),t=sum(Object.values(q)),w={};for(const d in q)w[d]=q[d]/t;
  let p2=null;if(o.ex==='fuvest'&&o.tipo)p2={por:3,lit:3,ing:2,...TIPO[o.tipo]};
  if(o.ex==='unicamp'&&o.area){p2={por:3,lit:3,ing:2};const a=AREAU[o.area];for(const d in a)p2[d]=(p2[d]||0)+a[d];for(const d of['bio','fis','qui'])p2[d]=(p2[d]||0)+.67}
  if(p2){const s=sum(Object.values(p2));for(const d in w)w[d]=w[d]*.5+(p2[d]||0)/s*.5}
  return w}
const getOp=c=>{if(!c)return null;if(c.op&&c.op.startsWith('custom:'))return{id:c.op,ex:c.op.slice(7),c:c.cname||'Meu curso',uni:EX[c.op.slice(7)].quem,l:'meta própria',cut:{},own:1};return OP.find(o=>o.id===c.op)};
function weights(c,useLv){ // peso de cada assunto somando os vestibulares escolhidos
  const o=getOp(c),W={},parts=[[o,c.also&&c.also.length?.7:1]];(c.also||[]).forEach(x=>parts.push([{ex:x},.3/c.also.length]));
  for(const[p,m]of parts){const dw=discW(p,c.lang);for(const d in dw){const{items}=topics(p.ex,d),s=sum(items.map(i=>i.p))||1;const lv=useLv?({1:1.5,2:1,3:.6}[(c.lv||{})[d]||2]):1;items.forEach(i=>{const k=d+'.'+i.id;W[k]=(W[k]||0)+m*dw[d]*lv*i.p/s})}}
  const t=sum(Object.values(W));for(const k in W)W[k]/=t;return W}
try{const r=JSON.parse(localStorage.getItem(KEY)||'null');if(r&&r.v===1)S=arrumar(Object.assign(ZERO(),r))}catch(e){}
const tn=k=>{const[d,t]=k.split('.');return DISC[d].t[t][0]}, subs=k=>{const[d,t]=k.split('.');return DISC[d].t[t][1].split('|')};

/* ---------- metas ---------- */
function goal(c){const o=getOp(c),e=EX[o.ex];
  const mi=Object.keys(e.mods).indexOf(c.mod);
  const ys=Object.keys(o.cut).sort((a,b)=>b-a).map(y=>({y:+y,v:o.cut[y][mi],n:e.tri?1000:NQ(o.ex,+y)})).filter(x=>x.v!=null);
  if(e.tri){const nc=ys[0]&&ys[0].v;const alvo=c.custom||(nc?Math.min(1000,Math.round(nc+10)):null);return{o,e,tri:1,ys,min:nc,safe:alvo}}
  let min=null,safe=null;if(ys.length){const ps=ys.map(x=>x.v/x.n);min=Math.round(sum(ps)/ps.length*e.N);safe=Math.min(e.N,Math.ceil(Math.max(...ps)*e.N-1e-9)+Math.round(.04*e.N))}
  if(c.custom)safe=c.custom;const fin=o.fin?Object.keys(o.fin).filter(y=>o.fin[y]&&o.fin[y][mi]!=null).sort((a,b)=>b-a).map(y=>({y:+y,v:o.fin[y][mi]})):[];
  return{o,e,ys,min,safe,fin,N:e.N}}
const triAvg=n=>{const f=Math.floor(n),r=n-f,A=Object.values(TRI);return sum(A.map(a=>a[f]+(f<45?(a[f+1]-a[f])*r:0)))/4};
function triNeed(alvo,red){const O=(5*alvo-red)/4;for(let n=0;n<=45;n++)if(triAvg(n)>=O)return{O,n};return{O,n:null}}
const redDef=nc=>nc>=790?920:nc>=740?860:nc>=690?800:720;
function perDisc(c,g){ // distribui os acertos entre matérias
  const q=discs(g.o.ex,c.lang),T=sum(Object.values(q)),N=g.e.N,f=g.safe/N,out={};let ds=Object.keys(q);
  const b={1:-.08,2:0,3:.06};let s=0;ds.forEach(d=>{out[d]=Math.max(0,Math.min(1,f+b[(c.lv||{})[d]||2]));s+=out[d]*q[d]});
  for(let n=0;n<12;n++){const df=f*T-sum(ds.map(d=>out[d]*q[d]));if(Math.abs(df)<.05)break;const fr=ds.filter(d=>df>0?out[d]<1:out[d]>0),w=sum(fr.map(d=>q[d]))||1;fr.forEach(d=>out[d]=Math.max(0,Math.min(1,out[d]+df/w)))}
  const al={};let lf=Math.round(f*T);ds.forEach(d=>{al[d]=Math.floor(out[d]*q[d]+1e-9);lf-=al[d]});[...ds].sort((a,b)=>(out[b]*q[b]-al[b])-(out[a]*q[a]-al[a])).forEach(d=>{if(lf>0&&al[d]<q[d]){al[d]++;lf--}});
  return ds.map(d=>({d,q:q[d],p:al[d]/q[d],a:al[d]})).sort((a,b)=>b.q-a.q)}

/* ---------- cronograma ---------- */
function build(){ // procura a maior quantidade de blocos de estudo que cabe de verdade nos dias disponíveis
  if(!S.cfg||!S.base)return null;let lo=.3,hi=1,best=null;
  for(let n=0;n<7;n++){const f=n?(lo+hi)/2:.74,p=make(f);if(!p.falta){if(!best||best.falta||f>best.f)best=p;lo=f}else{if(!best||(best.falta&&p.falta<best.falta))best=p;hi=f}if(!p.days.length)break}
  return best}
function make(fat){
  const c=S.cfg,b=S.base;if(!c||!b)return null;
  const o=getOp(c),L=Math.max(0,diff(b.start,c.date)),W=weights(c,true),W0=weights(c,false),days=[];
  const caps=c.hrs.map(h=>Math.floor(h*2)),rank=[6,0,1,2,3,4,5].filter(d=>caps[d]>0).sort((x,y)=>caps[y]-caps[x]);
  if(!rank.length||!L)return{days:[],cov:0,out:[],alloc:{},L,U:0,falta:0};
  const simD=rank[0],redD=rank[1%rank.length],livD=rank[2%rank.length],FN=L<14?0:Math.min(45,Math.round(L*.15)),N0=L-FN,wk=sum(caps);
  const spec=i=>{const d=dt(add(b.start,i)).getDay(),w=Math.floor(i/7),f=i>=N0,cap=caps[d],r=[];
    if(d===simD&&wk>=8&&cap>=3&&(f||w%3===2))r.push({k:'sim',u:Math.min(cap,8)});
    if(d===redD&&wk>=4&&cap>=2&&!(r.length&&simD===redD))r.push({k:'red',u:cap>=3?3:2});
    if(d===livD&&c.livros&&EX[o.ex].livros.length&&!f&&wk>=10&&cap>=4&&!r.length)r.push({k:'liv',u:2});return r};
  const pre=Math.floor(sum(Object.values(S.log).filter(x=>x.iso===b.start&&x.ver!==b.ver).map(x=>x.u)));
  const capAt=i=>Math.max(0,caps[dt(add(b.start,i)).getDay()]-(i?0:pre));
  let U=0,free=0;for(let i=0;i<L;i++){const k=capAt(i);U+=k;if(i<N0)free+=Math.max(0,k-sum(spec(i).map(x=>x.u)))}
  const B=Math.max(1,Math.floor(free*fat/2)),bef=b.before||{};
  const dom=k=>(S.top[k]||{}).s===2;
  const keys=Object.keys(W).filter(k=>!dom(k)).sort((x,y)=>W[y]-W[x]);
  const totB=B+sum(keys.map(k=>bef[k]||0)),al={};keys.slice(0,totB).forEach(k=>al[k]=Math.min(subs(k).length*4,Math.max(1,Math.round(totB*W[k]))));
  const need=k=>Math.max(0,(al[k]||0)-(bef[k]||0));let nd=sum(Object.keys(al).map(need));
  while(nd>B){let bk=null,bv=-1;for(const k in al)if(need(k)>0){const v=(al[k]>1?al[k]:.5)/ (W[k]*totB);if(al[k]>1?v>bv:(bk===null||(al[bk]<=1&&v>bv))){bk=k;bv=v}}
    if(bk===null)break;if(al[bk]>1)al[bk]--;else{const low=Object.keys(al).filter(k=>al[k]===1&&need(k)>0).sort((x,y)=>W[x]-W[y])[0];if(!low)break;delete al[low]}nd--}
  const Q={},tot={};for(const k of keys)if(need(k)){const d=k.split('.')[0];(Q[d]=Q[d]||[]);const ss=subs(k),n=al[k],n1=Math.max(1,Math.min(ss.length,Math.ceil(n*.6)));for(let j=(bef[k]||0);j<n;j++){const fase=j<n1?0:1;const m=fase?n-n1:n1,q=fase?j-n1:j,a=Math.floor(q*ss.length/m),z=Math.max(a+1,Math.floor((q+1)*ss.length/m));Q[d].push({k:'est',t:k,s:ss.slice(a,z).join(', '),fase,fim:j===n1-1||(j===n-1&&j>=n1),part:n>1?`${j+1} de ${n}`:''})}}
  for(const d in Q)Q[d]=[...Q[d].filter(x=>!x.fase),...Q[d].filter(x=>x.fase)]; // primeiro uma passada por tudo, depois o aprofundamento
  for(const d in Q)tot[d]=Q[d].length;
  const rev=[],hist=[],dwn={},DW0=discW(o,c.lang);let last='',bi=0,topR=[...Object.keys(W0)].sort((x,y)=>W0[y]-W0[x]),ti=0;const cr={};let falta=0;
  Object.keys(bef).forEach((k,j)=>{if(W[k]!=null&&!need(k))rev.push({t:k,due:3+j%20});hist.push(k)});
  const pick=used=>{let r=null,v=-9;for(const d in Q)if(Q[d].length){const x=Q[d].length/tot[d]-(used[d]||0)*.6-(d===last?.08:0)+tot[d]*1e-5;if(x>v){v=x;r=d}}return r};
  const pickP=()=>{let r=null,v=-9;for(const d in DW0){cr[d]=(cr[d]||0)+DW0[d]*({1:1.5,2:1,3:.6}[(c.lv||{})[d]||2]);if(cr[d]>v&&d!==last){v=cr[d];r=d}}r=r||Object.keys(DW0)[0];cr[r]-=1;return r};
  for(let i=0;i<L;i++){const date=add(b.start,i),f=i>=N0,it=[];if(i===N0)falta=sum(Object.values(Q).map(q=>q.length));let k=capAt(i);const full=k,used={};
    for(const s of spec(i))if(k>=2){const u=Math.min(k,s.u);k-=u;if(s.k==='liv'){const lv=EX[o.ex].livros;it.push({...s,u,nome:lv[Math.floor(bi++/Math.max(1,Math.floor(N0/7/lv.length)))%lv.length]})}else it.push({...s,u})}
    let mr=Math.min(k,Math.max(1,Math.floor(full/3))+1,rev.filter(r=>r.due<=i).length);if(full>1&&mr>0&&(k-mr)%2)mr--;
    while(k>0&&mr>0){const j=rev.findIndex(r=>r.due<=i);if(j<0)break;if(k===full&&full<=1&&i%2)break;const r=rev.splice(j,1)[0];it.push({k:'rev',t:r.t,u:1});k--;mr--}
    while(k>0){const d=pick(used),u=Math.min(k,2);
      if(d&&(u===2||full<=1)){const x=Q[d].shift();it.push({k:'est',t:x.t,s:(x.fase?'Aprofunde: ':'')+x.s,part:x.part,u});used[d]=(used[d]||0)+1;last=d;hist.push(x.t);if(x.fim){rev.push({t:x.t,due:i+7},{t:x.t,due:i+30});rev.sort((p,q)=>p.due-q.due)}}
      else if(f&&u===2){const p=pickP();last=p;it.push({k:'prova',d:p,u})}
      else{const t=f||!hist.length?topR[ti++%Math.min(topR.length,40)]:hist[hist.length-1-(ti++%Math.min(hist.length,12))];it.push({k:f?'rev':'ques',t,u})}
      k-=u}
    days.push({iso:date,it,f})}
  const put={};days.forEach(x=>x.it.forEach(y=>{if(y.k==='est')put[y.t]=1}));const ok=k=>put[k]||(al[k]&&!need(k));
  const cov=sum(Object.keys(W0).filter(k=>ok(k)||dom(k)||bef[k]).map(k=>W0[k])),out=Object.keys(W0).filter(k=>!ok(k)&&!dom(k)&&!bef[k]).sort((x,y)=>W0[y]-W0[x]);
  return{days,cov,out,alloc:al,L,U,FN,N0,f:fat,falta:FN?falta:sum(Object.values(Q).map(q=>q.length))}}
const P=()=>plan||(plan=build());
const kid=(d,i)=>S.base.ver+':'+d+':'+i;
function replan(){const bef={};Object.values(S.log).forEach(x=>{if(x.k==='est')bef[x.t]=(bef[x.t]||0)+1});const t=today();S.base={start:t<S.cfg.start?S.cfg.start:t,ver:(S.base?S.base.ver:0)+1,before:bef};plan=null;ui.week=0;save()}
const KN={est:'Teoria e questões',rev:'Revisão',ques:'Questões rápidas',sim:'Simulado',red:'Redação',liv:'Leitura obrigatória',prova:'Prova anterior',mini:'Começo fácil'};
function itTxt(x){const o=getOp(S.cfg);
  if(x.k==='est')return[tn(x.t),x.s,DISC[x.t.split('.')[0]].n];
  if(x.k==='rev')return[tn(x.t),'Refaça o que errou e releia seu resumo',DISC[x.t.split('.')[0]].n];
  if(x.k==='ques')return[tn(x.t),x.u>1?'Resolva de 10 a 15 questões':'Resolva de 5 a 8 questões',DISC[x.t.split('.')[0]].n];
  if(x.k==='sim'){const n=EX[o.ex].N||80,q=Math.min(n,x.u*10);return[q>=n?'Prova completa':`Parte de uma prova: ${q} questões`,'Com relógio e sem consulta. Depois registre em Desempenho',EX[o.ex].n]}
  if(x.k==='red')return['Escreva uma redação','Tema de edição anterior, com tempo marcado',EX[o.ex].n];
  if(x.k==='liv')return[x.nome,'Leia e anote personagens, narrador e contexto','Literatura'];
  return['Questões de provas anteriores','Resolva por matéria e corrija no mesmo dia',DISC[x.d].n]}

/* ---------- componentes ---------- */
const badge={r:['Publicado','pub'],o:['Publicado (antigo)','old'],e:['Estimado','est'],n:['Sem % publicada','sem']};
function sheet(g,c){ // folha de respostas
  if(g.tri){if(!g.safe)return'';const R=S.sim2.red||redDef(g.min||g.safe),n=triNeed(g.safe,R).n??45,m=g.min?(triNeed(g.min,R).n??45):n;
    const rows=['Linguagens','Humanas','Natureza','Matemática'].map(a=>`<div class="area"><span>${a}</span><div class="bub b45">${bubs(45,m,n)}</div></div>`).join('');
    return`<figure class="sheet" role="img" aria-label="Cerca de ${n} acertos em 45 por área">${ticks}<div class="in">${rows}</div></figure>`}
  if(!g.N||!g.safe)return'';
  return`<figure class="sheet" role="img" aria-label="Meta de ${g.safe} acertos em ${g.N}">${ticks}<div class="in"><div class="bub">${bubs(g.N,g.min??g.safe,g.safe)}</div></div></figure>`}
const ticks='<i class="tk" aria-hidden="true"></i>';
function bubs(N,m,s){let h='';for(let i=1;i<=N;i++)h+=`<b class="${i<=Math.min(m,s)?'f':i<=s?'m':''}"></b>`;return h}
const seg=(name,opts,val)=>`<div class="seg" role="group">${opts.map(([v,l])=>`<button type="button" data-a="${name}" data-v="${esc(v)}" aria-pressed="${String(v)===String(val)}">${esc(l)}</button>`).join('')}</div>`;

/* ---------- configuração ---------- */
const newDraft=()=>({op:'fuvest:Economia:FEA São Paulo, integral',curso:'Economia',mod:'AC',also:[],start:today(),date:EX.fuvest.data,hrs:[2,3,3,3,3,3,4],lv:{},livros:true,lang:'ing',custom:null,cname:''});
const dHint=(c,e)=>c.date===e.data?'A data de 2027 ainda não foi divulgada. Esta é uma projeção a partir do calendário de 2026. Troque quando o edital sair.':'Data definida por você.';
const dTot=c=>{const wk=sum(c.hrs),L=Math.max(0,diff(c.start,c.date));return L>0?`${L} dias, ${nf(wk)}h por semana. Perto de ${nf(Math.round(L/7*wk),0)} horas até a prova.`:'A data da prova precisa ser depois do começo.'};
/* Enquanto a pessoa digita, só os textos em volta mudam. Redesenhar o campo apagaria a data no meio. */
function dataDig(){const c=draft,a=$('#start'),b=$('#date');if(!c||!a||!b)return;const ok=dOk(a.value)&&dOk(b.value);if(dOk(a.value))c.start=a.value;if(dOk(b.value))c.date=b.value;
  $('#dinfo').textContent=ok?dHint(c,EX[getOp(c).ex]):'Digite dia, mês e ano com quatro números.';if(ok)$('#dtot').textContent=dTot(c);$('#go').disabled=!ok||diff(c.start,c.date)<=0||sum(c.hrs)<1;saveDraft()}
function vSetup(){const c=draft,o=getOp(c),e=EX[o.ex],g=goal(c),cs=[...new Set(OP.map(x=>x.c))].sort((a,b)=>a.localeCompare(b,'pt-BR')),ops=OP.filter(x=>x.c===c.curso),wk=sum(c.hrs),L=Math.max(0,diff(c.start,c.date)),ds=Object.keys(discs(o.ex,c.lang));
  const grp={};ops.forEach(x=>(grp[EX[x.ex].n]=grp[EX[x.ex].n]||[]).push(x));
  return`<section class="hero"><div class="wrap two"><div>
  <h1>${S.cfg?'Ajuste seu plano':'Diga onde você quer passar'}</h1><p class="lead">${S.cfg?'O que você já concluiu continua valendo. O cronograma é refeito a partir de hoje.':'Você recebe a meta de acertos, os assuntos que mais caem e um cronograma pronto até o dia da prova.'}</p>
  <label for="curso">Curso</label><select id="curso">${cs.map(x=>`<option ${x===c.curso?'selected':''}>${esc(x)}</option>`).join('')}<option value="*" ${c.curso==='*'?'selected':''}>Outro curso</option></select>
  ${c.curso==='*'?`<label for="cname">Nome do curso</label><input id="cname" maxlength="60" value="${esc(c.cname)}" placeholder="Ex.: Gastronomia"><label for="cex">Vestibular</label><select id="cex">${Object.keys(EX).map(x=>`<option value="${x}" ${x===o.ex?'selected':''}>${EX[x].n} (${EX[x].quem})</option>`).join('')}</select>`
  :`<label for="op">Faculdade e vestibular</label><select id="op">${Object.keys(grp).map(k=>`<optgroup label="${k}">${grp[k].map(x=>`<option value="${esc(x.id)}" ${x.id===c.op?'selected':''}>${esc(x.uni+', '+x.l)}</option>`).join('')}</optgroup>`).join('')}</select>`}
  <label for="mod">Modalidade de concorrência</label><select id="mod">${Object.entries(e.mods).map(([k,v])=>`<option value="${k}" ${k===c.mod?'selected':''}>${esc(v)}</option>`).join('')}</select>
  </div><div class="prev" aria-live="polite">${prevGoal(g,c)}</div></div></section>
  <section class="wrap form"><div class="cols"><div><h2>Quanto tempo você tem</h2>
  <div class="row"><div><label for="start">Começo em</label><input type="date" id="start" min="${D0}" max="${D1}" value="${c.start}"></div><div><label for="date">Data da prova</label><input type="date" id="date" min="${D0}" max="${D1}" value="${c.date}"></div></div>
  <p class="hint" id="dinfo">${dHint(c,e)}</p>
  <h3>Horas de estudo por dia</h3><div class="hrs">${[1,2,3,4,5,6,0].map(d=>`<div><label for="h${d}">${DW[d]}</label><select id="h${d}" data-h="${d}">${Array.from({length:25},(_,i)=>i/2).map(h=>`<option value="${h}" ${h===c.hrs[d]?'selected':''}>${h?nf(h)+'h':'livre'}</option>`).join('')}</select></div>`).join('')}</div>
  <div class="presets"><button type="button" class="link" data-a="pre" data-v="1">Leve: 10h por semana</button><button type="button" class="link" data-a="pre" data-v="2">Constante: 21h</button><button type="button" class="link" data-a="pre" data-v="3">Intenso: 40h</button></div>
  <p class="big" id="dtot">${dTot(c)}</p>
  <h2>Também vai prestar outro?</h2><div class="chips">${Object.keys(EX).filter(x=>x!==o.ex).map(x=>`<button type="button" data-a="also" data-v="${x}" aria-pressed="${c.also.includes(x)}">${EX[x].n}</button>`).join('')}</div>
  <p class="hint">O vestibular principal fica com 70% do peso dos assuntos. Os outros dividem 30%.</p>
  ${e.rec.esp?`<h3>Língua estrangeira</h3>${seg('lang',[['ing','Inglês'],['esp','Espanhol']],c.lang)}`:''}
  ${e.livros.length?`<label class="chk"><input type="checkbox" id="livros" ${c.livros?'checked':''}> Incluir as leituras obrigatórias no cronograma</label>`:''}</div>
  <div><h2>Como você está em cada matéria</h2><p class="hint">Onde há dificuldade, o cronograma reserva mais tempo.</p>
  <div class="lv">${ds.map(d=>`<div><span>${DISC[d].n}</span><div class="seg" role="group" aria-label="${DISC[d].n}">${[[1,'Difícil'],[2,'Médio'],[3,'Vou bem']].map(([v,l])=>`<button type="button" data-a="lv" data-d="${d}" data-v="${v}" aria-pressed="${((c.lv||{})[d]||2)===v}">${l}</button>`).join('')}</div></div>`).join('')}</div></div></div>
  <div class="acts"><button class="btn" id="go" data-a="go" ${L>0&&wk>=1?'':'disabled'}>${S.cfg?'Refazer cronograma':'Montar meu cronograma'}</button>${S.cfg?'<button class="btn sec" data-a="nogo">Voltar sem mudar</button>':''}</div>
  ${wk<1?'<p class="hint">Reserve pelo menos 1 hora por semana.</p>':''}
  ${S.cfg?'':`<details class="raw"><summary>Trazer um plano que já existe</summary>${trazer()}</details>`}
  ${S.cfg?`<div class="danger"><button class="link" data-a="wipe">${ui.arm?'Toque de novo para apagar tudo':'Apagar todo o meu progresso'}</button></div>`:''}</section>`}
function prevGoal(g,c){
  if(g.tri){if(!g.safe)return`<p class="miss">Não encontramos a nota desta modalidade. Você pode definir a sua meta abaixo.</p>${ownGoal(g,c)}`;
    const R=S.sim2.red||redDef(g.min||g.safe),n=triNeed(g.safe,R).n;
    return`<p class="num"><strong>${nf(g.safe,0)}</strong> pontos de meta</p>${sheet(g,c)}<p>${g.min?`O último convocado de 2026 teve ${nf2(g.min)}. `:''}Com ${nf(R,0)} na redação, a meta pede perto de <mark>${n??45} acertos por área</mark>. É uma estimativa: a TRI não tem conversão exata.</p>`}
  if(!g.safe)return`<p class="miss">Não encontramos corte para esta escolha. Defina a sua meta.</p>${ownGoal(g,c)}`;
  return`<p class="num"><strong>${g.safe}</strong> acertos de ${g.N}</p>${sheet(g,c)}<p>${g.min!=null?`A média dos cortes equivale a ${g.min} acertos. A faixa <mark>marcada</mark> é a sua folga até a meta segura.`:'Meta definida por você.'}</p>`}
const ownGoal=(g,c)=>`<label for="custom">${g.tri?'Nota que você quer alcançar':'Acertos que você quer na 1ª fase'+(g.e.N?` (de ${g.e.N})`:'')}</label><input id="custom" type="number" inputmode="numeric" min="1" max="${g.tri?1000:g.e.N||200}" value="${c.custom||''}">`;

/* ---------- hoje ---------- */
const dayItems=d=>{const p=P(),x=p.days.find(y=>y.iso===d);return x?x.it:[]};
function streak(){const s=new Set(Object.values(S.log).map(x=>x.iso));let n=0,d=today();if(!s.has(d))d=add(d,-1);while(s.has(d)||(S.cfg.hrs[dt(d).getDay()]===0&&n>0)){if(s.has(d))n++;d=add(d,-1)}return n}
function row(d,i,x,big){const id=kid(d,i),done=S.log[id],[a,b,m]=itTxt(x);
  return`<li class="it k-${x.k} ${done?'done':''}"><button class="tick" data-a="tick" data-d="${d}" data-i="${i}" aria-pressed="${!!done}" aria-label="${done?'Desmarcar':'Concluir'} ${esc(a)}"></button><div class="tx"><span class="mt">${m}${x.part?`, sessão ${x.part}`:''}${x.k==='est'?'':' <em>'+KN[x.k]+'</em>'}</span><strong>${x.t?`<button class="tl" data-a="topic" data-t="${x.t}">${esc(a)}</button>`:esc(a)}</strong>${b?`<span class="sb">${esc(b)}</span>`:''}${big&&!done&&x.k==='est'&&tip(x.t)?`<span class="tp">${esc(tip(x.t).h)} <button class="tl" data-a="ccgo" data-t="${x.t}">Ver como cai</button></span>`:''}</div><span class="du">${hm(x.u)}</span>${big&&!done?`<button class="btn sm sec" data-a="timer" data-d="${d}" data-i="${i}">Começar</button>`:''}</li>`}
function vHoje(){const c=S.cfg,g=goal(c),t=today(),p=P(),it=dayItems(t),left=Math.max(0,diff(t,c.date)),old=Object.values(S.log).filter(x=>x.iso===t&&x.ver!==S.base.ver);
  const dn=it.filter((_,i)=>S.log[kid(t,i)]).length,hrs=sum(Object.values(S.log).map(x=>x.u))/2;
  const late=p.days.filter(x=>x.iso<t).reduce((n,x)=>n+x.it.filter((_,i)=>!S.log[kid(x.iso,i)]).length,0);
  const W=weights(c,false),mine=sum(Object.keys(W).filter(k=>(S.top[k]||{}).s===2).map(k=>W[k])),seen=sum(Object.keys(W).filter(k=>(S.top[k]||{}).s>=1).map(k=>W[k]));
  const nx=p.days.find(x=>x.iso>t&&x.it.length);
  return`<section class="hero"><div class="wrap two"><div><p class="who">${esc(g.o.c)}, ${esc(g.o.uni)} ${esc(g.o.l)}</p><h1>${left?`Faltam ${left} dias`:'Chegou o dia da prova'}</h1>
  <p class="lead">${EX[g.o.ex].n}, ${fd(c.date,{day:'numeric',month:'long',year:'numeric'})}${c.date===EX[g.o.ex].data?' (data estimada)':''}. ${it.length?(dn===it.length?'Você concluiu tudo de hoje.':`Hoje são ${it.length} ${pl(it.length,'bloco','blocos')}, ${hm(sum(it.map(x=>x.u)))} no total.`):'Hoje é dia livre.'}</p>
  <dl class="st"><div><dt>Horas estudadas</dt><dd>${nf(hrs)}</dd></div><div><dt>Dias seguidos</dt><dd>${streak()}</dd></div><div><dt>Conteúdo iniciado</dt><dd>${nf(seen*100,0)}%</dd></div><div><dt>Conteúdo dominado</dt><dd>${nf(mine*100,0)}%</dd></div></dl></div>
  <div class="prev">${prevGoal(g,c)}<a class="link" href="#meta">Ver minha meta completa</a></div></div></section>
  <section class="wrap">${late>4?`<div class="late"><p><strong>${late} blocos ficaram para trás.</strong> Redistribua o conteúdo nos dias que restam, sem acumular.</p><button class="btn sm" data-a="replan">Reorganizar a partir de hoje</button></div>`:''}
  ${lemb()}<h2>Sessões de hoje</h2><div id="timer">${tHtml()}</div>${ui.mini?mini(it):dn<it.length||!it.length?'<button class="link" data-a="mini">Sem pique ou sem saber por onde começar? Faça só 15 minutos</button>':''}
  ${old.length?`<p class="hint">Antes de reorganizar, você já concluiu hoje: ${old.map(x=>esc(x.t?tn(x.t):KN[x.k])).join(', ')}.</p>`:''}
  ${it.length?`<ul class="list">${it.map((x,i)=>row(t,i,x,1)).join('')}</ul>`:`<div class="empty"><p>${t<S.base.start?`Seu plano começa em ${fd(S.base.start)}.`:t>=c.date?'O cronograma terminou. Boa prova!':'Nada marcado para hoje. Descanso também faz parte do plano.'}</p>${nx?`<p>O próximo estudo é ${DOW[dt(nx.iso).getDay()].toLowerCase()}, ${fd(nx.iso)}.</p>`:''}</div>`}
  <h2>O que mais pesa e você ainda não começou</h2>${prio(W)}</section>`}
function prio(W){const l=Object.keys(W).filter(k=>!(S.top[k]||{}).s).sort((a,b)=>W[b]-W[a]).slice(0,5),mx=W[l[0]]||1;return l.length?`<ul class="bars">${l.map(k=>`<li><button data-a="topic" data-t="${k}"><span>${esc(tn(k))} <em>${DISC[k.split('.')[0]].n}</em></span><i><b style="width:${W[k]/mx*100}%"></b></i><strong>${nf(W[k]*100)}%</strong></button></li>`).join('')}</ul><p class="hint">Fatia da prova inteira, somando todas as matérias. É estimativa a partir da incidência e do peso de cada matéria.</p>`:'<p>Você já começou todos os assuntos.</p>'}
function tHtml(){if(!timer)return'';const s=Math.max(0,Math.round(timer.run?(timer.end-Date.now())/1000:timer.left));return`<div class="timer"><div><strong id="clock">${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}</strong><span>${esc(timer.n)}</span></div><div><button class="btn sm" data-a="tpause">${timer.run?'Pausar':'Continuar'}</button><button class="btn sm sec" data-a="tdone">Concluir bloco</button><button class="link" data-a="tstop">Cancelar</button></div></div>`}
setInterval(()=>{if(!timer||!timer.run)return;const s=Math.round((timer.end-Date.now())/1000),c=$('#clock');if(s<=0){timer.run=false;timer.left=0;const t=$('#timer');if(t)t.innerHTML=tHtml();toast('Tempo concluído. Marque o bloco e faça uma pausa.')}else if(c)c.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')},500);


/* ---------- como cai ---------- */
let CC=null,ccErr=false,ccLoad=false;const CI={};
const CE=['fuvest','unicamp','unesp','enem'],YS=[2021,2022,2023,2024,2025];
const TT={C:['Cálculo em situação real','Uma história do dia a dia ou da ciência, e a conta sai dela.'],D:['Cálculo direto','Conta ou álgebra sem história.'],G:['Leitura de gráfico, tabela ou figura','A informação que falta está na imagem.'],N:['Conceito','Saber a definição ou a teoria.'],X:['Experimento ou processo','Entender as etapas e o que muda em cada uma.'],E:['Explicar um caso real','Usar o conceito para dizer por que algo acontece.'],T:['Interpretação de texto','A resposta está no texto.'],R:['Texto e conhecimento','Só ler não basta, é preciso saber o conteúdo.'],I:['Imagem, charge ou obra','Ler a imagem e o contexto dela.'],L:['Recurso de linguagem','Gramática, figura ou efeito de uma escolha do autor.'],O:['Obra obrigatória','Quem leu o livro sai na frente.'],V:['Vocabulário','Sentido de palavra ou expressão.']};
const VB={explique:'dê a causa e a consequência',justifique:'responda e mostre a prova',cite:'só o nome, sem explicar',calcule:'mostre a conta e a unidade',determine:'mostre como chegou ao resultado',identifique:'aponte no texto ou na figura',indique:'resposta curta e direta',aponte:'resposta curta e direta',analise:'relacione duas informações',compare:'fale dos dois lados',descreva:'diga como é, na ordem',conceitue:'defina em uma frase',apresente:'mostre o que foi pedido, sem rodeio',encontre:'mostre como chegou ao resultado'};
async function loadCC(){if(CC||ccLoad)return;ccLoad=true;try{const r=await fetch('comocai.json');if(!r.ok)throw 0;const j=await r.json();
  j.q.forEach(a=>{const o={e:CE[a[0]],y:a[1],n:a[2],v:a[3],d:a[4],k:a[4]+'.'+a[5],ty:a[6],img:a[7],p:a[8],t:a[9]};o.id=[o.e,o.y,o.n+(o.v||'')].join('.');(CI[o.e+o.d]=CI[o.e+o.d]||[]).push(o)});CC=j;ccErr=false}catch(e){ccErr=true}ccLoad=false;if(['comocai','assuntos','hoje','rotina'].includes(view))render()}
const qs=(ex,d,k)=>{const l=CI[ex+d]||[];return k?l.filter(q=>q.k===k):l};
const cnt=(l,f)=>{const o={};l.forEach(x=>{const k=f(x);o[k]=(o[k]||0)+1});return Object.entries(o).sort((a,b)=>b[1]-a[1])};
const tip=(k,ex)=>{const t=CC&&CC.tips[k];if(!t)return null;const i=CE.indexOf(ex);return{g:t[0],e:i<0?'':t[i+1],c:t[5],h:t[6]}};
const pct=(a,b)=>nf(a/b*100,0)+'%';
const ccDs=ex=>Object.keys(DISC).filter(d=>CE.includes(ex)?qs(ex,d).length:CC.rec.some(r=>r[0]===ex&&r[3].startsWith(d+'.')));
const qName=q=>`${EX[q.e].n} ${q.y}, questão ${q.n}${q.v==='x'?' (outra versão)':q.v==='e'?' (espanhol)':''}`;
function vCC(){const ex=ui.cx||(S.cfg?getOp(S.cfg).ex:'fuvest');
  const top=`<section class="hero slim"><div class="wrap"><h1>Como cai</h1><p class="lead">O que cada prova pergunta, de que jeito pergunta e como treinar. Tirado de 2.232 questões reais de 2021 a 2025.</p>
  <div class="chips" role="group" aria-label="Vestibular">${Object.keys(EX).map(x=>`<button data-a="cx" data-v="${x}" aria-pressed="${x===ex}">${EX[x].n}</button>`).join('')}</div></div></section>`;
  if(!CC)return top+`<section class="wrap">${ccErr?'<div class="empty"><p>A análise não carregou. Confira a conexão.</p><button class="btn sm" data-a="ccl">Tentar de novo</button></div>':'<p class="miss" style="margin-top:28px">Abrindo a análise das questões.</p>'}</section>`;
  const ds=ccDs(ex);if(!ds.includes(ui.cd))ui.cd=ds.includes('mat')?'mat':ds[0];const d=ui.cd,full=CE.includes(ex);
  return top+`<section class="wrap"><div class="tabs scroll" role="group" aria-label="Matéria">${ds.map(x=>`<button data-a="cd" data-v="${x}" aria-pressed="${x===d}">${DISC[x].n}</button>`).join('')}</div>${full?ccFull(ex,d):ccLite(ex,d)}${ccRec(ex,d)}${ccCov()}</section>`}
function ccFull(ex,d){const l=qs(ex,d),n=l.length,ty=cnt(l,q=>q.ty),ks=cnt(l,q=>q.k),rest=Object.keys(DISC[d].t).filter(i=>!ks.some(k=>k[0]===d+'.'+i)),ps=l.filter(q=>q.p!=null);
  return`<div class="cols cct"><div><h2>O jeito da prova</h2><p class="prof">${esc(CC.prof[ex+'.'+d]||'')}</p><p class="hint">${esc(CC.prof[ex])}</p></div>
  <div><h2>Tipo de exercício <em>${n} questões</em></h2><ul class="ty">${ty.map(([t,c])=>`<li><div><span>${TT[t][0]}</span><strong>${pct(c,n)}</strong></div><i><b style="width:${c/n*100}%"></b></i><p>${TT[t][1]}</p></li>`).join('')}</ul></div></div>
  <details class="raw"><summary>Comparar o tipo de exercício nas quatro provas</summary>${ccCmp(d)}</details>
  <h2>O que caiu, ano a ano</h2><p>Cada bolinha é uma edição, e o número é quantas questões caíram. Abra um assunto para ver como cobram e treinar com as questões reais.${ps.length>20?` No Enem, a média de acerto desta matéria foi de ${nf(sum(ps.map(q=>q.p))/ps.length,0)}%.`:''}</p>
  <div class="yh" aria-hidden="true"><span></span><span class="yrs">${YS.map(y=>`<b>${y-2000}</b>`).join('')}</span><span>Total</span><span>Da matéria</span></div>
  <ul class="cc">${ks.map(([k,c])=>{const op=ui.co===k,m=l.filter(q=>q.k===k);return`<li class="${op?'op':''}" id="c-${k.replace('.','-')}"><button class="ch2" data-a="co" data-t="${k}" aria-expanded="${op}"><span class="nm">${esc(tn(k))}</span><span class="yrs" role="img" aria-label="${YS.map(y=>y+': '+m.filter(q=>q.y===y).length).join(', ')}">${YS.map(y=>{const z=m.filter(q=>q.y===y).length;return`<b class="${z?'f':''}">${z||''}</b>`}).join('')}</span><strong>${c}</strong><span class="pc">${pct(c,n)}</span></button>${op?ccOpen(ex,k,m):''}</li>`}).join('')}</ul>
  ${rest.length?`<p class="hint">Não apareceram como assunto central entre 2021 e 2025: ${rest.map(i=>esc(DISC[d].t[i][0])).join(', ')}.</p>`:''}${ccF2(ex,d)}`}
function ccCmp(d){const a=CE.filter(x=>qs(x,d).length),t=cnt(CE.flatMap(x=>qs(x,d)),q=>q.ty);return`<div class="tb"><table><thead><tr><th>Tipo</th>${a.map(x=>`<th>${EX[x].n} <br>${qs(x,d).length} questões</th>`).join('')}</tr></thead><tbody>${t.map(([k])=>`<tr><td>${TT[k][0]}</td>${a.map(x=>{const l=qs(x,d),c=l.filter(q=>q.ty===k).length;return`<td>${c?pct(c,l.length):'0'}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>`}
const dl4=(t,ex)=>`<dl class="how"><div><dt>Como cobram</dt><dd>${esc(t.g)}</dd></div>${t.e?`<div><dt>Na ${ex==='enem'?'prova do Enem':EX[ex].n}</dt><dd>${esc(t.e)}</dd></div>`:''}<div class="cu"><dt>Cuidado</dt><dd>${esc(t.c)}</dd></div><div><dt>Treine assim</dt><dd>${esc(t.h)}</dd></div></dl>`;
function ccOpen(ex,k,m){const t=tip(k,ex),ty=cnt(m,q=>q.ty),ps=m.filter(q=>q.p!=null),L=ui.cAll?m:m.slice(0,6),dn=m.filter(q=>S.rq[q.id]),ok=dn.filter(q=>S.rq[q.id].r).length;
  return`<div class="cco">${t?dl4(t,ex):''}
  <p>${m.length<4?`Só ${m.length} ${pl(m.length,'questão','questões')} em cinco anos, então leia isto como exemplo, e não como tendência.`:`Em ${m.length} questões: ${ty.slice(0,3).map(([x,c])=>`${c} de ${TT[x][0].toLowerCase()}`).join(', ')}.`}${ps.length?` Média de acerto no Enem: ${nf(sum(ps.map(q=>q.p))/ps.length,0)}%.`:''}</p>
  <h3>Questões reais para treinar${dn.length?` <em>${ok} ${pl(ok,'acerto','acertos')} em ${dn.length} ${pl(dn.length,'feita','feitas')}</em>`:''}</h3>
  <ul class="qr">${L.map(q=>{const r=S.rq[q.id];return`<li><div><strong>${qName(q)}</strong><span>${TT[q.ty][0]}${q.img?', com imagem':''}${q.p!=null?`, ${q.p}% acertaram`:''}</span>${q.t?`<q>${esc(q.t)}</q>`:''}</div><div class="seg" role="group" aria-label="Resultado em ${qName(q)}"><button data-a="rq" data-v="${q.id}" data-r="1" aria-pressed="${!!(r&&r.r)}">Acertei</button><button data-a="rq" data-v="${q.id}" data-r="0" aria-pressed="${!!(r&&!r.r)}">Errei</button></div></li>`}).join('')}</ul>
  ${m.length>6?`<button class="link" data-a="cAll">${ui.cAll?'Mostrar menos':`Ver as ${m.length} questões`}</button>`:''}
  <p class="hint">${ex==='enem'?`Os números seguem estes cadernos: ${cadTxt(k)}. `:'O número pode mudar conforme a versão do caderno. Use o começo do enunciado para achar a questão. '}<a href="${EX[ex].site}" target="_blank" rel="noopener">Abrir as provas no site oficial</a>. O que você marcar como erro vai para a revisão em Rotina.</p></div>`}
const cadTxt=k=>{const d=k.split('.')[0],a={mat:3,bio:2,qui:2,fis:2,his:1,geo:1,soc:1,fil:1}[d]||0;return YS.map(y=>`${y} ${CC.cad[y][a].toLowerCase()}`).join(', ')};
const f2n=r=>{const[a,n,s]=r[2],m=/humanas/.test(s)?', Humanas':/exatas/.test(s)?', Exatas':/biologicas/.test(s)?', Biológicas':'';return`${r[1]}, ${a}º dia${r[0]==='fuvest'&&a===2?`, prova de ${({geografia:'Geografia',matematica:'Matemática',historia:'História',quimica:'Química',fisica:'Física',biologia:'Biologia'})[s]||''}`:m}, q. ${n}`};
function ccF2(ex,d){const l=CC.f2.filter(r=>r[0]===ex&&r[3]===d);if(!l.length)return ex==='unesp'?'<h2>Na 2ª fase</h2><p class="miss">Ainda não analisamos a 2ª fase da Unesp questão por questão.</p>':'';
  const ks=cnt(l,r=>d+'.'+r[4]),vs=cnt(l.flatMap(r=>[...new Set(r[5].flat())]),v=>v).filter(v=>VB[v[0]]).slice(0,5);
  return`<h2>Na 2ª fase <em>${l.length} questões, de 2022 a 2025</em></h2><div class="cols"><div><h3>O que o enunciado manda fazer</h3>${vs.length?`<ul class="vb">${vs.map(([v,c])=>`<li><strong>${v[0].toUpperCase()+v.slice(1)}</strong><span>${VB[v]}</span><em>${c} de ${l.length}</em></li>`).join('')}</ul>`:'<p>As perguntas vêm sem um verbo de comando que se repita.</p>'}</div><div><h3>Assuntos mais cobrados</h3><ul class="vb two2">${ks.slice(0,6).map(([k,c])=>`<li><strong>${esc(tn(k))}</strong><em>${c} ${pl(c,'questão','questões')}</em></li>`).join('')}</ul></div></div>
  <details class="raw"><summary>Ver onde está cada questão</summary><ul class="rl">${l.map(r=>`<li><span>${esc(tn(d+'.'+r[4]))}</span><em>${f2n(r)}</em></li>`).join('')}</ul></details>`}
function ccLite(ex,d){const l=CC.rec.filter(r=>r[0]===ex&&r[3].startsWith(d+'.')),ks=cnt(l,r=>r[3]);
  return`<h2>${DISC[d].n} na prova de 2027</h2><p class="miss">Para a ${EX[ex].n} reunimos só os temas da edição 2027, a partir do resumo publicado por ${src(SRC27[ex])}. Uma prova mostra o estilo, mas não dá tendência. As dicas abaixo são gerais do assunto.</p>
  <ul class="cc lite">${ks.map(([k,c])=>{const op=ui.co===k,t=tip(k,ex);return`<li class="${op?'op':''}"><button class="ch2" data-a="co" data-t="${k}" aria-expanded="${op}"><span class="nm">${esc(tn(k))}</span><strong>${c} ${pl(c,'questão','questões')}</strong></button>${op?`<div class="cco">${dl4(t,ex)}<ul class="rl">${l.filter(r=>r[3]===k).map(r=>`<li><span>${esc(r[4])}</span><em>questão ${r[1]}</em></li>`).join('')}</ul></div>`:''}</li>`}).join('')}</ul>`}
const SRC27={fuvest:'fq27',unicamp:'uq27',unesp:'sq27',ufpr:'pq27',ufrgs:'gq27'};
function ccRec(ex,d){if(!CE.includes(ex))return'';if(ex==='enem')return'<h2>E o Enem 2026?</h2><p class="miss">A prova de novembro de 2026 ainda não entrou na contagem. Não encontramos a lista completa das 180 questões por assunto, e o Inep ainda não divulgou os dados de acerto.</p>';
  const l=CC.rec.filter(r=>r[0]===ex&&r[3].startsWith(d+'.'));if(!l.length)return'';return`<h2>A prova mais recente, de 2027</h2><p>Tema de cada questão de ${DISC[d].n}, a partir do resumo de ${src(SRC27[ex])}. Não entra nas contas acima, porque não lemos os enunciados.</p><ul class="rl">${l.map(r=>`<li><span>${esc(r[4])} <button class="tl" data-a="co2" data-t="${r[3]}">${esc(tn(r[3]))}</button></span><em>questão ${r[1]}</em></li>`).join('')}</ul>`}
function ccCov(){return`<details class="raw cov"><summary>O que foi analisado, o que falta e como fizemos</summary><div class="tb"><table><thead><tr><th>Prova</th><th>Edições</th><th>Questões</th><th>O que foi feito</th></tr></thead><tbody>
  ${CE.map(x=>{const n=ccDsAll(x);return`<tr><td>${EX[x].n}${x==='enem'?'':', 1ª fase'}</td><td>2021 a 2025</td><td>${nf(n,0)}</td><td>Lidas uma a uma, com assunto e tipo${x==='enem'?'. Porcentagem de acerto dos microdados do Inep':''}</td></tr>`}).join('')}
  ${['fuvest','unicamp'].map(x=>`<tr><td>${EX[x].n}, 2ª fase</td><td>2022 a 2025</td><td>${CC.f2.filter(r=>r[0]===x).length}</td><td>Lidas uma a uma, com assunto e verbo de comando</td></tr>`).join('')}
  ${Object.keys(SRC27).map(x=>`<tr><td>${EX[x].n}</td><td>2027</td><td>${CC.rec.filter(r=>r[0]===x).length}</td><td>Só o tema, pelo resumo de ${src(SRC27[x])}</td></tr>`).join('')}</tbody></table></div>
  <p><strong>Ainda falta:</strong> as edições 2026 da Fuvest, Unicamp e Unesp, o Enem 2026, a 2ª fase da Unesp e as edições anteriores a 2027 da UFPR e da UFRGS. Do espanhol, só o Enem de 2021 e 2025. Uerj, UnB, ITA, IME e PUCs não entraram.</p>
  <p><strong>Como fizemos:</strong> o Claude, uma IA, leu cada enunciado e deu a ele um assunto principal e um tipo de exercício. É uma análise nossa, não um dado oficial, e pode ter erros de classificação. Questões que misturam assuntos contam só no principal. As porcentagens da página Assuntos vêm de outros levantamentos e por isso podem ser diferentes.</p>
  <p><strong>Enunciados e gabaritos:</strong> ${['dbx','dbx2','duns','denm','de25','dgai','datl'].map(src).join(', ')}.</p></details>`}
const ccDsAll=x=>sum(Object.keys(DISC).map(d=>qs(x,d).length));
function goCC(k,ex){ui.cx=ex||ui.cx;ui.cd=k.split('.')[0];ui.co=k;ui.cAll=0;const go=()=>{const n=document.getElementById('c-'+k.replace('.','-'));if(n)n.scrollIntoView({block:'start'})};if(location.hash==='#comocai')render();else location.hash='comocai';setTimeout(go,80)}
function markQ(id,r){const q=Object.values(CI).flat().find(x=>x.id===id);if(!q)return;const was=S.rq[id];S.errs=S.errs.filter(e=>!(e.rq===id&&!e.ok));if(was&&was.r===r)delete S.rq[id];else{S.rq[id]={r,iso:today()};if(!r)S.errs.push({id:nid(),d:q.d,t:`${qName(q)}: ${tn(q.k)}`,k:q.k,rq:id});if(!(S.top[q.k]||{}).s)setTop(q.k,1);toast(r?'Acerto anotado.':'Erro anotado. Ele volta amanhã na sua revisão.')}save()}

/* ---------- rotina ---------- */
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const eDue=x=>x.nx||add(iso(new Date(parseInt(x.id.slice(0,8),36)||Date.now())),1);
const dueErr=()=>S.errs.filter(x=>!x.ok&&eDue(x)<=today());
const monday=d=>add(d,-((dt(d).getDay()+6)%7));
const HX={tempo:['Faltou tempo','Diminua as horas antes de desistir do plano. Pouco e sempre rende mais.'],cansaco:['Cansaço','Ponha a matéria mais difícil no horário em que você está melhor e proteja o sono.'],celular:['Celular','Deixe o aparelho em outro cômodo durante o bloco. Olhe só na pausa.'],dificil:['Matéria difícil','Comece pelo assunto mais cobrado e faça uma questão fácil antes da média.'],nada:['Nada, foi bem','Mantenha as mesmas horas. Não aumente só porque uma semana foi boa.']};
function errCard(x){return`<li><div><strong>${DISC[x.d].n}</strong><span>${esc(x.t)}</span>${x.k?`<button class="tl" data-a="ccgo" data-t="${x.k}" ${x.rq?`data-v="${x.rq.split('.')[0]}"`:''}>Ver como cai</button>`:''}</div><div class="seg" role="group" aria-label="Como foi a revisão"><button data-a="er" data-v="${x.id}" data-r="0">Errei de novo</button><button data-a="er" data-v="${x.id}" data-r="1">Acertei</button></div></li>`}
function vRot(){const c=S.cfg,p=P(),t=today(),m=monday(t),wd=p.days.filter(x=>x.iso>=m&&x.iso<=t),tot=sum(wd.map(x=>x.it.length)),dn=wd.reduce((n,x)=>n+x.it.filter((_,i)=>S.log[kid(x.iso,i)]).length,0),h=sum(Object.values(S.log).filter(x=>x.iso>=m).map(x=>x.u))/2,sw=S.sem[m],due=dueErr(),op=S.errs.filter(x=>!x.ok),rq=Object.entries(S.rq),pz=[...S.prazos].sort((a,b)=>a.iso<b.iso?-1:1),q=discs(getOp(c).ex,c.lang);
  const w4=[3,2,1,0].map(i=>{const a=add(m,-7*i);return[a,sum(Object.values(S.log).filter(x=>x.iso>=a&&x.iso<add(a,7)).map(x=>x.u))/2]}),mxh=Math.max(1,...w4.map(x=>x[1]));
  return`<section class="hero slim"><div class="wrap"><h1>Rotina</h1><p class="lead">Dez minutos por semana aqui evitam prazo perdido, erro repetido e plano largado no meio.</p></div></section>
  <section class="wrap"><div class="cols"><div><h2>Rever hoje <em>${due.length} ${pl(due.length,'erro','erros')}</em></h2>
  ${due.length?`<ul class="qr">${due.slice(0,8).map(errCard).join('')}</ul>${due.length>8?`<p class="hint">Mais ${due.length-8} depois destes.</p>`:''}`:`<p>${op.length?'Nada vence hoje. Seus erros voltam em 1, 3, 7 e 21 dias, até você acertar em todas as voltas.':'Quando você errar uma questão, anote aqui. Ela volta em 1, 3, 7 e 21 dias, até você acertar em todas as voltas.'}</p>`}
  <form id="fe"><h3>Anotar um erro</h3><label for="ed">Matéria</label><select id="ed">${Object.keys(q).map(d=>`<option value="${d}">${DISC[d].n}</option>`).join('')}</select><label for="et">O que você errou e por quê</label><input id="et" maxlength="280" required placeholder="Ex.: li metro e era centímetro"><button class="btn sm">Anotar</button></form>
  ${S.errs.length?`<details><summary>Ver todos os erros (${op.length} em aberto)</summary><ul class="log er">${[...S.errs].reverse().map(x=>`<li class="${x.ok?'done':''}"><button class="tick" data-a="err" data-v="${x.id}" aria-pressed="${!!x.ok}" aria-label="Marcar como resolvido"></button><span><em>${DISC[x.d].n}</em> ${esc(x.t)}${x.ok?'':` <em>volta ${eDue(x)<=t?'hoje':fd(eDue(x))}</em>`}</span><button class="link" data-a="delerr" data-v="${x.id}">Excluir</button></li>`).join('')}</ul></details>`:''}</div>
  <div><h2>Prazos</h2><p class="hint">Inscrição, isenção, taxa, local de prova. Copie a data do edital e ela aparece em Hoje quando estiver perto.</p>
  ${pz.length?`<ul class="log">${pz.map(x=>{const n=diff(t,x.iso);return`<li class="${x.ok?'done':''}"><button class="tick" data-a="pz" data-v="${x.id}" aria-pressed="${!!x.ok}" aria-label="Marcar como feito"></button><span>${esc(x.t)} <em>${fd(x.iso)}</em></span><strong>${x.ok?'feito':n<0?'passou':n===0?'hoje':`${n} ${pl(n,'dia','dias')}`}</strong><button class="link" data-a="delpz" data-v="${x.id}">Excluir</button></li>`}).join('')}</ul>`:''}
  <form id="fp"><div class="chips sm">${['Pedido de isenção','Inscrição','Pagar a taxa','Local de prova','2ª fase'].map(x=>`<button type="button" data-a="pzn" data-v="${x}">${x}</button>`).join('')}</div><div class="row"><div><label for="pt">O que é</label><input id="pt" maxlength="80" required></div><div><label for="pd">Até quando</label><input id="pd" type="date" min="${D0}" max="${D1}" required></div></div><button class="btn sm">Guardar prazo</button></form></div></div>
  <h2>Fechar a semana <em>${fd(m)} a ${fd(add(m,6))}</em></h2><div class="cols"><div><p>${tot?`Até hoje, você concluiu <mark>${dn} de ${tot} blocos</mark> desta semana e estudou ${nf(h)} ${pl(h,'hora','horas')}.`:`Não havia blocos marcados até hoje. Você estudou ${nf(h)} ${pl(h,'hora','horas')}.`}</p>
  <h3>O que mais atrapalhou?</h3><div class="chips">${Object.entries(HX).map(([k,v])=>`<button data-a="hx" data-v="${k}" aria-pressed="${!!(sw&&sw.x===k)}">${v[0]}</button>`).join('')}</div>${sw&&sw.x?`<p class="adv">${HX[sw.x][1]}</p>${sw.x==='tempo'?`<button class="btn sm sec" data-a="menos">Diminuir minhas horas em um quarto</button>`:''}`:''}
  <form id="fw"><label for="wt">Uma coisa que vou mudar na próxima semana</label><input id="wt" maxlength="160" value="${esc(sw&&sw.t||'')}"><button class="btn sm">Guardar</button></form></div>
  <div><h3>Horas nas últimas semanas</h3><ul class="bars st2">${w4.map(([a,x],i)=>`<li><div><span>${i===3?'Esta semana':'Semana de '+fd(a)}</span><i><b style="width:${x/mxh*100}%"></b></i><strong>${nf(x)}h</strong></div></li>`).join('')}</ul>${Object.keys(S.sem).filter(k=>k!==m&&S.sem[k].t).sort().slice(-3).reverse().map(k=>`<p class="hint">Semana de ${fd(k)}: ${esc(S.sem[k].t)}</p>`).join('')}</div></div>
  <h2>Questões reais que você já fez</h2>${rq.length&&CC?rqSum(rq):`<p>Nenhuma ainda. Em Como cai, cada assunto tem a lista das questões que já apareceram. Resolva na prova oficial e marque se acertou.</p>`}<a class="btn sm sec" href="#comocai">Escolher questões</a>${levar()}</section>`}
function rqSum(rq){const all={};Object.values(CI).flat().forEach(q=>all[q.id]=q);const o={};rq.forEach(([id,r])=>{const q=all[id];if(!q)return;(o[q.d]=o[q.d]||[0,0]);o[q.d][0]+=r.r;o[q.d][1]++});return`<ul class="bars st2">${Object.entries(o).sort((a,b)=>b[1][1]-a[1][1]).map(([d,[a,b]])=>`<li><div><span>${DISC[d].n}</span><i><b style="width:${a/b*100}%"></b></i><strong>${a} de ${b}</strong></div></li>`).join('')}</ul>`}
/* ---------- levar o progresso para outro lugar ---------- */
const b64=t=>{const b=new TextEncoder().encode(t);let x='';for(let i=0;i<b.length;i+=8192)x+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(x)};
const exportar=()=>'GUACHE1.'+b64(JSON.stringify(S));
/* O código pode vir de outra pessoa: só entra o que tem o formato esperado. */
function limpar(o){
  if(!o||typeof o!=='object'||o.v!==1)return null;
  const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},arr=x=>Array.isArray(x)?x:[],num=(x,a,b,d)=>Number.isFinite(x)?Math.min(b,Math.max(a,x)):d,txt=(x,n)=>typeof x==='string'?x.slice(0,n):'';
  const dia=x=>dOk(x)&&!isNaN(dt(x))&&iso(dt(x))===x?x:null,own=(a,k)=>typeof k==='string'&&Object.hasOwn(a,k),idok=x=>typeof x==='string'&&/^[a-z0-9]{6,24}$/.test(x)?x:nid();
  const top=k=>{if(typeof k!=='string')return false;const[a,b,c]=k.split('.');return c===undefined&&own(DISC,a)&&own(DISC[a].t,b)};
  const c=obj(o.cfg),n=ZERO();
  if(!(OP.some(x=>x.id===c.op)||(typeof c.op==='string'&&c.op.startsWith('custom:')&&own(EX,c.op.slice(7)))))return null;
  const cu=c.op.startsWith('custom:'),e=EX[cu?c.op.slice(7):OP.find(x=>x.id===c.op).ex],b=obj(o.base);
  if(!dia(c.start)||!dia(c.date)||!dia(b.start)||diff(c.start,c.date)>1500||diff(b.start,c.date)>1500||!Array.isArray(c.hrs)||c.hrs.length!==7)return null;
  n.cfg={op:c.op,curso:cu?'*':OP.find(x=>x.id===c.op).c,mod:own(e.mods,c.mod)?c.mod:Object.keys(e.mods)[0],also:[...new Set(arr(c.also))].filter(x=>own(EX,x)&&EX[x]!==e),start:c.start,date:c.date,hrs:c.hrs.map(h=>Math.round(num(h,0,12,0)*2)/2),lv:{},livros:c.livros!==false,lang:c.lang==='esp'&&e.rec.esp?'esp':'ing',custom:Number.isFinite(c.custom)&&c.custom>0?Math.round(num(c.custom,1,e.tri?1000:e.N||200)):null,cname:txt(c.cname,60)};
  for(const d in obj(c.lv))if(own(DISC,d)&&[1,2,3].includes(c.lv[d]))n.cfg.lv[d]=c.lv[d];
  n.base={start:b.start,ver:Math.round(num(b.ver,1,1e6,1)),before:{}};
  for(const k in obj(b.before))if(top(k))n.base.before[k]=Math.round(num(b.before[k],0,999,0));
  for(const k in obj(o.log)){const x=obj(o.log[k]);if(!/^(\d+:\d{4}-\d\d-\d\d:\d+|m:\d+)$/.test(k)||!own(KN,x.k)||!dia(x.iso))continue;const y={iso:x.iso,k:x.k,u:num(x.u,0,48,1),ver:Math.round(num(x.ver,0,1e6,1))};if(top(x.t))y.t=x.t;else if(['est','rev','ques'].includes(x.k))continue;if(own(DISC,x.d))y.d=x.d;n.log[k]=y}
  for(const k in obj(o.top))if(top(k)){const x=obj(o.top[k]);n.top[k]={s:[0,1,2].includes(x.s)?x.s:0};if(Array.isArray(x.sub))n.top[k].sub=x.sub.filter(i=>Number.isInteger(i)&&i>=0&&i<40)}
  for(const x of arr(o.sims)){const y=obj(x);if(!dia(y.iso)||!own(EX,y.ex))continue;const N=Math.round(num(y.N,1,200,80)),d={};for(const k in obj(y.d))if(own(DISC,k))d[k]=num(y.d[k],0,200,0);n.sims.push({id:idok(y.id),iso:y.iso,ex:y.ex,N,t:Math.round(num(y.t,0,N,0)),d})}
  for(const x of arr(o.reds)){const y=obj(x);if(!dia(y.iso))continue;const m=num(y.m,1,1000,1000);n.reds.push({id:idok(y.id),iso:y.iso,n:num(y.n,0,m,0),m,tema:txt(y.tema,140)})}
  const rid=x=>typeof x==='string'&&/^(fuvest|unicamp|unesp|enem)\.\d{4}\.\d{1,3}[ex]?$/.test(x);
  for(const x of arr(o.errs)){const y=obj(x);if(!own(DISC,y.d)||!txt(y.t,280))continue;const z={id:idok(y.id),d:y.d,t:txt(y.t,280),ok:!!y.ok};if(top(y.k))z.k=y.k;if(rid(y.rq))z.rq=y.rq;if(dia(y.nx))z.nx=y.nx;if(Number.isInteger(y.st))z.st=num(y.st,0,4,0);n.errs.push(z)}
  for(const k in obj(o.quiz))if(top(k)){const x=obj(o.quiz[k]);n.quiz[k]={r:num(x.r,0,9999,0),n:num(x.n,0,9999,0)}}
  const s2=obj(o.sim2);if(Number.isFinite(s2.red))n.sim2.red=num(s2.red,0,1000);if(typeof s2.id==='string'&&s2.id===c.op+n.cfg.mod){const f=obj(s2.f);n.sim2.id=s2.id;n.sim2.f={};for(const k of['a','r','p','d'])n.sim2.f[k]=num(f[k],0,1000,0)}
  for(const k in obj(o.rq))if(rid(k)){const x=obj(o.rq[k]);n.rq[k]={r:x.r?1:0,iso:dia(x.iso)||today()}}
  for(const k in obj(o.sem))if(dia(k)){const x=obj(o.sem[k]);n.sem[k]={t:txt(x.t,160)};if(own(HX,x.x))n.sem[k].x=x.x}
  for(const x of arr(o.prazos)){const y=obj(x);if(dia(y.iso)&&txt(y.t,80))n.prazos.push({id:idok(y.id),t:txt(y.t,80),iso:y.iso,ok:!!y.ok})}
  return n}
function lerCodigo(t){try{const m=String(t).replace(/\s+/g,'').match(/^GUACHE1\.([A-Za-z0-9+/=]+)$/);if(!m||m[1].length>4e6)return null;return limpar(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]),c=>c.charCodeAt(0)))))}catch(e){return null}}
async function copiar(t,ok){try{await navigator.clipboard.writeText(t);toast(ok);return true}catch(e){const n=document.createElement('textarea');n.value=t;n.style.cssText='position:fixed;opacity:0';document.body.append(n);n.select();let r=false;try{r=document.execCommand('copy')}catch(x){}n.remove();toast(r?ok:'Não deu para copiar aqui. Tente em outro navegador.');return r}}
const trazer=()=>`<form id="fi"><label for="cod">Já tem um plano? Cole o seu código</label><textarea id="cod" rows="3" spellcheck="false" autocomplete="off" placeholder="Começa com GUACHE1" required></textarea><button class="btn sm sec">${ui.sub?'Toque de novo para trocar o plano atual':'Trazer meu plano'}</button></form>`;
const levar=()=>`<h2>Levar meu plano para outro lugar</h2><div class="cols"><div><p>${WEB?'Seu progresso fica só neste navegador. Se você limpar os dados dele ou trocar de aparelho, use o código para não perder nada.':'O código leva plano, progresso, erros e prazos para o <a href="https://gabriel-ribeiro-borba.github.io/guache/" target="_blank" rel="noopener">site aberto</a> ou para outro aparelho.'}</p><div class="acts"><button class="btn sm" data-a="lcop">Copiar meu código</button>${dl_?'<button class="btn sm sec" data-a="larq">Baixar em arquivo</button>':''}</div><p class="hint">O código contém tudo o que você anotou. Mande só para você.</p></div><div>${trazer()}</div></div>`;

/* começo fácil: uma tarefa pequena para quem travou */
function mini(it){const t=today(),i=it.findIndex((x,i)=>x.t&&!S.log[kid(t,i)]),W=weights(S.cfg,false),k=i>=0?it[i].t:Object.keys(W).filter(k=>(S.top[k]||{}).s!==2).sort((a,b)=>W[b]-W[a])[0];if(!k)return'';
  const own=[getOp(S.cfg).ex,...(S.cfg.also||[]),...CE],d=k.split('.')[0],ex=own.find(x=>CE.includes(x)&&qs(x,d,k).length),q=ex&&qs(ex,d,k).filter(q=>!S.rq[q.id]).sort((a,b)=>(b.p||0)-(a.p||0))[0],tp=tip(k,ex||own[0]);
  return`<div class="mini"><h3>Só 15 minutos, só ${esc(tn(k))}</h3><ol><li>Leia: ${tp?esc(tp.g):esc(subs(k)[0])}</li><li>${q?`Tente uma questão: ${qName(q)}. Se travar em 5 minutos, veja a resolução.`:`Tente uma questão fácil de ${esc(subs(k)[0].toLowerCase())}.`}</li><li>Escreva uma frase com o que você aprendeu. Acabou.</li></ol><div class="acts"><button class="btn sm" data-a="mgo" data-t="${k}">Começar os 15 minutos</button>${q?`<button class="btn sm sec" data-a="ccgo" data-t="${k}" data-v="${ex}">Ver a questão na lista</button>`:''}<button class="link" data-a="mno">Fechar</button></div></div>`}
function lemb(){const t=today(),e=dueErr().length,p=S.prazos.filter(x=>!x.ok&&diff(t,x.iso)>=0&&diff(t,x.iso)<=14).sort((a,b)=>a.iso<b.iso?-1:1),w=dt(t).getDay()===0&&!(S.sem[monday(t)]||{}).t,l=[];
  p.forEach(x=>{const n=diff(t,x.iso);l.push(`<strong>${esc(x.t)}</strong> ${n?`em ${n} ${pl(n,'dia','dias')}`:'é hoje'}`)});if(e)l.push(`<strong>${e} ${pl(e,'erro','erros')}</strong> para rever hoje`);if(w)l.push('<strong>Fechar a semana</strong> leva dois minutos');
  return l.length?`<ul class="lemb">${l.map(x=>`<li><a href="#rotina">${x}</a></li>`).join('')}</ul>`:''}

/* ---------- meta ---------- */
function vMeta(){const c=S.cfg,g=goal(c),o=g.o,e=g.e,mod=e.mods[c.mod];
  let h=`<section class="hero"><div class="wrap two"><div><p class="who">${esc(o.c)}, ${esc(o.uni)} ${esc(o.l)}</p><h1>${g.tri?'Quanto você precisa no Enem':'Quanto você precisa acertar'}</h1><p class="lead">${esc(mod)}. ${g.min!=null?(g.tri?`O último convocado da chamada regular de 2026 teve ${nf2(g.min)}.`:`A média de ${g.ys.length} ${pl(g.ys.length,'edição','edições')} equivale a ${g.min} de ${g.N}. A meta segura soma ${g.safe-g.min>0?g.safe-g.min:0} acertos de folga.`):'Não encontramos corte para esta modalidade.'}</p>
  <details class="own"><summary>Definir minha própria meta</summary>${ownGoal(g,c)}${c.custom?'<button class="link" data-a="nocustom">Voltar à meta calculada</button>':''}</details></div><div class="prev">${prevGoal(g,c)}</div></div></section><section class="wrap">`;
  if(g.ys.length){const mx=g.tri?900:100;
    h+=`<h2>${g.tri?'Nota de corte encontrada':'Cortes das últimas edições'}</h2><div class="yr">${g.ys.map(x=>{const p=g.tri?x.v/10:x.v/x.n*100;return`<div><span>${x.y}</span><i><b style="width:${p}%"></b></i><strong>${g.tri?nf2(x.v):`${x.v} de ${x.n}`}</strong>${g.tri?'':`<em>${nf(p,0)}%</em>`}</div>`}).join('')}</div>
    <p class="hint">${g.tri?`Fonte: ${src(o.src)}. A nota já inclui os pesos que a universidade dá a cada área, então a mesma prova rende valores diferentes em cada curso.`:`Fontes: ${[...new Set(g.ys.map(x=>FCUT[o.ex][x.y]))].map(src).join(', ')}. ${o.ex==='fuvest'?'A 1ª fase passou de 90 para 80 questões em 2027, por isso comparamos em porcentagem. Cortes de 27 (ou 24 em 2027) são o piso de 30% da prova.':o.ex==='ufpr'?'<strong>Dado antigo:</strong> 2020, em outro formato de prova.':''}`}</p>`}
  if(g.tri)h+=enemSim(g,c);
  if(g.safe&&!g.tri){const pd=perDisc(c,g);
    if(!e.semQ)h+=`<h2>Meta por matéria na 1ª fase</h2><p>Uma forma de chegar a ${g.safe} acertos, pedindo mais onde você vai bem.</p><div class="tb"><table><thead><tr><th>Matéria</th><th>Questões</th><th>Meta</th><th class="wd">Aproveitamento</th></tr></thead><tbody>${pd.map(x=>`<tr><td>${DISC[x.d].n}</td><td>${e.qEst?'cerca de ':''}${x.q}</td><td><strong>${Math.round(x.a)}</strong></td><td class="wd"><i class="mb"><b style="width:${x.p*100}%"></b></i> ${nf(x.p*100,0)}%</td></tr>`).join('')}</tbody></table></div><p class="hint">${e.qNota} ${src(e.srcQ)}. ${sum(pd.map(x=>x.q))<g.N?`A tabela soma ${sum(pd.map(x=>x.a))} acertos porque ${g.N-sum(pd.map(x=>x.q))} questões da prova não entram em uma só matéria.`:''}</p>`}
  if(!g.tri)h+=fase2(g,c);
  h+=`<h2>Redação</h2><p class="rd">${esc(e.red.txt)}</p>${g.tri||o.ex==='unesp'||o.ex==='ufpr'||o.ex==='ufrgs'?'':''}<p><a class="link" href="#desempenho">Registrar uma nota de redação</a></p>`;
  if(e.livros.length)h+=`<h2>Leituras obrigatórias de 2028</h2><ul class="books">${e.livros.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="hint">Fonte: ${src(o.ex==='fuvest'?'flei':'ulei')}.</p>`;
  return h+'</section>'}
function enemSim(g,c){if(!g.safe)return'';const R=S.sim2.red||redDef(g.min||g.safe);return`<h2>Troque pontos entre redação e prova</h2><div class="sim"><label for="sRed">Nota na redação: <output id="oRed">${R}</output></label><input type="range" id="sRed" min="400" max="1000" step="20" value="${R}"><div id="simOut">${enemOut(g,R)}</div></div>`}
function enemOut(g,R){const r=triNeed(g.safe,R),n=r.n;return`${n==null?`<p>Com ${R} na redação, a média de ${nf(g.safe,0)} não é alcançável. Suba a redação.</p>`:`<div class="four">${[['Linguagens','ling'],['Humanas','hum'],['Natureza','nat'],['Matemática','mat']].map(([l,k])=>`<div><span>${l}</span><strong>${n} de 45</strong><em>perto de ${TRI[k][n]}</em></div>`).join('')}</div>`}<p class="hint">Cálculo com média simples das cinco notas e o mesmo número de acertos nas quatro áreas. Usa a nota mediana de quem teve esses acertos no Enem 2025 (${src('etri')}). Pessoas com os mesmos acertos podem ter notas bem diferentes, e os pesos do seu curso mudam a conta.</p>`}
function fase2(g,c){const o=g.o;let h='<h2>2ª fase</h2>';
  if(o.ex==='fuvest'){
    h+=o.tipo?`<p>Na Fuvest 2028, seu curso faz a prova <strong>tipo ${o.tipo}</strong> no 2º dia: ${TIPOTXT[o.tipo]}, com 10 questões. (${src('f28t')})</p>`:'<p>Consulte o tipo de prova do seu curso na lista oficial. ('+src('f28t')+')</p>';
    if(g.fin.length&&g.safe){const al=Math.max(...g.fin.map(x=>x.v)),f1=g.safe/g.N*100,nd=Math.max(0,Math.min(100,(al*.3-f1)/2)),s=S.sim2.f&&S.sim2.id===o.id+c.mod?S.sim2.f:{a:g.safe,r:Math.ceil(nd/2),p:Math.ceil(nd/2),d:Math.ceil(nd)};
      h+=`<div class="yr">${g.fin.map(x=>`<div><span>${x.y}</span><i><b style="width:${x.v/10}%"></b></i><strong>${nf2(x.v)}</strong></div>`).join('')}</div><p class="hint">Nota final do último convocado na 1ª chamada. Fontes: ${src('ff26')}, ${src('ff25')}.</p>
      <h3>Simule sua nota final</h3><div class="sim f4">${[['a','Acertos na 1ª fase',g.N,s.a],['r','Redação',50,s.r],['p','Português e Linguagens',50,s.p],['d','2º dia, específicas',100,s.d]].map(([k,l,m,v])=>`<div><label for="s_${k}">${l}: <output id="o_${k}">${v}</output> de ${m}</label><input type="range" id="s_${k}" data-s="${k}" min="0" max="${m}" value="${v}"></div>`).join('')}<div id="simOut">${fOut(g,s)}</div></div><p class="hint">Os valores iniciais mostram o equilíbrio necessário para alcançar a maior nota final das duas edições. A conta usa a regra de 2027 (média das três notas de 0 a 100). A Fuvest ainda não publicou, até onde encontramos, a pontuação do novo formato de 2028.</p>`}
    else h+='<p class="miss">Não temos a nota final mínima deste curso na base.</p>'}
  else if(o.ex==='unicamp')h+=`<p>A 2ª fase decide a vaga: vale 85% da nota final, sendo 20% da redação e 65% das questões. As notas são padronizadas, com média 500 em cada prova.</p><p class="miss">Não encontramos a nota final mínima por curso, então não dá para dizer com segurança quantos pontos você precisa aqui. A área de 2ª fase do curso foi assumida por nós como ${{b:'Biológicas e Saúde',e:'Exatas e Tecnológicas',h:'Humanas e Artes'}[o.area]||'não definida'}; confira no edital.</p>`
  else if(o.ex==='unesp'){const f=g.safe?g.safe/g.N:.6;h+=`<p>A nota final é a média entre a 1ª e a 2ª fase. Para manter o ritmo da 1ª fase, mire <strong>${Math.round(f*72)} de 72</strong> nas discursivas e <strong>${Math.max(20,Math.round(f*28))} de 28</strong> na redação.</p><p class="hint">Sugestão nossa, proporcional à sua meta. A nota final mínima por curso não foi encontrada.</p>`}
  else h+=`<p class="miss">${esc(EX[o.ex].muda)}</p>`;return h}
function fOut(g,s){const nf_=(s.a/g.N*100+s.r+s.p+s.d)/3*10,al=Math.max(...g.fin.map(x=>x.v)),d=nf_-al;return`<p class="res ${d>=0?'ok':''}"><strong>${nf2(nf_)}</strong> ${d>=-.005?`Você alcança a maior nota final registrada (${nf2(al)}).`:`Faltam ${nf2(-d)} pontos para ${nf2(al)}.`}</p>`}

/* ---------- cronograma ---------- */
function vCron(){const p=P(),c=S.cfg,s0=S.base.start,off=(dt(s0).getDay()+6)%7,mon=add(s0,-off),t=today(),cur=Math.max(0,Math.floor(diff(mon,t)/7)),W=Math.ceil((p.L+off)/7);
  if(!p.days.length)return`<section class="wrap"><h1>Cronograma</h1><div class="empty"><p>A data da prova já passou ou não há horas reservadas.</p><a class="btn" href="#plano">Ajustar plano</a></div></section>`;
  const w=Math.max(0,Math.min(W-1,cur+ui.week)),a=add(mon,w*7),ds=p.days.filter(x=>x.iso>=a&&x.iso<add(a,7)),tot=sum(p.days.map(x=>x.it.length)),dn=p.days.reduce((n,x)=>n+x.it.filter((_,i)=>S.log[kid(x.iso,i)]).length,0);
  const dg={};p.days.forEach(x=>x.it.forEach(y=>{const d=y.t?y.t.split('.')[0]:y.d||y.k;dg[d]=(dg[d]||0)+y.u}));const dl=Object.entries(dg).sort((x,y)=>y[1]-x[1]),mx=dl[0][1],nm=d=>DISC[d]?DISC[d].n:KN[d];
  return`<section class="hero slim"><div class="wrap"><h1>Cronograma</h1><p class="lead">${p.L} dias de plano, ${nf(p.U/2,0)} horas. Ele cobre <mark>${nf(p.cov*100,0)}%</mark> da incidência mapeada${p.FN?`, e os últimos ${p.FN} dias são de provas anteriores e revisão`:''}.</p>
  <div class="phase" aria-hidden="true"><i style="width:${p.N0/p.L*100}%">Conteúdo</i>${p.FN?`<i class="fz" style="width:${p.FN/p.L*100}%">Reta final</i>`:''}<b style="left:${Math.max(0,Math.min(100,diff(s0,t)/p.L*100))}%"></b></div>
  <div class="acts"><button class="btn sm" data-a="replan">Reorganizar a partir de hoje</button><a class="btn sm sec" href="#plano">Mudar horas ou data</a><button class="btn sm sec" data-a="ics" id="ics" ${dl_?'':'hidden'}>Baixar para a agenda</button></div></div></section>
  <section class="wrap"><div class="wk"><button class="btn sm sec" data-a="wk" data-v="-1" ${w?'':'disabled'}>Anterior</button><h2>Semana ${w+1} de ${W} <em>${fd(a)} a ${fd(add(a,6))}</em></h2><button class="btn sm sec" data-a="wk" data-v="1" ${w<W-1?'':'disabled'}>Próxima</button></div>${w!==cur?'<button class="link" data-a="wk" data-v="0">Voltar para a semana atual</button>':''}
  <div class="days">${ds.map(x=>`<article class="${x.iso===t?'now':''}"><h3>${DOW[dt(x.iso).getDay()]} <em>${fd(x.iso)}</em></h3>${x.it.length?`<ul class="list">${x.it.map((y,i)=>row(x.iso,i,y)).join('')}</ul>`:'<p class="hint">Livre</p>'}</article>`).join('')}</div>
  <h2>Onde vão as suas horas</h2><ul class="bars st2">${dl.map(([d,u])=>`<li><div><span>${nm(d)}</span><i><b style="width:${u/mx*100}%"></b></i><strong>${nf(u/2,0)}h</strong></div></li>`).join('')}</ul><p class="hint">${dn} de ${tot} blocos deste plano concluídos. O tempo segue o peso da matéria na prova, a incidência de cada assunto e as suas dificuldades.</p>
  ${p.out.length?`<h2>O que ficou de fora</h2><p>Com ${nf(sum(c.hrs))}h por semana, ${p.out.length} ${pl(p.out.length,'assunto menos cobrado não coube','assuntos menos cobrados não couberam')}: ${p.out.slice(0,14).map(k=>`<button class="tl" data-a="topic" data-t="${k}">${esc(tn(k))}</button>`).join(', ')}${p.out.length>14?` e mais ${p.out.length-14}`:''}.</p>`:''}</section>`}
const WEB=!(window.claude&&window.claude.use); // fora do Claude o site usa só o navegador
const baixar=o=>new Promise(ok=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([o.data],{type:o.filename.endsWith('.ics')?'text/calendar;charset=utf-8':'text/plain;charset=utf-8'}));a.href=u;a.download=o.filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4e3);ok()});
let dl_=WEB?{save:baixar}:null;
function ics(){const p=P(),o=getOp(S.cfg),e=s=>s.replace(/([,;\\])/g,'\\$1'),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Guache//PT-BR'],n=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
  p.days.filter(x=>x.iso>=today()&&x.it.length).forEach(x=>{const a=x.iso.replace(/-/g,''),b=add(x.iso,1).replace(/-/g,'');L.push('BEGIN:VEVENT','UID:'+a+'-gabarita','DTSTAMP:'+n,'DTSTART;VALUE=DATE:'+a,'DTEND;VALUE=DATE:'+b,'SUMMARY:'+e('Estudo '+hm(sum(x.it.map(y=>y.u)))),'DESCRIPTION:'+x.it.map(y=>{const[q,,m]=itTxt(y);return e(m+': '+q+' ('+hm(y.u)+')')}).join('\\n'),'END:VEVENT')});
  L.push('END:VCALENDAR');return L.join('\r\n')}

/* ---------- assuntos ---------- */
function vAss(){const c=S.cfg,def=c?getOp(c).ex:'fuvest',ex=ui.ex||def,e=EX[ex],q={...e.q};if(e.rec.esp)q.esp=q.ing;const ds=Object.keys(q);if(!ui.d||!ds.includes(ui.d))ui.d=ds.includes('mat')?'mat':ds[0];
  return`<section class="hero slim"><div class="wrap"><h1>O que mais cai</h1><p class="lead">Cada matéria soma 100%. Abra um assunto para ver os tópicos, comparar vestibulares e treinar.</p>
  <div class="chips" role="group" aria-label="Vestibular">${Object.keys(EX).map(x=>`<button data-a="aex" data-v="${x}" aria-pressed="${x===ex}">${EX[x].n}</button>`).join('')}</div>
  <div class="bar"><input id="busca" type="search" placeholder="Buscar assunto ou tópico" aria-label="Buscar assunto ou tópico" value="${esc(ui.q)}"></div></div></section>
  <section class="wrap"><div class="tabs scroll" role="group" aria-label="Matéria">${ds.map(d=>`<button data-a="ad" data-v="${d}" aria-pressed="${d===ui.d}">${DISC[d].n}</button>`).join('')}</div><div id="alist">${aList(ex)}</div></section>`}
function aList(ex){const e=EX[ex],term=ui.q.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),nz=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  let l=[],head='',rest=0;if(term){for(const d of[...Object.keys(e.q),...(e.rec.esp?['esp']:[])])topics(ex,d).items.forEach(i=>{const T=DISC[d].t[i.id];if(nz(T[0]+' '+T[1]+' '+DISC[d].n).includes(term))l.push({...i,d})});l.sort((a,b)=>b.p-a.p);head=`<h2>${l.length} ${pl(l.length,'resultado','resultados')}</h2>`}
  else{const d=ui.d,t=topics(ex,d);l=t.items.map(i=>({...i,d}));rest=t.rest;const n=(e.q[d]??e.q.ing);head=`<h2>${DISC[d].n} ${e.semQ?'':`<em>${e.qEst?'cerca de ':''}${n} ${pl(n,'questão','questões')} por prova</em>`}</h2>`}
  if(!l.length)return head+'<div class="empty"><p>Nenhum assunto com esse nome neste vestibular. Tente uma palavra mais curta.</p></div>';
  const mx=Math.max(...l.map(i=>i.p));
  const has=s=>l.some(i=>i.s===s);
  return head+`<ul class="tops">${l.map(i=>{const k=i.d+'.'+i.id,s=(S.top[k]||{}).s||0,op=ui.open===k,nq=(e.q[i.d]??e.q.ing)*i.p/100;return`<li class="${op?'op':''}" id="t-${i.d}-${i.id}"><button class="hd" data-a="open" data-t="${k}" aria-expanded="${op}"><span class="nm">${esc(tn(k))}${term?` <em>${DISC[i.d].n}</em>`:''}${s?` <em class="s${s}">${s===2?'Domino':'Estudando'}</em>`:''}</span><i class="s-${i.s}"><b style="width:${i.s==='n'?0:i.p/mx*100}%"></b></i><strong>${i.s==='n'?'':(i.s==='e'?'≈ ':'')+nf(i.p)+'%'}</strong><span class="bd">${badge[i.s][0]}</span></button>${op?tOpen(k,i,ex,nq):''}</li>`}).join('')}</ul>
  <div class="leg"><p><strong>Publicado</strong>: porcentagem do levantamento de ${e.yRec} (${src(e.srcRec)}).</p>${has('o')?`<p><strong>Publicado (antigo)</strong>: levantamento de ${e.yOld} (${src(e.srcOld)}).</p>`:''}${has('e')?`<p><strong>Estimado</strong>: a fonte recente só divulga os assuntos do topo. Dividimos o restante na proporção do levantamento de ${e.yOld} (${src(e.srcOld)}), sem passar do menor valor publicado.</p>`:''}${has('n')?'<p><strong>Sem % publicada</strong>: faz parte do programa, mas não achamos levantamento. No plano, esses assuntos dividem por igual o que sobra.</p>':''}${rest>1.5&&!term?`<p>Outros ${nf(rest)}% não foram detalhados pelas fontes.</p>`:''}</div>
  ${!term&&e.old&&e.old[ui.d]&&e.rec[ui.d]?`<details class="raw"><summary>Ver o levantamento completo de ${e.yOld}</summary><div class="tb"><table><thead><tr><th>Assunto, como a fonte classifica</th><th>% da matéria</th></tr></thead><tbody>${Object.entries(e.old[ui.d]).map(([a,b])=>`<tr><td>${esc(a)}</td><td>${nf(b,2)}%</td></tr>`).join('')}</tbody></table></div></details>`:''}`}
function tOpen(k,i,ex,nq){const st=S.top[k]||{},ss=subs(k),d=k.split('.')[0],id=k.split('.')[1],cmp=Object.keys(EX).map(x=>{if(!EX[x].rec[d]&&!(EX[x].old&&EX[x].old[d]))return null;const f=topics(x,d).items.find(y=>y.id===id);return f&&f.s!=='n'?[x,f]:null}).filter(Boolean),mx=Math.max(1,...cmp.map(x=>x[1].p)),p=S.cfg?P():null,z=S.quiz[k];
  const when=p?p.days.find(x=>x.iso>=today()&&x.it.some((y,n)=>y.t===k&&!S.log[kid(x.iso,n)])):null;
  const tc=tip(k,ex);return`<div class="bdy">${tc?`<div class="full hc"><h3>Como cai</h3>${dl4(tc,ex)}<button class="btn sm sec" data-a="ccgo" data-t="${k}" data-v="${ex}">${qs(ex,d,k).length?`Ver ${qs(ex,d,k).length} ${pl(qs(ex,d,k).length,'questão real','questões reais')}`:'Ver esta matéria em Como cai'}</button></div>`:''}<div><h3>Tópicos para dominar</h3><ul class="ck">${ss.map((s,n)=>`<li><label><input type="checkbox" data-sub="${n}" data-t="${k}" id="ck-${d}-${id}-${n}" ${(st.sub||[]).includes(n)?'checked':''}> ${esc(s)}</label></li>`).join('')}</ul><p class="hint">Conteúdo usual do ensino médio. As fontes não publicam porcentagem por tópico.</p></div>
  <div><h3>Meu nível</h3>${`<div class="seg" role="group">${[[0,'Não vi'],[1,'Estudando'],[2,'Domino']].map(([v,l])=>`<button data-a="st" data-t="${k}" data-v="${v}" aria-pressed="${(st.s||0)===v}">${l}</button>`).join('')}</div>`}
  <p>${EX[ex].semQ||i.s==='n'?'':`Rende perto de ${nq<.67?'1 questão a cada '+Math.round(1/nq)+' provas':nq<1.25?'1 questão por prova':nf(nq)+' questões por prova'}. `}${when?`No cronograma: ${fd(when.iso)}.`:p&&p.out.includes(k)?'Não coube no seu cronograma.':''}</p>
  ${cmp.length>1?`<h3>Em cada vestibular</h3><ul class="cmp">${cmp.map(([x,f])=>`<li><span>${EX[x].n}</span><i class="s-${f.s}"><b style="width:${f.p/mx*100}%"></b></i><strong>${f.s==='e'?'≈ ':''}${nf(f.p)}%</strong></li>`).join('')}</ul>`:''}
  ${smp?`<button class="btn sm" data-a="quiz" data-t="${k}" ${ui.quiz&&ui.quiz.load?'disabled':''}>${ui.quiz&&ui.quiz.load&&ui.quiz.k===k?'Criando questões…':'Treinar com 4 questões'}</button>${z?` <span class="hint">Você acertou ${z.r} de ${z.n} nos treinos.</span>`:''}`:`${WEB?`<h3>Treinar com uma IA</h3><p>Copie o pedido e cole no assistente que você usa. Ele cria 4 questões no estilo da prova.</p><button class="btn sm" data-a="pedir" data-t="${k}">Copiar pedido de questões</button><br>`:''}<a class="link" href="${EX[ex].site}" target="_blank" rel="noopener">Provas anteriores no site oficial</a>`}</div>${ui.quiz&&ui.quiz.k===k&&(ui.quiz.q||ui.quiz.err)?quizH():''}</div>`}
let smp=null;
function quizH(){const z=ui.quiz;if(z.err)return`<p class="miss full">${esc(z.err)}</p>`;const done=z.a.every(x=>x!=null);return`<div class="quiz full"><p class="hint">Questões criadas por IA no estilo da prova. Não são questões oficiais e podem ter erros.</p>${z.q.map((q,n)=>`<fieldset><legend>${n+1}. ${esc(q.p)}</legend>${q.o.map((a,j)=>{const r=z.a[n]!=null;return`<button data-a="ans" data-n="${n}" data-j="${j}" ${r?'disabled':''} class="${r&&j===q.c?'ok':r&&j===z.a[n]?'no':''}"><b>${'ABCDE'[j]}</b> ${esc(a)}${r&&j===q.c?' <em>correta</em>':r&&j===z.a[n]?' <em>sua resposta</em>':''}</button>`}).join('')}${z.a[n]!=null?`<p>${esc(q.e)}</p>`:''}</fieldset>`).join('')}${done?`<p class="res"><strong>${z.a.filter((x,n)=>x===z.q[n].c).length} de ${z.q.length}</strong> neste treino.</p>`:''}</div>`}
const pedido=(k,ex)=>{const d=k.split('.')[0];return`Crie 4 questões inéditas de múltipla escolha em português do Brasil no estilo e no nível do vestibular ${EX[ex].n}, matéria ${DISC[d].n}, assunto "${tn(k)}" (tópicos: ${subs(k).join(', ')}). ${d==='ing'?'O texto de apoio e as alternativas podem ser em inglês.':d==='esp'?'O texto de apoio e as alternativas podem ser em espanhol.':''} Cada questão tem enunciado completo sem imagem, 5 alternativas curtas e só uma correta. Resolva cada questão com cuidado e confira o gabarito antes de responder. Não use LaTeX. Não diga que são questões oficiais.`};
async function quiz(k){const ex=ui.ex||(S.cfg?getOp(S.cfg).ex:'fuvest'),d=k.split('.')[0];ui.quiz={k,load:1};render();
  try{const r=await smp.json(pedido(k,ex)+` Responda só com JSON: [{"p":"enunciado","o":["...","...","...","...","..."],"c":0,"e":"explicação em até 3 frases"}], em que c é o índice da correta.`,{cache:false});
    const q=(Array.isArray(r)?r:[]).filter(x=>x&&typeof x.p==='string'&&Array.isArray(x.o)&&x.o.length===5&&x.c>=0&&x.c<5&&Number.isInteger(x.c));if(!q.length)throw 0;ui.quiz={k,q,a:q.map(()=>null)}}
  catch(e){ui.quiz={k,err:e&&e.code==='rate_limited'?'Muitos pedidos agora. Tente de novo em alguns minutos.':'Não foi possível criar as questões. Toque em Treinar para tentar de novo.'}}render()}

/* ---------- vestibulares ---------- */
function vVest(){const x=ui.vex,e=EX[x],q=Object.entries(e.q).sort((a,b)=>b[1]-a[1]),mx=q[0][1];
  return`<section class="hero slim"><div class="wrap"><h1>Vestibulares</h1><p class="lead">Como é cada prova, quanto vale e que notas passaram nos últimos anos.</p><div class="chips" role="group" aria-label="Vestibular">${Object.keys(EX).map(k=>`<button data-a="vex" data-v="${k}" aria-pressed="${k===x}">${EX[k].n}</button>`).join('')}</div></div></section>
  <section class="wrap"><div class="cols"><div><h2>Como funciona</h2><ul class="fm">${e.fmt.map(f=>`<li>${esc(f)}</li>`).join('')}</ul><p class="warn">${esc(e.muda)}</p><h3>Redação</h3><p>${esc(e.red.txt)}</p><p><a class="link" href="${e.site}" target="_blank" rel="noopener">Site oficial e provas anteriores</a></p></div>
  <div><h2>Questões por matéria</h2>${e.semQ?`<p class="miss">${esc(e.qNota)}</p>`:`<ul class="bars st2">${q.map(([d,n])=>`<li><div><span>${DISC[d].n}</span><i><b style="width:${n/mx*100}%"></b></i><strong>${e.qEst?'≈ ':''}${n}</strong></div></li>`).join('')}</ul><p class="hint">${esc(e.qNota)} ${src(e.srcQ)}.</p>`}</div></div>
  <h2>Notas de corte</h2>${OP.some(o=>o.ex===x)?`<input id="cbusca" type="search" placeholder="Filtrar por curso ou faculdade" aria-label="Filtrar por curso ou faculdade" value="${esc(ui.cq)}"><div id="ctab">${cTab(x)}</div>`:'<p class="miss">Não encontramos notas de corte confiáveis para este vestibular.</p>'}
  ${e.livros.length?`<h2>Leituras obrigatórias de 2028</h2><ul class="books">${e.livros.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`:''}
  <h2>Fontes desta página</h2><ul class="fts">${e.fontes.map(f=>`<li>${src(f)} <em>${FONTES[f].o?'documento oficial':'levantamento ou reprodução de terceiros'}</em></li>`).join('')}</ul>
  <h2>O que ainda não está aqui</h2><p>UnB, Uerj, UFRGS (cortes), ITA, IME, PUCs, FGV, Insper, Einstein e outros não entraram com metas porque não reunimos dados confiáveis o bastante. No Sisu há UFRJ, UFMG, UFSCar, Unifesp e mais sete universidades só em Medicina.</p></section>`}
function cTab(x){const e=EX[x],nz=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),t=nz(ui.cq),ms=Object.keys(e.mods),l=OP.filter(o=>o.ex===x&&nz(o.c+' '+o.uni+' '+o.l).includes(t)).sort((a,b)=>a.c.localeCompare(b.c,'pt-BR')||(Object.values(b.cut).pop()[0]-Object.values(a.cut).pop()[0]));
  if(!l.length)return'<p class="miss">Nenhum curso com esse nome.</p>';const ys=x==='fuvest'?[2027,2026,2025]:x==='unicamp'?[2027,2026,2025,2024,2023]:x==='unesp'?[2027,2026]:x==='enem'?[2026]:[2020],f=v=>v==null?'<span class="na">sem dado</span>':e.tri?nf2(v):v;
  const sh=x==='fuvest'?['Ampla','E. pública','PPI']:x==='unicamp'?['Não cotista','PAAIS +60','Cotista','Cotista +60']:x==='unesp'?['Universal','E. pública']:x==='enem'?['Ampla','EP','EP, PPI','EP, baixa renda','PPI, baixa renda']:['Ampla'];
  return`<div class="tb scroll"><table class="ct"><thead><tr><th class="name">Curso</th>${sh.map(m=>`<th>${m} ${ys[0]}</th>`).join('')}${ys.slice(1).map(y=>`<th>${sh[0]} ${y}</th>`).join('')}</tr></thead><tbody>${l.map(o=>{const a=o.cut[ys[0]]||[];return`<tr><td class="name"><strong>${esc(o.c)}</strong><br>${esc((x==='enem'?o.uni+', ':'')+o.l)}</td>${ms.map((_,i)=>`<td>${f(a[i])}</td>`).join('')}${ys.slice(1).map(y=>`<td>${f((o.cut[y]||[])[0])}</td>`).join('')}</tr>`}).join('')}</tbody></table></div><p class="hint">${e.tri?'Nota do último convocado, na escala do Enem com os pesos de cada curso.':`Acertos na 1ª fase. ${x==='fuvest'?'Em 2027 a prova teve 80 questões; antes, 90.':`Prova de ${NQ(x,ys[0])} questões.`}`} "Sem dado" quer dizer que não encontramos o número.</p>`}

/* ---------- desempenho ---------- */
function vPerf(){const c=S.cfg,g=goal(c),o=g.o,e=g.e,q=discs(o.ex,c.lang),N=e.N||0,sims=[...S.sims].sort((a,b)=>a.iso<b.iso?-1:1),alvo=g.tri?(g.safe?triNeed(g.safe,S.sim2.red||redDef(g.min||g.safe)).n*4:null):g.safe;
  const agg={};S.sims.slice(-4).forEach(s=>{for(const d in s.d||{}){agg[d]=agg[d]||[0,0];agg[d][0]+=s.d[d];agg[d][1]+=(EX[s.ex].q[d]??EX[s.ex].q.ing)||0}});
  const wk=Object.entries(agg).filter(x=>x[1][1]>0).map(([d,[a,b]])=>[d,Math.min(1,a/b)]).sort((a,b)=>a[1]-b[1]);
  return`<section class="hero slim"><div class="wrap"><h1>Desempenho</h1><p class="lead">${sims.length?`Seu último simulado teve ${sims[sims.length-1].t} acertos de ${sims[sims.length-1].N}.${alvo&&sims[sims.length-1].ex===o.ex?(sims[sims.length-1].t>=alvo?' Você passou da meta.':` Faltam ${alvo-sims[sims.length-1].t} para a meta de ${alvo}.`):''}`:'Registre os simulados e as redações para comparar com a sua meta.'}</p></div></section>
  <section class="wrap">${sims.length?`<h2>Simulados e meta</h2><div class="ch"><svg id="gr" role="img" aria-label="Porcentagem de acertos por simulado"></svg><div id="tip" hidden></div></div>`:''}
  <div class="cols"><div><h2>Registrar simulado</h2><form id="fs"><div class="row"><div><label for="sd">Dia</label><input type="date" id="sd" min="${D0}" value="${today()}" max="${today()}"></div><div><label for="st">Total de acertos</label><input type="number" inputmode="numeric" id="st" min="0" max="${N||200}" required></div><div><label for="sn">Questões</label><input type="number" inputmode="numeric" id="sn" min="1" max="200" value="${N||80}"></div></div>
  ${e.semQ?'':`<details><summary>Acertos por matéria (opcional)</summary><div class="gr3">${Object.keys(q).map(d=>`<div><label for="sx_${d}">${DISC[d].n}</label><input type="number" inputmode="numeric" id="sx_${d}" min="0" max="${Math.max(q[d],e.qEst?q[d]+6:q[d])}"></div>`).join('')}</div></details>`}<button class="btn">Salvar simulado</button></form>
  ${sims.length?`<ul class="log">${[...sims].reverse().map(s=>`<li><span>${fd(s.iso)} ${EX[s.ex].n}</span><strong>${s.t} de ${s.N}</strong><button class="link" data-a="delsim" data-v="${s.id}">Excluir</button></li>`).join('')}</ul>`:''}</div>
  <div><h2>Registrar redação</h2><form id="fr"><div class="row"><div><label for="rd">Dia</label><input type="date" id="rd" min="${D0}" value="${today()}" max="${today()}"></div><div><label for="rn">Nota</label><input type="number" id="rn" min="0" step="0.5" max="${e.red.max||1000}" required></div><div><label for="rm">Valor máximo</label><input type="number" id="rm" min="1" value="${e.red.max||1000}"></div></div><label for="rt">Tema</label><input id="rt" maxlength="140"><button class="btn">Salvar redação</button></form>
  ${S.reds.length?`<ul class="log">${[...S.reds].sort((a,b)=>a.iso<b.iso?1:-1).map(s=>`<li><span>${fd(s.iso)} ${esc(s.tema||'Sem tema')}</span><strong>${nf(s.n)} de ${nf(s.m,0)}</strong><button class="link" data-a="delred" data-v="${s.id}">Excluir</button></li>`).join('')}</ul>`:''}</div></div>
  ${wk.length?`<h2>Onde focar agora</h2><ul class="bars st2">${wk.map(([d,p])=>`<li><div><span>${DISC[d].n}</span><i><b style="width:${p*100}%"></b></i><strong>${nf(p*100,0)}%</strong></div></li>`).join('')}</ul><p>${wk.slice(0,2).map(x=>DISC[x[0]].n).join(' e ')} ${wk.length>1?'têm':'tem'} o menor aproveitamento nos últimos simulados.</p><button class="btn sm" data-a="boost" data-v="${wk.slice(0,2).map(x=>x[0]).join(',')}">Dar mais tempo a ${wk.length>1?'elas':'ela'} no cronograma</button>`:''}
  <h2>Caderno de erros</h2><p>Agora fica em Rotina, com revisão marcada para cada erro.</p><a class="btn sm sec" href="#rotina">Abrir caderno de erros</a></section>`}
function chart(){const s=$('#gr');if(!s)return;const g=goal(S.cfg),l=[...S.sims].sort((a,b)=>a.iso<b.iso?-1:1),w=s.clientWidth||600,h=220,L=46,R=84,Tp=14,B=28,x=i=>l.length>1?L+(w-L-R)*i/(l.length-1):L+(w-L-R)/2,y=p=>Tp+(h-Tp-B)*(1-p/100);
  const al=g.tri?(g.safe?(triNeed(g.safe,S.sim2.red||redDef(g.min||g.safe)).n??45)/45*100:null):g.safe&&g.N?g.safe/g.N*100:null,pt=l.map((a,i)=>[x(i),y(a.t/a.N*100)]);
  s.setAttribute('viewBox',`0 0 ${w} ${h}`);s.style.height=h+'px';
  s.innerHTML=[0,50,100].map(v=>`<line x1="${L}" x2="${w-R}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end">${v}%</text>`).join('')+(al?`<line x1="${L}" x2="${w-R}" y1="${y(al)}" y2="${y(al)}" class="al"/><text x="${w-R+6}" y="${y(al)+4}" class="alt">Meta ${nf(al,0)}%</text>`:'')+(pt.length>1?`<polyline points="${pt.map(p=>p.join()).join(' ')}"/>`:'')+pt.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="5"/><circle cx="${p[0]}" cy="${p[1]}" r="18" class="ht" data-tip="${fd(l[i].iso)}: ${l[i].t} de ${l[i].N} (${nf(l[i].t/l[i].N*100,0)}%)" data-x="${p[0]}" data-y="${p[1]}"/>`).join('')+(l.length?`<text x="${pt[0][0]}" y="${h-6}" text-anchor="middle">${fd(l[0].iso)}</text>`:'')+(l.length>1?`<text x="${pt[pt.length-1][0]}" y="${h-6}" text-anchor="middle">${fd(l[l.length-1].iso)}</text>`:'')}
document.addEventListener('pointerover',e=>{const t=$('#tip');if(!t)return;const c=e.target.closest&&e.target.closest('.ht');if(c){t.hidden=false;t.textContent=c.dataset.tip;t.style.left=c.dataset.x+'px';t.style.top=c.dataset.y+'px'}else t.hidden=true});

/* ---------- render ---------- */
const NAV=[['hoje','Hoje'],['meta','Minha meta'],['cronograma','Cronograma'],['comocai','Como cai'],['assuntos','Assuntos'],['vestibulares','Vestibulares'],['desempenho','Desempenho'],['rotina','Rotina']];
const V={hoje:vHoje,meta:vMeta,cronograma:vCron,assuntos:vAss,vestibulares:vVest,desempenho:vPerf,rotina:vRot,comocai:vCC,plano:vSetup};
function render(top){let h=location.hash.slice(1);if(!V[h])h=S.cfg?'hoje':'plano';if(!S.cfg&&!['comocai','assuntos','vestibulares'].includes(h))h='plano';
  if(h==='plano'&&!draft)draft=S.cfg?{...JSON.parse(JSON.stringify(S.cfg)),start:today()>S.cfg.start?today():S.cfg.start}:loadDraft();
  if(h!=='plano'&&S.cfg)draft=null;
  const a=document.activeElement,id=a&&a.id,ss=a&&a.selectionStart!=null?[a.selectionStart,a.selectionEnd]:null,sy=scrollY,ns=$('.tabs')?$('.tabs').scrollLeft:0;
  $('#nav').innerHTML=(S.cfg?NAV:[['plano','Meu plano'],['comocai','Como cai'],['assuntos','Assuntos'],['vestibulares','Vestibulares']]).map(([k,l])=>`<a href="#${k}" ${k===h?'aria-current="page"':''}>${l}</a>`).join('');
  $('#main').innerHTML=V[h]();const ch=view!==h;view=h;
  if(ch){scrollTo(0,0);const n=$('#nav [aria-current]');if(n&&n.scrollIntoView)$('#nav').scrollLeft=n.offsetLeft-40}else{scrollTo(0,sy);if($('.tabs'))$('.tabs').scrollLeft=ns;if(id){const n=document.getElementById(id);if(n&&n!==document.activeElement){n.focus({preventScroll:true});if(ss&&/text|search/.test(n.type))try{n.setSelectionRange(...ss)}catch(e){}}}}
  const tb=$('.tabs [aria-pressed=true]');if(tb){const w=$('.tabs'),l=tb.offsetLeft-w.offsetLeft;if(l<w.scrollLeft||l+tb.offsetWidth>w.scrollLeft+w.clientWidth)w.scrollLeft=l-40}
  chart()}
const DK=KEY+'-rascunho';
function loadDraft(){try{const d=JSON.parse(localStorage.getItem(DK));if(d&&d.op&&getOp(d)){if(!dOk(d.start)||d.start<today())d.start=today();if(!dOk(d.date))d.date=EX[getOp(d).ex].data;return d}}catch(e){}return newDraft()}
function saveDraft(){if(!S.cfg)try{localStorage.setItem(DK,JSON.stringify(draft))}catch(e){}}
let tt=0;function toast(t){const n=$('#toast');n.textContent=t;n.hidden=false;clearTimeout(tt);tt=setTimeout(()=>n.hidden=true,4200)}
function setTop(k,s){S.top[k]={...(S.top[k]||{}),s}}
function tick(d,i,on){const id=kid(d,i),x=dayItems(d)[i];if(!x)return;if(S.log[id]&&!on)delete S.log[id];else{const r={iso:today()<d?today():d,k:x.k,u:x.u,ver:S.base.ver};if(x.t)r.t=x.t;if(x.d)r.d=x.d;S.log[id]=r;if(x.t&&!(S.top[x.t]||{}).s)setTop(x.t,1)}save()}
function openTopic(k){ui.q='';ui.d=k.split('.')[0];const own=S.cfg?getOp(S.cfg).ex:'fuvest';ui.ex=[own,...((S.cfg&&S.cfg.also)||[]),...Object.keys(EX)].find(x=>(ui.d in EX[x].q||EX[x].rec[ui.d])&&topics(x,ui.d).items.some(i=>i.id===k.split('.')[1]))||own;ui.open=k;const go=()=>{const n=document.getElementById('t-'+k.replace('.','-'));if(n)n.scrollIntoView({block:'center'})};if(location.hash==='#assuntos')render();else{location.hash='assuntos'}setTimeout(go,60)}

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,v=b.dataset.v,c=draft;
  if(a!=='wipe')ui.arm=0;ui.sub=0;
  switch(a){
   case'pedir':return void copiar(pedido(b.dataset.t,ui.ex||(S.cfg?getOp(S.cfg).ex:'fuvest'))+' Mostre as 4 questões primeiro e só dê o gabarito comentado depois que eu responder.','Pedido copiado. Cole no seu assistente.');
   case'lcop':return void copiar(exportar(),'Código copiado. Cole no outro lugar, em Trazer meu plano.');
   case'larq':dl_.save({filename:'meu-plano-guache.txt',data:exportar()}).then(()=>toast('Arquivo pronto.')).catch(()=>toast('O arquivo não foi salvo.'));return;
   case'pre':c.hrs={1:[0,2,2,2,2,2,0],2:[2,3,3,3,3,3,4],3:[4,6,6,6,6,6,6]}[v].slice();saveDraft();return render();
   case'lv':c.lv={...c.lv,[b.dataset.d]:+v};saveDraft();return render();
   case'also':c.also=c.also.includes(v)?c.also.filter(x=>x!==v):[...c.also,v];saveDraft();return render();
   case'lang':c.lang=v;saveDraft();return render();
   case'go':{const first=!S.cfg;S.cfg=JSON.parse(JSON.stringify(c));draft=null;ui.ex=null;ui.vex=getOp(S.cfg).ex;ui.d=null;S.sim2={};replan();toast(first?'Cronograma pronto. Comece pelo primeiro bloco.':'Cronograma refeito.');location.hash='hoje';view='';return render()}
   case'nogo':draft=null;location.hash='cronograma';return;
   case'wipe':if(!ui.arm){ui.arm=1;return render()}S=ZERO();S.at=Date.now();draft=newDraft();plan=null;timer=null;ui.arm=0;save();view='';location.hash='plano';toast('Progresso apagado.');return render();
   case'tick':tick(b.dataset.d,+b.dataset.i);return render();
   case'topic':return openTopic(b.dataset.t);
   case'cx':ui.cx=v;ui.co=null;ui.cAll=0;return render();
   case'cd':ui.cd=v;ui.co=null;ui.cAll=0;return render();
   case'co':ui.co=ui.co===b.dataset.t?null:b.dataset.t;ui.cAll=0;return render();
   case'co2':case'ccgo':{const k=b.dataset.t,own=S.cfg?[getOp(S.cfg).ex,...(S.cfg.also||[])]:[];return goCC(k,v||(a==='co2'?ui.cx:[...own,...CE].find(x=>qs(x,k.split('.')[0],k).length))||own[0])}
   case'cAll':ui.cAll=ui.cAll?0:1;return render();
   case'ccl':ccErr=false;void loadCC();return render();
   case'rq':markQ(v,+b.dataset.r);return render();
   case'mini':ui.mini=1;return render();
   case'mno':ui.mini=0;return render();
   case'mgo':timer={mini:1,t:b.dataset.t,n:'Começo fácil: '+tn(b.dataset.t),left:900,run:true,end:Date.now()+9e5};render();$('#timer').scrollIntoView({block:'center'});return;
   case'er':{const x=S.errs.find(y=>y.id===v),ok=+b.dataset.r,st=ok?(x.st||0)+1:0;x.st=st;if(st>=4){x.ok=true;toast('Quatro acertos seguidos. Erro resolvido.')}else{const n=[1,3,7,21][st];x.nx=add(today(),n);toast(`Volta em ${n} ${pl(n,'dia','dias')}.`)}save();return render()}
   case'pzn':{const n=$('#pt');n.value=v;$('#pd').focus();return}
   case'pz':{const x=S.prazos.find(y=>y.id===v);x.ok=!x.ok;save();return render()}
   case'delpz':S.prazos=S.prazos.filter(x=>x.id!==v);save();return render();
   case'hx':{const m=monday(today());S.sem[m]={...S.sem[m],x:v};save();return render()}
   case'menos':S.cfg.hrs=S.cfg.hrs.map(h=>h?Math.max(.5,Math.round(h*1.5)/2):0);timer=null;replan();toast('Horas ajustadas e cronograma refeito a partir de hoje.');return render();
   case'timer':{const x=dayItems(b.dataset.d)[+b.dataset.i];timer={d:b.dataset.d,i:+b.dataset.i,ver:S.base.ver,n:itTxt(x)[0],left:x.u*1500,run:true,end:Date.now()+x.u*15e5};render();$('#timer').scrollIntoView({block:'center'});return}
   case'tpause':if(timer.run){timer.left=(timer.end-Date.now())/1000;timer.run=false}else{if(timer.left<=0)timer.left=300;timer.end=Date.now()+timer.left*1000;timer.run=true}return render();
   case'tdone':if(timer.mini){S.log['m:'+Date.now()]={iso:today(),k:'mini',u:.5,ver:S.base.ver};if(!(S.top[timer.t]||{}).s)setTop(timer.t,1);timer=null;ui.mini=0;save();toast('Feito. Quinze minutos contam. Quer emendar um bloco?');return render()}if(timer.ver===S.base.ver)tick(timer.d,timer.i,true);timer=null;toast('Bloco concluído.');return render();
   case'tstop':timer=null;return render();
   case'replan':timer=null;replan();toast('Cronograma reorganizado a partir de hoje.');return render();
   case'wk':ui.week=v==='0'?0:ui.week+ +v;return render();
   case'ics':dl_.save({filename:'cronograma-de-estudos.ics',data:ics()}).then(()=>toast('Arquivo pronto. Abra na sua agenda.')).catch(()=>toast('O arquivo não foi salvo.'));return;
   case'nocustom':S.cfg.custom=null;save();return render();
   case'aex':ui.ex=v;ui.open=null;return render();
   case'ad':ui.d=v;ui.q='';ui.open=null;return render();
   case'open':ui.open=ui.open===b.dataset.t?null:b.dataset.t;return render();
   case'st':setTop(b.dataset.t,+v);save();return render();
   case'quiz':return void quiz(b.dataset.t);
   case'ans':{const z=ui.quiz,n=+b.dataset.n;z.a[n]=+b.dataset.j;if(z.a.every(x=>x!=null)){const r=S.quiz[z.k]||{r:0,n:0};S.quiz[z.k]={r:r.r+z.a.filter((x,i)=>x===z.q[i].c).length,n:r.n+z.q.length};save()}return render()}
   case'vex':ui.vex=v;ui.cq='';return render();
   case'delsim':S.sims=S.sims.filter(x=>x.id!==v);save();return render();
   case'delred':S.reds=S.reds.filter(x=>x.id!==v);save();return render();
   case'delerr':S.errs=S.errs.filter(x=>x.id!==v);save();return render();
   case'err':{const x=S.errs.find(y=>y.id===v);x.ok=!x.ok;save();return render()}
   case'boost':v.split(',').forEach(d=>S.cfg.lv={...S.cfg.lv,[d]:1});replan();toast('Pronto. Essas matérias ganharam mais tempo.');return render();
  }});
const byOp=id=>{const o=OP.find(x=>x.id===id),d=draft,p=EX[getOp(d).ex];const was=d.date===p.data;d.op=id;const e=EX[o?o.ex:id.slice(7)];if(!e.mods[d.mod])d.mod=Object.keys(e.mods)[0];if(was)d.date=e.data;d.custom=null;d.also=d.also.filter(x=>EX[x]!==e);if(!e.rec.esp)d.lang='ing'};
document.addEventListener('change',e=>{const t=e.target,d=draft;
  if(t.dataset.sub!=null&&t.dataset.t){const k=t.dataset.t,o=S.top[k]||{},n=+t.dataset.sub,s=new Set(o.sub||[]);t.checked?s.add(n):s.delete(n);S.top[k]={...o,s:o.s||(s.size?1:0),sub:[...s]};save();return render()}
  if(t.id==='start'||t.id==='date')return dataDig();
  if(t.id==='custom'){const c=d||S.cfg,g=goal(c),x=Math.round(+t.value);c.custom=x>0?Math.min(x,g.tri?1000:g.e.N||200):null;d?saveDraft():save();return render()}
  if(!d)return;
  if(t.id==='curso'){d.curso=t.value;if(t.value==='*')byOp('custom:'+getOp(d).ex);else{const l=OP.filter(x=>x.c===t.value),ex=getOp(d).ex;byOp((l.find(x=>x.ex===ex)||l[0]).id)}}
  else if(t.id==='op')byOp(t.value);else if(t.id==='cex')byOp('custom:'+t.value);else if(t.id==='cname')d.cname=t.value.trim();
  else if(t.id==='mod')d.mod=t.value;else if(t.dataset.h!=null)d.hrs[+t.dataset.h]=+t.value;else if(t.id==='livros')d.livros=t.checked;else return;
  if(d.op.startsWith('custom')===false&&t.id==='mod')d.custom=null;saveDraft();render()});
document.addEventListener('input',e=>{const t=e.target;
  if(t.id==='start'||t.id==='date')return dataDig();
  if(t.id==='busca'){ui.q=t.value;ui.open=null;$('#alist').innerHTML=aList(ui.ex||(S.cfg?getOp(S.cfg).ex:'fuvest'))}
  if(t.id==='cbusca'){ui.cq=t.value;$('#ctab').innerHTML=cTab(ui.vex)}
  if(t.id==='sRed'){S.sim2.red=+t.value;$('#oRed').textContent=t.value;const g=goal(S.cfg);$('#simOut').innerHTML=enemOut(g,+t.value);$('.prev').innerHTML=prevGoal(g,S.cfg);save()}
  if(t.dataset.s){const g=goal(S.cfg),s={};['a','r','p','d'].forEach(k=>s[k]=+$('#s_'+k).value);S.sim2.f=s;S.sim2.id=g.o.id+S.cfg.mod;$('#o_'+t.dataset.s).textContent=t.value;$('#simOut').innerHTML=fOut(g,s);save()}});
document.addEventListener('submit',e=>{e.preventDefault();
  if(e.target.id==='fi'){const v=$('#cod').value,n=lerCodigo(v);if(!n){toast('Código incompleto ou inválido. Copie de novo, do começo ao fim.');return}
    if(S.cfg&&!ui.sub){ui.sub=1;render();$('#cod').value=v;return}
    S=n;ui.sub=0;ui.ex=null;ui.cx=null;ui.week=0;ui.vex=getOp(S.cfg).ex;draft=null;timer=null;plan=null;save();view='';location.hash='hoje';render();toast('Plano recebido. Tudo como você deixou.');return}
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,5),ex=getOp(S.cfg).ex;
  if(e.target.id==='fs'){const N=+$('#sn').value||80,t=Math.min(N,+$('#st').value),d={};document.querySelectorAll('[id^=sx_]').forEach(i=>{if(i.value!=='')d[i.id.slice(3)]=+i.value});S.sims.push({id,iso:$('#sd').value||today(),ex,N,t,d});toast('Simulado salvo.')}
  if(e.target.id==='fr'){const m=+$('#rm').value||1000;S.reds.push({id,iso:$('#rd').value||today(),n:Math.min(m,+$('#rn').value),m,tema:$('#rt').value.trim()});toast('Redação salva.')}
  if(e.target.id==='fp'){S.prazos.push({id,t:$('#pt').value.trim(),iso:$('#pd').value});toast('Prazo guardado.')}
  if(e.target.id==='fw'){const m=monday(today());S.sem[m]={...S.sem[m],t:$('#wt').value.trim()};toast('Semana guardada.')}
  if(e.target.id==='fe'){S.errs.push({id,d:$('#ed').value,t:$('#et').value.trim(),ok:false});$('#et').value='';toast('Erro anotado.')}
  document.activeElement.blur();save();render()});
addEventListener('hashchange',()=>render());
new ResizeObserver(()=>chart()).observe($('#main'));
if(S.cfg)ui.vex=getOp(S.cfg).ex;
const h=window.claude&&window.claude.hot;
if(h&&h.snapshot)h.snapshot(()=>({ui:{...ui,quiz:null},timer,draft}));
const start=d=>{if(d&&d.ui)ui={...ui,...d.ui};if(d&&d.timer)timer=d.timer;if(d&&d.draft)draft=d.draft;render()};
if(h&&h.ready)h.ready(start);else start(h&&h.data);
connect();loadCC();
(async()=>{try{const c=window.claude;if(!c||!c.use)return;c.use('sample').then(x=>{if(x){smp=x;if(view==='assuntos')render()}}).catch(()=>{});c.use('downloads').then(x=>{if(x){dl_=x;const n=$('#ics');if(n)n.hidden=false}}).catch(()=>{})}catch(e){}})();
if(location.hostname==='localhost')window.__t={build,goal,topics,weights,triNeed,getOp,limpar,lerCodigo,exportar,set:s=>{S=Object.assign(ZERO(),s);plan=null},get:()=>S,P};
}
