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
const ZERO=()=>({v:1,cfg:null,base:null,log:{},top:{},sims:[],reds:[],errs:[],quiz:{},sim2:{},rq:{},sem:{},prazos:[],sv:{},fc:{},pc:[],mt:[],nt:{},at:0});
/* um ano digitado pela metade (0002) não pode entrar no cronograma */
function arrumar(s){const c=s.cfg,b=s.base;if(c&&b&&!(dOk(c.date)&&dOk(c.start)&&dOk(b.start))){const o=getOp(c);if(!dOk(c.date))c.date=o?EX[o.ex].data:EX.fuvest.data;if(!dOk(c.start))c.start=today();if(!dOk(b.start))b.start=c.start>today()?c.start:today()}return s}
let S=ZERO(), draft=null, view='', ui={week:0,ex:null,d:null,q:'',ord:'inc',open:null,vex:'fuvest',cq:'',perfD:null,quiz:null,arm:0,cx:null,cd:null,cAll:0,mini:0,sub:0,rec:0,ql:0,mf:0,tf:null,tq:null,ses:null,sm:undefined};
let plan=null, timer=null, remote=null, saving=false, dirty=false;
let svErr=0;function save(){S.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S));svErr=0}catch(e){if(!svErr&&!remote){svErr=1;toast('Este navegador não conseguiu salvar. Guarde uma cópia do progresso.')}}espelha();push()}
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
const wv=()=>S.base?S.base.w||1:2;
function weights(c,useLv,v=wv()){ // peso de cada assunto somando os vestibulares escolhidos
  const o=getOp(c),W={},parts=[[o,c.also&&c.also.length?.7:1]];(c.also||[]).forEach(x=>parts.push([{ex:x},.3/c.also.length]));
  for(const[p,m]of parts){const dw=discW(p,c.lang);for(const d in dw){const items=v>1?pesos(p.ex,d):topics(p.ex,d).items,s=sum(items.map(i=>i.p))||1;const lv=useLv?({1:1.5,2:1,3:.6}[(c.lv||{})[d]||2]):1;items.forEach(i=>{const k=d+'.'+i.id;W[k]=(W[k]||0)+m*dw[d]*lv*i.p/s})}}
  const t=sum(Object.values(W));for(const k in W)W[k]/=t;return W}
try{const r=JSON.parse(localStorage.getItem(KEY)||'null');if(r&&r.v===1)S=arrumar(Object.assign(ZERO(),r))}catch(e){}
const tn=k=>{const[d,t]=k.split('.');return t?DISC[d].t[t][0]:DISC[d].n}, subs=k=>{const[d,t]=k.split('.');return DISC[d].t[t][1].split('|')};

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
function replan(){const bef={};Object.values(S.log).forEach(x=>{if(x.k==='est')bef[x.t]=(bef[x.t]||0)+1});const t=today();S.base={start:t<S.cfg.start?S.cfg.start:t,ver:(S.base?S.base.ver:0)+1,before:bef,w:2};plan=null;ui.week=0;save()}
const KN={est:'Teoria e questões',rev:'Revisão',ques:'Questões rápidas',sim:'Simulado',red:'Redação',liv:'Leitura obrigatória',prova:'Prova anterior',mini:'Começo fácil'};
function itTxt(x){const o=getOp(S.cfg);
  if(x.k==='est')return[tn(x.t),x.s,DISC[x.t.split('.')[0]].n];
  if(x.k==='rev')return[tn(x.t),'Resumo curto e as questões que você errou',DISC[x.t.split('.')[0]].n];
  if(x.k==='ques')return[tn(x.t),x.u>1?'Dez questões do assunto, com correção':'Cinco questões do assunto, com correção',DISC[x.t.split('.')[0]].n];
  if(x.k==='sim'){const n=EX[o.ex].N||80,q=Math.min(n,x.u*10);return[q>=n?'Prova completa':`Parte de uma prova: ${q} questões`,'Com relógio e sem consulta. Depois registre em Desempenho',EX[o.ex].n]}
  if(x.k==='red')return['Escreva uma redação','Tema de edição anterior, com tempo marcado',EX[o.ex].n];
  if(x.k==='liv')return[x.nome,'Leia e anote personagens, narrador e contexto','Literatura'];
  return['Questões de provas anteriores','Dez questões de uma matéria, com correção',DISC[x.d].n]}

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
const PRE=[null,[0,2,2,2,2,2,0],[2,3,3,3,3,3,4],[4,6,6,6,6,6,6]];
function vSetup(){const c=draft,o=getOp(c),e=EX[o.ex],g=goal(c),cs=[...new Set(OP.map(x=>x.c))].sort((a,b)=>a.localeCompare(b,'pt-BR')),ops=OP.filter(x=>x.c===c.curso),wk=sum(c.hrs),L=Math.max(0,diff(c.start,c.date)),ds=Object.keys(discs(o.ex,c.lang));
  const grp={};ops.forEach(x=>(grp[EX[x.ex].n]=grp[EX[x.ex].n]||[]).push(x));
  return`<section class="hero"><div class="wrap two"><div>
  <h1>${S.cfg?'Ajuste seu plano':'Diga onde você quer passar'}</h1><p class="lead">${S.cfg?'O que você já concluiu continua valendo. O cronograma é refeito a partir de hoje.':'Você recebe a meta de acertos, os assuntos que mais caem e um cronograma pronto até o dia da prova.'}</p>
  <label for="curso">Curso</label><select id="curso">${cs.map(x=>`<option ${x===c.curso?'selected':''}>${esc(x)}</option>`).join('')}<option value="*" ${c.curso==='*'?'selected':''}>Outro curso</option></select>
  ${c.curso==='*'?`<label for="cname">Nome do curso</label><input id="cname" maxlength="60" value="${esc(c.cname)}" placeholder="Ex.: Gastronomia"><label for="cex">Vestibular</label><select id="cex">${Object.keys(EX).map(x=>`<option value="${x}" ${x===o.ex?'selected':''}>${EX[x].n} (${EX[x].quem})</option>`).join('')}</select>`
  :`<label for="op">Faculdade e vestibular</label><select id="op">${Object.keys(grp).map(k=>`<optgroup label="${k}">${grp[k].map(x=>`<option value="${esc(x.id)}" ${x.id===c.op?'selected':''}>${esc(x.uni+', '+x.l)}</option>`).join('')}</optgroup>`).join('')}</select>`}
  <label for="mod">Modalidade de concorrência</label><select id="mod">${Object.entries(e.mods).map(([k,v])=>`<option value="${k}" ${k===c.mod?'selected':''}>${esc(v)}</option>`).join('')}</select>
  </div><div class="prev" aria-live="polite">${prevGoal(g,c)}</div></div></section>
  <section class="wrap form"><h2>Quanto tempo você tem</h2><div class="cols"><div>
  <div class="row"><div><label for="start">Começo em</label><input type="date" id="start" min="${D0}" max="${D1}" value="${c.start}"></div><div><label for="date">Data da prova</label><input type="date" id="date" min="${D0}" max="${D1}" value="${c.date}"></div></div>
  <p class="hint" id="dinfo">${dHint(c,e)}</p></div><div>
  <p class="lb">Quanto você consegue estudar por semana?</p>${seg('pre',[[1,'10h, leve'],[2,'21h, constante'],[3,'40h, intenso']],PRE.findIndex(p=>p&&p.join()===c.hrs.join()))}
  <p class="big" id="dtot">${dTot(c)}</p></div></div>
  <details class="raw" id="mais" ${ui.mais||S.cfg?'open':''}><summary data-a="mais">Ajustes opcionais: horas de cada dia, dificuldades e outros vestibulares</summary><div class="cols"><div>
  <h3>Horas em cada dia</h3><div class="hrs">${[1,2,3,4,5,6,0].map(d=>`<div><label for="h${d}">${DW[d]}</label><select id="h${d}" data-h="${d}">${Array.from({length:25},(_,i)=>i/2).map(h=>`<option value="${h}" ${h===c.hrs[d]?'selected':''}>${h?nf(h)+'h':'livre'}</option>`).join('')}</select></div>`).join('')}</div>
  <h3>Também vai prestar outro?</h3><div class="chips">${Object.keys(EX).filter(x=>x!==o.ex).map(x=>`<button type="button" data-a="also" data-v="${x}" aria-pressed="${c.also.includes(x)}">${EX[x].n}</button>`).join('')}</div>
  <p class="hint">O principal fica com 70% do peso dos assuntos. Os outros dividem 30%.</p>
  ${e.rec.esp?`<h3>Língua estrangeira</h3>${seg('lang',[['ing','Inglês'],['esp','Espanhol']],c.lang)}`:''}
  ${e.livros.length?`<label class="chk"><input type="checkbox" id="livros" ${c.livros?'checked':''}> Incluir as leituras obrigatórias no cronograma</label>`:''}</div>
  <div><h3>Como você está em cada matéria</h3><p class="hint">Onde há dificuldade, o cronograma reserva mais tempo.</p>
  <div class="lv">${ds.map(d=>`<div><span>${DISC[d].n}</span><div class="seg" role="group" aria-label="${DISC[d].n}">${[[1,'Difícil'],[2,'Médio'],[3,'Vou bem']].map(([v,l])=>`<button type="button" data-a="lv" data-d="${d}" data-v="${v}" aria-pressed="${((c.lv||{})[d]||2)===v}">${l}</button>`).join('')}</div></div>`).join('')}</div></div></div></details>
  <div class="acts"><button class="btn" id="go" data-a="go" ${L>0&&wk>=1?'':'disabled'}>${S.cfg?'Refazer cronograma':'Montar meu cronograma'}</button>${S.cfg?'<button class="btn sec" data-a="nogo">Voltar sem mudar</button>':'<a class="link" href="#treinar">Só quero treinar questões</a>'}</div>
  ${wk<1?'<p class="hint">Reserve pelo menos 1 hora por semana.</p>':''}
  ${S.cfg?'':`<details class="raw" ${INST?'open':''}><summary>Já usa o Guache? Traga o seu progresso</summary>${trazer()}</details>`}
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
  return`<li class="it k-${x.k} ${done?'done':''}"><button class="tick" data-a="tick" data-d="${d}" data-i="${i}" aria-pressed="${!!done}" aria-label="${done?'Desmarcar':'Concluir'} ${esc(a)}"></button><div class="tx"><span class="mt">${m}${x.part?`, sessão ${x.part}`:''}${x.k==='est'?'':' <em>'+KN[x.k]+'</em>'}</span><strong>${x.t?`<button class="tl" data-a="topic" data-t="${x.t}">${esc(a)}</button>`:esc(a)}</strong>${b?`<span class="sb">${esc(b)}</span>`:''}</div><span class="du">${hm(x.u)}</span>${big&&!done?`<button class="btn sm sec" data-a="ini" data-d="${d}" data-i="${i}">${blDe(d,i)?'Continuar':'Começar'}</button>`:''}</li>`}
const blDe=(d,i)=>{const b=ui.bl;return b&&b.d===d&&b.i===i&&b.ver===S.base.ver};
function vHoje(){const c=S.cfg,g=goal(c),t=today(),p=P(),it=dayItems(t),left=Math.max(0,diff(t,c.date)),old=Object.values(S.log).filter(x=>x.iso===t&&x.ver!==S.base.ver);
  const dn=it.filter((_,i)=>S.log[kid(t,i)]).length,hrs=sum(Object.values(S.log).map(x=>x.u))/2;
  const late=p.days.filter(x=>x.iso<t).reduce((n,x)=>n+x.it.filter((_,i)=>!S.log[kid(x.iso,i)]).length,0);
    const nx=p.days.find(x=>x.iso>t&&x.it.length);
  const ix=it.findIndex((_,i)=>!S.log[kid(t,i)]),bl=blAtivo(),dia1=!nRq()&&!Object.keys(S.cfg.lv||{}).length;
  return`<section class="hero slim hj"><div class="wrap"><p class="who">${esc(g.o.c)}, ${esc(g.o.uni)} ${esc(g.o.l)} <a class="tm" href="#trocar">Trocar de meta</a></p><h1>${left?`Faltam ${left} dias`:'Chegou o dia da prova'}</h1>
  <p class="lead">${it.length?(dn===it.length?'Você concluiu tudo de hoje.':`Hoje: ${it.length-dn} ${pl(it.length-dn,'bloco','blocos')}, ${hm(sum(it.filter((_,i)=>!S.log[kid(t,i)]).map(x=>x.u)))}.`):'Hoje é dia livre.'} ${EX[g.o.ex].n} em ${fd(c.date,{day:'numeric',month:'long',year:'numeric'})}${c.date===EX[g.o.ex].data?' (data estimada)':''}.</p>
  ${bl?`<div class="acts"><a class="btn" href="#bloco">Continuar: ${esc(tn(bl.k))}</a></div>`:ix>=0&&!timer?`<div class="acts"><button class="btn" data-a="ini" data-d="${t}" data-i="${ix}">Começar: ${esc(itTxt(it[ix])[0])}</button><button class="link" data-a="mini">Sem pique? Faça só 2 questões</button></div>`:''}</div></section>
  <section class="wrap"><div id="timer">${tHtml()}</div>${aviso()}
  ${wv()<2?`<div class="late nv"><p><strong>As porcentagens agora vão de 2016 a 2027.</strong> Seu cronograma ainda usa as antigas. Atualizar refaz os próximos dias e mantém o que você já concluiu.</p><button class="btn sm" data-a="replan">Atualizar cronograma</button></div>`:late>4?`<div class="late"><p><strong>${late} blocos ficaram para trás.</strong> Redistribua o conteúdo nos dias que restam, sem acumular.</p><button class="btn sm" data-a="replan">Reorganizar a partir de hoje</button></div>`:''}
  ${lemb()}${dia1?'<div class="dia"><p><strong>Comece pelo teste inicial.</strong> Duas questões de cada matéria ajustam o cronograma ao seu nível.</p><button class="btn sm sec" data-a="dgo">Fazer o teste</button></div>':''}<h2>Sessões de hoje</h2>
  ${old.length?`<p class="hint">Antes de reorganizar, você já concluiu hoje: ${old.map(x=>esc(x.t?tn(x.t):KN[x.k])).join(', ')}.</p>`:''}
  ${it.length?`<ul class="list">${it.map((x,i)=>row(t,i,x,1)).join('')}</ul>`:`<div class="empty"><p>${t<S.base.start?`Seu plano começa em ${fd(S.base.start)}.`:t>=c.date?'O cronograma terminou. Boa prova!':'Nada marcado para hoje. Descanso também faz parte do plano.'}</p>${nx?`<p>O próximo estudo é ${DOW[dt(nx.iso).getDay()].toLowerCase()}, ${fd(nx.iso)}.</p>`:''}<button class="link" data-a="mini">Quer estudar mesmo assim? Faça só 2 questões</button></div>`}
  ${dia1?'':'<div class="dia"><p><strong>Treino do dia.</strong> Dez questões misturadas: o que você errou, o assunto de hoje e o que mais pesa na sua prova.</p><button class="btn sm sec" data-a="dia">Fazer o treino</button></div>'}
  <div class="cols hj2"><div><h2>Seu próximo degrau</h2>${degraus()}<p class="lks"><a class="link" href="#meta">Ver a meta completa</a></p></div><div><h2>Sua semana</h2>${semana()}<dl class="st"><div><dt>Horas estudadas</dt><dd>${nf(hrs)}</dd></div><div><dt>Dias seguidos</dt><dd>${streak()}</dd></div><div><dt>Questões feitas</dt><dd>${nf(nRq(),0)}</dd></div></dl><p class="lks"><a class="link" href="#desempenho">Ver o desempenho</a></p></div></div></section>`}
function tHtml(){if(!timer)return'';const s=Math.max(0,Math.round(timer.run?(timer.end-Date.now())/1000:timer.left));return`<div class="timer"><div><strong id="clock">${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}</strong><span>${esc(timer.n)}</span></div><div><button class="btn sm" data-a="tpause">${timer.run?'Pausar':'Continuar'}</button><button class="btn sm sec" data-a="tdone">Concluir</button><button class="link" data-a="tstop">Cancelar</button></div></div>`}
setInterval(()=>{if(!timer||!timer.run)return;const s=Math.round((timer.end-Date.now())/1000),c=$('#clock');if(s<=0){timer.run=false;timer.left=0;const t=$('#timer');if(t)t.innerHTML=tHtml();toast('Tempo concluído. Marque o bloco e faça uma pausa.')}else if(c)c.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')},500);


/* ---------- questões: dados ---------- */
let CC=null,ccErr=false,ccLoad=false;const CI={},QI={};
const CX=['fuvest','unicamp','unesp','enem','ufpr','ufrgs'],CE=CX.slice(0,4);
const TT={C:['Cálculo em situação real','Uma história do dia a dia ou da ciência, e a conta sai dela.'],D:['Cálculo direto','Conta ou álgebra sem história.'],G:['Leitura de gráfico, tabela ou figura','A informação que falta está na imagem.'],N:['Conceito','Saber a definição ou a teoria.'],X:['Experimento ou processo','Entender as etapas e o que muda em cada uma.'],E:['Explicar um caso real','Usar o conceito para dizer por que algo acontece.'],T:['Interpretação de texto','A resposta está no texto.'],R:['Texto e conhecimento','Só ler não basta, é preciso saber o conteúdo.'],I:['Imagem, charge ou obra','Ler a imagem e o contexto dela.'],L:['Recurso de linguagem','Gramática, figura ou efeito de uma escolha do autor.'],O:['Obra obrigatória','Quem leu o livro sai na frente.'],V:['Vocabulário','Sentido de palavra ou expressão.']};
const VB={explique:'dê a causa e a consequência',justifique:'responda e mostre a prova',cite:'só o nome, sem explicar',calcule:'mostre a conta e a unidade',determine:'mostre como chegou ao resultado',identifique:'aponte no texto ou na figura',indique:'resposta curta e direta',aponte:'resposta curta e direta',analise:'relacione duas informações',compare:'fale dos dois lados',descreva:'diga como é, na ordem',conceitue:'defina em uma frase',apresente:'mostre o que foi pedido, sem rodeio',encontre:'mostre como chegou ao resultado'};
/* DI diz quais provas já têm explicação e qual é a versão dos dados; vem sempre da rede */
let DI=null;const VQ=()=>window.claude&&window.claude.use?'':'?v=10.'+(DI?DI.v:0);
async function loadDI(){const le=()=>{try{return JSON.parse(localStorage.getItem('guache-di')||'null')}catch(e){return null}},ok=j=>j&&Number.isFinite(+j.v)&&Array.isArray(j.p)?j:null;
  const f=fetch('ex/i.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{j=ok(j);if(j)try{localStorage.setItem('guache-di',JSON.stringify(j))}catch(e){}return j}).catch(()=>null);
  DI=await Promise.race([f,new Promise(x=>setTimeout(x,2500,null))])||ok(le())||{v:0,p:[]}}
async function loadCC(){if(CC||ccLoad)return;ccLoad=true;if(!DI)await loadDI();try{const r=await fetch('comocai.json'+VQ());if(!r.ok)throw 0;const j=await r.json();
  j.q.forEach(a=>{const k=j.k[a[4]],o={e:CX[a[0]],y:a[1],n:a[2],v:a[3],d:k.split('.')[0],k,ty:a[5],img:a[6],p:a[7]===''?null:a[7],m:a[8]||0,g:a[9]||'',u:a[10],pg:a[11],num:a[12]||a[2],w:a[13],h:a[14]};o.id=[o.e,o.y,o.n+(o.v||'')].join('.');QI[o.id]=o;(CI[o.e+o.d]=CI[o.e+o.d]||[]).push(o)});CC=j;ccErr=false}catch(e){ccErr=true}ccLoad=false;if(view!=='plano')render();void loadAC()}
/* arquivos carregados só quando a tela precisa */
const JF={};
function J(p){const f=JF[p];if(f)return f.d||null;const n=JF[p]={d:null,err:0};fetch(p+VQ()).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{n.d=d}).catch(()=>{n.err=1}).then(()=>{if(view!=='plano')render()});return null}
const jErr=p=>JF[p]&&JF[p].err;
const qs=(ex,d,k)=>{const l=CI[ex+d]||[];return k?l.filter(q=>q.k===k):l};
const cnt=(l,f)=>{const o={};l.forEach(x=>{const k=f(x);o[k]=(o[k]||0)+1});return Object.entries(o).sort((a,b)=>b[1]-a[1])};
const tip=(k,ex)=>{const t=CC&&CC.tips[k];if(!t)return null;const i=CE.indexOf(ex);return{g:t[0],e:i<0?'':t[i+1],c:t[5],h:t[6]}};
const pct=(a,b)=>nf(a/b*100,0)+'%';
const rot=k=>k.includes('.')?`${DISC[k.split('.')[0]].n}, ${tn(k)}`:DISC[k].n;
const qName=q=>q.nv?`${exN(q.e)} ${q.y}${acP(q)[2]?', '+acP(q)[2]:''}, questão ${q.n}${q.v==='b'?' (espanhol)':''}`:`${EX[q.e].n} ${q.y}, ${q.e==='ufrgs'&&q.v?({a:1,b:2,c:3,d:4})[q.v]+'º dia, ':''}questão ${q.num}${q.v==='x'?' (outra versão)':q.v==='e'||(q.e==='ufpr'&&q.v==='b')?' (espanhol)':''}`;
const nCri=k=>{const[d,t]=k.split('.');return(NQC[d]||{})[t]||0};
const criIds=k=>Array.from({length:nCri(k)},(_,i)=>`c-${k.replace('.','-')}-${i+1}`);
const isC=id=>id.startsWith('c-'),cK=id=>{const[,d,t]=id.split('-');return d+'.'+t};
const kOf=id=>isC(id)?cK(id):QI[id]&&QI[id].k;

/* contagem própria por assunto: período inteiro e três últimas provas */
const incY=ex=>INC[ex].y;
function inc(ex,d){const D=(INC[ex].d||{})[d]||{},N=sum(Object.values(D).map(x=>x[0])),R=sum(Object.values(D).map(x=>x[1])),O=N-R;
  return{N,R,items:Object.keys(DISC[d].t).map(id=>{const[n,r]=D[id]||[0,0],o=n-r,p=N?n/N:0,s=R>=8&&O>=8?Math.sqrt(p*(1-p)*(1/R+1/O)):0,z=s?(r/R-o/O)/s:0;return{id,n,r,o,O,p:p*100,pr:R?r/R*100:0,t:z>=1.9&&r>=3?1:z<=-1.9&&o>=5?-1:0}})}}
const mix={};
/* peso no cronograma: metade período inteiro, metade três últimas provas, com um pouco dos levantamentos publicados para não zerar assunto raro */
function pesos(ex,d){const k=ex+d;if(mix[k])return mix[k];const a=inc(ex,d),pub=topics(ex,d).items,P={},s=sum(pub.map(i=>i.p))||1,K=6;pub.forEach(i=>P[i.id]=i.p/s);
  if(!a.N)return mix[k]=pub.map(i=>({id:i.id,p:i.p}));
  return mix[k]=a.items.map(i=>({id:i.id,p:50*(i.n+K*(P[i.id]||0))/(a.N+K)+50*(i.r+K*(P[i.id]||0))/(a.R+K)})).filter(i=>i.p>.05).sort((x,y)=>y.p-x.p)}

/* ---------- matérias: o que cai e como cai ---------- */
const nz=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const exChips=(ex,a)=>`<div class="chips exs" role="group" aria-label="Vestibular">${CX.map(x=>`<button data-a="${a}" data-v="${x}" aria-pressed="${x===ex}">${EX[x].n}</button>`).join('')}</div>`;
const mEx=()=>ui.cx||(S.cfg?getOp(S.cfg).ex:'fuvest');
function vMat(){const ex=mEx(),ds=Object.keys(DISC).filter(d=>INC[ex].d[d]);if(!ds.includes(ui.cd))ui.cd=ds.includes('mat')?'mat':ds[0];
  return`<section class="hero slim"><div class="wrap"><h1>O que cai em cada matéria</h1><p class="lead">Contagem de ${nf(NQR,0)} questões reais, de 2016 a 2027. Toque em um assunto para ver como cobram e treinar.</p>
  ${exChips(ex,'cx')}<div class="bar"><input id="busca" type="search" placeholder="Buscar um assunto, como função ou genética" aria-label="Buscar assunto" value="${esc(ui.q)}"></div></div></section>
  <section class="wrap"><div id="alist">${mList(ex)}</div></section>`}
function mList(ex){const term=nz(ui.q.trim()),ds=Object.keys(DISC).filter(d=>INC[ex].d[d]),rec=ui.rec?1:0;
  if(term){const l=ds.flatMap(d=>inc(ex,d).items.filter(i=>{const T=DISC[d].t[i.id];return nz(T[0]+' '+T[1]+' '+DISC[d].n).includes(term)}).map(i=>({...i,d}))).sort((a,b)=>b.n-a.n);
    return`<h2>${l.length} ${pl(l.length,'assunto','assuntos')} com "${esc(ui.q.trim())}"</h2>${l.length?`<ul class="tops">${l.map(i=>mRow(ex,i.d,i,0,1)).join('')}</ul>`:'<div class="empty"><p>Nenhum assunto com esse nome. Tente uma palavra mais curta.</p></div>'}`}
  const d=ui.cd,a=inc(ex,d),ys=incY(ex),l=a.items.filter(i=>i.n).sort((x,y)=>rec?y.r-x.r||y.n-x.n:y.n-x.n),no=a.items.filter(i=>!i.n),u3=ys.slice(-3);
  return`<div class="tabs scroll" role="group" aria-label="Matéria">${ds.map(x=>`<button data-a="cd" data-v="${x}" aria-pressed="${x===d}">${DISC[x].n}</button>`).join('')}</div>
  <div class="mtop"><div><h2>${DISC[d].n} na ${EX[ex].n}</h2><p class="prof">${esc(CC&&CC.prof[ex+'.'+d]||'')}</p></div><div class="acts"><button class="btn" data-a="tr" data-d="${d}" data-e="${ex}">Treinar ${DISC[d].n}</button></div></div>
  <div class="lh"><p>${rec?`${a.R} questões das três últimas provas (${u3.join(', ')})`:`${a.N} questões de ${ys.length} edições, de ${ys[0]} a ${ys[ys.length-1]}`}</p>${seg('rec',[['','Todo o período'],['1','Últimas 3 provas']],rec?'1':'')}</div>
  <ul class="tops">${l.map(i=>mRow(ex,d,i,rec)).join('')}</ul>
  ${no.length?`<p class="hint">Não apareceram como assunto central: ${no.map(i=>esc(DISC[d].t[i.id][0])).join(', ')}.</p>`:''}
  <p class="hint"><strong>Subiu</strong> e <strong>caiu</strong> comparam as três últimas provas com as anteriores e só aparecem quando a diferença é grande para o número de questões. Classificação nossa, não oficial.${ex==='ufpr'||ex==='ufrgs'?' <strong>Atenção:</strong> nem todas as edições deste vestibular estão completas aqui. Veja a tabela no fim da página.':''}</p>
  <h2>Mais sobre esta prova</h2>${CC?mMore(ex,d):`<p class="miss">${ccErr?'A lista de questões não carregou. <button class="tl" data-a="ccl">Tentar de novo</button>':'Carregando a lista de questões.'}</p>`}`}
function mRow(ex,d,i,rec,term){const k=d+'.'+i.id,s=(S.top[k]||{}).s||0,op=ui.open===k,a=inc(ex,d),mx=Math.max(...a.items.map(x=>rec?x.pr:x.p),1),p=rec?i.pr:i.p;
  return`<li class="${op?'op':''}" id="t-${d}-${i.id}"><button class="hd" data-a="open" data-t="${k}" aria-expanded="${op}"><span class="nm">${esc(tn(k))}${term?` <em>${DISC[d].n}</em>`:''}${s?` <em class="s${s}">${s===2?'Domino':'Estudando'}</em>`:''}${i.t?` <em class="${i.t>0?'up':'dw'}">${i.t>0?'▲ subiu':'▼ caiu'}</em>`:''}</span><i><b style="width:${p/mx*100}%"></b></i><strong>${nf(p,p<1&&p>0?1:0)}%</strong><span class="bd">${rec?i.r:i.n} ${pl(rec?i.r:i.n,'questão','questões')}</span></button>${op?mOpen(k,ex,i):''}</li>`}
const dl4=(t,ex)=>`<dl class="how"><div><dt>Como cobram</dt><dd>${esc(t.g)}</dd></div>${t.e?`<div><dt>Exemplos ${ex==='enem'?'no Enem':'na '+EX[ex].n}, de 2021 a 2025</dt><dd>${esc(t.e)}</dd></div>`:''}<div class="cu"><dt>Cuidado</dt><dd>${esc(t.c)}</dd></div><div><dt>Estude assim</dt><dd>${esc(t.h)}</dd></div></dl>`;
function mOpen(k,ex,i){const[d,id]=k.split('.'),st=S.top[k]||{},ss=subs(k),t=tip(k,ex),m=qs(ex,d,k),ys=incY(ex),ty=cnt(m.filter(q=>TT[q.ty]),q=>q.ty),nt=sum(ty.map(x=>x[1])),ps=m.filter(q=>q.p!=null),dn=m.filter(q=>S.rq[q.id]),ok=dn.filter(q=>S.rq[q.id].r).length,al=CC?CX.reduce((n,x)=>n+qs(x,d,k).filter(q=>q.m).length,0)+Object.values(QI).filter(q=>q.nv&&q.k===k).length:0,rs=resumo(k);
  const p=S.cfg?P():null,when=p?p.days.find(x=>x.iso>=today()&&x.it.some((y,n)=>y.t===k&&!S.log[kid(x.iso,n)])):null,cmp=CX.map(x=>[x,inc(x,d)]).filter(x=>x[1].N>=8).map(([x,a])=>[x,a.items.find(y=>y.id===id).p]),mx=Math.max(1,...cmp.map(x=>x[1]));
  return`<div class="bdy"><div class="full go1"><button class="btn" data-a="tr" data-t="${k}">Treinar este assunto</button><span>${CC?`${al} ${pl(al,'questão real','questões reais')} de todos os vestibulares`:''}${nCri(k)?` e ${nCri(k)} criadas com resolução`:''}</span></div>
  ${rs?`<div class="full rs"><h3>Resumo</h3><p>${esc(rs[0])}</p><button class="btn sm sec" data-a="fcgo" data-v="${k}">Revisar com ${rs[1].length} cartões</button></div>`:''}
  ${t?`<div class="full">${dl4(t,ex)}</div>`:''}
  <div class="full"><h3>Quando caiu <em>questões por edição</em></h3><div class="yb">${ys.map(y=>{const z=m.filter(q=>q.y===y).length;return`<span><b class="${z?'f':''}" aria-label="${y}: ${z}">${z||''}</b>${String(y).slice(2)}</span>`}).join('')}</div>
  <p>${ty.length&&nt>=4?`O jeito mais comum é ${ty.slice(0,2).map(([x,c])=>`${TT[x][0].toLowerCase()} (${c} de ${nt})`).join(' e ')}. `:''}${i.O>=8?`Nas três últimas provas, ${i.r} de ${inc(ex,d).R} questões da matéria. Antes, ${i.o} de ${i.O}. `:''}${ps.length?`Média de acerto no Enem: ${nf(sum(ps.map(q=>q.p))/ps.length,0)}%.`:''}</p></div>
  <div><h3>O que estudar</h3><ul class="ck">${ss.map((s,n)=>`<li><label><input type="checkbox" data-sub="${n}" data-t="${k}" id="ck-${d}-${id}-${n}" ${(st.sub||[]).includes(n)?'checked':''}> ${esc(s)}</label></li>`).join('')}</ul></div>
  <div><h3>Meu nível</h3><div class="seg" role="group" aria-label="Meu nível">${[[0,'Não vi'],[1,'Estudando'],[2,'Domino']].map(([v,l])=>`<button data-a="st" data-t="${k}" data-v="${v}" aria-pressed="${(st.s||0)===v}">${l}</button>`).join('')}</div>
  ${p?`<p>${when?`No seu cronograma: ${fd(when.iso)}.`:p.out.includes(k)?'Não coube no seu cronograma.':''}</p>`:''}
  ${cmp.length>1?`<h3>Peso em cada vestibular</h3><ul class="cmp">${cmp.map(([x,f])=>`<li><span>${EX[x].n}</span><i><b style="width:${f/mx*100}%"></b></i><strong>${nf(f,f<1&&f>0?1:0)}%</strong></li>`).join('')}</ul>`:''}</div>
  ${m.length?`<div class="full"><button class="link" data-a="ql" aria-expanded="${!!ui.ql}">${ui.ql?'Esconder a lista de questões':`Ver as ${m.length} questões da ${EX[ex].n}, uma a uma`}</button>${dn.length?`<span class="hint"> Você acertou ${ok} de ${dn.length}.</span>`:''}${ui.ql?mQs(ex,k,m):''}</div>`:''}
  ${smp?`<div class="full"><button class="btn sm sec" data-a="quiz" data-t="${k}" ${ui.quiz&&ui.quiz.load?'disabled':''}>${ui.quiz&&ui.quiz.load&&ui.quiz.k===k?'Criando questões…':'Pedir mais 4 questões à IA'}</button></div>`:''}${ui.quiz&&ui.quiz.k===k&&(ui.quiz.q||ui.quiz.err)?quizH():''}</div>`}
function mQs(ex,k,m){const ab=J(`ab/${ex}.json`),L=ui.cAll?m:m.slice(0,8);
  return`<ul class="qr">${L.map(q=>{const r=S.rq[q.id],o=ab&&ab[q.id.slice(ex.length+1)];return`<li><div><strong>${qName(q)}</strong><span>${[TT[q.ty]&&TT[q.ty][0],q.p!=null&&q.p+'% acertaram',r&&(r.r?'você acertou':'você errou')].filter(Boolean).join(', ')}</span>${o?`<q>${esc(o)}</q>`:''}</div>${q.m?`<button class="btn sm sec" data-a="one" data-v="${q.id}">${r?'Refazer':'Resolver'}</button>`:`<div class="seg" role="group" aria-label="Resultado em ${qName(q)}"><button data-a="rq" data-v="${q.id}" data-r="1" aria-pressed="${!!(r&&r.r)}">Acertei</button><button data-a="rq" data-v="${q.id}" data-r="0" aria-pressed="${!!(r&&!r.r)}">Errei</button></div>`}</li>`}).join('')}</ul>
  ${m.length>8?`<button class="link" data-a="cAll">${ui.cAll?'Mostrar menos':`Mostrar as ${m.length}`}</button>`:''}${m.some(q=>!q.m)?'<p class="hint">Onde aparece Acertei e Errei, não achamos o gabarito ou a prova. Resolva por fora e marque o resultado.</p>':''}`}
function mMore(ex,d){const l=qs(ex,d),lt=l.filter(q=>TT[q.ty]),n=lt.length,ty=cnt(lt,q=>q.ty),pub=topics(ex,d),e=EX[ex],has=s=>pub.items.some(i=>i.s===s);
  return`<details class="raw"><summary>Que tipo de exercício aparece</summary>${n?`<ul class="ty">${ty.map(([t,c])=>`<li><div><span>${TT[t][0]}</span><strong>${pct(c,n)}</strong></div><i><b style="width:${c/n*100}%"></b></i><p>${TT[t][1]}</p></li>`).join('')}</ul><h3>Comparar os vestibulares</h3>${ccCmp(d)}`:'<p>Sem dados suficientes.</p>'}</details>
  ${ex==='fuvest'||ex==='unicamp'?`<details class="raw"><summary>Como é na 2ª fase</summary>${ccF2(ex,d)}</details>`:''}
  <details class="raw"><summary>Porcentagens publicadas por outras fontes</summary><p>Nossa contagem e a de outros levantamentos usam nomes e critérios diferentes. Compare para ter uma segunda opinião.</p><div class="tb"><table><thead><tr><th>Assunto</th><th>% da matéria</th><th>Origem</th></tr></thead><tbody>${pub.items.filter(i=>i.s!=='n').map(i=>`<tr><td>${esc(DISC[d].t[i.id][0])}</td><td>${i.s==='e'?'≈ ':''}${nf(i.p)}%</td><td>${badge[i.s][0]}</td></tr>`).join('')}</tbody></table></div><p class="hint">Publicado: ${e.yRec}, ${src(e.srcRec)}.${has('e')||has('o')?` Estimado: restante dividido na proporção do levantamento de ${e.yOld}, ${src(e.srcOld)}.`:''}</p></details>
  ${ccCov()}`}
function ccCmp(d){const f=x=>qs(x,d).filter(q=>TT[q.ty]),a=CX.filter(x=>f(x).length>=8),t=cnt(a.flatMap(f),q=>q.ty);return`<div class="tb"><table><thead><tr><th>Tipo</th>${a.map(x=>`<th>${EX[x].n}</th>`).join('')}</tr></thead><tbody>${t.map(([k])=>`<tr><td>${TT[k][0]}</td>${a.map(x=>{const l=f(x),c=l.filter(q=>q.ty===k).length;return`<td>${c?pct(c,l.length):'0'}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>`}
const f2n=r=>{const[a,n,s]=r[2],m=/humanas/.test(s)?', Humanas':/exatas/.test(s)?', Exatas':/biologicas/.test(s)?', Biológicas':'';return`${r[1]}, ${a}º dia${r[0]==='fuvest'&&a===2?`, prova de ${({geografia:'Geografia',matematica:'Matemática',historia:'História',quimica:'Química',fisica:'Física',biologia:'Biologia'})[s]||''}`:m}, q. ${n}`};
function ccF2(ex,d){const l=CC.f2.filter(r=>r[0]===ex&&r[3]===d);if(!l.length)return'<p>Nenhuma questão desta matéria nas edições de 2022 a 2025 que lemos.</p>';
  const ks=cnt(l,r=>d+'.'+r[4]),vs=cnt(l.flatMap(r=>[...new Set(r[5].flat())]),v=>v).filter(v=>VB[v[0]]).slice(0,5);
  return`<p>${l.length} questões discursivas, de 2022 a 2025. As outras edições da 2ª fase ainda não entraram.</p><div class="cols"><div><h3>O que o enunciado manda fazer</h3>${vs.length?`<ul class="vb">${vs.map(([v,c])=>`<li><strong>${v[0].toUpperCase()+v.slice(1)}</strong><span>${VB[v]}</span><em>${c} de ${l.length}</em></li>`).join('')}</ul>`:'<p>As perguntas vêm sem um verbo de comando que se repita.</p>'}</div><div><h3>Assuntos mais cobrados</h3><ul class="vb two2">${ks.slice(0,6).map(([k,c])=>`<li><strong>${esc(tn(k))}</strong><em>${c} ${pl(c,'questão','questões')}</em></li>`).join('')}</ul></div></div>`}
function ccCov(){const all=Object.values(QI).filter(q=>!q.nv),Y=Array.from({length:12},(_,i)=>2016+i);return`<details class="raw cov"><summary>O que foi analisado, o que falta e como fizemos</summary><p>Quantas questões da 1ª fase entraram, por edição. No Enem o ano é o da aplicação. Nos outros, o do vestibular.</p><div class="tb"><table class="yt"><thead><tr><th>Prova</th>${Y.map(y=>`<th>${y}</th>`).join('')}<th>Total</th><th>Dá para treinar</th></tr></thead><tbody>
  ${CX.map(x=>{const l=all.filter(q=>q.e===x);return`<tr><td>${EX[x].n}</td>${Y.map(y=>`<td>${l.filter(q=>q.y===y).length||'0'}</td>`).join('')}<td><strong>${nf(l.length,0)}</strong></td><td>${nf(l.filter(q=>q.m).length,0)}</td></tr>`}).join('')}</tbody></table></div>
  <p><strong>De onde vem o gabarito:</strong> da própria banca nos vestibulares que o publicam. Mackenzie, FGV-SP, PUC-SP, Fatec, Unifesp, Einstein, Santa Casa, Famerp, FMABC, Famema, Insper, UFABC, UFSCar e outras faculdades de São Paulo, além do ITA de 2007 a 2018 e de 2027 e da Unesp de 2006 a 2015, usam o gabarito do <a href="https://www.curso-objetivo.br/vestibular/resolucao-comentada/" target="_blank" rel="noopener">Curso Objetivo</a>, que não é oficial. Nessas, há um link para a resolução depois que você responde.</p>
  <p><strong>O que falta:</strong> não encontramos gabarito que desse para ler da UEL, da PUC-RS, da maior parte da Uerj e da UFRGS, e da UFSC antes de 2024. Em cada edição pode faltar uma ou outra questão.</p>
  <p><strong>Matéria e assunto:</strong> nas edições antigas e nos vestibulares fora da análise, a classificação é automática e pode errar. O assunto só aparece quando a confiança é boa, e essas questões não entram nas porcentagens de Matérias.</p>
  <p>Outras provas e gabaritos oficiais foram reunidos em <a href="https://huggingface.co/datasets/bsvaz/banco-de-questoes" target="_blank" rel="noopener">banco-de-questoes</a>.</p></details>`}
function goCC(k,ex){if(ex&&EX[ex])ui.cx=ex;ui.q='';ui.cd=k.split('.')[0];ui.open=k;ui.ql=0;ui.cAll=0;const x=mEx();if(!(INC[x].d[ui.cd]||{})[k.split('.')[1]]){const o=[...(S.cfg?[getOp(S.cfg).ex,...(S.cfg.also||[])]:[]),...CX].find(y=>(INC[y].d[ui.cd]||{})[k.split('.')[1]]);if(o)ui.cx=o}
  const go=()=>{const n=document.getElementById('t-'+k.replace('.','-'));if(n)n.scrollIntoView({block:'start'})};if(location.hash==='#materias')render();else location.hash='materias';setTimeout(go,80)}
/* guarda o resultado de uma questão; o erro entra na revisão e só sai depois de quatro acertos */
function erro(x,ok){const st=ok?(x.st||0)+1:0;x.st=st;if(st>=4){x.ok=true;return'Quatro acertos seguidos. Erro resolvido.'}const n=[1,3,7,21][st];x.nx=add(today(),n);return`Volta em ${n} ${pl(n,'dia','dias')}.`}
const rName=id=>isC(id)?`Questão criada, ${tn(cK(id))}`:QI[id]?`${qName(QI[id])}: ${tn(QI[id].k)}`:'';
function gravar(id,r){const k=kOf(id);if(!k)return'';const o=S.errs.find(e=>e.rq===id&&!e.ok);S.rq[id]={r:r?1:0,iso:today()};let t='';if(o)t=erro(o,r);else if(!r){S.errs.push({id:nid(),d:k.split('.')[0],t:rName(id),...(k.includes('.')?{k}:{}),rq:id});t='Guardada em Revisão. Volta amanhã.'}if(k.includes('.')&&!(S.top[k]||{}).s)setTop(k,1);save();return t}
function markQ(id,r){const was=S.rq[id];if(was&&!!was.r===!!r){delete S.rq[id];S.errs=S.errs.filter(e=>!(e.rq===id&&!e.ok));save();return}S.errs=S.errs.filter(e=>!(e.rq===id&&!e.ok));const t=gravar(id,r);toast(r?'Acerto anotado.':t)}

/* ---------- treinar ---------- */
const F0=()=>({src:'',ex:'',y:'',d:'',k:'',st:'novas',so:0,t:''});
const hs=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);return(h^h>>>13)>>>0};
const noSite=id=>isC(id)||QI[id].m<3;
const okSt=(id,st)=>{const r=S.rq[id];return st==='guardadas'?!!S.sv[id]:st==='novas'?!r:st==='erradas'?!!r&&!r.r:true};
function pool(f){const o=[];if(f.src!=='real'&&!f.y&&(!f.ex||EX[f.ex]))Object.keys(NQC).forEach(d=>{if(f.d&&f.d!==d)return;Object.keys(NQC[d]).forEach(t=>{const k=d+'.'+t;if(!f.k||f.k===k)criIds(k).forEach(i=>o.push(i))})});
  if(f.src!=='cri')for(const id in QI){const q=QI[id];if(q.m&&(!f.ex||q.e===f.ex)&&(!f.y||q.y===+f.y)&&(!f.d||q.d===f.d)&&(!f.k||q.k===f.k)&&(!f.so||q.m<3))o.push(id)}return o}
/* ordem: primeiro as que aparecem inteiras aqui, misturando reais e criadas */
function fila(){const f=ui.tf=ui.tf||{...F0(),ex:S.cfg?getOp(S.cfg).ex:''};if(ui.tq&&ui.tq.bl)ui.tq=null;if(ui.tq&&ui.tq.fixo)return ui.tq;const ach=f.t?achar(f.t,f.d):1,key=JSON.stringify(f)+!!CC+!!AC+!!ach;if(ui.tq&&ui.tq.key===key)return ui.tq;const s=ui.sd=ui.sd||today()+Math.random(),old=ui.tq;
  const w=f.t?nz(f.t).match(/[a-z0-9]{3,}/g)||[]:[],H={},ids=ach?pool(f).filter(i=>okSt(i,f.st)&&(!f.t||(isC(i)?w.length&&w.every(x=>nz(tn(cK(i))+' '+subs(cK(i)).join(' ')).includes(x)):ach.has(i)))):[];ids.forEach(i=>H[i]=hs(i+s)+(noSite(i)?0:5e9));ids.sort((a,b)=>H[a]-H[b]);
  const q=ui.tq={key,ids,i:0,a:null,load:!ach},c=old&&!old.fixo&&!old.load&&old.f===JSON.stringify(f)&&old.ids[old.i]; // o acervo chegou depois: a questão que está na tela continua nela
  q.f=JSON.stringify(f);if(c){q.ids=[c,...ids.filter(x=>x!==c)];q.a=old.a;q.ok=old.ok;q.t=old.t}return q}
function treinar(o,ids,nome){ui.som=0;ui.rk={};ui.lst=0;ui.tf={...F0(),...o};ui.tq=ids?{key:'',ids,i:0,a:null,fixo:1,nome}:null;ui.ses=ui.ses||{n:0,r:0};if(location.hash==='#treinar')render();else location.hash='treinar';scrollTo(0,0)}
const opt=(v,l,s)=>`<option value="${v}" ${String(s)===String(v)?'selected':''}>${esc(l)}</option>`;
const fxd=q=>q.fixo;
let kcC=null;
function kConta(f){const y=f.ex+'|'+f.y+!!CC+!!AC;if(kcC&&kcC.y===y)return kcC;const o={y,d:{},k:{}};for(const id in QI){const q=QI[id];if(!q.m||(f.ex&&q.e!==f.ex)||(f.y&&q.y!==+f.y))continue;o.d[q.d]=(o.d[q.d]||0)+1;o.k[q.k]=(o.k[q.k]||0)+1}if(!f.y&&(!f.ex||EX[f.ex]))Object.keys(NQC).forEach(d=>Object.keys(NQC[d]).forEach(t=>{const c=nCri(d+'.'+t);o.d[d]=(o.d[d]||0)+c;o.k[d+'.'+t]=(o.k[d+'.'+t]||0)+c}));return kcC=o}
function vTre(){const q=fila(),f=ui.tf,kc=kConta(f),ys=anosDe(f.ex),lst=!fxd(q)&&(ui.lst!=null?ui.lst:!!f.t),id=lst?null:q.ids[q.i],nT=q.ids.length,fx=q.fixo,inS=q.ids.filter(noSite).length,ses=ui.ses||{n:0,r:0};
  return`<section class="hero slim"><div class="wrap"><h1>${fx&&q.nome?esc(q.nome):'Treinar'}</h1>${fx?`<p class="lead">Questão ${Math.min(q.i+1,nT)} de ${nT}. <button class="tl" data-a="tlimpa">Escolher outras questões</button></p>`:`${S.cfg?`<div class="tdia"><p><strong>Treino do dia</strong> Dez questões que seguem o seu plano e a sua prova.</p><button class="btn" data-a="dia">Fazer o treino do dia</button></div><p class="ou">Ou escolha o que treinar</p>`:''}<div class="flt f3"><div><label for="f_ex">Vestibular</label><select id="f_ex" data-f="ex">${exOpts(f.ex)}</select></div>
  <div><label for="f_d">Matéria</label><select id="f_d" data-f="d">${opt('','Todas',f.d)}${Object.keys(DISC).map(d=>opt(d,`${DISC[d].n} (${nf(kc.d[d]||0,0)})`,f.d)).join('')}</select></div>
  <div><label for="f_k">Assunto</label><select id="f_k" data-f="k" ${f.d?'':'disabled'}>${opt('',f.d?'Todos':'Escolha a matéria',f.k)}${f.d?Object.keys(DISC[f.d].t).map(t=>opt(f.d+'.'+t,`${DISC[f.d].t[t][0]} (${kc.k[f.d+'.'+t]||0})`,f.k)).join(''):''}</select></div></div>
  <details class="mf" ${ui.mf?'open':''}><summary data-a="mf">Buscar por palavra e mais filtros${f.src||f.st!=='novas'||f.so||f.y||f.t?' (em uso)':''}</summary><form id="fbq" class="bsq" role="search"><label for="f_t">Palavra no enunciado</label><div><input id="f_t" type="search" maxlength="60" value="${esc(ui.bq??f.t)}" placeholder="mitocôndria, Canudos, logaritmo"><button class="btn sm sec">Buscar</button></div></form><div class="flt f3"><div><label for="f_y">Ano</label><select id="f_y" data-f="y">${opt('','Todos',f.y)}${ys.map(y=>opt(y,y,f.y)).join('')}</select></div><div><label for="f_src">Origem</label><select id="f_src" data-f="src">${opt('','Reais e criadas',f.src)}${opt('real','Só reais, de vestibular',f.src)}${opt('cri','Só criadas, com resolução',f.src)}</select></div><div><label for="f_st">Situação</label><select id="f_st" data-f="st">${opt('novas','Ainda não fiz',f.st)}${opt('erradas','Que errei',f.st)}${opt('guardadas','Que guardei',f.st)}${opt('todas','Todas',f.st)}</select></div></div><label class="chk"><input type="checkbox" id="f_so" data-f="so" ${f.so?'checked':''}> Só as que aparecem inteiras aqui</label></details><p class="lks"><a class="link" href="#acervo">Ver a lista de vestibulares</a></p>`}</div></section>
  <section class="wrap trn">${!CC&&!ccErr?'<p class="miss">Carregando as questões reais.</p>':ccErr?'<p class="miss">As questões reais não carregaram, então só as criadas aparecem. <button class="tl" data-a="ccl">Tentar de novo</button></p>':''}
  ${acErr?'<p class="miss">Os outros vestibulares não carregaram. <button class="tl" data-a="acl">Tentar de novo</button></p>':''}${q.load?'<p class="miss">Procurando nos enunciados.</p>':''}
  ${fx?'':`<div class="lcab"><p class="cn"><strong>${nf(nT,0)}</strong> ${pl(nT,'questão','questões')}${nT>inS?`, sendo ${nf(nT-inS,0)} que abrem na prova original`:''}${ses.n?`. Hoje você acertou ${ses.r} de ${ses.n}`:''}.${f.t?` Com "${esc(f.t)}" no texto. <button class="tl" data-a="tlb">Limpar a busca</button>`:''}</p>${seg('vis',[[0,'Uma por vez'],[1,'Lista']],lst?1:0)}</div>${alargar(f,nT)}`}
  ${lst&&nT?lista(q):id?qCard(id,q):q.load?'':fx&&nT?placar(q):`<div class="empty"><p>${f.st==='erradas'?'Nenhuma questão errada com estes filtros.':f.st==='guardadas'?'Nenhuma questão guardada com estes filtros. Toque em Guardar em qualquer questão para montar a sua lista.':q.ids.length?'Você chegou ao fim destas questões.':'Nenhuma questão nova com estes filtros.'} Mude o assunto, o ano ou a situação.</p><button class="btn sm" data-a="tzera">Limpar filtros</button></div>`}${!fx&&CC&&!f.t&&inS>=5?`<p class="hint exl">Com estes filtros: <button class="tl" data-a="dsnv">desafiar alguém com 10 questões</button>${WEB?' ou <button class="tl" data-a="imnv">imprimir uma lista</button>':''}.</p>`:''}</section>`}
const ESP={'ufrgs.2025':'O gabarito desta edição é extraoficial, feito por cursinho.','fuvest.2027':'Gabarito reproduzido por cursinho.','unicamp.2027':'Gabarito reproduzido por cursinho.','unesp.2026':'Gabarito reproduzido por site de terceiros.','unesp.2027':'Gabarito reproduzido por cursinho.','enem.2026':'Numeração do caderno amarelo, com gabarito reproduzido pelo site No Gabarito.','ufpr.2027':'Prova na versão provisória, com gabarito reproduzido por terceiros.','ufrgs.2026':'Prova e gabarito reproduzidos por site de terceiros.','ufrgs.2027':'Prova e gabarito reproduzidos por site de terceiros.'};
/* conteúdo de uma questão: null enquanto carrega, {err} se falhou */
function cont(id){if(isC(id)){const p=`c/${id.split('-')[1]}.json`,j=J(p);return j?{cri:j[id]}:jErr(p)?{err:p}:null}
  const q=QI[id];if(q.m===1){const p=`t/${q.d}.json`,j=J(p);return j?{txt:j[id]}:jErr(p)?{err:p}:null}
  if(q.m===2){if(WEB)return{img:`q/${id}.webp`};const i=J('qp/i.json');if(!i)return jErr('qp/i.json')?{err:'qp/i.json'}:null;const p=`qp/${i[id]}.json`,j=J(p);return j?{img:'data:image/webp;base64,'+j[id]}:jErr(p)?{err:p}:null}
  if(q.m===3){const j=J('t/unesp.json');return j?{alt:j[id]}:jErr('t/unesp.json')?{err:'t/unesp.json'}:null}return{fora:1}}
const LT='ABCDE',nAlt=q=>q.fm===1||q.e==='unicamp'?4:5;
const letras=(id,n,a,g)=>`<div class="lts" role="group" aria-label="Sua resposta">${Array.from({length:n},(_,j)=>`<button data-a="resp" data-v="${id}" data-j="${j}" ${a!=null?'disabled':''} class="${a!=null&&g===j?'ok':a===j?'no':''}" aria-label="Alternativa ${LT[j]}${a!=null&&g===j?', correta':a===j?', sua resposta':''}">${LT[j]}</button>`).join('')}</div>`;
const alts=(id,o,a,g,raw)=>`<div class="als">${o.map((x,j)=>`<button data-a="resp" data-v="${id}" data-j="${j}" ${a!=null?'disabled':''} class="${a!=null&&g===j?'ok':a===j?'no':''}"><b>${LT[j]}</b><span>${x}</span>${a!=null&&g===j?'<em>correta</em>':a===j?'<em>sua resposta</em>':''}</button>`).join('')}</div>`;
const gIdx=(id,c)=>isC(id)?c.cri[4]:gDe(QI[id]);
function corpo(id,a,mudo){const c=cont(id),q=QI[id];if(!c)return'<p class="miss">Carregando a questão.</p>';if(c.err)return`<p class="miss">Esta questão não carregou. Confira a conexão. <button class="tl" data-a="jre" data-v="${c.err}">Tentar de novo</button></p>`;
  if(c.cri)return`<p class="en">${c.cri[2]}</p>${alts(id,c.cri[3],a,mudo?-1:c.cri[4])}`;
  if(c.txt)return`<div class="en">${c.txt[0]}</div>${alts(id,c.txt[1],a,mudo?-1:LT.indexOf(q.g))}${q.e==='unesp'?'<p class="hint">A base usada traz quatro das cinco alternativas da Unesp. A letra pode ser diferente da prova oficial.</p>':''}`;
  if(c.img)return`<button class="qi" data-a="zoom" aria-label="Aumentar a imagem da questão"><img src="${c.img}" width="${q.w}" height="${q.h}" alt="Enunciado e alternativas da ${qName(q)}, em imagem" loading="lazy"></button>${resposta(id,a,mudo?-1:gDe(q))}`;
  const u=uDe(q),ab=q.nv?null:J(`ab/${q.e}.json`),o=ab&&ab[id.slice(q.e.length+1)],spo=(q.e==='ufpr'&&q.y!==2027)||(q.e==='unicamp'&&q.y===2026);
  return`<div class="fora"><p><strong>Leia a questão ${nImp(q)} na prova original e responda aqui.</strong> ${q.nv?'Ela usa material de outros autores, depende de um texto comum ou não ficou legível no recorte.':'Ela usa texto ou imagem de outros autores, por isso não copiamos.'}</p>${o?`<p>Começa assim: <q>${esc(o)}</q></p>`:''}<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">Abrir a prova${q.pg?` na página ${q.pg}`:''}</a>${spo||(q.nv&&acP(q)[5]&1)?'<p class="hint">Atenção: este arquivo mostra a resposta certa marcada. Tente resolver antes de olhar.</p>':''}</div>
  ${c.alt?(a==null?`<button class="btn sec" data-a="resp" data-v="${id}" data-j="9">Já resolvi, mostrar a resposta</button>`:`<p class="gab"><span>Alternativa correta:</span> ${c.alt}</p>`):resposta(id,a,mudo?-1:gDe(q))}`}
const selo=id=>{if(isC(id)){const c=cont(id);return`<span class="sl cri">Criada para treino</span>${c&&c.cri?` No estilo ${({E:'do Enem',F:'da Fuvest',U:'da Unicamp',V:'da Unesp',P:'da UFPR',R:'da UFRGS'})[c.cri[1]]}`:''}`}return`<span class="sl">Questão real</span> ${qName(QI[id])}`};
const tpo=s=>s<60?`${s} s`:`${Math.floor(s/60)} min${s%60?' '+s%60+' s':''}`;
function qCard(id,q){if(ui.ti!==id){ui.ti=id;ui.t1=Date.now();ui.dt=0;ui.na=0}if(q.a!=null&&!ui.dt)ui.dt=Math.max(1,Math.round((Date.now()-ui.t1)/1000));const a=q.a,rs=!isC(id)&&q.a!=null&&resUrl(QI[id]),k=kOf(id),c=cont(id),dn=a!=null,s3=!isC(id)&&QI[id].m===3,g=dn&&c&&!s3?gIdx(id,c):null,ok=s3?q.ok:dn&&a===g,fim=q.i+1>=q.ids.length;
  return`<article class="qc" id="qc"><p class="qh">${selo(id)}<span>${esc(rot(k))}</span></p>${corpo(id,a)}
  ${s3&&dn&&q.ok==null?`<div class="acts"><button class="btn" data-a="auto" data-v="${id}" data-r="1">Acertei</button><button class="btn sec" data-a="auto" data-v="${id}" data-r="0">Errei</button></div>`:''}
  ${dn&&(!s3||q.ok!=null)?`<div class="fb ${ok?'ok':'no'}" role="status"><strong>${ok?'Certo.':s3?'Anotado.':`Errado. A resposta é ${rTx(id,g)}.`}</strong> ${q.t?esc(q.t):''}${exHtml(id,ok||s3?null:a)}${!isC(id)&&QI[id].p!=null?`<p>No Enem, ${QI[id].p}% dos candidatos acertaram.</p>`:''}${!isC(id)&&ESP[QI[id].e+'.'+QI[id].y]?`<p class="hint">${ESP[QI[id].e+'.'+QI[id].y]}</p>`:''}<p class="hint">${ui.dt<3600?`Você levou ${tpo(ui.dt)}. `:''}${rs?`<a href="${esc(rs)}" target="_blank" rel="noopener">Ver a resolução do Curso Objetivo</a>. `:''}${!isC(id)&&QI[id].ob?'O gabarito é o do Curso Objetivo, não oficial.':''}</p></div>`:''}
  <div class="acts">${dn&&(!s3||q.ok!=null)?`<button class="btn" data-a="prox">${fim?q.bl?'Ver a correção':'Terminar':'Próxima questão'}</button>${k.includes('.')&&!q.bl?`<button class="link" data-a="ccgo" data-t="${k}">Ver como esse assunto cai</button>`:''}`:dn?'':`<button class="link" data-a="prox">Pular esta</button>${s3||(!isC(id)&&QI[id].fm>1)?'':`<button class="link" data-a="rmod" aria-pressed="${!!ui.rm}">${ui.rm?'Parar de riscar':'Riscar alternativas'}</button>`}`}<button class="link" data-a="sv" data-v="${id}" aria-pressed="${!!S.sv[id]}">${S.sv[id]?'Guardada':'Guardar'}</button><button class="link" data-a="na" aria-expanded="${!!(ui.na||S.nt[id])}">Anotar</button></div>${ui.na||S.nt[id]?`<div class="ntq"><label for="nt">Sua anotação</label><textarea id="nt" data-id="${id}" rows="2" maxlength="280" placeholder="O que você quer lembrar desta questão">${esc(S.nt[id]||'')}</textarea></div>`:''}</article>${ui.dica?'':'<p class="hint kb">No teclado: A a E responde, Enter passa para a próxima.</p>'}`}
/* ---------- simulado curto ---------- */
const SK='guache-simulado';
function montaSim(ex,n,d){const w=d?{[d]:1}:discs(ex,S.cfg?S.cfg.lang:'ing'),T=sum(Object.values(w)),ds=Object.keys(w),q={};let lf=n;ds.forEach(x=>{q[x]=Math.floor(n*w[x]/T);lf-=q[x]});[...ds].sort((a,b)=>(n*w[b]/T)%1-(n*w[a]/T)%1).slice(0,lf).forEach(x=>q[x]++);
  const out=[],s=Math.random()+'',ord=l=>l.sort((a,b)=>!!S.rq[a]-!!S.rq[b]||hs(a+s)-hs(b+s));
  ds.forEach(x=>{const r=ord(qs(ex,x).filter(z=>z.m===1||z.m===2).map(z=>z.id).concat(Object.values(QI).filter(z=>z.nv&&z.e===ex&&z.d===x&&z.m===2&&z.fm<2).map(z=>z.id))),c=ord(pool({...F0(),src:'cri',d:x})),o=ord(CX.flatMap(e=>e===ex?[]:qs(e,x)).filter(z=>z.m===1||z.m===2).map(z=>z.id)),nr=Math.min(r.length,Math.ceil(q[x]*.6)),l=[...r.slice(0,nr),...c.slice(0,q[x]-nr)];out.push(...l,...[...r.slice(nr),...o].slice(0,Math.max(0,q[x]-l.length)))});return out}
const smSalva=()=>{try{ui.sm?localStorage.setItem(SK,JSON.stringify(ui.sm)):localStorage.removeItem(SK)}catch(e){}};
function smLe(){try{const m=JSON.parse(localStorage.getItem(SK)||'null');if(m&&Array.isArray(m.ids)&&m.ids.length<=90&&m.ids.every(i=>typeof i==='string'&&(isC(i)?nCri(cK(i)):QI[i]))&&Array.isArray(m.a)&&own2(EX,m.ex)&&Number.isFinite(m.t0)&&Number.isInteger(m.i))return m}catch(e){}return null}
const own2=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const smT=m=>{const s=Math.max(0,Math.round(((m.fim||Date.now())-m.t0)/1000));return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
const troca=n=>`<div class="seg sga" role="group" aria-label="Tipo de prova"><a href="#provas" ${n?'':'aria-current="true"'}>Prova completa</a><a href="#simulado" ${n?'aria-current="true"':''}>Simulado curto</a></div>`;
function vSim(){if(CC&&(AC||acErr)&&ui.sm===undefined)ui.sm=smLe();const m=ui.sm,c=ui.sc=ui.sc||{ex:S.cfg?getOp(S.cfg).ex:'fuvest',n:10,d:''};
  if(!CC||!(AC||acErr))return`<section class="wrap"><h1 class="pt">Simulado curto</h1><p class="miss">${ccErr?'As questões não carregaram. <button class="tl" data-a="ccl">Tentar de novo</button>':'Carregando as questões.'}</p></section>`;
  if(!m)return`<section class="hero slim"><div class="wrap"><h1>Provas</h1>${troca(1)}<p class="lead">Questões misturadas na proporção da prova. Todas aparecem aqui, e o resultado sai no fim.</p>
  <div class="flt"><div><label for="z_ex">Vestibular</label><select id="z_ex" data-z="ex">${CX.map(x=>opt(x,EX[x].n,c.ex)).join('')}</select></div><div><label for="z_d">Matéria</label><select id="z_d" data-z="d">${opt('','Todas',c.d)}${Object.keys(discs(c.ex,'ing')).map(d=>opt(d,DISC[d].n,c.d)).join('')}</select></div></div>
  <h3>Quantas questões</h3>${seg('zn',[[10,'10, meia hora'],[20,'20, uma hora'],[30,'30, uma hora e meia']],c.n)}<div class="acts"><button class="btn" data-a="zgo">Começar simulado</button></div>
  <p class="hint">Usa questões reais que podem aparecer inteiras aqui e completa com questões criadas. Para a prova inteira, use <a href="#provas">Prova completa</a>.</p></div></section><section class="wrap"><h2>Teste inicial</h2><p>Ainda não sabe por onde começar? São duas questões de cada matéria da sua prova. No fim, o site sugere o seu nível em cada uma e ajusta o cronograma.</p><button class="btn sm sec" data-a="dgo">Fazer o teste inicial</button></section>`;
  m.ids.forEach(cont);const n=m.ids.length,feitas=m.a.filter(x=>x!=null).length;
  const bub=`<div class="sbub" role="group" aria-label="Folha de respostas">${m.ids.map((id,i)=>{const r=m.fim?m.r[i]:null;return`<button data-a="zi" data-v="${i}" class="${m.a[i]!=null?'f':''} ${m.fim?(r?'ok':'no'):''} ${i===m.i?'at':''}" aria-label="Questão ${i+1}${m.fim?(r?', certa':', errada'):m.a[i]!=null?', respondida':''}">${i+1}</button>`}).join('')}</div>`;
  if(m.fim){const by={};m.ids.forEach((id,i)=>{const d=kOf(id).split('.')[0];(by[d]=by[d]||[0,0])[1]++;by[d][0]+=m.r[i]});const t=sum(m.r),id=m.ids[m.i];
    return`<section class="hero slim"><div class="wrap"><h1>${t} de ${n} certas</h1><p class="lead">${m.dg?'Teste inicial':'Simulado'} ${EX[m.ex].n}, em ${smT(m)} minutos. As erradas já estão em Revisão.</p><div class="acts">${m.dg?'<button class="btn" data-a="dap">Usar este resultado no meu plano</button>':''}<button class="btn ${m.dg?'sec':''}" data-a="znovo">${m.dg?'Fazer um simulado':'Fazer outro'}</button><a class="btn sec" href="#erros">Ver meus erros</a></div></div></section>
    <section class="wrap"><h2>Por matéria</h2><ul class="bars st2">${Object.entries(by).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).map(([d,[a,b]])=>`<li><div><span>${DISC[d].n}</span><i><b style="width:${a/b*100}%"></b></i><strong>${a} de ${b}</strong></div></li>`).join('')}</ul>${m.dg?'<p class="hint">Errou as duas: a matéria ganha mais tempo no cronograma. Acertou as duas: ganha menos. Com duas questões por matéria isto é só um ponto de partida, e você pode mudar em Ajustar plano.</p>':''}<h2>Rever as questões</h2>${bub}${qRev(id,m.a[m.i])}</section>`}
  const id=m.ids[m.i];
  return`<section class="wrap trn"><h1 class="pt">Questão ${m.i+1} de ${n} <em id="smt">${smT(m)}</em></h1>${bub}<article class="qc" id="qc"><p class="qh"><span>${DISC[kOf(id).split('.')[0]].n}</span></p>${corpo(id,m.a[m.i],1).replace(/ disabled/g,'').replace(/<em>sua resposta<\/em>/g,'<em>marcada</em>').replace(/class="no"/g,'class="mk"')}</article>
  <div class="acts">${m.i?`<button class="btn sec" data-a="zi" data-v="${m.i-1}">Anterior</button>`:''}${m.i<n-1?`<button class="btn" data-a="zi" data-v="${m.i+1}">Próxima</button>`:''}<button class="btn ${m.i<n-1?'sec':''}" data-a="zfim">${ui.zc?`Faltam ${n-feitas}. Toque de novo para terminar`:'Terminar e corrigir'}</button><button class="link" data-a="zsai">${ui.zs?'Toque de novo para desistir':'Desistir'}</button></div></section>`}
function qRev(id,a){const k=kOf(id),c=cont(id);return`<article class="qc" id="qc"><p class="qh">${selo(id)}<span>${esc(rot(k))}</span></p>${corpo(id,a==null?-1:a)}<div class="fb"><strong>Por quê</strong>${exHtml(id,a!=null&&c&&!c.err&&!c.alt&&a!==gIdx(id,c)?a:null)}</div></article>`}
setInterval(()=>{const n=$('#smt');if(n&&ui.sm&&!ui.sm.fim)n.textContent=smT(ui.sm)},1000);
function zfim(){const m=ui.sm;for(const id of m.ids)if(!cont(id)||cont(id).err){toast('Ainda carregando o gabarito. Tente de novo em um segundo.');return}m.r=m.ids.map((id,i)=>+(m.a[i]===gIdx(id,cont(id))));m.fim=Date.now();m.ids.forEach((id,i)=>gravar(id,m.r[i]));m.i=Math.max(0,m.r.indexOf(0));smSalva()}

/* ---------- meus erros ---------- */
function vErr(){if(ui.fc)return vCard();const t=today(),due=dueErr(),op=S.errs.filter(x=>!x.ok),rd=due.filter(x=>x.rq&&(isC(x.rq)||(QI[x.rq]&&QI[x.rq].m))),mn=due.filter(x=>!rd.includes(x)),ds=S.cfg?Object.keys(discs(getOp(S.cfg).ex,S.cfg.lang)):Object.keys(DISC);
  return`<section class="hero slim"><div class="wrap"><h1>${due.length?`${due.length} ${pl(due.length,'erro','erros')} para rever hoje`:'Revisão'}</h1><p class="lead">Cada erro volta em 1, 3, 7 e 21 dias, até você acertar em todas as voltas.</p>${rd.length?`<div class="acts"><button class="btn" data-a="refaz">Refazer ${rd.length} ${pl(rd.length,'questão','questões')} agora</button></div>`:''}</div></section>
  <section class="wrap">${cartoes()}<div class="cols"><div>${mn.length?`<h2>Rever por conta própria</h2><ul class="qr">${mn.slice(0,8).map(errCard).join('')}</ul>${mn.length>8?`<p class="hint">Mais ${mn.length-8} depois destes.</p>`:''}`:''}
  <h2>Todos os erros <em>${op.length} em aberto</em></h2>${S.errs.length?`<ul class="log er">${[...S.errs].reverse().slice(0,ui.cAll?999:12).map(x=>`<li class="${x.ok?'done':''}"><button class="tick" data-a="err" data-v="${x.id}" aria-pressed="${!!x.ok}" aria-label="Marcar como resolvido"></button><span><em>${DISC[x.d].n}</em> ${esc(x.t)}${x.ok?'':` <em>volta ${eDue(x)<=t?'hoje':fd(eDue(x))}</em>`}</span><button class="link" data-a="delerr" data-v="${x.id}">Excluir</button></li>`).join('')}</ul>${S.errs.length>12?`<button class="link" data-a="cAll">${ui.cAll?'Mostrar menos':`Mostrar os ${S.errs.length}`}</button>`:''}`:'<p>Nenhum erro guardado. O que você errar no treino entra aqui sozinho.</p>'}</div>
  <div><h2>Anotar erro de outro lugar</h2><p>De uma prova, lista ou aula.</p><form id="fe"><label for="ed">Matéria</label><select id="ed">${ds.map(d=>`<option value="${d}">${DISC[d].n}</option>`).join('')}</select><label for="et">O que você errou e por quê</label><input id="et" maxlength="280" required placeholder="Ex.: li metro e era centímetro"><button class="btn sm">Anotar</button></form></div></div></section>`}

/* ---------- redação ---------- */
const TEMA={enem:['temE','Enem, tema oficial',[[2026,'A valorização do Sistema Único de Saúde (SUS) como direito universal'],[2025,'Perspectivas acerca do envelhecimento na sociedade brasileira'],[2024,'Desafios para a valorização da herança africana no Brasil'],[2023,'Desafios para o enfrentamento da invisibilidade do trabalho de cuidado realizado pela mulher no Brasil'],[2022,'Desafios para a valorização de comunidades e povos tradicionais no Brasil'],[2021,'Invisibilidade e registro civil: garantia de acesso à cidadania no Brasil'],[2020,'O estigma associado às doenças mentais na sociedade brasileira'],[2019,'Democratização do acesso ao cinema no Brasil'],[2018,'Manipulação do comportamento do usuário pelo controle de dados na internet'],[2017,'Desafios para a formação educacional de surdos no Brasil'],[2016,'Caminhos para combater a intolerância religiosa no Brasil']]],
  fuvest:['temF','Fuvest, resumo da proposta',[[2026,'Limites e condições do perdão, em dissertação ou carta'],[2025,'O papel da solidariedade na construção das relações sociais'],[2024,'Educação básica e formação profissional, entre fazer várias tarefas e ter tempo para refletir'],[2023,'Deslocamentos por causas ambientais e vulnerabilidade social'],[2022,'As várias funções e sentidos do riso'],[2021,'A ideia de que o mundo contemporâneo está fora de ordem'],[2020,'A função da ciência na sociedade contemporânea'],[2019,'A contribuição do passado para entender o presente'],[2018,'A existência de possíveis limites para a arte'],[2017,'A saída da menoridade e a autonomia de pensamento'],[2016,'Utilidade, necessidade e efeitos nocivos das utopias']]]};
const PASSO=[['5 min','Ler a proposta e sublinhar o que o tema pede, palavra por palavra'],['10 min','Escolher uma tese e dois argumentos, com um exemplo para cada um'],['30 min','Escrever o rascunho: introdução, dois parágrafos de argumento e conclusão'],['15 min','Reler, cortar repetição, corrigir e passar a limpo']],CHK=['O texto responde ao tema inteiro, e não só ao assunto geral','A tese aparece já na introdução','Cada parágrafo tem uma ideia, uma explicação e um exemplo','As frases se ligam com conectivos variados','No Enem: a conclusão diz quem faz, o quê, como e para quê','Reli procurando vírgula, acento e concordância'];
function vRed(){const ex=S.cfg&&getOp(S.cfg).ex==='fuvest'?'fuvest':'enem',r=ui.rt||TEMA[ex][2][0],tm=(e)=>`<h3>${TEMA[e][1]}</h3><ul class="vb tms">${TEMA[e][2].map(x=>`<li><strong>${x[0]}</strong><span>${esc(x[1])}</span><button class="tl" data-a="tema" data-e="${e}" data-v="${x[0]}">Usar</button></li>`).join('')}</ul><p class="hint">Fonte: ${src(TEMA[e][0])}.</p>`;
  return`<section class="hero slim"><div class="wrap"><h1>Escrever uma redação</h1><p class="lead">Tema: <strong>${esc(r[1])}</strong> (${r[0]})</p><div class="acts"><button class="btn" data-a="rgo">Começar, 60 minutos</button><button class="btn sec" data-a="sort">Sortear outro tema</button></div></div></section>
  <section class="wrap"><div id="timer">${timer&&timer.red?tHtml():''}</div><div class="cols"><div><h2>Como usar os 60 minutos</h2><ol class="ps">${PASSO.map(([a,b])=>`<li><strong>${a}</strong><span>${b}</span></li>`).join('')}</ol></div><div><h2>Antes de entregar</h2><ul class="ck">${CHK.map((c,i)=>`<li><label><input type="checkbox" id="rk${i}"> ${c}</label></li>`).join('')}</ul>${S.cfg?'<p><a class="link" href="#desempenho">Registrar a nota</a></p>':''}</div></div>
  <h2>Temas que já caíram</h2><div class="cols"><div>${tm('enem')}</div><div>${tm('fuvest')}</div></div></section>`}

/* ---------- rotina ---------- */
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const eDue=x=>x.nx||add(iso(new Date(parseInt(x.id.slice(0,8),36)||Date.now())),1);
const dueErr=()=>S.errs.filter(x=>!x.ok&&eDue(x)<=today());
const monday=d=>add(d,-((dt(d).getDay()+6)%7));
const HX={tempo:['Faltou tempo','Diminua as horas antes de desistir do plano. Pouco e sempre rende mais.'],cansaco:['Cansaço','Ponha a matéria mais difícil no horário em que você está melhor e proteja o sono.'],celular:['Celular','Deixe o aparelho em outro cômodo durante o bloco. Olhe só na pausa.'],dificil:['Matéria difícil','Comece pelo assunto mais cobrado e faça uma questão fácil antes da média.'],nada:['Nada, foi bem','Mantenha as mesmas horas. Não aumente só porque uma semana foi boa.']};
function errCard(x){return`<li><div><strong>${DISC[x.d].n}</strong><span>${esc(x.t)}</span>${x.k?`<button class="tl" data-a="ccgo" data-t="${x.k}" ${x.rq?`data-v="${x.rq.split('.')[0]}"`:''}>Ver como cai</button>`:''}</div><div class="seg" role="group" aria-label="Como foi a revisão"><button data-a="er" data-v="${x.id}" data-r="0">Errei de novo</button><button data-a="er" data-v="${x.id}" data-r="1">Acertei</button></div></li>`}
function vRot(){const c=S.cfg,p=P(),t=today(),m=monday(t),wd=p.days.filter(x=>x.iso>=m&&x.iso<=t),tot=sum(wd.map(x=>x.it.length)),dn=wd.reduce((n,x)=>n+x.it.filter((_,i)=>S.log[kid(x.iso,i)]).length,0),h=sum(Object.values(S.log).filter(x=>x.iso>=m).map(x=>x.u))/2,sw=S.sem[m],pz=[...S.prazos].sort((a,b)=>a.iso<b.iso?-1:1);
  const w4=[3,2,1,0].map(i=>{const a=add(m,-7*i);return[a,sum(Object.values(S.log).filter(x=>x.iso>=a&&x.iso<add(a,7)).map(x=>x.u))/2]}),mxh=Math.max(1,...w4.map(x=>x[1]));
  return`<section class="hero slim"><div class="wrap"><h1>Semana e prazos</h1><p class="lead">Dez minutos por semana aqui evitam prazo perdido e plano largado no meio.</p></div></section>
  <section class="wrap"><div class="cols">  <div><h2>Prazos</h2><p class="hint">Inscrição, isenção, taxa, local de prova. Copie a data do edital e ela aparece em Hoje quando estiver perto.</p>
  ${pz.length?`<ul class="log">${pz.map(x=>{const n=diff(t,x.iso);return`<li class="${x.ok?'done':''}"><button class="tick" data-a="pz" data-v="${x.id}" aria-pressed="${!!x.ok}" aria-label="Marcar como feito"></button><span>${esc(x.t)} <em>${fd(x.iso)}</em></span><strong>${x.ok?'feito':n<0?'passou':n===0?'hoje':`${n} ${pl(n,'dia','dias')}`}</strong><button class="link" data-a="delpz" data-v="${x.id}">Excluir</button></li>`}).join('')}</ul>`:''}
  <form id="fp"><div class="chips sm">${['Pedido de isenção','Inscrição','Pagar a taxa','Local de prova','2ª fase'].map(x=>`<button type="button" data-a="pzn" data-v="${x}">${x}</button>`).join('')}</div><div class="row"><div><label for="pt">O que é</label><input id="pt" maxlength="80" required></div><div><label for="pd">Até quando</label><input id="pd" type="date" min="${D0}" max="${D1}" required></div></div><button class="btn sm">Guardar prazo</button></form></div>
  <div><h2>Fechar a semana <em>${fd(m)} a ${fd(add(m,6))}</em></h2><p>${tot?`Até hoje, você concluiu <mark>${dn} de ${tot} blocos</mark> desta semana e estudou ${nf(h)} ${pl(h,'hora','horas')}.`:`Não havia blocos marcados até hoje. Você estudou ${nf(h)} ${pl(h,'hora','horas')}.`}</p>
  <h3>O que mais atrapalhou?</h3><div class="chips">${Object.entries(HX).map(([k,v])=>`<button data-a="hx" data-v="${k}" aria-pressed="${!!(sw&&sw.x===k)}">${v[0]}</button>`).join('')}</div>${sw&&sw.x?`<p class="adv">${HX[sw.x][1]}</p>${sw.x==='tempo'?`<button class="btn sm sec" data-a="menos">Diminuir minhas horas em um quarto</button>`:''}`:''}
  <form id="fw"><label for="wt">Uma coisa que vou mudar na próxima semana</label><input id="wt" maxlength="160" value="${esc(sw&&sw.t||'')}"><button class="btn sm">Guardar</button></form>
  <h3>Horas nas últimas semanas</h3><ul class="bars st2">${w4.map(([a,x],i)=>`<li><div><span>${i===3?'Esta semana':'Semana de '+fd(a)}</span><i><b style="width:${x/mxh*100}%"></b></i><strong>${nf(x)}h</strong></div></li>`).join('')}</ul>${Object.keys(S.sem).filter(k=>k!==m&&S.sem[k].t).sort().slice(-3).reverse().map(k=>`<p class="hint">Semana de ${fd(k)}: ${esc(S.sem[k].t)}</p>`).join('')}</div></div>
  ${levar()}</section>`}
function rqSum(rq){const o={},k3={};rq.forEach(([id,r])=>{const k=kOf(id);if(!k)return;const d=k.split('.')[0];(o[d]=o[d]||[0,0])[1]++;o[d][0]+=r.r;(k3[k]=k3[k]||[0,0])[1]++;k3[k][0]+=r.r});const w=Object.entries(k3).filter(x=>x[1][1]>=3&&x[1][0]/x[1][1]<.6).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).slice(0,5);
  return`<ul class="bars st2">${Object.entries(o).sort((a,b)=>b[1][1]-a[1][1]).map(([d,[a,b]])=>`<li><div><span>${DISC[d].n}</span><i><b style="width:${a/b*100}%"></b></i><strong>${a} de ${b}</strong></div></li>`).join('')}</ul>${w.length?`<h3>Assuntos para reforçar</h3><ul class="vb">${w.map(([k,[a,b]])=>`<li><span>${esc(tn(k))} <em>${a} de ${b}</em></span><button class="tl" data-a="tr" data-t="${k}">Treinar</button></li>`).join('')}</ul>`:''}`}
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
  n.base={start:b.start,ver:Math.round(num(b.ver,1,1e6,1)),before:{}};if(b.w===2)n.base.w=2;
  for(const k in obj(b.before))if(top(k))n.base.before[k]=Math.round(num(b.before[k],0,999,0));
  for(const k in obj(o.log)){const x=obj(o.log[k]);if(!/^(\d+:\d{4}-\d\d-\d\d:\d+|m:\d+)$/.test(k)||!own(KN,x.k)||!dia(x.iso))continue;const y={iso:x.iso,k:x.k,u:num(x.u,0,48,1),ver:Math.round(num(x.ver,0,1e6,1))};if(top(x.t))y.t=x.t;else if(['est','rev','ques'].includes(x.k))continue;if(own(DISC,x.d))y.d=x.d;n.log[k]=y}
  for(const k in obj(o.top))if(top(k)){const x=obj(o.top[k]);n.top[k]={s:[0,1,2].includes(x.s)?x.s:0};if(Array.isArray(x.sub))n.top[k].sub=x.sub.filter(i=>Number.isInteger(i)&&i>=0&&i<40)}
  for(const x of arr(o.sims)){const y=obj(x);if(!dia(y.iso)||!own(EX,y.ex))continue;const N=Math.round(num(y.N,1,200,80)),d={};for(const k in obj(y.d))if(own(DISC,k))d[k]=num(y.d[k],0,200,0);const dn={};for(const k in obj(y.dn))if(own(DISC,k)&&own(d,k))dn[k]=num(y.dn[k],1,200,1);n.sims.push({id:idok(y.id),iso:y.iso,ex:y.ex,N,t:Math.round(num(y.t,0,N,0)),d,...(Object.keys(dn).length?{dn}:{})})}
  for(const x of arr(o.reds)){const y=obj(x);if(!dia(y.iso))continue;const m=num(y.m,1,1000,1000);n.reds.push({id:idok(y.id),iso:y.iso,n:num(y.n,0,m,0),m,tema:txt(y.tema,140)})}
  const rid=x=>typeof x==='string'&&(/^(fuvest|unicamp|unesp|enem|ufpr|ufrgs)\.\d{4}\.\d{1,3}[a-ex]?$/.test(x)||/^(uem|upe|mackenzie|fgv|einstein|pucsp|fatec|unifesp|unesp|famerp|santacasa|fmabc|unip|famema|insper|ufabc|ufscar|fmj|sirio|pasusp|bp|saocamilo|unisa|ita|ime|espcex|afa|escola|naval|efomm|ufsc|uerj|fempar|unb|pas|enem|fuvest|unicamp)-[a-z0-9-]{4,80}$/.test(x)||(/^c-[a-z]{3}-[a-z0-9]{2,12}-\d{1,2}$/.test(x)&&top(cK(x))));
  for(const x of arr(o.errs)){const y=obj(x);if(!own(DISC,y.d)||!txt(y.t,280))continue;const z={id:idok(y.id),d:y.d,t:txt(y.t,280),ok:!!y.ok};if(top(y.k))z.k=y.k;if(rid(y.rq))z.rq=y.rq;if(dia(y.nx))z.nx=y.nx;if(Number.isInteger(y.st))z.st=num(y.st,0,4,0);n.errs.push(z)}
  for(const k in obj(o.quiz))if(top(k)){const x=obj(o.quiz[k]);n.quiz[k]={r:num(x.r,0,9999,0),n:num(x.n,0,9999,0)}}
  const s2=obj(o.sim2);if(Number.isFinite(s2.red))n.sim2.red=num(s2.red,0,1000);if(typeof s2.id==='string'&&s2.id===c.op+n.cfg.mod){const f=obj(s2.f);n.sim2.id=s2.id;n.sim2.f={};for(const k of['a','r','p','d'])n.sim2.f[k]=num(f[k],0,1000,0)}
  for(const k in obj(o.rq))if(rid(k)){const x=obj(o.rq[k]);n.rq[k]={r:x.r?1:0,iso:dia(x.iso)||today()}}
  for(const k in obj(o.sem))if(dia(k)){const x=obj(o.sem[k]);n.sem[k]={t:txt(x.t,160)};if(own(HX,x.x))n.sem[k].x=x.x}
  for(const x of arr(o.prazos)){const y=obj(x);if(dia(y.iso)&&txt(y.t,80))n.prazos.push({id:idok(y.id),t:txt(y.t,80),iso:y.iso,ok:!!y.ok})}
  for(const k in obj(o.sv))if(rid(k))n.sv[k]=dia(o.sv[k])||today();
  for(const k in obj(o.nt))if(rid(k)&&txt(o.nt[k],280))n.nt[k]=txt(o.nt[k],280);
  if(dia(o.cp))n.cp=o.cp;if(Number.isInteger(o.cq))n.cq=num(o.cq,0,1e6,0);{const g=obj(o.dg);if(typeof g.k==='string'&&Number.isFinite(g.al)){n.dg={k:g.k.slice(0,160),b:num(g.b,0,1000,0),al:num(g.al,1,1000,1)};if(dia(g.up))n.dg.up=g.up}}
  if(Number.isInteger(o.mq))n.mq=num(o.mq,10,500,50);
  for(const x of arr(o.mt).slice(0,6)){const y=obj(x),cs=typeof y.op==='string'&&y.op.startsWith('custom:')&&own(EX,y.op.slice(7)),p=OP.find(z=>z.id===y.op);if(!cs&&!p)continue;n.mt.push({op:y.op,mod:txt(y.mod,12),custom:Number.isFinite(y.custom)&&y.custom>0?Math.round(num(y.custom,1,1000)):null,cname:txt(y.cname,60)})}
  for(const k in obj(o.fc)){const x=arr(o.fc[k]);if(fcOk(k)&&dia(x[1]))n.fc[k]=[Math.round(num(x[0],0,4,0)),x[1]]}
  for(const x of arr(o.pc).slice(-200)){const y=obj(x);if(typeof y.k!=='string'||!/^[a-z0-9.-]{4,60}$/.test(y.k)||!dia(y.iso))continue;const N=Math.round(num(y.N,1,200,80));n.pc.push({id:idok(y.id),k:y.k,iso:y.iso,t:Math.round(num(y.t,0,N,0)),N})}
  return n}
function lerCodigo(t){try{const m=String(t).replace(/\s+/g,'').match(/^GUACHE1\.([A-Za-z0-9+/=]+)$/);if(!m||m[1].length>4e6)return null;return limpar(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]),c=>c.charCodeAt(0)))))}catch(e){return null}}
async function copiar(t,ok){try{await navigator.clipboard.writeText(t);toast(ok);return true}catch(e){const n=document.createElement('textarea');n.value=t;n.style.cssText='position:fixed;opacity:0';document.body.append(n);n.select();let r=false;try{r=document.execCommand('copy')}catch(x){}n.remove();toast(r?ok:'Não deu para copiar aqui. Tente em outro navegador.');return r}}

function lemb(){const t=today(),e=dueErr().length,p=S.prazos.filter(x=>!x.ok&&diff(t,x.iso)>=0&&diff(t,x.iso)<=14).sort((a,b)=>a.iso<b.iso?-1:1),w=dt(t).getDay()===0&&!(S.sem[monday(t)]||{}).t,l=[];
  p.forEach(x=>{const n=diff(t,x.iso);l.push(`<strong>${esc(x.t)}</strong> ${n?`em ${n} ${pl(n,'dia','dias')}`:'é hoje'}`)});if(e)l.push([`<strong>${e} ${pl(e,'erro','erros')}</strong> para rever hoje`,'erros']);const fd_=fcDue().length;if(fd_)l.push([`<strong>${fd_} ${pl(fd_,'cartão','cartões')}</strong> de revisão`,'erros']);if(w)l.push('<strong>Fechar a semana</strong> leva dois minutos');
  return l.length?`<ul class="lemb">${l.map(x=>Array.isArray(x)?`<li><a href="#${x[1]}">${x[0]}</a></li>`:`<li><a href="#rotina">${x}</a></li>`).join('')}</ul>`:''}

/* ---------- meta ---------- */
function vMeta(){const c=S.cfg,g=goal(c),o=g.o,e=g.e,mod=e.mods[c.mod];
  let h=`<section class="hero"><div class="wrap two"><div><p class="who">${esc(o.c)}, ${esc(o.uni)} ${esc(o.l)} <a class="tm" href="#trocar">Trocar de meta</a></p><h1>${g.tri?'Quanto você precisa no Enem':'Quanto você precisa acertar'}</h1><p class="lead">${esc(mod)}. ${g.min!=null?(g.tri?`O último convocado da chamada regular de 2026 teve ${nf2(g.min)}.`:`A média de ${g.ys.length} ${pl(g.ys.length,'edição','edições')} equivale a ${g.min} de ${g.N}. A meta segura soma ${g.safe-g.min>0?g.safe-g.min:0} acertos de folga.`):'Não encontramos corte para esta modalidade.'}</p>
  <details class="own"><summary>Definir minha própria meta</summary>${ownGoal(g,c)}${c.custom?'<button class="link" data-a="nocustom">Voltar à meta calculada</button>':''}</details></div><div class="prev">${prevGoal(g,c)}</div></div></section><section class="wrap">${g.safe?`<h2>Seu próximo degrau</h2>${degraus()}`:''}`;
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
  <div class="acts"><button class="btn sm" data-a="replan">Reorganizar a partir de hoje</button><button class="btn sm sec" data-a="ics" id="ics" ${dl_?'':'hidden'}>Baixar para a agenda</button></div></div></section>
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

/* ---------- questões por IA (só no Claude) ---------- */
let smp=null;
function quizH(){const z=ui.quiz;if(z.err)return`<p class="miss full">${esc(z.err)}</p>`;const done=z.a.every(x=>x!=null);return`<div class="quiz full"><p class="hint">Questões criadas por IA no estilo da prova. Não são questões oficiais e podem ter erros.</p>${z.q.map((q,n)=>`<fieldset><legend>${n+1}. ${esc(q.p)}</legend>${q.o.map((a,j)=>{const r=z.a[n]!=null;return`<button data-a="ans" data-n="${n}" data-j="${j}" ${r?'disabled':''} class="${r&&j===q.c?'ok':r&&j===z.a[n]?'no':''}"><b>${'ABCDE'[j]}</b> ${esc(a)}${r&&j===q.c?' <em>correta</em>':r&&j===z.a[n]?' <em>sua resposta</em>':''}</button>`}).join('')}${z.a[n]!=null?`<p>${esc(q.e)}</p>`:''}</fieldset>`).join('')}${done?`<p class="res"><strong>${z.a.filter((x,n)=>x===z.q[n].c).length} de ${z.q.length}</strong> neste treino.</p>`:''}</div>`}
const pedido=(k,ex)=>{const d=k.split('.')[0];return`Crie 4 questões inéditas de múltipla escolha em português do Brasil no estilo e no nível do vestibular ${EX[ex].n}, matéria ${DISC[d].n}, assunto "${tn(k)}" (tópicos: ${subs(k).join(', ')}). ${d==='ing'?'O texto de apoio e as alternativas podem ser em inglês.':d==='esp'?'O texto de apoio e as alternativas podem ser em espanhol.':''} Cada questão tem enunciado completo sem imagem, 5 alternativas curtas e só uma correta. Resolva cada questão com cuidado e confira o gabarito antes de responder. Não use LaTeX. Não diga que são questões oficiais.`};
async function quiz(k){const ex=mEx();ui.quiz={k,load:1};render();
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
  <h2>O acervo de questões</h2><p>As metas e porcentagens existem só para os seis vestibulares acima. O treino e a prova completa incluem também ${Object.values(XN).join(', ')}. No Sisu há notas de corte de UFRJ, UFMG, UFSCar, Unifesp e mais sete universidades só em Medicina.</p>${acervo()}</section>`}
function cTab(x){const e=EX[x],nz=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),t=nz(ui.cq),ms=Object.keys(e.mods),l=OP.filter(o=>o.ex===x&&nz(o.c+' '+o.uni+' '+o.l).includes(t)).sort((a,b)=>a.c.localeCompare(b.c,'pt-BR')||(Object.values(b.cut).pop()[0]-Object.values(a.cut).pop()[0]));
  if(!l.length)return'<p class="miss">Nenhum curso com esse nome.</p>';const ys=x==='fuvest'?[2027,2026,2025]:x==='unicamp'?[2027,2026,2025,2024,2023]:x==='unesp'?[2027,2026]:x==='enem'?[2026]:[2020],f=v=>v==null?'<span class="na">sem dado</span>':e.tri?nf2(v):v;
  const sh=x==='fuvest'?['Ampla','E. pública','PPI']:x==='unicamp'?['Não cotista','PAAIS +60','Cotista','Cotista +60']:x==='unesp'?['Universal','E. pública']:x==='enem'?['Ampla','EP','EP, PPI','EP, baixa renda','PPI, baixa renda']:['Ampla'];
  return`<div class="tb scroll"><table class="ct"><thead><tr><th class="name">Curso</th>${sh.map(m=>`<th>${m} ${ys[0]}</th>`).join('')}${ys.slice(1).map(y=>`<th>${sh[0]} ${y}</th>`).join('')}</tr></thead><tbody>${l.map(o=>{const a=o.cut[ys[0]]||[];return`<tr><td class="name"><strong>${esc(o.c)}</strong><br>${esc((x==='enem'?o.uni+', ':'')+o.l)}</td>${ms.map((_,i)=>`<td>${f(a[i])}</td>`).join('')}${ys.slice(1).map(y=>`<td>${f((o.cut[y]||[])[0])}</td>`).join('')}</tr>`}).join('')}</tbody></table></div><p class="hint">${e.tri?'Nota do último convocado, na escala do Enem com os pesos de cada curso.':`Acertos na 1ª fase. ${x==='fuvest'?'Em 2027 a prova teve 80 questões; antes, 90.':`Prova de ${NQ(x,ys[0])} questões.`}`} "Sem dado" quer dizer que não encontramos o número.</p>`}

/* ---------- desempenho ---------- */
function vPerf(){const c=S.cfg,g=goal(c),o=g.o,e=g.e,q=discs(o.ex,c.lang),N=e.N||0,sims=[...S.sims].sort((a,b)=>a.iso<b.iso?-1:1),alvo=g.tri?(g.safe?triNeed(g.safe,S.sim2.red||redDef(g.min||g.safe)).n*4:null):g.safe;
  const agg={};S.sims.slice(-4).forEach(s=>{for(const d in s.d||{}){agg[d]=agg[d]||[0,0];agg[d][0]+=s.d[d];agg[d][1]+=(s.dn&&s.dn[d])||(EX[s.ex].q[d]??EX[s.ex].q.ing)||0}});
  const wk=Object.entries(agg).filter(x=>x[1][1]>0).map(([d,[a,b]])=>[d,Math.min(1,a/b)]).sort((a,b)=>a[1]-b[1]);
  return`<section class="hero slim"><div class="wrap"><h1>Desempenho</h1><p class="lead">${sims.length?`Seu último simulado teve ${sims[sims.length-1].t} acertos de ${sims[sims.length-1].N}.${alvo&&sims[sims.length-1].ex===o.ex&&sims[sims.length-1].N===(N||sims[sims.length-1].N)?(sims[sims.length-1].t>=alvo?' Você passou da meta.':` Faltam ${alvo-sims[sims.length-1].t} para a meta de ${alvo}.`):''}`:'Registre os simulados e as redações para comparar com a sua meta.'}</p></div></section>
  <section class="wrap">${sims.length?`<h2>Simulados e meta</h2><div class="ch"><svg id="gr" role="img" aria-label="Porcentagem de acertos por simulado"></svg><div id="tip" hidden></div></div>`:''}
  <div class="cols"><div><h2>Registrar simulado</h2><form id="fs"><div class="row"><div><label for="sd">Dia</label><input type="date" id="sd" min="${D0}" value="${today()}" max="${today()}"></div><div><label for="st">Total de acertos</label><input type="number" inputmode="numeric" id="st" min="0" max="${N||200}" required></div><div><label for="sn">Questões</label><input type="number" inputmode="numeric" id="sn" min="1" max="200" value="${N||80}"></div></div>
  ${e.semQ?'':`<details><summary>Acertos por matéria (opcional)</summary><div class="gr3">${Object.keys(q).map(d=>`<div><label for="sx_${d}">${DISC[d].n}</label><input type="number" inputmode="numeric" id="sx_${d}" min="0" max="${Math.max(q[d],e.qEst?q[d]+6:q[d])}"></div>`).join('')}</div></details>`}<button class="btn">Salvar simulado</button></form>
  ${sims.length?`<ul class="log">${[...sims].reverse().map(s=>`<li><span>${fd(s.iso)} ${EX[s.ex].n}</span><strong>${s.t} de ${s.N}</strong><button class="link" data-a="delsim" data-v="${s.id}">Excluir</button></li>`).join('')}</ul>`:''}</div>
  <div><h2>Registrar redação</h2><form id="fr"><div class="row"><div><label for="rd">Dia</label><input type="date" id="rd" min="${D0}" value="${today()}" max="${today()}"></div><div><label for="rn">Nota</label><input type="number" id="rn" min="0" step="0.5" max="${e.red.max||1000}" required></div><div><label for="rm">Valor máximo</label><input type="number" id="rm" min="1" value="${e.red.max||1000}"></div></div><label for="rt">Tema</label><input id="rt" maxlength="140"><button class="btn">Salvar redação</button></form>
  ${S.reds.length?`<ul class="log">${[...S.reds].sort((a,b)=>a.iso<b.iso?1:-1).map(s=>`<li><span>${fd(s.iso)} ${esc(s.tema||'Sem tema')}</span><strong>${nf(s.n)} de ${nf(s.m,0)}</strong><button class="link" data-a="delred" data-v="${s.id}">Excluir</button></li>`).join('')}</ul>`:''}</div></div>
  ${wk.length?`<h2>Onde focar agora</h2><ul class="bars st2">${wk.map(([d,p])=>`<li><div><span>${DISC[d].n}</span><i><b style="width:${p*100}%"></b></i><strong>${nf(p*100,0)}%</strong></div></li>`).join('')}</ul><p>${wk.slice(0,2).map(x=>DISC[x[0]].n).join(' e ')} ${wk.length>1?'têm':'tem'} o menor aproveitamento nos últimos simulados.</p><button class="btn sm" data-a="boost" data-v="${wk.slice(0,2).map(x=>x[0]).join(',')}">Dar mais tempo a ${wk.length>1?'elas':'ela'} no cronograma</button>`:''}
  ${folha()}
  ${quadro()}
  ${onde()}
  <h2>Questões que você treinou</h2>${Object.keys(S.rq).length?rqSum(Object.entries(S.rq)):'<p>Nenhuma ainda. O resultado do treino aparece aqui, por matéria.</p><a class="btn sm sec" href="#treinar">Treinar questões</a>'}</section>`}
function chart(){const s=$('#gr');if(!s)return;const g=goal(S.cfg),l=[...S.sims].sort((a,b)=>a.iso<b.iso?-1:1),w=s.clientWidth||600,h=220,L=46,R=84,Tp=14,B=28,x=i=>l.length>1?L+(w-L-R)*i/(l.length-1):L+(w-L-R)/2,y=p=>Tp+(h-Tp-B)*(1-p/100);
  const al=g.tri?(g.safe?(triNeed(g.safe,S.sim2.red||redDef(g.min||g.safe)).n??45)/45*100:null):g.safe&&g.N?g.safe/g.N*100:null,pt=l.map((a,i)=>[x(i),y(a.t/a.N*100)]);
  s.setAttribute('viewBox',`0 0 ${w} ${h}`);s.style.height=h+'px';
  s.innerHTML=[0,50,100].map(v=>`<line x1="${L}" x2="${w-R}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end">${v}%</text>`).join('')+(al?`<line x1="${L}" x2="${w-R}" y1="${y(al)}" y2="${y(al)}" class="al"/><text x="${w-R+6}" y="${y(al)+4}" class="alt">Meta ${nf(al,0)}%</text>`:'')+(pt.length>1?`<polyline points="${pt.map(p=>p.join()).join(' ')}"/>`:'')+pt.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="5"/><circle cx="${p[0]}" cy="${p[1]}" r="18" class="ht" data-tip="${fd(l[i].iso)}: ${l[i].t} de ${l[i].N} (${nf(l[i].t/l[i].N*100,0)}%)" data-x="${p[0]}" data-y="${p[1]}"/>`).join('')+(l.length?`<text x="${pt[0][0]}" y="${h-6}" text-anchor="middle">${fd(l[0].iso)}</text>`:'')+(l.length>1?`<text x="${pt[pt.length-1][0]}" y="${h-6}" text-anchor="middle">${fd(l[l.length-1].iso)}</text>`:'')}
document.addEventListener('pointerover',e=>{const t=$('#tip');if(!t)return;const c=e.target.closest&&e.target.closest('.ht');if(c){t.hidden=false;t.textContent=c.dataset.tip;t.style.left=c.dataset.x+'px';t.style.top=c.dataset.y+'px'}else t.hidden=true});

/* ---------- acervo: vestibulares sem contagem de porcentagem ---------- */
const XN={uem:'UEM',upe:'UPE',unb:'UnB',pas:'PAS UnB',ita:'ITA',ime:'IME',espcex:'EsPCEx',afa:'AFA',naval:'Escola Naval',efomm:'EFOMM',ufsc:'UFSC',uerj:'Uerj',fempar:'Fempar',fgv:'FGV-SP',einstein:'Einstein',mackenzie:'Mackenzie',pucsp:'PUC-SP',fatec:'Fatec',unifesp:'Unifesp',famerp:'Famerp',santacasa:'Santa Casa de SP',fmabc:'FMABC',unip:'Unip Medicina',famema:'Famema',insper:'Insper',ufabc:'UFABC',ufscar:'UFSCar',fmj:'FMJ Jundiaí',sirio:'Sírio-Libanês',pasusp:'Pasusp',bp:'BP Medicina',saocamilo:'São Camilo',unisa:'Unisa'};
const exN=e=>EX[e]?EX[e].n:XN[e]||e;
let AC=null,acErr=false,acLoad=false;const PV={};
async function loadAC(){if(AC||acLoad||!CC)return;acLoad=true;acErr=false;try{const r=await fetch('ac.json'+VQ());if(!r.ok)throw 0;const j=await r.json();
  j.q.forEach(a=>{const P=j.p[a[0]],d=j.d[a[3]],k=a[4]<0?d:CC.k[a[4]],o={nv:1,e:P[0],y:P[1],n:a[1],v:a[2],d,k,ty:'',img:0,p:null,m:a[5]===2&&!WEB&&P[0]!=='ita'&&P[0]!=='ime'?4:a[5],fm:a[6],g:a[7],pg:a[8]||'',num:a[1],w:a[9],h:a[10],pr:a[0],ob:P[5]&2?1:0};o.id=`${P[4]}-q${String(a[1]).padStart(3,'0')}${a[2]}`;QI[o.id]=o});AC=j}catch(e){acErr=true}acLoad=false;pvC=null;if(view!=='plano')render()}
const acP=q=>AC.p[q.pr];
const resUrl=q=>{const R=q.nv&&acP(q)[6];const x=R&&R[3]&&R[3][q.n];return x===0?'':x?R[0]+x+'.gif':R&&!q.v?R[0]+String(q.n).padStart(R[1],'0')+(R[2]?q.g.toLowerCase():'')+'.gif':''};
// prova dividida em arquivos: P[7]=[[de,até,arquivo ou 0 ou '*' (só a imagem da resolução),desconto no número impresso]]
const pePr=q=>((q.nv&&acP(q)[7])||[]).find(z=>q.n>=z[0]&&q.n<=z[1])||[0,0,0,0];
const nImp=q=>q.nv?q.n-pePr(q)[3]:q.num;
const uDe=q=>(q.nv?(pePr(q)[2]==='*'?resUrl(q):pePr(q)[2])||acP(q)[3]:CC.u[q.u])+(q.pg&&(q.nv||/\.pdf/i.test(CC.u[q.u]))?'#page='+q.pg:'');
const anosDe=ex=>{const s=new Set(ex&&EX[ex]?incY(ex):ex?[]:Array.from({length:12},(_,i)=>2016+i));if(AC)AC.p.forEach(p=>{if(!ex||p[0]===ex)s.add(p[1])});return[...s].sort((a,b)=>b-a)};
const nEx=x=>{const T=contaEx();return T[x]?` (${nf(T[x].n,0)})`:''};
const exOpts=v=>opt('','Todos',v)+`<optgroup label="Com análise de porcentagens">${CX.map(x=>opt(x,EX[x].n+nEx(x),v)).join('')}</optgroup>`+(AC?`<optgroup label="Outros vestibulares">${Object.keys(XN).filter(x=>AC.p.some(p=>p[0]===x)).sort((a,b)=>(contaEx()[b]||{n:0}).n-(contaEx()[a]||{n:0}).n).map(x=>opt(x,XN[x]+nEx(x),v)).join('')}</optgroup>`:'');
/* resposta: letra, soma ou certo/errado */
const SOMA=q=>q.e==='ufsc'?[1,2,4,8,16,32,64]:[1,2,4,8,16];
const gDe=q=>q.fm===2?q.g:q.fm===3?(q.g==='C'?0:1):LT.indexOf(q.g);
const rTx=(id,j)=>{const q=QI[id];return q&&q.fm===2?`a soma ${String(j).padStart(2,'0')} (${SOMA(q).filter(n=>j&n).map(n=>String(n).padStart(2,'0')).join(' + ')})`:q&&q.fm===3?['Certo','Errado'][j]:LT[j]};
function resposta(id,a,g){const q=QI[id];
  if(q.fm===2){const s=a!=null?a:ui.som||0,f=a!=null;return`<p class="hint">Marque todas as proposições corretas. Vale a soma.</p><div class="lts som" role="group" aria-label="Proposições corretas">${SOMA(q).map(n=>`<button data-a="som" data-n="${n}" ${f?'disabled':''} aria-pressed="${!!(s&n)}" class="${f&&g>=0?(g&n?'ok':s&n?'no':''):s&n?'mk':''}">${String(n).padStart(2,'0')}</button>`).join('')}</div>${f?'':`<button class="btn sm" data-a="resp" data-v="${id}" data-j="${s}" ${s?'':'disabled'}>Conferir${s?` a soma ${String(s).padStart(2,'0')}`:''}</button>`}`}
  if(q.fm===3)return`<div class="lts ce" role="group" aria-label="Julgue o item">${['Certo','Errado'].map((x,j)=>`<button data-a="resp" data-v="${id}" data-j="${j}" ${a!=null?'disabled':''} class="${a!=null&&g===j?'ok':a===j?'no':''}">${x}</button>`).join('')}</div>`;
  return letras(id,nAlt(q),a,g)}

/* ---------- busca por palavra ---------- */
const BD=['mat','fis','qui','bio','his','geo','fil','soc','por','lit','ing','esp','art'];
/* devolve null enquanto o índice não chegou */
function achar(t,d){const w=nz(t).match(/[a-z0-9]{3,}/g);if(!w)return new Set();const o=new Set();let falta=0;for(const x of d?[d]:BD){const j=J(`bu/${x}.json`);if(!j){if(!jErr(`bu/${x}.json`))falta=1;continue}for(const id in j){const s=' '+j[id];if(w.every(p=>s.includes(' '+(p.length>5?p.slice(0,-1):p))))o.add(id)}}return falta?null:o}
function lista(q){const n=ui.ln||12;return`<ul class="qr lst">${q.ids.slice(0,n).map(id=>{const r=S.rq[id];return`<li><div><strong>${isC(id)?'Questão criada':esc(qName(QI[id]))}</strong><span>${esc(rot(kOf(id)))}, ${noSite(id)?'inteira no site':'abre na prova original'}${r?r.r?', você acertou':', você errou':''}</span>${S.nt[id]?`<span class="ntl">${esc(S.nt[id])}</span>`:''}</div><button class="btn sm sec" data-a="ir" data-v="${id}">${r?'Refazer':'Resolver'}</button></li>`}).join('')}</ul>${q.ids.length>n?`<button class="link" data-a="lmais">Mostrar mais</button>`:''}`}

/* ---------- treino do dia ---------- */
const ac3=()=>{const o={};for(const id in S.rq){const k=kOf(id);if(!k||!k.includes('.'))continue;(o[k]=o[k]||[0,0])[1]++;o[k][0]+=S.rq[id].r}return o};
/* teste inicial: duas questões de cada matéria da prova, todas inteiras no site */
function diag(ex){const s=Math.random()+'',ord=l=>l.sort((a,b)=>hs(a+s)-hs(b+s));return Object.keys(discs(ex,S.cfg?S.cfg.lang:'ing')).flatMap(d=>{const l=ord(pool({...F0(),d,so:1}).filter(i=>isC(i)||(!QI[i].nv&&QI[i].m<3))),a=l.filter(i=>!isC(i)&&QI[i].e===ex),r=[...a.slice(0,1),...l.filter(i=>isC(i)).slice(0,1)];return[...r,...l.filter(i=>!r.includes(i))].slice(0,2)})}
/* quanto cada assunto ainda pode render: peso na prova vezes a parte que o aluno erra */
function ganho(){const W=weights(S.cfg,false),A=ac3();return Object.keys(W).map(k=>{const[a,n]=A[k]||[0,0],p=(a+1.2)/(n+3);return{k,w:W[k],a,n,g:W[k]*(1-((S.top[k]||{}).s===2&&!n?.8:p))}}).sort((x,y)=>y.g-x.g)}
function doDia(){const out=[],por={},T=new Set((P()?dayItems(today()):[]).filter(x=>x.t).map(x=>x.t)),
    bem=dueErr().filter(x=>x.rq&&(isC(x.rq)||QI[x.rq])&&noSite(x.rq)).slice(0,3).map(x=>x.rq);bem.forEach(i=>out.push(i));
  const ks=[...T,...ganho().map(x=>x.k)];
  for(const k of ks){if(out.length>=10)break;const d=k.split('.')[0];if((por[d]||0)>=2)continue;const l=escolhe(k,1,{fora:out,sal:nRq()})[0];if(l&&noSite(l)&&!S.rq[l]){out.push(l);por[d]=(por[d]||0)+1}}
  return out}
function onde(){const N=goal(S.cfg).e.N||0,l=ganho().slice(0,8),mx=l[0]?l[0].g:1;return`<h2>Onde você ganha mais pontos</h2><p class="hint">Junta o peso do assunto na sua prova com o que você ainda erra. Sem questões feitas, vale só o peso.</p><ul class="gp">${l.map(x=>`<li><div><strong>${esc(tn(x.k))}</strong><span>${DISC[x.k.split('.')[0]].n}, ${nf(x.w*100)}% da prova${N&&x.w*N>=.5?`, perto de ${nf(x.w*N)} ${pl(Math.round(x.w*N),'questão','questões')}`:''}. ${x.n?`Você acertou ${x.a} de ${x.n}.`:'Você ainda não treinou.'}</span><i><b style="width:${x.g/mx*100}%"></b></i></div><button class="btn sm sec" data-a="tr" data-t="${x.k}">Treinar</button></li>`).join('')}</ul>`}

/* ---------- cartões de revisão ---------- */
const FDIA=[1,3,7,21,60];
const rj=d=>J(`r/${d}.json`);
const resumo=k=>{const[d,t]=k.split('.'),j=rj(d);return j&&j[t]};
const fcOk=id=>{const m=/^([a-z]{3})\.([a-z0-9]{2,12})\.(\d{1,2})$/.exec(id);return!!m&&own2(DISC,m[1])&&own2(DISC[m[1]].t,m[2])};
const fcDue=()=>Object.keys(S.fc).filter(i=>S.fc[i][1]<=today()&&fcOk(i));
/* fila: os vencidos primeiro; depois, novos do assunto ou da matéria */
function fcFila(k){const v=fcDue().filter(i=>!k||i.startsWith(k+'.')).slice(0,20),n=[];if(k){const[d,t]=k.split('.'),j=rj(d);if(!j)return null;for(const x of t?[t]:Object.keys(DISC[d].t))(j[x]?j[x][1]:[]).forEach((_,i)=>{const id=`${d}.${x}.${i}`;if(!S.fc[id])n.push(id)})}
  const l=k&&!k.includes('.')?n.sort((a,b)=>hs(a+today())-hs(b+today())):n;return[...v,...l].slice(0,k&&k.includes('.')?12:15)}
function vCard(){const c=ui.fc,id=c.ids[c.i];if(!id)return`<section class="wrap trn"><h1 class="pt">Cartões revisados</h1><p>Você lembrou ${c.r} de ${c.ids.length}. Os que esqueceu voltam amanhã.</p><div class="acts"><button class="btn" data-a="fcfim">Voltar para a revisão</button></div></section>`;
  const[d,t,n]=id.split('.'),j=rj(d);if(!j)return`<section class="wrap"><p class="miss">${jErr(`r/${d}.json`)?`Os cartões não carregaram. <button class="tl" data-a="jre" data-v="r/${d}.json">Tentar de novo</button>`:'Carregando os cartões.'}</p></section>`;
  const x=(j[t]&&j[t][1][+n])||['Cartão retirado','Siga para o próximo.'];
  return`<section class="wrap trn"><h1 class="pt">Cartão ${c.i+1} de ${c.ids.length}</h1><article class="qc fcard" id="qc"><p class="qh"><span>${DISC[d].n}, ${esc(tn(d+'.'+t))}</span></p><p class="ff">${esc(x[0])}</p>${c.v?`<p class="fv" role="status">${esc(x[1])}</p><div class="acts"><button class="btn" data-a="fcr" data-r="1">Lembrei</button><button class="btn sec" data-a="fcr" data-r="0">Não lembrei</button></div>`:`<div class="acts"><button class="btn" data-a="fcv">Mostrar a resposta</button></div><p class="hint">Tente responder de cabeça antes de mostrar.</p>`}</article><button class="link" data-a="fcfim">Parar por aqui</button></section>`}
function cartoes(){const n=fcDue().length,t=Object.keys(S.fc).length;return`<div class="cbox"><h2>Cartões de revisão</h2><p>${n?`<strong>${n} ${pl(n,'cartão volta','cartões voltam')} hoje.</strong> `:t?'Nenhum cartão para hoje. ':''}Pergunta na frente, resposta atrás. O que você lembra volta cada vez mais tarde: 3, 7, 21 e 60 dias.</p>${n?`<div class="acts"><button class="btn sm" data-a="fcgo">Revisar os cartões de hoje</button></div>`:''}<h3>Começar cartões novos de</h3><div class="chips sm">${Object.keys(DISC).map(d=>`<button data-a="fcgo" data-v="${d}">${DISC[d].n}</button>`).join('')}</div>${t?`<p class="hint">Você já tem ${t} ${pl(t,'cartão','cartões')} em revisão.</p>`:''}</div>`}

/* ---------- prova completa ---------- */
const FGV='Gabarito do Curso Objetivo, não oficial.';
const PK='guache-prova';
let pvC=null;
function provas(){if(pvC&&pvC.ac===!!AC)return pvC;const G={},o=[];
  for(const id in QI){const q=QI[id];if(!q.m||q.m===3)continue;if(!q.nv&&(q.e==='unesp'||(q.e==='ufpr'&&q.y!==2027)||(q.e==='unicamp'&&q.y===2026)||(q.e==='enem'&&q.y===2026)||(q.e==='fuvest'&&q.y===2027)))continue;const k=q.nv?'n'+q.pr:`v${q.e}.${q.y}.${q.u}`;(G[k]=G[k]||[]).push(q)}
  for(const k in G){const l=G[k],q=l[0],m={},alt={};l.forEach(x=>{if(!q.nv&&x.v==='x')return;const n=+x.num;if(q.nv?x.v==='b':(q.e==='enem'&&x.v==='e'||q.e==='ufpr'&&x.v==='b'))alt[n]=x;else m[n]=x});
    const ns=Object.keys({...m,...alt}).map(Number).sort((a,b)=>a-b);let a=ns[0],z=ns[ns.length-1];if(q.e==='enem'){a=z<=90?1:91;z=z<=90?90:180}else if(a<4)a=1;const T=z-a+1;if(ns.length<15||ns.length/T<.85)continue;
    const P=q.nv?acP(q):null;o.push({k:q.nv?P[4]:`${q.e}.${q.y}.${a}`,e:q.e,y:q.y,t:q.nv?P[2]:q.e==='enem'?(a===1?'1º dia':'2º dia'):q.e==='ufrgs'?(({a:1,b:2,c:3,d:4})[q.v]||1)+'º dia':'1ª fase',u:q.nv?P[3]:CC.u[q.u],a,z,m,alt:Object.keys(alt).length?alt:null,T:ns.length,nt:[ESP[q.e+'.'+q.y],P&&P[5]&2?FGV:'',P&&P[5]&1?'O arquivo traz a resolução junto, então cubra a resposta.':''].filter(Boolean).join(' ')})}
  o.sort((a,b)=>b.y-a.y||a.t.localeCompare(b.t,'pt-BR'));o.ac=!!AC;return pvC=o}
const pvSalva=()=>{try{ui.pv?localStorage.setItem(PK,JSON.stringify(ui.pv)):localStorage.removeItem(PK)}catch(e){}};
function pvLe(){try{const m=JSON.parse(localStorage.getItem(PK)||'null');if(m&&typeof m.k==='string'&&m.a&&typeof m.a==='object'&&!Array.isArray(m.a)&&Number.isFinite(m.t0)&&provas().some(p=>p.k===m.k))return{k:m.k,a:m.a,t0:m.t0,l:m.l?1:0,fim:Number.isFinite(m.fim)?m.fim:undefined}}catch(e){}return null}
const pvQ=(p,n,l)=>(l&&p.alt&&p.alt[n])||p.m[n];
const pvCerta=(q,r)=>r!=null&&r===gDe(q);
function pvNota(p,m){const o={c:0,e:0,b:0,by:{},er:[],ce:[0,0]};for(let n=p.a;n<=p.z;n++){const q=pvQ(p,n,m.l);if(!q)continue;const r=m.a[n],ok=pvCerta(q,r);if(r==null)o.b++;else if(ok)o.c++;else{o.e++;o.er.push(q)}if(q.fm===3&&r!=null)o.ce[ok?0:1]++;if(q.d){(o.by[q.d]=o.by[q.d]||[0,0])[1]++;o.by[q.d][0]+=ok}}return o}
function linha(p,n,m){const q=pvQ(p,n,m.l),r=m.a[n],f=m.fim;if(!q)return`<li class="sg"><b>${n}</b><em>sem gabarito</em></li>`;const g=gDe(q);
  if(q.fm===2)return`<li class="${f?pvCerta(q,r)?'ok':'no':''}"><b>${n}</b><input id="pv${n}" data-pv="${n}" type="number" inputmode="numeric" min="0" max="127" value="${r??''}" ${f?'disabled':''} aria-label="Soma da questão ${n}" placeholder="soma">${f?`<em>${String(g).padStart(2,'0')}</em>`:''}</li>`;
  const L=q.fm===3?['C','E']:[...LT.slice(0,nAlt(q))];return`<li class="${f?r==null?'br':pvCerta(q,r)?'ok':'no':''}"><b>${n}</b>${L.map((x,j)=>`<button data-a="pvm" data-n="${n}" data-j="${j}" ${f?'disabled':''} aria-pressed="${r===j}" class="${f&&g===j?'gb':''}" aria-label="Questão ${n}, ${x}">${x}</button>`).join('')}</li>`}
function corte(p,o){if(!S.cfg)return'';const op=getOp(S.cfg);if(op.ex!==p.e||op.own)return'';const mi=Object.keys(EX[p.e].mods).indexOf(S.cfg.mod),v=(op.cut[p.y]||[])[mi];if(v==null||EX[p.e].tri)return'';const N=NQ(p.e,p.y),e=Math.round(o.c/p.T*N);return`<p>${e>=v?'<mark>Você passaria da 1ª fase.</mark>':`Faltaram ${v-e} ${pl(v-e,'acerto','acertos')}.`} O corte de ${esc(op.c)} em ${p.y} foi ${v} de ${N}${p.T<N?`, e a sua nota equivale a ${e}`:''}.</p>`}
function vProvas(){if(!CC||(!AC&&!acErr))return`<section class="wrap"><h1 class="pt">Prova completa</h1><p class="miss">${ccErr?'As provas não carregaram. <button class="tl" data-a="ccl">Tentar de novo</button>':'Carregando as provas.'}</p></section>`;
  const L=provas();if(ui.pv===undefined)ui.pv=pvLe();const m=ui.pv,p=m&&L.find(x=>x.k===m.k);
  if(!p){const es=[...new Set(L.map(x=>x.e))],ex=ui.pe&&es.includes(ui.pe)?ui.pe:S.cfg&&es.includes(getOp(S.cfg).ex)?getOp(S.cfg).ex:'fuvest',l=L.filter(x=>x.e===ex);
    return`<section class="hero slim"><div class="wrap"><h1>Provas</h1>${troca(0)}<p class="lead">Abra a prova oficial em outra aba, marque aqui no cartão-resposta e receba a correção na hora.</p><div class="flt"><div><label for="p_ex">Vestibular</label><select id="p_ex">${es.sort((a,b)=>[...CX,...Object.keys(XN)].indexOf(a)-[...CX,...Object.keys(XN)].indexOf(b)).map(x=>opt(x,`${exN(x)} (${L.filter(y=>y.e===x).length})`,ex)).join('')}</select></div></div></div></section>
    <section class="wrap">${acErr?'<p class="miss">Parte das provas não carregou. <button class="tl" data-a="acl">Tentar de novo</button></p>':''}<h2>${exN(ex)} <em>${l.length} ${pl(l.length,'prova','provas')}</em></h2><ul class="log pvs">${l.map(x=>{const r=S.pc.filter(y=>y.k===x.k).pop();return`<li><span><strong>${x.y}</strong> ${esc(x.t||'Prova única')} <em>${x.T} questões com gabarito${r?`. Você fez ${r.t} de ${r.N} em ${fd(r.iso)}`:''}</em></span><button class="btn sm ${r?'sec':''}" data-a="pvgo" data-v="${esc(x.k)}">${r?'Refazer':'Fazer'}</button></li>`}).join('')}</ul>
    <p class="hint">Entram aqui só as provas em que pelo menos 85% das questões têm gabarito. ${ex==='unesp'?'':'O gabarito é o oficial, a não ser quando a prova avisa.'}</p></section>`}
  const o=pvNota(p,m),f=m.fim,fe=Object.keys(m.a).length,ns=Array.from({length:p.z-p.a+1},(_,i)=>p.a+i),tit=`${exN(p.e)} ${p.y}${p.t?', '+p.t:''}`,ds=Object.entries(o.by).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]),eI=o.er.filter(q=>q.id&&!(S.errs.some(e=>e.rq===q.id&&!e.ok)));
  return`<section class="hero slim"><div class="wrap">${f?`<h1>${o.c} de ${p.T} certas</h1><p class="lead">${esc(tit)}, em ${smT(m)} minutos. ${o.e} ${pl(o.e,'errada','erradas')} e ${o.b} em branco.</p>${corte(p,o)}${o.ce[0]+o.ce[1]?`<p>Nos itens de certo ou errado, cada erro anula um acerto. Seu saldo é ${o.ce[0]-o.ce[1]}.</p>`:''}<div class="acts">${eI.length?`<button class="btn" data-a="pverr">Guardar as ${eI.length} erradas na revisão</button>`:''}<button class="btn sec" data-a="pvsai">Escolher outra prova</button></div>`
    :`<h1>${esc(tit)}</h1><p class="lead"><span id="pvt">${smT(m)}</span> de prova, ${fe} de ${p.T} marcadas.</p>${p.nt?`<p>${esc(p.nt)}</p>`:''}<div class="acts"><a class="btn" href="${esc(p.u)}" target="_blank" rel="noopener">Abrir a prova</a><button class="btn sec" data-a="pvfim">${ui.pc?`Faltam ${p.T-fe}. Toque de novo para corrigir`:'Terminar e corrigir'}</button><button class="link" data-a="pvsai">${ui.ps?'Toque de novo para apagar as marcações':'Desistir'}</button></div>${p.alt?`<p class="lb">Língua estrangeira</p>${seg('pvl',[[0,'Inglês'],[1,'Espanhol']],m.l)}`:''}`}</div></section>
  <section class="wrap">${f&&ds.length?`<h2>Por matéria</h2><ul class="bars st2">${ds.map(([d,[a,b]])=>`<li><div><span>${DISC[d].n}</span><i><b style="width:${a/b*100}%"></b></i><strong>${a} de ${b}</strong></div></li>`).join('')}</ul>${ns.some(n=>(pvQ(p,n,m.l)||{}).nv)?'<p class="hint">Nesta prova, a matéria de cada questão foi definida por classificação automática e pode ter erros.</p>':''}`:''}
  <h2>Cartão-resposta</h2>${f?'<p class="hint">A letra com contorno amarelo é a correta.</p>':''}<ol class="crt">${ns.map(n=>linha(p,n,m)).join('')}</ol>${f?'':`<div class="acts"><button class="btn" data-a="pvfim">${ui.pc?`Faltam ${p.T-fe}. Toque de novo para corrigir`:'Terminar e corrigir'}</button></div>`}</section>`}
setInterval(()=>{const n=$('#pvt');if(n&&ui.pv&&!ui.pv.fim)n.textContent=smT(ui.pv)},1000);
function pvFim(){const m=ui.pv,p=provas().find(x=>x.k===m.k),o=pvNota(p,m);m.fim=Date.now();for(let n=p.a;n<=p.z;n++){const q=pvQ(p,n,m.l);if(q&&q.id&&m.a[n]!=null)S.rq[q.id]={r:pvCerta(q,m.a[n])?1:0,iso:today()}}S.pc.push({id:nid(),k:m.k,iso:today(),t:o.c,N:p.T});S.pc=S.pc.slice(-200);
  if(EX[p.e]){const d={},dn={};for(const x in o.by){d[x]=o.by[x][0];dn[x]=o.by[x][1]}S.sims.push({id:nid(),iso:today(),ex:p.e,N:p.T,t:o.c,d,dn})}save();pvSalva()}

/* ---------- o que há no acervo ---------- */
function acervo(){if(!AC)return'';const T={};for(const id in QI){const q=QI[id];if(!q.m)continue;const x=T[q.e]=T[q.e]||{n:0,s:0,a:9999,z:0};x.n++;if(q.m<3)x.s++;x.a=Math.min(x.a,q.y);x.z=Math.max(x.z,q.y)}const l=Object.entries(T).sort((a,b)=>b[1].n-a[1].n),n=sum(l.map(x=>x[1].n)),s=sum(l.map(x=>x[1].s));
  return`<details class="raw cov"><summary>O que há no acervo e o que ainda falta</summary><p>${nf(n,0)} questões reais com gabarito, e mais ${nf(sum(Object.values(NQC).map(d=>sum(Object.values(d)))),0)} criadas. ${nf(s,0)} reais aparecem inteiras aqui.</p><div class="tb"><table class="yt"><thead><tr><th>Vestibular</th><th>Edições</th><th>Com gabarito</th><th>Inteiras aqui</th></tr></thead><tbody>${l.map(([e,x])=>`<tr><td>${exN(e)}</td><td>${x.a===x.z?x.a:x.a+' a '+x.z}</td><td>${nf(x.n,0)}</td><td>${nf(x.s,0)}</td></tr>`).join('')}</tbody></table></div>
  <p><strong>Por que algumas abrem na prova original:</strong> elas usam textos, tirinhas ou fotos de outros autores, dependem de um texto comum a várias questões, ou o recorte automático não ficou bom.</p>
  <p><strong>O que falta:</strong> não encontramos gabarito oficial em formato que desse para ler da UEL, da Unifesp, da maior parte da Uerj e da UFRGS, e da UFSC antes de 2024. PUCs, Mackenzie e Insper não entraram. FGV-SP e Einstein têm só a prova completa de 2026. Em cada edição pode faltar uma ou outra questão.</p>
  <p><strong>Matéria e assunto:</strong> nos vestibulares novos e nas edições antigas, a classificação é automática. Numa amostra de 80 questões lidas, perto de 9 em cada 10 estavam na matéria certa. O assunto só aparece quando a confiança é alta, e essas questões não entram nas porcentagens de Matérias.</p>
  <p>Fonte dos enunciados e gabaritos: provas oficiais de cada instituição, reunidas em <a href="https://huggingface.co/datasets/bsvaz/banco-de-questoes" target="_blank" rel="noopener">banco-de-questoes</a>.</p></details>`}


/* ---------- trocar de meta ---------- */
/* o que a pessoa digita: "frj medicina", "med usp", "ita"... cada palavra precisa aparecer em algum lugar da opção */
const APEL={med:'medicina',adm:'administracao',eng:'engenharia',psico:'psicologia',odonto:'odontologia',vet:'veterinaria',arq:'arquitetura',comp:'computacao',cc:'computacao',jorn:'jornalismo',eco:'economia',enem:'enem'};
const txOp=o=>nz(`${o.c} ${o.uni} ${o.l} ${EX[o.ex].n}${EX[o.ex].tri?' enem sisu':''}`);
function achaOp(t){const w=(nz(t).match(/[a-z0-9]+/g)||[]).filter(x=>!['de','da','do','na','no','em','e','a','o'].includes(x));if(!w.length)return[];
  return OP.map(o=>{const s=txOp(o),p=s.split(/[^a-z0-9]+/);let v=0;for(const x of w){const y=APEL[x]||x;if(p.includes(y))v+=3;else if(p.some(q=>q.startsWith(y)))v+=2;else if(s.includes(y))v+=1;else return null}return[v,o]}).filter(Boolean).sort((a,b)=>b[0]-a[0]||a[1].c.localeCompare(b[1].c,'pt-BR')).map(x=>x[1])}
const modDe=(ex,m)=>EX[ex].mods[m]?m:Object.keys(EX[ex].mods)[0];
const cfgDe=(op,mod,cu)=>{const c=S.cfg,o=getOp({op,cname:c.cname}),e=EX[o.ex],mesmo=getOp(c).ex===o.ex;return{...JSON.parse(JSON.stringify(c)),op,curso:o.own?'*':o.c,mod:modDe(o.ex,mod||c.mod),also:c.also.filter(x=>x!==o.ex),date:mesmo?c.date:e.data,start:today()>c.start?today():c.start,lang:e.rec.esp?c.lang:'ing',custom:cu||null}};
const metaTx=(op,mod,cu)=>{const g=goal(cfgDe(op,mod,cu));return g.safe?(g.tri?`${nf(g.safe,0)} pontos no Enem`:`${g.safe} de ${g.N} acertos`):'sem corte encontrado'};
const nomeOp=o=>`${o.c}, ${o.uni}`;
function vTroca(){const c=S.cfg,o=getOp(c),n=ui.nv;
  if(n&&getOp({op:n.op})){const no=getOp({op:n.op,cname:c.cname}),nc=cfgDe(n.op,n.mod,n.cu),a=goal(c),b=goal(nc),e=EX[no.ex],rq=Object.keys(S.rq).length,bl=Object.keys(S.log).length,mt=g=>g.safe?(g.tri?nf(g.safe,0)+' pontos':`${g.safe} de ${g.N}`):'sem corte';
    return`<section class="hero"><div class="wrap two"><div><h1>${esc(nomeOp(no))}</h1><p class="lead">${esc(no.l)}</p>
    <label for="nmod">Modalidade de concorrência</label><select id="nmod">${Object.entries(e.mods).map(([k,v])=>`<option value="${k}" ${k===nc.mod?'selected':''}>${esc(v)}</option>`).join('')}</select>
    <div class="acts"><button class="btn" data-a="trok">Trocar para esta meta</button><button class="link" data-a="trno">Escolher outra</button></div></div>
    <div class="prev"><dl class="dp"><div><dt></dt><dd>Hoje</dd><dd>Nova meta</dd></div><div><dt>Vestibular</dt><dd>${EX[o.ex].n}</dd><dd><strong>${e.n}</strong></dd></div><div><dt>Meta</dt><dd>${mt(a)}</dd><dd><strong>${mt(b)}</strong></dd></div><div><dt>Prova</dt><dd>${fd(c.date,{day:'numeric',month:'short',year:'numeric'})}</dd><dd><strong>${fd(nc.date,{day:'numeric',month:'short',year:'numeric'})}</strong></dd></div></dl></div></div></section>
    <section class="wrap"><div class="cols"><div><h2>O que continua</h2><p>${[bl?`${bl} ${pl(bl,'bloco estudado','blocos estudados')}`:'',rq?`${nf(rq,0)} ${pl(rq,'questão feita','questões feitas')}`:'',S.errs.length?`${S.errs.length} ${pl(S.errs.length,'erro anotado','erros anotados')}`:'',S.sims.length?`${S.sims.length} ${pl(S.sims.length,'simulado','simulados')}`:''].filter(Boolean).join(', ')||'Tudo o que você fizer'}${bl||rq?', além de':' continua salvo, junto com'} questões guardadas, cartões, prazos e horários.</p></div>
    <div><h2>O que muda</h2><p>O peso dos assuntos, a nota que você precisa e o cronograma de hoje em diante. A meta de ${esc(nomeOp(o))} fica guardada aqui, e você volta para ela quando quiser.</p>${nc.date===e.data?`<p class="hint">A data da prova de 2027 é uma projeção. Ajuste em Plano quando o edital sair.</p>`:''}</div></div></section>`}
  const t=ui.nq||'',l=achaOp(t).filter(x=>x.id!==c.op),k=ui.nl||12,W=['Medicina','Direito','Administração','Psicologia','Engenharia','Computação','Economia'],U=[...new Set(OP.map(x=>x.uni))].slice(0,12);
  const li=x=>`<li><button data-a="trv" data-v="${esc(x.id)}"><span><strong>${esc(nomeOp(x))}</strong><em>${esc(x.l)}</em></span><b>${metaTx(x.id)}</b></button></li>`;
  return`<section class="hero"><div class="wrap"><h1>Para onde você quer ir agora?</h1><p class="lead">Sua meta hoje é ${esc(nomeOp(o))}. Trocar não apaga nada do que você já fez.</p>
  <label for="nq">Curso, faculdade ou os dois</label><input id="nq" type="search" maxlength="60" autocomplete="off" value="${esc(t)}" placeholder="medicina ufrj"></div></section>
  <section class="wrap" id="nres">${trocaLista(t,l,k,li,W)}</section>`}
function trocaLista(t,l,k,li,W){const M=S.mt||[];
  if(t.trim())return l.length?`<h2>${l.length} ${pl(l.length,'opção','opções')}</h2><ul class="opl">${l.slice(0,k).map(li).join('')}</ul>${l.length>k?'<button class="link" data-a="trm">Mostrar mais</button>':''}<p class="hint">A meta mostrada vale para a modalidade que você usa hoje. Dá para mudar no próximo passo.</p>`:`<div class="empty"><p><strong>Não encontramos "${esc(t)}" na lista.</strong> Tente só o curso ou só a sigla da faculdade.</p><button class="btn sm sec" data-a="troutro">Cadastrar outro curso</button></div>`;
  return`${M.length?`<h2>Metas que você guardou</h2><ul class="opl">${M.map((m,i)=>{const o=getOp(m);return o?`<li><button data-a="trs" data-i="${i}"><span><strong>${esc(nomeOp(o))}</strong><em>${esc(o.l)}</em></span><b>${metaTx(m.op,m.mod,m.custom)}</b></button><button class="link" data-a="trx" data-i="${i}" aria-label="Tirar ${esc(nomeOp(o))} da lista">Tirar</button></li>`:''}).join('')}</ul>`:''}
  <h2>Comece por um curso</h2><div class="chips">${W.map(x=>`<button data-a="trc" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div><h2>Ou por uma faculdade</h2><div class="chips">${[...new Set(OP.map(x=>x.uni))].slice(0,30).map(x=>`<button data-a="trc" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div><p><button class="link" data-a="troutro">Meu curso não está aqui</button></p>`}
function trocar(){const n=ui.nv,c=S.cfg,v={op:c.op,mod:c.mod,custom:c.custom||null,cname:c.cname||''},nc=cfgDe(n.op,n.mod,n.cu);if(n.cn)nc.cname=n.cn;
  S.mt=[v,...(S.mt||[]).filter(m=>m.op!==v.op&&m.op!==nc.op)].slice(0,6);S.cfg=nc;S.sim2={};ui.nv=null;ui.nq='';ui.cx=null;ui.tf=ui.tq=null;ui.vex=getOp(nc).ex;timer=null;replan();view='';location.hash='hoje';toast(`Meta trocada para ${nomeOp(getOp(nc))}. Seu progresso continua aqui.`);render()}

/* ---------- se a prova fosse hoje ---------- */
/* aproveitamento por matéria nas questões treinadas, puxado para o chute enquanto há poucas */
const acD=()=>{const o={};for(const id in S.rq){const k=kOf(id);if(!k)continue;const d=k.split('.')[0];(o[d]=o[d]||[0,0])[1]++;o[d][0]+=S.rq[id].r}return o};
function hojeNota(){const g=goal(S.cfg),q=discs(g.o.ex,S.cfg.lang),A=acD(),T=sum(Object.values(q)),n=sum(Object.keys(q).map(d=>(A[d]||[0,0])[1])),c=sum(Object.keys(q).filter(d=>(A[d]||[0,0])[1]>=3).map(d=>q[d]))/T;
  const N=g.tri?180:g.N||T,p=sum(Object.keys(q).map(d=>{const[a,m]=A[d]||[0,0];return q[d]/T*((a+1.2)/(m+6))})),al=g.safe?(g.tri?Math.round((triNeed(g.safe,S.sim2.red||redDef(g.min||g.safe)).n??45)*4):g.safe):null;
  return{n,c,ok:n>=30&&c>=.6,v:Math.round(p*N),N,al,fal:Object.keys(q).filter(d=>(A[d]||[0,0])[1]<3)}}
/* ---------- ritmo ---------- */
const porDia=()=>{const o={};for(const id in S.rq){const d=S.rq[id].iso;o[d]=(o[d]||0)+1}return o};
const alvoS=()=>S.mq||50;
function semana(){const D=porDia(),t=today(),m=monday(t),ds=Array.from({length:7},(_,i)=>add(m,i)),n=sum(ds.map(d=>D[d]||0)),al=alvoS(),mx=Math.max(10,...ds.map(d=>D[d]||0));
  return`<div class="sem"><h3>Questões nesta semana</h3><p><strong>${n}</strong> de ${al}${n>=al?'. Meta batida':''}</p><ol>${ds.map(d=>{const x=D[d]||0;return`<li class="${d===t?'hj_':''}" aria-label="${DOW[dt(d).getDay()]}: ${x} ${pl(x,'questão','questões')}"><i><b style="height:${x?Math.max(14,x/mx*100):0}%"></b></i><span>${DW[dt(d).getDay()].slice(0,3)}</span></li>`}).join('')}</ol><div class="pm"><button class="btn sm sec" data-a="mq" data-v="-10" aria-label="Diminuir a meta da semana" ${al<=10?'disabled':''}>−</button><span>Meta: ${al} por semana</span><button class="btn sm sec" data-a="mq" data-v="10" aria-label="Aumentar a meta da semana" ${al>=500?'disabled':''}>+</button></div></div>`}
function folha(){const D=porDia(),L={};Object.values(S.log).forEach(x=>L[x.iso]=(L[x.iso]||0)+x.u*3);const m=add(monday(today()),-77),t=today();let tot=0;const h=Array.from({length:84},(_,i)=>{const d=add(m,i),q=D[d]||0,v=q+(L[d]||0);if(v)tot++;return`<i class="${d>t?'fut':v?v<8?'f1':v<20?'f2':'f3':''}" title="${fd(d)}: ${q} ${pl(q,'questão','questões')}"></i>`}).join('');
  return`<h2>Seus últimos três meses</h2><div class="fol" role="img" aria-label="Você estudou em ${tot} dos últimos 84 dias">${h}</div><p class="hint">Cada bolinha é um dia, de segunda a domingo. Quanto mais cheia, mais você estudou. Foram ${tot} ${pl(tot,'dia','dias')} de estudo.</p>`}

/* ---------- quadro dos assuntos ---------- */
function quadro(){const W=weights(S.cfg,false),A=ac3(),by={};Object.keys(W).forEach(k=>(by[k.split('.')[0]]=by[k.split('.')[0]]||[]).push(k));const mx=Math.max(...Object.values(W)),cl=k=>{const[a,n]=A[k]||[0,0],s=(S.top[k]||{}).s||0;return n>=4&&a/n<.5?'q2':n>=5&&a/n>=.7||s===2?'q3':n||s?'q1':'q0'},nm={q0:'ainda não começou',q1:'em andamento',q2:'precisa rever',q3:'firme'},ct={q0:0,q1:0,q2:0,q3:0};Object.keys(W).forEach(k=>ct[cl(k)]++);
  const s=ui.qd&&W[ui.qd]?ui.qd:null,x=s&&(A[s]||[0,0]);
  return`<h2>Seu quadro</h2><p>Cada pincelada é um assunto da sua prova. As maiores pesam mais. Toque em uma para ver o que falta.</p><ul class="leg">${['q0','q1','q2','q3'].map(c=>`<li><i class="${c}"></i>${nm[c][0].toUpperCase()+nm[c].slice(1)}: ${ct[c]}</li>`).join('')}</ul>
  <div class="qdr">${Object.entries(by).sort((a,b)=>sum(b[1].map(k=>W[k]))-sum(a[1].map(k=>W[k]))).map(([d,l])=>`<div><h3>${DISC[d].n}</h3><p>${l.sort((a,b)=>W[b]-W[a]).map((k,i)=>`<button data-a="qdv" data-v="${k}" class="${cl(k)} b${i%4}" style="--z:${Math.round(26+26*Math.sqrt(W[k]/mx))}px" aria-pressed="${s===k}" aria-label="${esc(tn(k))}, ${nm[cl(k)]}" title="${esc(tn(k))}"><i></i></button>`).join('')}</p>${s&&s.split('.')[0]===d?`<div class="qdd" role="status"><p><strong>${esc(tn(s))}</strong>, ${nm[cl(s)]}. Vale perto de ${nf(W[s]*100)}% da prova. ${x[1]?`Você acertou ${x[0]} de ${x[1]}.`:'Nenhuma questão feita ainda.'}</p><div class="acts"><button class="btn sm" data-a="tr" data-t="${s}">Treinar</button><button class="link" data-a="ccgo" data-t="${s}">Ver como cai</button></div></div>`:''}</div>`).join('')}</div>`}

/* ---------- acervo por vestibular ---------- */
const GRP=[['Grandes vestibulares',CX],['São Paulo',['mackenzie','fgv','pucsp','fatec','insper','ufabc','ufscar','pasusp']],['Medicina',['unifesp','famerp','santacasa','einstein','fmabc','unip','famema','fmj','sirio','bp','saocamilo','unisa','fempar']],['Engenharia e militares',['ita','ime','espcex','afa','naval','efomm']],['Outros estados',['upe','unb','pas','uem','ufsc','uerj']]];
let exC=null;
function contaEx(){if(exC&&exC.ac===!!AC)return exC;const T={};for(const id in QI){const q=QI[id];if(!q.m)continue;const x=T[q.e]=T[q.e]||{n:0,s:0,a:9999,z:0,d:{}};x.n++;if(q.m<3)x.s++;if(q.y<x.a)x.a=q.y;if(q.y>x.z)x.z=q.y;x.d[q.d]=(x.d[q.d]||0)+1}exC=T;Object.defineProperty(T,'ac',{value:!!AC,enumerable:false});return T}
function vAcervo(){if(!CC||(!AC&&!acErr))return`<section class="wrap"><h1 class="pt">Acervo</h1><p class="miss">${ccErr?'O acervo não carregou. <button class="tl" data-a="ccl">Tentar de novo</button>':'Carregando o acervo.'}</p></section>`;
  const T=contaEx(),D={};for(const id in S.rq)if(QI[id])D[QI[id].e]=(D[QI[id].e]||0)+1;const N=sum(Object.values(T).map(x=>x.n)),I=sum(Object.values(T).map(x=>x.s));
  return`<section class="hero slim"><div class="wrap"><h1>Escolha um vestibular</h1><p class="lead">${nf(N,0)} questões reais com gabarito. ${nf(I,0)} aparecem inteiras aqui, e as outras abrem a prova original na página certa.</p></div></section><section class="wrap">${acErr?'<p class="miss">Parte do acervo não carregou. <button class="tl" data-a="acl">Tentar de novo</button></p>':''}${GRP.map(([t,l])=>{const v=l.filter(e=>T[e]).sort((a,b)=>T[b].n-T[a].n);return v.length?`<h2>${t}</h2><ul class="acv">${v.map(e=>{const x=T[e],ab=ui.av===e;return`<li><div class="av1"><button data-a="avo" data-v="${e}" aria-expanded="${ab}"><strong>${exN(e)}</strong><span>${x.a===x.z?x.a:x.a+' a '+x.z}${D[e]?`, você fez ${D[e]}`:''}</span></button><p><b>${nf(x.n,0)}</b> ${pl(x.n,'questão','questões')}<span>${x.s?nf(x.s,0)+' inteiras aqui':'abrem na prova original'}</span></p><button class="btn sm sec" data-a="avt" data-v="${e}">Treinar</button></div>${ab?`<div class="chips sm">${Object.entries(x.d).sort((a,b)=>b[1]-a[1]).map(([d,n])=>`<button data-a="avt" data-v="${e}" data-d="${d}">${DISC[d].n} <em>${nf(n,0)}</em></button>`).join('')}</div>`:''}</li>`}).join('')}</ul>`:''}).join('')}<p class="hint">Toque no nome para escolher a matéria.</p>${acervo()}</section>`}
/* quando o filtro deixa poucas questões, mostra por onde alargar */
function alargar(f,n){if(n>=40||f.t||f.src==='cri'||(!f.ex&&!f.k&&!f.y))return'';const o=[],cn=g=>pool({...f,...g}).filter(i=>okSt(i,f.st)).length,ad=(g,t)=>{const m=cn(g);if(m>n)o.push([m,g,t])},D=f.d?DISC[f.d].n:'',X=f.ex?exN(f.ex):'';
  if(f.k&&f.ex)ad({k:''},`${D}, ${X}, todos os assuntos`);if(f.y)ad({y:''},`${f.k?tn(f.k)+', ':D?D+', ':''}${X?X+', ':''}todos os anos`);if(f.k&&f.ex)ad({ex:'',y:''},`${tn(f.k)}, todos os vestibulares`);else if(f.ex&&f.d&&!f.k)ad({d:''},`${X}, todas as matérias`);if(f.so)ad({so:0},'Incluir as que abrem na prova original');
  return o.length?`<div class="alg"><p><strong>${n?`Só ${n} ${pl(n,'questão','questões')} com estes filtros.`:'Nenhuma questão com estes filtros.'}</strong> ${f.k&&f.ex?'Nem toda questão tem o assunto identificado, então vale abrir a matéria inteira.':'Dá para ampliar:'}</p><div class="chips sm">${o.map(([m,g,t])=>`<button data-a="alg" data-v="${esc(JSON.stringify(g))}">${esc(t)} <em>${nf(m,0)}</em></button>`).join('')}</div></div>`:''}

/* ---------- desafio por link ---------- */
const SITE='https://gabriel-ribeiro-borba.github.io/guache/';
const dsOk=i=>typeof i==='string'&&/^[a-z0-9.-]{5,90}$/.test(i);
function dsLer(h){const m=/^desafio=(\d{1,2})~([a-z0-9.~-]{5,1800})$/.exec(h);if(!m)return null;const ids=[...new Set(m[2].split('~').filter(dsOk))].slice(0,20);return ids.length?{ids,p:Math.min(+m[1],ids.length)}:null}
const dsPt=q=>sum(Object.values(q.ac||{}));
function vDes(){const d=ui.ds;if(!d)return`<section class="wrap"><h1 class="pt">Desafio</h1><p>Este link de desafio está incompleto. Peça para enviarem de novo.</p><a class="btn" href="#treinar">Treinar questões</a></section>`;
  if(!CC||(!AC&&!acErr))return'<section class="wrap"><h1 class="pt">Desafio</h1><p class="miss">Carregando as questões.</p></section>';
  const l=d.ids.filter(i=>isC(i)?criOk(i):QI[i]);return`<section class="hero"><div class="wrap"><h1>Você foi desafiado</h1><p class="lead">${l.length} ${pl(l.length,'questão','questões')} de vestibular, as mesmas para os dois. Quem mandou acertou ${d.p} de ${d.ids.length}.</p><div class="acts">${l.length?'<button class="btn" data-a="dsgo">Aceitar o desafio</button>':''}<a class="link" href="#${S.cfg?'hoje':'plano'}">Agora não</a></div></div></section><section class="wrap"><p>${l.length?`Tem ${[...new Set(l.map(i=>DISC[kOf(i).split('.')[0]].n))].join(', ')}. No fim, você vê o placar e pode devolver o desafio.`:'As questões deste desafio não estão mais no acervo.'}</p></section>`}
const criOk=i=>{const k=cK(i);return criIds(k).includes(i)};
function placar(q){const p=dsPt(q),n=q.ids.length,d=q.ds;return`<div class="empty plc"><p class="num"><strong>${p}</strong> de ${n}</p><p>${d!=null?`Quem mandou acertou ${d}. ${p>d?'Você ganhou.':p<d?'Desta vez não deu.':'Empate.'}`:'Você terminou esta lista.'}</p><div class="acts"><button class="btn" data-a="dslk">${d!=null?'Devolver o desafio':'Desafiar alguém com esta lista'}</button><button class="btn sec" data-a="tlimpa">Continuar treinando</button></div><p class="hint">O link leva só as questões e o seu placar, sem o seu nome.</p></div>`}

/* ---------- lista para imprimir ---------- */
function vImp(){const l=ui.im;if(!l||!l.length)return`<section class="wrap"><h1 class="pt">Lista para imprimir</h1><p>Escolha os filtros em Questões e toque em Imprimir uma lista.</p><a class="btn" href="#treinar">Escolher as questões</a></section>`;
  const c=l.map(i=>[i,cont(i)]),fal=c.filter(x=>!x[1]).length;return`<section class="wrap imp"><div class="np"><h1 class="pt">Lista para imprimir</h1><p>${l.length} questões, com o gabarito na última folha.</p><div class="acts"><button class="btn" data-a="impr" ${fal?'disabled':''}>Imprimir ou salvar em PDF</button><button class="link" data-a="imnv">Trocar as questões</button><a class="link" href="#treinar">Voltar</a></div></div><h2 class="ph">Lista de questões, Guache</h2><p class="ph">Nome ______________________________ Data ____/____/______</p><ol class="iml">${c.map(([i,x])=>`<li><p class="io">${isC(i)?'Criada para treino':esc(qName(QI[i]))}. ${esc(rot(kOf(i)))}</p>${!x?'<p class="miss">Carregando.</p>':x.err?'<p class="miss">Esta questão não carregou.</p>':x.img?`<img src="${x.img}" width="${QI[i].w}" height="${QI[i].h}" alt="${esc(qName(QI[i]))}">`:x.cri?`<div class="en">${x.cri[2]}</div><ol type="A">${x.cri[3].map(y=>`<li>${y}</li>`).join('')}</ol>`:x.txt?`<div class="en">${x.txt[0]}</div><ol type="A">${x.txt[1].map(y=>`<li>${y}</li>`).join('')}</ol>`:''}</li>`).join('')}</ol><div class="gbi"><h2>Gabarito</h2><ol>${c.map(([i,x])=>`<li>${x&&!x.err?rTx(i,gIdx(i,x)):''}</li>`).join('')}</ol></div></section>`}
function imLista(){const q=ui.tq;if(!q)return[];return q.ids.filter(noSite).filter(i=>!isC(i)||1).sort(()=>Math.random()-.5).slice(0,ui.imn||10)}

/* ---------- explicação de cada questão ---------- */
const exP=id=>{const i=id.lastIndexOf('-q');return i>0?id.slice(0,i):id.split('.').slice(0,2).join('-')};
/* devolve {r,a} quando existe, 0 quando ainda não foi escrita e null enquanto carrega */
function expl(id){if(isC(id)){const c=cont(id);return c&&c.cri?{r:c.cri[5],h:1}:null}
  if(!DI||!DI.p.includes(exP(id)))return 0;const p=`ex/${exP(id)}.json`,j=J(p);return j?(own2(j,id)&&j[id]&&typeof j[id].r==='string'?j[id]:0):jErr(p)?0:null}
const pars=t=>String(t).split(/\n+/).filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join('');
function exHtml(id,a){const x=expl(id),k=kOf(id);if(x===null)return'<p class="hint">Carregando a explicação.</p>';
  if(!x){const t=k.includes('.')&&tip(k,isC(id)?'':QI[id].e);return`<div class="exq"><p><b>A explicação desta questão ainda não foi escrita.</b>${t&&t.c?` O que costuma confundir neste assunto: ${esc(t.c)}`:''}</p></div>`}
  if(x.h)return`<div class="exq"><p>${x.r}</p></div>`;
  const A=x.a&&typeof x.a==='object'?x.a:{},m=a!=null&&a>=0&&!(QI[id]&&QI[id].fm>1)?LT[a]:'',o=Object.keys(A).filter(l=>/^[A-E]$/.test(l)&&l!==m).sort();
  return`<div class="exq">${m&&own2(A,m)?`<p><b>Por que não é a ${m}:</b> ${esc(A[m])}</p>`:''}${pars(x.r)}${o.length?`<details><summary>Por que não são as outras</summary>${o.map(l=>`<p><b>${l}.</b> ${esc(A[l])}</p>`).join('')}</details>`:''}<p class="hint">Explicação escrita por IA. Se algo não bater com a prova, vale a prova.</p></div>`}

/* ---------- escolha das questões: assunto certo, prova do plano primeiro ---------- */
const STB=new Set('sobre entre como para pela pelo mais com dos das que uma leitura questoes tipos principais conceito conceitos geral'.split(' '));
function escolhe(k,n,o={}){const ex=S.cfg?getOp(S.cfg).ex:'fuvest',d=k.split('.')[0],t=k.includes('.')?k:'',fora=o.fora||[],bu=J(`bu/${d}.json`)||{},rev=o.rev,sd=today()+(o.sal||''),
    ws=o.s?(nz(o.s).match(/[a-z]{5,}/g)||[]).filter(x=>!STB.has(x)).map(x=>x.length>6?x.slice(0,-2):x):[],hit=i=>ws.length&&!isC(i)&&ws.some(w=>(' '+(bu[i]||'')).includes(' '+w));
  const v=i=>{const q=isC(i)?null:QI[i],r=S.rq[i],nosso=q&&q.e===ex;let p=q?nosso?0:EX[q.e]?8:q.e==='ita'||q.e==='ime'?22:12:6;if(!noSite(i))p+=nosso?60:80;if(q&&q.fm>1&&!nosso)p+=14;if(hit(i))p-=nosso?3:1.5;if(r)p+=r.r?200:rev?-40:30;return p+hs(i+sd)/4294967296*(nosso?2.5:5)};
  const l=pool({...F0(),d,k:t}).filter(i=>!fora.includes(i)&&(isC(i)||QI[i].m!==3)).map(i=>[v(i),i]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1]);return l}
const dProva=l=>{const ex=S.cfg?getOp(S.cfg).ex:'',a=l.filter(i=>!isC(i)&&QI[i].e===ex).length,c=l.filter(isC).length,o=l.length-a-c,p=[];if(a)p.push(`${a} ${pl(a,'é','são')} ${exDe(ex)}`);if(o)p.push(`${o} ${pl(o,'é','são')} de outros vestibulares`);if(c)p.push(`${c} ${pl(c,'foi criada','foram criadas')} no mesmo estilo`);return p.length>1?p.slice(0,-1).join(', ')+' e '+p[p.length-1]:p[0]||''};
const exDe=e=>e==='enem'?'do Enem':'da '+exN(e);

/* ---------- bloco guiado: resumo, questões e correção ---------- */
const BK='guache-bloco';
const blSalva=()=>{if(ui.bl===undefined)return;try{ui.bl?localStorage.setItem(BK,JSON.stringify(ui.bl)):localStorage.removeItem(BK)}catch(e){}};
const topOk=k=>{const[a,b,c]=String(k).split('.');return c===undefined&&own2(DISC,a)&&(b===undefined||own2(DISC[a].t,b))};
function blLe(){try{const b=JSON.parse(localStorage.getItem(BK)||'null');if(!b||b.dia!==today()||!topOk(b.k)||![0,1,2].includes(b.et)||!Number.isInteger(b.n))return null;
  if(b.q){const q=b.q;if(!Array.isArray(q.ids)||q.ids.length>40||!q.ids.every(i=>typeof i==='string'&&(isC(i)?criOk(i):QI[i]))||!Number.isInteger(q.i))return null;q.ac=q.ac||{};q.as=q.as||{}}
  return b}catch(e){return null}}
function blNovo(o){ui.bl={dia:today(),et:o.k.includes('.')?0:1,n:5,...o};ui.som=0;ui.rk={};ui.rm=0;blSalva();if(location.hash==='#bloco')render();else location.hash='bloco';scrollTo(0,0)}
/* o bloco do plano sabe o assunto, o ponto do dia e o tipo de sessão */
function blPlano(d,i){const x=dayItems(d)[i];if(!x)return;blNovo({d,i,ver:S.base.ver,k:x.t||x.d,s:x.s||'',u:x.u,kd:x.k,part:x.part||'',n:x.k==='prova'||(x.k==='ques'&&x.u>1)?10:5})}
function blQs(b){const l=escolhe(b.k,b.n,{s:b.s,rev:b.kd==='rev'});b.q={key:'',fixo:1,bl:1,ids:l,i:0,a:null,ok:null,t:'',ac:{},as:{}};b.et=1}
const blAtivo=()=>{if(ui.bl===undefined&&CC&&(AC||acErr))ui.bl=blLe();return ui.bl&&!(ui.bl.d&&ui.bl.ver!==S.base.ver)?ui.bl:null};
function passos(b){const l=b.k.includes('.')?['Resumo','Questões','Correção']:['Questões','Correção'],n=b.k.includes('.')?b.et:b.et-1;return`<ol class="pas" aria-label="Etapas do bloco">${l.map((x,i)=>`<li class="${i<n?'f':i===n?'at':''}" ${i===n?'aria-current="step"':''}>${x}</li>`).join('')}</ol>`}
function vBloco(){const b=blAtivo();
  if(!CC||!(AC||acErr))return`<section class="wrap trn"><h1 class="pt">Bloco de estudo</h1><p class="miss">${ccErr?'As questões não carregaram. <button class="tl" data-a="ccl">Tentar de novo</button>':'Preparando o bloco.'}</p></section>`;
  if(!b)return`<section class="wrap trn"><h1 class="pt">Nenhum bloco aberto</h1><p>Escolha uma sessão em Hoje para começar.</p><div class="acts"><a class="btn" href="#hoje">Ir para Hoje</a></div></section>`;
  const d=b.k.split('.')[0],tem=b.k.includes('.'),cab=(h,l)=>`<section class="hero slim blc"><div class="wrap">${passos(b)}<p class="who">${DISC[d].n}${b.part?`, sessão ${b.part}`:''}</p><h1>${h}</h1>${l?`<p class="lead">${l}</p>`:''}</div></section>`,tm=timer?`<div id="timer">${tHtml()}</div>`:'';
  if(b.et===0){const r=resumo(b.k),t=tip(b.k,getOp(S.cfg).ex),er=jErr(`r/${d}.json`);
    let L=r?r[1].map((x,i)=>[x,i]):[];if(b.s&&L.length){const w=(nz(b.s).match(/[a-z]{5,}/g)||[]).map(x=>x.slice(0,6)),p=x=>w.some(y=>nz(x[0]+' '+x[1]).includes(y))?0:1;L.sort((x,y)=>p(x[0])-p(y[0])||x[1]-y[1])}L=L.map(x=>x[0]);
    const li=l=>`<dl class="rsm">${l.map(x=>`<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>`;
    return cab(esc(tn(b.k)),b.s?`Foco de hoje: ${esc(b.s)}.`:'')+`<section class="wrap trn">${tm}
    ${r?`<p class="ess">${esc(r[0])}</p><h2>O que você precisa lembrar</h2>${li(L.slice(0,4))}${L.length>4?`<details class="mrs"><summary>Ver mais ${L.length-4}</summary>${li(L.slice(4))}</details>`:''}`:er?'<p class="miss">O resumo não carregou, mas dá para seguir para as questões.</p>':'<p class="miss">Carregando o resumo.</p>'}
    ${t?`<h2>Como cai ${getOp(S.cfg).ex==='enem'?'no Enem':'na '+EX[getOp(S.cfg).ex].n}</h2><p>${esc(t.e||t.g)}</p><p class="cui"><b>Cuidado:</b> ${esc(t.c)}</p>`:''}
    <div class="acts"><button class="btn" data-a="blq">Fazer as ${b.n} questões</button><a class="link" href="#hoje">Voltar para Hoje</a></div>
    <p class="hint">${b.u>1?`O resumo e as questões levam perto de ${b.n>5?40:20} minutos. Seu bloco tem ${hm(b.u)}: use o resto para ler o seu material ou fazer mais questões. `:''}${timer?'':'<button class="tl" data-a="blt">Ligar um cronômetro</button>'}</p></section>`}
  if(!b.q)blQs(b);const q=b.q;ui.tq=q;
  if(!q.ids.length)return cab(esc(rot(b.k)),'')+`<section class="wrap trn"><p>Ainda não temos questões deste assunto. Estude pelo seu material e conclua o bloco quando terminar.</p><div class="acts"><button class="btn" data-a="blfim">Concluir bloco</button><button class="btn sec" data-a="ccgo" data-t="${b.k}">Ver como esse assunto cai</button></div></section>`;
  if(b.et===1&&q.i<q.ids.length){const m=q.ids.length;return`<section class="wrap trn blq">${passos(b)}${tm}<div class="blh"><h1 class="pt">Questão ${q.i+1} de ${m} <em>${esc(tn(b.k))}</em></h1>${tem?'<button class="link" data-a="blr">Rever o resumo</button>':''}</div>${q.i===0&&q.a==null?`<p class="hint">Das ${m} questões, ${dProva(q.ids)}.</p>`:''}${qCard(q.ids[q.i],q)}</section>`}
  b.et=2;const c=q.ids.filter(i=>q.ac[i]===1).length,f=q.ids.filter(i=>q.ac[i]!=null).length,e=f-c,pu=q.ids.length-f,pc=f?c/f:0,p1=q.ids.find(i=>q.ac[i]===0),ft=q.ids.map(i=>{const v=q.ac[i];return`<li class="${v===1?'ok':v===0?'no':'pu'}"><details ${i===p1?'open':''}><summary><b>${q.ids.indexOf(i)+1}</b><span>${isC(i)?'Questão criada para treino':qName(QI[i])}</span><em>${v===1?'certa':v===0?'errada':'pulada'}</em></summary><div class="rqx">${v!=null&&noSite(i)?corpo(i,q.as[i]):v===0?`<p>A resposta é ${rTx(i,gDe(QI[i]))}. Você marcou ${rTx(i,q.as[i])}. <a href="${esc(uDe(QI[i]))}" target="_blank" rel="noopener">Abrir a prova</a></p>`:''}${exHtml(i,v===0?q.as[i]:null)}</div></details></li>`}).join('');
  return cab(f?`Você acertou ${c} de ${f}`:'Nenhuma questão respondida',!f?'Você pulou todas. Dá para tentar outras ou deixar para depois.':pc>=.8?'Esse assunto está andando bem.':pc>=.5?'Metade do caminho. Leia a correção das que errou antes de seguir.':'Errar agora é o jeito mais barato de descobrir o que falta. Leia a correção com calma.')+`<section class="wrap trn">${tm}
  <div class="acts bla"><button class="btn" data-a="blfim">Concluir bloco</button><button class="btn sec" data-a="blm">Fazer mais 5</button>${tem&&pc<.8?'<button class="link" data-a="blr">Reler o resumo</button>':''}</div>
  <h2>Correção</h2><ol class="cor">${ft}</ol>${e?`<p class="hint">${pl(e,'A errada volta','As erradas voltam')} amanhã em Revisão.</p>`:''}${pu?`<p class="hint">${pu} ${pl(pu,'pulada não conta','puladas não contam')} no resultado.</p>`:''}</section>`}
function blFim(){const b=ui.bl;if(!b)return;if(b.d&&b.ver===S.base.ver)tick(b.d,b.i,true);else{S.log['m:'+Date.now()]={iso:today(),k:'mini',u:.5,ver:S.base.ver};if(b.k.includes('.')&&!(S.top[b.k]||{}).s)setTop(b.k,1);save()}
  if(timer&&!timer.red)timer=null;ui.bl=null;ui.tq=null;blSalva();const t=today(),l=dayItems(t),i=l.findIndex((_,j)=>!S.log[kid(t,j)]);toast(i>=0?`Bloco concluído. O próximo é ${itTxt(l[i])[0]}.`:'Bloco concluído. Você terminou o dia.');location.hash='hoje'}

/* ---------- meta em degraus ---------- */
/* onde o aluno está: a última prova inteira da mesma banca, se for recente, ou a estimativa pelo treino */
function medida(){const o=getOp(S.cfg),h=hojeNota(),N=h.N,L=S.sims.filter(x=>x.ex===o.ex&&x.N>=N*.45).map(x=>({iso:x.iso,v:x.t/x.N*N}));
  if(S.pc.length&&CC&&(AC||acErr)){const P=provas();S.pc.forEach(x=>{const p=P.find(y=>y.k===x.k);if(p&&p.e===o.ex&&x.N>=N*.45)L.push({iso:x.iso,v:x.t/x.N*N})})}
  L.sort((a,b)=>a.iso<b.iso?-1:1);const u=L.pop();return u&&diff(u.iso,today())<=45?{ok:1,v:Math.round(u.v),N,al:h.al,pr:u.iso,n:h.n}:h}
function degrau(){const m=medida();if(!m.ok||!m.al)return{m};const c=S.cfg,st=m.N<=100?5:10,k=[c.op,c.mod,m.al].join('|').slice(0,160),pr=v=>Math.min(m.al,v+st);let x=S.dg,y;
  if(!x||x.k!==k||(x.al-m.v>2*st))y={k,b:m.v,al:pr(m.v)};else{y=x;while(m.v>=y.al&&y.al<m.al)y={...y,al:pr(y.al),up:today()}}
  if(y!==x){S.dg=y;save()}return{m,x:y,st}}
function degraus(){const{m,x,st}=degrau(),g=goal(S.cfg);
  if(!g.safe)return prevGoal(g,S.cfg);
  if(!x){const f=Math.max(0,30-m.n);return`<div class="deg"><p class="dgn">Sua meta é <strong>${m.al}</strong> de ${m.N}${g.tri?' no Enem':''}.</p><p>${f?`Faltam ${f} ${pl(f,'questão','questões')} para o site calcular onde você está e qual é o primeiro degrau.`:`Para calcular onde você está, falta treinar ${m.fal.slice(0,3).map(d=>DISC[d].n).join(', ')}, com 3 questões de cada.`}</p><div class="pg"><b style="width:${Math.min(100,m.n/30*100)}%"></b></div></div>`}
  const fim=m.v>=m.al,l=[];if(!fim){let v=x.al;l.push([m.v,'v']);l.push([x.al,'p']);while(v<m.al){v=Math.min(m.al,v+st);l.push([v,v===m.al?'m':''])}if(x.al===m.al)l[1][1]='p m'}
  const W=fim?[]:ganho().slice(0,2),lo=Math.max(0,m.v-st*1.6),al=v=>Math.max(12,(v-lo)/(m.al-lo)*100);
  return`<div class="deg">${fim?`<p class="dgn">Você está em <strong>${m.v}</strong>. Passou da meta, que é ${m.al}.</p><p>Agora o trabalho é manter. Faça uma prova completa por semana.</p>`:`<p class="dgn">Você está em <strong>${m.v}</strong>. O próximo passo é <mark>${x.al}</mark>.</p>${x.up&&diff(x.up,today())<7?'<p>Você subiu um degrau nesta semana.</p>':''}
  <ol class="esc" aria-label="Degraus até a meta, ${m.al} de ${m.N}">${l.map(([v,c],i)=>`<li class="${c}" style="--h:${al(v)}%"><span>${i<2||v===m.al?v:''}</span></li>`).join('')}</ol><p class="esl"><span>hoje</span><span>meta: ${m.al} de ${m.N}</span></p>
  <p class="dgq"><b>Para subir agora:</b> ${W.map(w=>`<button class="tl" data-a="blk" data-t="${w.k}">${esc(tn(w.k))}</button>`).join(' e ')}</p>`}
  <p class="hint">${m.pr?`Pela sua prova de ${fd(m.pr)}.`:`Estimativa nossa, com ${nf(m.n,0)} questões treinadas. Uma prova completa deixa o número mais certo.`}</p></div>`}

/* ---------- proteção do progresso ---------- */
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),INST=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
/* segunda cópia no aparelho: socorre se o armazenamento principal estragar ou se o aluno apagar sem querer */
const idb=(m,f)=>new Promise((ok,no)=>{try{const r=indexedDB.open('guache',1);r.onupgradeneeded=()=>r.result.createObjectStore('c');r.onerror=()=>no(r.error);r.onsuccess=()=>{const t=r.result.transaction('c',m),q=f(t.objectStore('c'));t.oncomplete=()=>{ok(q.result);r.result.close()};t.onerror=()=>{no(t.error);r.result.close()}}}catch(e){no(e)}});
const guardaC=(k,v)=>idb('readwrite',s=>s.put(JSON.stringify(v),k)).catch(()=>{}),leC=k=>idb('readonly',s=>s.get(k)).then(t=>limpar(JSON.parse(t))).catch(()=>null);
let espT=0;const espelha=()=>{clearTimeout(espT);if(S.cfg)espT=setTimeout(()=>guardaC('atual',S),2500)};
const fixa=()=>{try{if(WEB&&navigator.storage&&navigator.storage.persist&&!/Firefox/.test(navigator.userAgent))navigator.storage.persist().catch(()=>{})}catch(e){}};
const nRq=()=>Object.keys(S.rq).length,AK='guache-adia';
const adiado=()=>{try{return(localStorage.getItem(AK)||'')>today()}catch(e){return false}};
function recebe(n,msg){if(S.cfg)guardaC('antes',S);S=n;ui.sub=0;ui.cx=null;ui.tf=ui.tq=null;ui.bl=null;blSalva();ui.week=0;ui.vex=getOp(S.cfg).ex;draft=null;timer=null;plan=null;save();view='';location.hash='hoje';render();toast(msg)}
async function copiaArq(){const nome=`guache-${today()}.txt`,d=exportar();
  try{const f=typeof File==='function'&&new File([d],nome,{type:'text/plain'});if(WEB&&f&&matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f]});else await dl_.save({filename:nome,data:d})}
  catch(e){if(e&&e.name==='AbortError')return;return toast('A cópia não foi salva. Use Copiar o código.')}
  feitaC('Cópia guardada.')}
function feitaC(t){S.cp=today();S.cq=nRq();save();fixa();toast(t);render()}
function aviso(){if(!WEB||remote||adiado()||view==='copia')return'';const n=nRq(),nv=Math.max(0,n-(S.cq||0)),d=S.cp?diff(S.cp,today()):999;
  if(IOS&&!INST&&n>=5&&d>=7)return avH('Proteja o seu progresso.','No iPhone e no iPad, o Safari pode apagar os dados deste site se você passar uma semana sem abrir.');
  return nv>=40&&d>=7?avH(`${S.cp?`${nv} questões depois da última cópia.`:`Você já fez ${n} questões.`}`,'O progresso fica só neste navegador. Guarde uma cópia, leva dez segundos.'):''}
const avH=(a,b)=>`<div class="avs"><p><strong>${a}</strong> ${b}</p><span><a class="btn sm sec" href="#copia">Proteger</a><button class="link" data-a="adia">Lembrar em uma semana</button></span></div>`;
function vCopia(){const n=nRq(),d=S.cp?diff(S.cp,today()):null;if(ui.an===undefined){ui.an=null;leC('antes').then(x=>{if(x){ui.an=x;if(view==='copia')render()}})}
  return`<section class="hero slim"><div class="wrap"><h1>Proteger o progresso</h1><p class="lead">${!WEB||remote?'Seu progresso fica salvo na sua conta do Claude.':d==null?'Você ainda não guardou nenhuma cópia.':`Última cópia: ${d===0?'hoje':d===1?'ontem':`há ${d} dias`}${n-(S.cq||0)>0?`. Depois dela você fez ${n-S.cq} ${pl(n-S.cq,'questão','questões')}`:''}.`}</p><div class="acts">${dl_?'<button class="btn" data-a="larq">Guardar uma cópia</button>':''}<button class="btn ${dl_?'sec':''}" data-a="lcop">Copiar o código</button></div></div></section>
  <section class="wrap"><div class="cols"><div>${IOS&&!INST&&WEB?`<h2>No iPhone, instale o Guache</h2><p>O Safari pode apagar os dados de um site que você passa uma semana sem abrir. O app na tela de início fica fora dessa regra.</p><ol class="nst"><li>Toque em <b>Copiar o código</b>, aqui em cima.</li><li>No Safari, toque em Compartilhar e depois em <b>Adicionar à Tela de Início</b>.</li><li>Abra o Guache pelo ícone novo e toque em <b>Colar o meu código</b>.</li></ol><p class="hint">O código é preciso porque o app instalado começa vazio. Depois, use só o ícone.</p>`:`<h2>O que a cópia guarda</h2><p>Plano, metas, questões feitas, erros, cartões, prazos e anotações. Mande o arquivo para você mesmo, por e-mail ou na nuvem, e ele traz tudo de volta em qualquer aparelho.</p>`}
  <p class="hint">A cópia tem tudo o que você anotou. Mande só para você.</p>${ui.an?`<h2>Desfazer</h2><p>Este aparelho ainda guarda o que você tinha antes de apagar ou trocar o plano: ${nf(Object.keys(ui.an.rq).length,0)} questões feitas.</p><button class="btn sm sec" data-a="desf">${ui.sub?'Toque de novo para confirmar':'Voltar para esse progresso'}</button>`:''}</div>
  <div><h2>Trazer uma cópia</h2>${trazer()}</div></div></section>`}
const trazer=()=>`<div class="acts trz"><button class="btn sm sec" type="button" data-a="cola">Colar o meu código</button><label class="btn sm sec" for="farq">Abrir o arquivo da cópia<input id="farq" type="file" accept=".txt,text/plain"></label></div><form id="fi"><label for="cod">Ou cole o código aqui</label><textarea id="cod" rows="3" spellcheck="false" autocomplete="off" placeholder="Começa com GUACHE1" required></textarea><button class="btn sm sec">${ui.sub?'Toque de novo para trocar o progresso atual':'Trazer meu progresso'}</button></form>`;
const levar=()=>`<h2>Proteger o progresso</h2><p>Guarde uma cópia ou leve tudo para outro aparelho.</p><a class="btn sm sec" href="#copia">Abrir as cópias</a>`;
function lePl(t){const n=lerCodigo(t);if(!n){toast('Código incompleto ou inválido. Copie de novo, do começo ao fim.');return}if(S.cfg&&!ui.sub){ui.sub=1;render();const c=$('#cod');if(c)c.value=t;toast('Já existe um plano aqui. Toque em Trazer de novo para trocar.');return}recebe(n,'Progresso recebido. Tudo como você deixou.')}
/* outra aba aberta: fica valendo o que foi salvo por último */
addEventListener('storage',e=>{if(e.key!==KEY||!e.newValue)return;try{const n=JSON.parse(e.newValue);if(n&&n.v===1&&n.at>S.at){S=arrumar(Object.assign(ZERO(),n));plan=null;if(S.cfg)draft=null;if(!/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName))render()}}catch(x){}});

/* ---------- render ---------- */
const NAV=[['hoje','Hoje'],['treinar','Treinar',[['treinar','Questões'],['provas','Provas'],['erros','Revisão'],['redacao','Redação']]],['materias','Matérias'],['cronograma','Plano',[['cronograma','Cronograma'],['rotina','Semana e prazos'],['plano','Ajustar plano']]],['meta','Metas',[['meta','Minha meta'],['desempenho','Desempenho'],['vestibulares','Vestibulares']]]];
const NAV0=[['plano','Meu plano'],['treinar','Treinar',NAV[1][2]],['materias','Matérias'],['vestibulares','Vestibulares']];
const V={hoje:vHoje,treinar:vTre,simulado:vSim,provas:vProvas,erros:vErr,redacao:vRed,materias:vMat,meta:vMeta,cronograma:vCron,vestibulares:vVest,desempenho:vPerf,rotina:vRot,plano:vSetup,trocar:vTroca,acervo:vAcervo,desafio:vDes,imprimir:vImp,bloco:vBloco,copia:vCopia},PAI={bloco:'hoje',acervo:'treinar',desafio:'treinar',imprimir:'treinar',simulado:'provas',trocar:'meta',copia:'rotina'},LIVRE=['copia','treinar','acervo','desafio','imprimir','provas','simulado','erros','redacao','materias','vestibulares'],ANT={comocai:'materias',assuntos:'materias'};
function render(top){let h=location.hash.slice(1);if(h.startsWith('desafio=')){ui.ds=dsLer(h);h='desafio'}h=ANT[h]||h;if(!V[h])h=S.cfg?'hoje':'plano';if(!S.cfg&&!LIVRE.includes(h))h='plano';
  if(h==='plano'&&!draft)draft=S.cfg?{...JSON.parse(JSON.stringify(S.cfg)),start:today()>S.cfg.start?today():S.cfg.start}:loadDraft();
  if(h!=='plano'&&S.cfg)draft=null;
  const a=document.activeElement,id=a&&a.id,ss=a&&a.selectionStart!=null?[a.selectionStart,a.selectionEnd]:null,sy=scrollY,ns=$('.tabs')?$('.tabs').scrollLeft:0;
  const ne=dueErr().length+fcDue().length,N=S.cfg?NAV:NAV0,hp=PAI[h]||h,g=N.find(x=>x[0]===hp||(x[2]||[]).some(y=>y[0]===hp));
  $('#nav').innerHTML=N.map(x=>`<a href="#${x[0]}" ${x===g?'aria-current="page"':''}>${x[1]}</a>`).join('');$('#sub').hidden=!(g&&g[2]);$('#sub').innerHTML=g&&g[2]?`<div class="wrap">${g[2].map(([k,l])=>`<a href="#${k}" ${k===hp?'aria-current="page"':''}>${l}${k==='erros'&&ne?` <b aria-label="${ne} para hoje">${ne}</b>`:''}</a>`).join('')}</div>`:'';
  view=view===h?h:view;$('#main').innerHTML=V[h]();const ch=view!==h;view=h;
  if(ch){scrollTo(0,0);const n=$('#sub [aria-current]');if(n)$('#sub .wrap').scrollLeft=n.offsetLeft-40}else{scrollTo(0,sy);if($('.tabs'))$('.tabs').scrollLeft=ns;if(id){const n=document.getElementById(id);if(n&&n!==document.activeElement){n.focus({preventScroll:true});if(ss&&/text|search/.test(n.type))try{n.setSelectionRange(...ss)}catch(e){}}}}
  const tb=$('.tabs [aria-pressed=true]');if(tb){const w=$('.tabs'),l=tb.offsetLeft-w.offsetLeft;if(l<w.scrollLeft||l+tb.offsetWidth>w.scrollLeft+w.clientWidth)w.scrollLeft=l-40}
  if(h==='bloco')blSalva();if(ui.rk&&(h==='treinar'||h==='simulado'||h==='bloco'))document.querySelectorAll('#qc [data-a=resp]').forEach(b=>{if((ui.rk[b.dataset.v]||[]).includes(+b.dataset.j))b.classList.add('rsc')});
  chart()}
const DK=KEY+'-rascunho';
function loadDraft(){try{const d=JSON.parse(localStorage.getItem(DK));if(d&&d.op&&getOp(d)){if(!dOk(d.start)||d.start<today())d.start=today();if(!dOk(d.date))d.date=EX[getOp(d).ex].data;return d}}catch(e){}return newDraft()}
function saveDraft(){if(!S.cfg)try{localStorage.setItem(DK,JSON.stringify(draft))}catch(e){}}
let tt=0;function toast(t){const n=$('#toast');n.textContent=t;n.hidden=false;clearTimeout(tt);tt=setTimeout(()=>n.hidden=true,4200)}
function setTop(k,s){S.top[k]={...(S.top[k]||{}),s}}
function tick(d,i,on){const id=kid(d,i),x=dayItems(d)[i];if(!x)return;if(S.log[id]&&!on)delete S.log[id];else{const r={iso:today()<d?today():d,k:x.k,u:x.u,ver:S.base.ver};if(x.t)r.t=x.t;if(x.d)r.d=x.d;S.log[id]=r;if(x.t&&!(S.top[x.t]||{}).s)setTop(x.t,1)}save()}
const openTopic=k=>goCC(k,S.cfg?getOp(S.cfg).ex:null);

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,v=b.dataset.v,c=draft;
  if(a!=='wipe')ui.arm=0;const us=ui.sub;if(a!=='cola')ui.sub=0;
  switch(a){
   case'lcop':return void copiar(exportar(),'Código copiado. Agora cole no outro lugar.').then(ok=>{if(ok)feitaC('Código copiado. Agora cole no outro lugar.')});
   case'larq':return void copiaArq();
   case'adia':try{localStorage.setItem(AK,add(today(),7))}catch(x){}return render();
   case'cola':{const f=()=>{const n=$('#cod');if(n)n.focus();toast('Cole o código no campo abaixo.')};if(!navigator.clipboard||!navigator.clipboard.readText)return f();navigator.clipboard.readText().then(t=>t&&t.includes('GUACHE1.')?lePl(t):f()).catch(f);return}
   case'desf':if(!ui.an)return;if(!us){ui.sub=1;return render()}{const n=ui.an;ui.an=undefined;recebe(n,'Progresso de volta.')}return;
   case'ini':{const d=b.dataset.d,i=+b.dataset.i,x=dayItems(d)[i];if(!x)return;fixa();if(blDe(d,i)){location.hash='bloco';return}
     if(['est','rev','ques','prova'].includes(x.k)&&(x.t||x.d))return blPlano(d,i);
     timer={d,i,ver:S.base.ver,n:itTxt(x)[0],left:x.u*1500,run:true,end:Date.now()+x.u*15e5,...(x.k==='red'?{red:1}:{})};
     if(x.k==='sim'){const ex=getOp(S.cfg).ex,q=x.u*10;if(q>=40){ui.pe=ex;location.hash='provas'}else{ui.sc={ex,n:q<=10?10:q<=20?20:30,d:''};location.hash='simulado'}toast('O relógio do bloco está ligado. Conclua em Hoje quando terminar.');return}
     if(x.k==='red'){location.hash='redacao';return}
     render();$('#timer').scrollIntoView({block:'center'});return}
   case'blk':return blNovo({k:b.dataset.t,s:'',kd:'est'});
   case'blq':{const x=ui.bl;if(!x)return;if(x.q&&x.q.i<x.q.ids.length)x.et=1;else if(x.q)x.et=2;else blQs(x);render();scrollTo(0,0);return}
   case'blr':ui.bl.et=0;render();scrollTo(0,0);return;
   case'blm':{const x=ui.bl,l=escolhe(x.k,5,{s:x.s,fora:x.q.ids,sal:x.q.ids.length}).filter(i=>!(S.rq[i]&&S.rq[i].r));if(!l.length){toast('Você já fez todas as questões que temos deste assunto.');return}x.q.ids.push(...l);x.et=1;x.q.a=null;render();scrollTo(0,0);return}
   case'blfim':return blFim();
   case'blt':{const x=ui.bl,m=(x.u||1)*1500;timer={...(x.d?{d:x.d,i:x.i,ver:x.ver}:{mini:1,t:x.k}),n:tn(x.k),left:m,run:true,end:Date.now()+m*1000};return render()}
   case'pre':c.hrs=PRE[v].slice();saveDraft();return render();
   case'lv':c.lv={...c.lv,[b.dataset.d]:+v};saveDraft();return render();
   case'also':c.also=c.also.includes(v)?c.also.filter(x=>x!==v):[...c.also,v];saveDraft();return render();
   case'lang':c.lang=v;saveDraft();return render();
   case'go':{const first=!S.cfg;S.cfg=JSON.parse(JSON.stringify(c));draft=null;ui.cx=null;ui.tf=ui.tq=null;ui.vex=getOp(S.cfg).ex;S.sim2={};replan();toast(first?'Cronograma pronto. Comece pelo primeiro bloco.':'Cronograma refeito.');location.hash='hoje';view='';return render()}
   case'trv':ui.nv={op:v};render();scrollTo(0,0);return;
   case'trs':{const m=S.mt[+b.dataset.i];if(m){ui.nv={op:m.op,mod:m.mod,cu:m.custom,cn:m.cname};render();scrollTo(0,0)}return}
   case'trx':S.mt.splice(+b.dataset.i,1);save();return render();
   case'trc':ui.nq=v;ui.nl=0;render();scrollTo(0,0);return;
   case'trm':ui.nl=(ui.nl||12)+24;return render();
   case'trno':ui.nv=null;return render();
   case'trok':return trocar();
   case'troutro':draft={...JSON.parse(JSON.stringify(S.cfg)),curso:'*',op:'custom:'+getOp(S.cfg).ex,cname:'',custom:null,start:today()};location.hash='plano';return;
   case'mq':S.mq=Math.min(500,Math.max(10,alvoS()+ +v));save();return render();
   case'qdv':ui.qd=ui.qd===v?null:v;return render();
   case'avo':ui.av=ui.av===v?null:v;return render();
   case'avt':return treinar({ex:v,d:b.dataset.d||'',src:EX[v]?'real':''});
   case'alg':{let g={};try{g=JSON.parse(v)}catch(x){}ui.tf={...ui.tf,...g};ui.tq=null;return render()}
   case'na':ui.na=!ui.na||!!S.nt[ui.ti];render();{const n=$('#nt');if(n)n.focus()}return;
   case'dsnv':{const l=ui.tq.ids.filter(noSite).slice(0,60).sort(()=>Math.random()-.5).slice(0,10);if(l.length<5)return;return treinar({st:'todas'},l,'Desafio')}
   case'dsgo':{const l=ui.ds.ids.filter(i=>isC(i)?criOk(i):QI[i]),p=ui.ds.p;treinar({st:'todas'},l,'Desafio');ui.tq.ds=p;return}
   case'dslk':{const q=ui.tq,ids=q.ids.slice(0,20),u=`${SITE}#desafio=${dsPt(q)}~${ids.join('~')}`,t=`Acertei ${dsPt(q)} de ${ids.length} no Guache. Consegue mais?`;if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({text:t,url:u}).catch(()=>{});return}return void copiar(t+' '+u,'Link copiado. É só mandar.')}
   case'imnv':{if(view==='imprimir'){ui.im=ui.im0&&ui.im0.length>10?[...ui.im0].sort(()=>Math.random()-.5).slice(0,10):ui.im;return render()}ui.im0=ui.tq.ids.filter(noSite).slice(0,400);ui.im=[...ui.im0].sort(()=>Math.random()-.5).slice(0,10);location.hash='imprimir';return}
   case'impr':return window.print();
   case'nogo':draft=null;location.hash='cronograma';return;
   case'wipe':if(!ui.arm){ui.arm=1;return render()}if(S.cfg)guardaC('antes',S);ui.bl=null;blSalva();ui.an=undefined;S=ZERO();S.at=Date.now();draft=newDraft();plan=null;timer=null;ui.arm=0;save();view='';location.hash='plano';toast('Progresso apagado. Dá para desfazer em Proteger o progresso.');return render();
   case'tick':tick(b.dataset.d,+b.dataset.i);return render();
   case'topic':return openTopic(b.dataset.t);
   case'cx':ui.cx=v;ui.ql=0;ui.cAll=0;return render();
   case'cd':ui.cd=v;ui.open=null;ui.ql=0;ui.cAll=0;return render();
   case'rec':ui.rec=v?1:0;return render();
   case'ccgo':return goCC(b.dataset.t,v);
   case'cAll':ui.cAll=ui.cAll?0:1;return render();
   case'ql':ui.ql=ui.ql?0:1;ui.cAll=0;return render();
   case'mais':ui.mais=ui.mais?0:1;return;
   case'mf':ui.mf=ui.mf?0:1;return;
   case'tr':{const k=b.dataset.t,d=b.dataset.d||(k?k.split('.')[0]:'');const e=b.dataset.e||(view==='materias'&&ui.cx)||(S.cfg?getOp(S.cfg).ex:''),n=e&&k?pool({...F0(),d,k,ex:e}).filter(i=>noSite(i)&&!S.rq[i]).length:9;return treinar({d,k:k||'',ex:n>=5?e:''})}
   case'one':return treinar({st:'todas'},[v],'Questão da lista');
   case'refaz':return treinar({st:'todas'},dueErr().filter(x=>x.rq&&(isC(x.rq)||(QI[x.rq]&&QI[x.rq].m))).map(x=>x.rq),'Refazer erros');
   case'tlimpa':ui.tq=null;return render();
   case'tzera':ui.tf=F0();ui.tq=null;return render();
   case'jre':delete JF[v];return render();
   case'zoom':b.classList.toggle('big');return;
   case'rmod':ui.rm=ui.rm?0:1;return render();
   case'sv':if(S.sv[v])delete S.sv[v];else S.sv[v]=today();save();toast(S.sv[v]?'Guardada. Para rever, filtre por Que guardei.':'Tirada das guardadas.');return render();
   case'som':ui.som=(ui.som||0)^+b.dataset.n;return render();
   case'vis':ui.lst=+v;ui.ln=12;return render();
   case'lmais':ui.ln=(ui.ln||12)+24;return render();
   case'ir':{const q=ui.tq,i=q.ids.indexOf(v);if(i<0)return;q.i=i;q.a=null;q.ok=null;q.t='';ui.som=0;ui.lst=0;render();const n=$('#qc');if(n)n.scrollIntoView({block:'start'});return}
   case'tlb':ui.tf.t='';ui.bq=null;ui.lst=null;ui.tq=null;return render();
   case'acl':acErr=false;void loadAC();return render();
   case'dia':{if(!CC||!(AC||acErr)){toast('As questões ainda estão carregando.');return}if(!S.cfg){toast('Monte o seu plano para receber o treino do dia.');location.hash='plano';return}const l=doDia();if(!l.length){toast('Você já fez tudo o que havia para hoje.');return}return treinar({st:'todas'},l,'Treino do dia')}
   case'dgo':{if(!CC||!(AC||acErr)){toast('As questões ainda estão carregando.');return}const x=S.cfg?getOp(S.cfg).ex:(ui.sc&&ui.sc.ex)||'fuvest',ids=diag(x);ui.sm={ex:x,ids,a:ids.map(()=>null),i:0,t0:Date.now(),dg:1};ui.zc=ui.zs=0;smSalva();if(location.hash==='#simulado')render();else location.hash='simulado';scrollTo(0,0);return}
   case'dap':{const m=ui.sm,by={};m.ids.forEach((id,i)=>{const d=kOf(id).split('.')[0];(by[d]=by[d]||[]).push(m.r[i])});const lv={};for(const d in by)lv[d]=[1,2,3][Math.round(sum(by[d])/by[d].length*2)];ui.sm=null;smSalva();if(S.cfg){S.cfg.lv={...S.cfg.lv,...lv};timer=null;replan();toast('Cronograma ajustado ao seu nível.');location.hash='cronograma'}else{draft=loadDraft();draft.lv={...draft.lv,...lv};saveDraft();toast('Nível guardado. Complete o plano.');location.hash='plano'}return}
   case'fcgo':{const go=()=>{const l=fcFila(v);if(l){if(!l.length){toast('Você já começou todos estes cartões. Eles voltam na data certa.');return}ui.fc={ids:l,i:0,v:0,r:0};if(location.hash==='#erros')render();else location.hash='erros';scrollTo(0,0)}else if(jErr(`r/${v.split('.')[0]}.json`)){delete JF[`r/${v.split('.')[0]}.json`];toast('Os cartões não carregaram. Tente de novo.')}else setTimeout(go,120)};return go()}
   case'fcv':ui.fc.v=1;return render();
   case'fcr':{const c=ui.fc,i=c.ids[c.i],ok=+b.dataset.r,n=ok?Math.min(4,((S.fc[i]||[0])[0])+1):0;S.fc[i]=[n,add(today(),FDIA[n])];c.r+=ok;c.i++;c.v=0;save();return render()}
   case'fcfim':ui.fc=null;render();scrollTo(0,0);return;
   case'pvgo':ui.pv={k:v,a:{},t0:Date.now(),l:S.cfg&&S.cfg.lang==='esp'?1:0};ui.pc=ui.ps=0;pvSalva();render();scrollTo(0,0);return;
   case'pvm':{const m=ui.pv,n=b.dataset.n,j=+b.dataset.j;if(m.a[n]===j)delete m.a[n];else m.a[n]=j;ui.pc=ui.ps=0;pvSalva();return render()}
   case'pvl':ui.pv.l=+v;pvSalva();return render();
   case'pvfim':{const p=provas().find(x=>x.k===ui.pv.k);if(Object.keys(ui.pv.a).length<p.T&&!ui.pc){ui.pc=1;return render()}ui.pc=0;pvFim();render();scrollTo(0,0);return}
   case'pvsai':if(!ui.pv.fim&&Object.keys(ui.pv.a).length&&!ui.ps){ui.ps=1;return render()}ui.ps=0;ui.pv=null;pvSalva();render();scrollTo(0,0);return;
   case'pverr':{const m=ui.pv,p=provas().find(x=>x.k===m.k),l=pvNota(p,m).er.filter(q=>q.id&&!S.errs.some(e=>e.rq===q.id&&!e.ok));l.forEach(q=>S.errs.push({id:nid(),d:q.d,t:rName(q.id),...(q.k.includes('.')?{k:q.k}:{}),rq:q.id}));save();toast(`${l.length} ${pl(l.length,'questão volta','questões voltam')} amanhã, em Revisão.`);return render()}
   case'resp':{const j=+b.dataset.j;if(ui.rm&&!b.closest('.som')&&!(QI[v]&&QI[v].fm>1)&&(view==='treinar'||view==='simulado'||view==='bloco')){ui.rk=ui.rk||{};const l=ui.rk[v]=ui.rk[v]||[],i=l.indexOf(j);i<0?l.push(j):l.splice(i,1);return render()}
     if(view==='simulado'){const m=ui.sm;m.a[m.i]=m.a[m.i]===j?null:j;ui.zc=0;smSalva();return render()}
     const q=ui.tq,c=cont(v);if(q.a!=null||q.ids[q.i]!==v||!c||c.err)return;q.a=j;q.ok=null;q.t='';if(isC(v)||QI[v].m!==3){const ok=j===gIdx(v,c);q.t=gravar(v,ok);(q.ac=q.ac||{})[v]=ok?1:0;(q.as=q.as||{})[v]=j;(ui.ses=ui.ses||{n:0,r:0}).n++;ui.ses.r+=ok}render();const n=$('.fb')||$('.gab');if(n&&n.getBoundingClientRect().bottom>innerHeight-80)n.scrollIntoView({block:'center'});return}
   case'auto':{const q=ui.tq,ok=+b.dataset.r;if(q.ok!=null)return;q.ok=!!ok;q.t=gravar(v,ok);(q.ac=q.ac||{})[v]=ok?1:0;ui.ses.n++;ui.ses.r+=ok;return render()}
   case'prox':{const q=ui.tq;q.i++;ui.som=0;ui.rm=0;q.a=null;q.ok=null;q.t='';render();const n=$('#qc');if(n)n.scrollIntoView({block:'start'});return}
   case'zn':ui.sc.n=+v;return render();
   case'zgo':{const c=ui.sc,ids=montaSim(c.ex,c.n,c.d);if(!ids.length){toast('Não há questões suficientes para esta escolha.');return}ui.sm={ex:c.ex,ids,a:ids.map(()=>null),i:0,t0:Date.now()};ui.zc=ui.zs=0;smSalva();render();scrollTo(0,0);return}
   case'zi':ui.sm.i=+v;ui.zc=ui.zs=0;smSalva();render();if(!ui.sm.fim)scrollTo(0,0);return;
   case'zfim':{const m=ui.sm;if(m.a.some(x=>x==null)&&!ui.zc){ui.zc=1;return render()}ui.zc=0;zfim();render();scrollTo(0,0);return}
   case'znovo':ui.sm=null;smSalva();render();scrollTo(0,0);return;
   case'zsai':if(!ui.zs){ui.zs=1;return render()}ui.zs=0;ui.sm=null;smSalva();return render();
   case'tema':ui.rt=TEMA[b.dataset.e][2].find(x=>x[0]===+v);render();scrollTo(0,0);return;
   case'sort':{const l=[...TEMA.enem[2],...TEMA.fuvest[2]].filter(x=>x!==ui.rt);ui.rt=l[Math.floor(Math.random()*l.length)];return render()}
   case'rgo':timer={red:1,mini:0,n:'Redação',left:3600,run:true,end:Date.now()+36e5};render();$('#timer').scrollIntoView({block:'center'});return;
   case'ccl':ccErr=false;void loadCC();return render();
   case'rq':markQ(v,+b.dataset.r);return render();
   case'mini':{const t=today(),x=dayItems(t).find((x,i)=>x.t&&!S.log[kid(t,i)]),k=x?x.t:(ganho()[0]||{}).k;if(!k)return;return blNovo({k,s:x&&x.s||'',kd:'mini',n:2})}
   case'er':toast(erro(S.errs.find(y=>y.id===v),+b.dataset.r));save();return render();
   case'pzn':{const n=$('#pt');n.value=v;$('#pd').focus();return}
   case'pz':{const x=S.prazos.find(y=>y.id===v);x.ok=!x.ok;save();return render()}
   case'delpz':S.prazos=S.prazos.filter(x=>x.id!==v);save();return render();
   case'hx':{const m=monday(today());S.sem[m]={...S.sem[m],x:v};save();return render()}
   case'menos':S.cfg.hrs=S.cfg.hrs.map(h=>h?Math.max(.5,Math.round(h*1.5)/2):0);timer=null;replan();toast('Horas ajustadas e cronograma refeito a partir de hoje.');return render();
   case'tpause':if(timer.run){timer.left=(timer.end-Date.now())/1000;timer.run=false}else{if(timer.left<=0)timer.left=300;timer.end=Date.now()+timer.left*1000;timer.run=true}return render();
   case'tdone':if(ui.bl&&view==='bloco')return blFim();if(timer.red&&timer.d==null){timer=null;toast('Redação concluída. Passe pela lista antes de entregar.');return render()}if(timer.mini){S.log['m:'+Date.now()]={iso:today(),k:'mini',u:.5,ver:S.base.ver};if(!(S.top[timer.t]||{}).s)setTop(timer.t,1);timer=null;save();toast('Feito. Quinze minutos contam. Quer emendar um bloco?');return render()}if(timer.ver===S.base.ver)tick(timer.d,timer.i,true);timer=null;toast('Bloco concluído.');if(view!=='hoje'){location.hash='hoje';return}return render();
   case'tstop':timer=null;return render();
   case'replan':timer=null;replan();toast('Cronograma reorganizado a partir de hoje.');return render();
   case'wk':ui.week=v==='0'?0:ui.week+ +v;return render();
   case'ics':dl_.save({filename:'cronograma-de-estudos.ics',data:ics()}).then(()=>toast('Arquivo pronto. Abra na sua agenda.')).catch(()=>toast('O arquivo não foi salvo.'));return;
   case'nocustom':S.cfg.custom=null;save();return render();
   case'open':ui.open=ui.open===b.dataset.t?null:b.dataset.t;ui.ql=0;ui.cAll=0;return render();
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
  if(t.id==='farq'){const f=t.files&&t.files[0];if(!f)return;if(f.size>4e6){toast('Este arquivo não é uma cópia do Guache.');return}f.text().then(lePl).catch(()=>toast('Não deu para ler o arquivo.'));return}
  if(t.id==='nmod'){ui.nv.mod=t.value;return render()}
  if(t.dataset.f){const f=ui.tf,k=t.dataset.f;f[k]=k==='so'?+t.checked:t.value;if(k==='d')f.k='';if(k==='ex'&&f.y&&f.ex&&!anosDe(f.ex).includes(+f.y))f.y='';ui.tq=null;return render()}
  if(t.id==='p_ex'){ui.pe=t.value;return render()}
  if(t.dataset.pv){const n=t.dataset.pv,x=Math.round(+t.value);if(t.value===''||!(x>=0&&x<=127))delete ui.pv.a[n];else ui.pv.a[n]=x;ui.pc=0;pvSalva();return render()}
  if(t.dataset.z){ui.sc[t.dataset.z]=t.value;if(t.dataset.z==='ex'&&ui.sc.d&&!(ui.sc.d in discs(t.value,'ing')))ui.sc.d='';return render()}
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
  if(t.id==='f_t'){ui.bq=t.value;return}
  if(t.id==='nq'){ui.nq=t.value;ui.nl=0;return render()}
  if(t.id==='nt'){const i=t.dataset.id,x=t.value.slice(0,280);if(x.trim())S.nt[i]=x;else delete S.nt[i];return save()}
  if(t.id==='busca'){ui.q=t.value;ui.open=null;$('#alist').innerHTML=mList(mEx())}
  if(t.id==='cbusca'){ui.cq=t.value;$('#ctab').innerHTML=cTab(ui.vex)}
  if(t.id==='sRed'){S.sim2.red=+t.value;$('#oRed').textContent=t.value;const g=goal(S.cfg);$('#simOut').innerHTML=enemOut(g,+t.value);$('.prev').innerHTML=prevGoal(g,S.cfg);save()}
  if(t.dataset.s){const g=goal(S.cfg),s={};['a','r','p','d'].forEach(k=>s[k]=+$('#s_'+k).value);S.sim2.f=s;S.sim2.id=g.o.id+S.cfg.mod;$('#o_'+t.dataset.s).textContent=t.value;$('#simOut').innerHTML=fOut(g,s);save()}});
document.addEventListener('submit',e=>{e.preventDefault();
  if(e.target.id==='fbq'){const x=$('#f_t').value.trim();if(x&&!/[a-z0-9]{3,}/.test(nz(x))){toast('Escreva uma palavra com pelo menos três letras.');return}ui.tf={...ui.tf,t:x,st:x&&ui.tf.st==='novas'?'todas':ui.tf.st};ui.bq=null;ui.lst=null;ui.ln=12;ui.tq=null;document.activeElement.blur();return render()}
  if(e.target.id==='fi')return lePl($('#cod').value);
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,5),ex=S.cfg?getOp(S.cfg).ex:'fuvest';
  if(e.target.id==='fs'){const N=+$('#sn').value||80,t=Math.min(N,+$('#st').value),d={};document.querySelectorAll('[id^=sx_]').forEach(i=>{if(i.value!=='')d[i.id.slice(3)]=+i.value});S.sims.push({id,iso:$('#sd').value||today(),ex,N,t,d});toast('Simulado salvo.')}
  if(e.target.id==='fr'){const m=+$('#rm').value||1000;S.reds.push({id,iso:$('#rd').value||today(),n:Math.min(m,+$('#rn').value),m,tema:$('#rt').value.trim()});toast('Redação salva.')}
  if(e.target.id==='fp'){S.prazos.push({id,t:$('#pt').value.trim(),iso:$('#pd').value});toast('Prazo guardado.')}
  if(e.target.id==='fw'){const m=monday(today());S.sem[m]={...S.sem[m],t:$('#wt').value.trim()};toast('Semana guardada.')}
  if(e.target.id==='fe'){S.errs.push({id,d:$('#ed').value,t:$('#et').value.trim(),ok:false});$('#et').value='';toast('Erro anotado.')}
  document.activeElement.blur();save();render()});
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||!['treinar','simulado','bloco'].includes(view)||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;const q=$('#qc');if(!q)return;
  if(e.key==='Enter'){if(e.target.closest('button,a,summary'))return;const n=$('.acts [data-a=prox].btn')||(view==='simulado'&&$('.acts [data-a=zi].btn:not(.sec)'));if(n){e.preventDefault();n.click()}return}
  const k=e.key.toLowerCase();if(!/^[a-e]$/.test(k))return;const ce=q.querySelector('.ce'),j=ce?{c:0,e:1}[k]:'abcde'.indexOf(k),b=j!=null&&q.querySelector(`[data-a=resp][data-j="${j}"]`);if(b&&!q.querySelector('.som')&&!b.disabled)b.click()});
addEventListener('hashchange',()=>{ui.rm=0;ui.fc=location.hash==='#erros'?ui.fc:null;ui.som=0;render()});
if(WEB&&location.protocol==='https:'&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
new ResizeObserver(()=>chart()).observe($('#main'));
if(S.cfg)ui.vex=getOp(S.cfg).ex;
const h=window.claude&&window.claude.hot;
if(h&&h.snapshot)h.snapshot(()=>({ui:{...ui,quiz:null,tq:null,sm:undefined,bl:undefined,an:undefined},timer,draft}));
const start=d=>{if(d&&d.ui)ui={...ui,...d.ui};if(d&&d.timer)timer=d.timer;if(d&&d.draft)draft=d.draft;render()};
if(h&&h.ready)h.ready(start);else start(h&&h.data);
connect();loadCC();espelha();
/* se o armazenamento principal sumiu e a segunda cópia ficou, ela volta sozinha */
if(WEB&&!S.cfg&&!S.at)leC('atual').then(n=>{if(n&&!S.cfg){S=n;plan=null;draft=null;save();if(['plano',''].includes(location.hash.slice(1)))location.hash='hoje';render();toast('Recuperamos o seu progresso da cópia deste aparelho.')}});
(async()=>{try{const c=window.claude;if(!c||!c.use)return;c.use('sample').then(x=>{if(x){smp=x;if(view==='materias')render()}}).catch(()=>{});c.use('downloads').then(x=>{if(x){dl_=x;const n=$('#ics');if(n)n.hidden=false}}).catch(()=>{})}catch(e){}})();
if(location.hostname==='localhost')window.__t={escolhe,medida,degrau,blAtivo,expl,DI:()=>DI,save,ui,provas,pvNota,doDia,ganho,achar,fcFila,diag,gDe,anosDe,AC:()=>AC,pesos,inc,pool,montaSim,cont,gIdx,QI,J,JF,weightsV:(c,l,v)=>weights(c,l,v),build,goal,topics,weights,triNeed,getOp,limpar,lerCodigo,exportar,set:s=>{S=Object.assign(ZERO(),s);plan=null},get:()=>S,P};
}
