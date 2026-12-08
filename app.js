{
const {R2,R3}=window.DATA;
const f=n=>Number(n).toLocaleString("en-US");
const $=s=>document.querySelector(s);
const byId=k=>document.getElementById(k);
const num=v=>{if(v==null)return null;const x=String(v).replace(/[,，\s]/g,"");return x===""?null:Number(x)};
const id=(...a)=>a.join("_");
const W={"2":{tb:[4,6,6],tax:[6,6,8]},"3":{tb:[2,4,4],tax:[3,3,4]},"4":{tb:[4,8,8],tax:[6,6,8],jr:[12,8]}};

/* ---------- 隨機題目產生器 ---------- */
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function tools(R){const ri=(a,b,s=1)=>a+Math.floor(R()*(Math.floor((b-a)/s)+1))*s;const pick=a=>a[Math.floor(R()*a.length)];const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};return{ri,pick,shuf}}
const DEF=[
 {k:"p",nom:"保險費",real:"預付保險費",noun:"保險費",verb:"支付",t:"預付保險"},
 {k:"p",nom:"租金支出",real:"預付租金",noun:"租金",verb:"支付",t:"預付租金"},
 {k:"u",nom:"服務收入",real:"預收服務收入",noun:"服務款",verb:"收取",t:"預收服務費"},
 {k:"u",nom:"租金收入",real:"預收租金",noun:"租金款",verb:"收取",t:"預收租金"}];
const SEC={sal:"應計薪資",ar:"未入帳服務收入",dep:"設備折舊",sup:"用品盤點",bad:"備抵損失",nir:"應收票據利息",nip:"應付票據利息"};
const SEC4=["sal","ar","dep","sup"];
const jeLine=e=>`[借] ${e[0]} ${f(e[2])}　[貸] ${e[1]} ${f(e[2])}`;

function postFrom(pre,unk,je){
  const bal={},order=[];
  const add=(a,v)=>{if(!(a in bal)){bal[a]=0;order.push(a)}bal[a]+=v};
  pre.forEach(([a,d,c])=>{if(d==="?"){const[w,s]=unk[a];add(a,s==="D"?w:-w)}else add(a,d!=null?d:-c)});
  je.forEach(([d,c,v])=>{add(d,v);add(c,-v)});
  return order.map(a=>bal[a]>=0?[a,bal[a]]:[a,null,-bal[a]]);
}

function genTB(R,d,sk,force){
  const{ri,pick}=tools(R);
  const s=ri(7,12),e=13-s,N=pick([3,4,5,6,8,9,10,12,15,18].filter(n=>n>e));
  const m=ri(2,16)*500,tot=N*m,usedA=e*m,left=(N-e)*m;
  const rr=R()<.5,real=force==null?rr:force,acct=real?d.real:d.nom,side=d.k==="p"?"D":"C";
  const clueUsed=R()<.5,clueAmt=clueUsed?usedA:left,clueM=clueUsed?e:N-e;
  const wU=d.k==="p"?"已耗用":"已賺得",wL=d.k==="p"?"尚未耗用":"尚未賺得";
  let stem=`<b>${s}/1</b> 一次${d.verb} <b>${N} 個月</b>的${d.noun}，從當月起按月等額認列，表中「${acct}」只包含這筆款項。截至 12/31，<b>${clueUsed?wU:wL}</b>金額為 <b>${f(clueAmt)}</b> 元。`;
  const rows=[["現金",ri(50,120)*1000],["應收帳款",ri(15,50)*1000],["設備成本",ri(80,160)*1000],["水電費",ri(8,30)*1000],["應付帳款",null,ri(15,45)*1000],["其他服務收入",null,ri(30,90)*1000]];
  let je2,sol2;
  if(sk==="dep"){const L=pick([4,5,6,8,10]),sm=pick([1,4,7,10]),mo=13-sm,A=1200*ri(8,25),sv=ri(5,20)*1000,cost=A*L+sv,dep=A*mo/12;rows[2][1]=cost;
    stem+=` 表中設備均於 <b>${sm}/1</b> 購入並開始使用，殘值 <b>${f(sv)}</b> 元、耐用 <b>${L} 年</b>，採直線法按月提列，本年度尚未計提。`;
    je2=["折舊","累計折舊",dep];sol2=`折舊＝（${f(cost)}－${f(sv)}）÷ ${L} × ${mo}/12＝${f(dep)}。`}
  else if(sk==="sal"){if(R()<.5){const dd=ri(15,30)*100,days=ri(2,5),amt=dd*days;stem+=` 12 月最後 <b>${days}</b> 個工作日薪資尚未入帳，每日 <b>${f(dd)}</b> 元。`;je2=["薪資支出","應付薪資",amt];sol2=`已發生未入帳薪資＝${f(dd)} × ${days}＝${f(amt)}，同時列為費用及應付款。`}
    else{const amt=ri(40,120)*100;stem+=` 年底另有薪資 <b>${f(amt)}</b> 元已發生，尚未付款或入帳。`;je2=["薪資支出","應付薪資",amt];sol2="把已發生但未支付的金額同時列為費用及應付款。"}}
  else if(sk==="ar"){const amt=ri(50,150)*100;stem+=` 另有已完成的獨立服務 <b>${f(amt)}</b> 元尚未收款，也未入帳。`;je2=["應收帳款","其他服務收入",amt];sol2="服務已完成，同時增加應收帳款與收入。"}
  else if(sk==="bad"){const r=pick([1,2,3]),req=rows[1][1]*r/100,E=R()<.6?ri(0,Math.floor(req*.8/100))*100:0;
    if(E)rows.push(["備抵損失－應收帳款",null,E]);
    stem+=` 期末按應收帳款餘額提列 <b>${r}%</b> 備抵損失${E?"":"（調整前備抵損失無餘額）"}。`;
    je2=["預期信用減損損失","備抵損失－應收帳款",req-E];sol2=`應有備抵損失＝${f(rows[1][1])} × ${r}%＝${f(req)}${E?`；調整前已有貸餘 ${f(E)}，本期補提 ${f(req)}－${f(E)}＝${f(req-E)}`:"，調整前無餘額，全數提列"}。`}
  else if(sk==="nir"||sk==="nip"){let F,r,m,N,it;do{F=ri(5,30)*10000;r=pick([6,8,9,10,12]);m=pick([9,10,11,12]);N=pick([3,4,6].filter(n=>n>13-m));it=F*r/100*(13-m)/12}while(!Number.isInteger(it));
    const rc=sk==="nir";rows.push(rc?["應收票據",F]:["應付票據",null,F]);
    stem+=` 帳列${rc?"應收票據係 ":"應付票據係 "}<b>${m}/1</b> ${rc?"收到":"開立"}之 ${N} 個月期票據，面額 <b>${f(F)}</b>，年利率 <b>${r}%</b>，到期一次${rc?"收息":"付息"}，本年度利息尚未入帳。`;
    je2=rc?["應收利息","利息收入",it]:["利息費用","應付利息",it];sol2=`${m}/1 到 12/31 共 ${13-m} 個月，利息＝${f(F)} × ${r}% × ${13-m}/12＝${f(it)}，${rc?"已賺得未收：借應收利息、貸利息收入":"已發生未付：借利息費用、貸應付利息"}。`}
  else{const B=ri(12,30)*500,C=ri(2,B/500-2)*500;rows.push(["用品盤存",B]);stem+=` 用品盤點剩 <b>${f(C)}</b> 元；用品帳上 ${f(B)} 元，尚未登錄本期耗用。`;je2=["文具用品","用品盤存",B-C];sol2=`耗用額＝${f(B)}－${f(C)}＝${f(B-C)}。`}
  rows.push([acct,"?"]);
  const sums=()=>{let D=0,C=0;rows.forEach(r=>{if(r[1]==="?"){if(side==="D")D+=tot;else C+=tot}else if(r[1]!=null)D+=r[1];else C+=r[2]});return[D,C]};
  let[D,C]=sums();if(D-C<60000){rows[0][1]+=Math.ceil((60000-(D-C))/1000)*1000;[D,C]=sums()}
  const cap=D-C,capU=R()<.35;
  rows.push(capU?["業主資本","?"]:["業主資本",null,cap]);
  const unk={[acct]:[tot,side]};if(capU)unk["業主資本"]=[cap,"C"];
  const je1=d.k==="p"?(real?[d.nom,d.real,usedA]:[d.real,d.nom,left]):(real?[d.real,d.nom,usedA]:[d.nom,d.real,left]);
  const je=[je1,je2],post=postFrom(rows,unk,je);
  const tt=post.reduce((a,r)=>a+(r[1]||0),0);
  const sol=[`${clueUsed?wU:wL}期間共 ${clueM} 個月。每月＝${f(clueAmt)} ÷ ${clueM}＝${f(m)}。原款＝${f(m)} × ${N}＝${f(tot)}，原列「${acct}」${side==="D"?"借方":"貸方"}。`];
  if(capU)sol.push(`調整前借方合計 ${f(D)}，業主資本＝${f(D)}－其他貸方 ${f(C)}＝${f(cap)}。`);
  sol.push(`至期末經過 ${e} 個月，本期應認列 ${f(usedA)}，剩餘 ${f(left)}。原帳列為${real?(d.k==="p"?"資產":"負債"):(d.k==="p"?"費用":"收入")}，採「${real?"以實轉虛":"以虛轉實"}」。`,jeLine(je1),sol2,jeLine(je2),`借貸合計各 ${f(tt)}。`);
  return{t:`${d.t}與${SEC[sk]}`,stem,pre:rows,unk,je,post,sol};
}
function gen401(R){
  const{ri,pick}=tools(R);
  const nm=pick(["東禾","青松","和光","晴川","合豐","大橋","安平","竹林"])+"商號",per=pick(["1～2","3～4","5～6","7～8","9～10","11～12"]);
  const U1=ri(10,60)*10000,U2=ri(20,300)*1000,inc=U2*21/20,Rt=ri(5,40)*1000;
  const cr=R()<.4,S=U1+U2-Rt;
  const P=cr?Math.max(50000,S+ri(-10,40)*1000):ri(10,Math.max(11,Math.floor(S*0.7/10000)))*10000;
  const PR=ri(2,20)*1000,FA=R()<.3?0:ri(10,80)*1000,PC=ri(0,60)*100;
  const t=x=>x/20,st=t(U1)+t(U2)-t(Rt),it=t(P)-t(PR)+t(FA),pay=st-it-PC;
  const s=[["對營業人銷售",U1,t(U1)],["對消費者銷售",U2,t(U2)],["減：銷貨退回",Rt,t(Rt)],["應稅銷售合計",S,st]];
  const p=[["可扣抵進貨及費用",P,t(P)],["減：進貨退出",PR,t(PR)],["進貨及費用淨額",P-PR,t(P)-t(PR)],["可扣抵固定資產",FA,t(FA)]];
  const c=[["銷項稅額合計",st],["得扣抵進項稅額合計",it],["上期累積留抵稅額",PC],["本期應實繳稅額",Math.max(pay,0)],["本期申報留抵稅額",pay<0?-pay:0],["本期應退稅額",0],["本期累積留抵稅額",pay<0?-pay:0]];
  const stem=`<b>${nm} ${per} 月期</b>採一般稅額計算。稅率 5%，退折憑證均合規。其餘申報項目為零，題設無退稅事由。<br>1. 對營業人銷售 ${f(U1)}（未稅）。對消費者銷售 ${f(inc)}（<b>含稅</b>）。<br>2. 本期營業人客戶退貨 ${f(Rt)}（未稅）。<br>3. 可扣抵進貨及費用 ${f(P)}（未稅），尚未扣除進貨退出 ${f(PR)}（未稅）。<br>4. 可全額扣抵固定資產 ${f(FA)}（未稅）。上期累積留抵 ${f(PC)}。`;
  const sol=[`含稅銷售 ${f(inc)} ÷ 1.05＝${f(U2)}，稅額 ${f(t(U2))}。`,`銷項稅額＝${f(t(U1))}＋${f(t(U2))}－${f(t(Rt))}＝${f(st)}。`,`進項稅額＝${f(t(P))}－${f(t(PR))}＋${f(t(FA))}＝${f(it)}。`,
    pay>=0?`銷項 ${f(st)}－進項 ${f(it)}－上期留抵 ${f(PC)}＝${f(pay)}。本期應繳 ${f(pay)}，留抵為 0。`:`銷項 ${f(st)}－進項 ${f(it)}－上期留抵 ${f(PC)}＝－${f(-pay)}。本期應繳 0；無退稅事由，申報留抵與累積留抵皆為 ${f(-pay)}。`];
  return{t:`空白 401 填表（${nm}）`,tax:true,stem,s,p,c,sol};
}
const FOC={all:"全部題型",prereal:"預付・以實轉虛",prenom:"預付・以虛轉實",unereal:"預收・以實轉虛",unenom:"預收・以虛轉實",accexp:"應計費用（薪資）",accrev:"應計收入",dep:"折舊",sup:"用品盤點",bad:"備抵損失",nint:"票據利息",vat:"401 營業稅"};
const genCache={};
function gen(seed,focus,v){
  v=v||1;focus=focus&&FOC[focus]?focus:"all";if(v<2&&(focus==="bad"||focus==="nint"))v=2;const ck=seed+"|"+focus+"|"+v;const SK=v>=2?Object.keys(SEC):SEC4;
  if(genCache[ck])return genCache[ck];
  const R=rng(seed),{shuf,pick}=tools(R),qs=[];
  if(focus==="all"){
    const ds=shuf(DEF).concat(shuf(DEF)),ss=shuf(SK).concat(shuf(SK));
    for(let i=0;i<8;i++)qs.push(genTB(R,ds[i],ss[i]));
    qs.push(gen401(R),gen401(R));
  }else if(focus==="vat"){for(let i=0;i<10;i++)qs.push(gen401(R))}
  else{
    const defF={prereal:[0,1,true],prenom:[0,1,false],unereal:[2,3,true],unenom:[2,3,false]}[focus];
    const secF={accexp:"sal",accrev:"ar",dep:"dep",sup:"sup",bad:"bad"}[focus],nint=focus==="nint";
    for(let i=0;i<10;i++){
      const d=defF?DEF[defF[i%2]]:pick(DEF),sk=secF||(nint?(i%2?"nip":"nir"):pick(SK));
      qs.push(genTB(R,d,sk,defF?defF[2]:undefined));
    }
  }
  return genCache[ck]=qs;
}
window.__gen={gen,postFrom};

/* ---------- 狀態 ---------- */
const KEY="ab14901-v2";
const DEFAULTS=()=>({tab:"home",set:"r2",gv:2,jseed:1+Math.floor(Math.random()*1e9),focus:"all",first:{},filled:{},examSeed:null,hist:[],qzlast:null,idx:{r2:0,r3:0,rnd:0,wb:0},res:{},draft:{},seed:1+Math.floor(Math.random()*1e9),wb:[],exam:null,quiz:null,pans:false,sks:{},skp:null,skc:null,ski:null,skv:"paper",skin:{},skg:{},skt:null,skh:[],exd:""});
let st=DEFAULTS();
function norm(){const d=DEFAULTS();for(const k in d)if(st[k]==null&&d[k]!=null)st[k]=d[k];st.idx=Object.assign(d.idx,{jr:0},st.idx);if(!FOC[st.focus])st.focus="all"}
try{const old=JSON.parse(localStorage.getItem("ab14901-v1")||"null");if(old&&old.draft){for(const k in old.draft)st.draft[k.replace(/^0-/,"r2:").replace(/^1-/,"r3:")]=old.draft[k]}}catch(e){}
try{const ld=JSON.parse(localStorage.getItem(KEY)||"{}");Object.assign(st,ld);if(ld.seed&&ld.gv==null)st.gv=1}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};

const SETS={r2:{name:"練習 1",w:"2"},r3:{name:"練習 2",w:"3"},rnd:{name:"隨機練習",w:"3"},jr:{name:"交易分錄",w:"3"},wb:{name:"錯題本",w:"3"}};
function qsOf(tab){return tab==="r2"?R2:tab==="r3"?R3:tab==="rnd"?gen(st.seed,st.focus,st.gv):tab==="jr"?genJR(st.jseed):st.wb.map(x=>x.q)}
const rndKey=(seed,focus,i,v)=>`${(v||1)>=2?"rnx":"rnd"}${seed}${focus&&focus!=="all"?"-"+focus:""}:${i}`;
function keyOf(tab,i){return tab==="rnd"?rndKey(st.seed,st.focus,i,st.gv):tab==="jr"?`jr${st.jseed}:${i}`:tab==="wb"?(st.wb[i]&&st.wb[i].k):`${tab}:${i}`}
function wOf(tab,i){return tab==="wb"?(st.wb[i]&&st.wb[i].w)||"3":SETS[tab].w}

/* ---------- 批改 ---------- */
function grade(q,v,o={}){
  if(q.jr)return gradeJR(q,v);
  const cells={},parts=[],tags=[],val=k=>v[k]??"";
  const eqn=(k,w)=>{const ok=num(val(k))===w;cells[k]=ok;return ok?1:0};
  if(q.tax){
    const sec=(arr,k,n,tg)=>{let g=0;arr.forEach((r,i)=>{g+=eqn(id(k,"a",i),r[1])+eqn(id(k,"t",i),r[2])});parts.push({n,g,t:arr.length*2});tags.push({tag:tg,ok:g===arr.length*2})};
    sec(q.s,"s","銷項","vats");sec(q.p,"p","進項","vatp");
    let g=0;q.c.forEach((r,i)=>g+=eqn(id("c",i),r[1]));parts.push({n:"稅額計算",g,t:q.c.length});
    tags.push({tag:"vatc",ok:g===q.c.length});if(q.c[4][1]>0)tags.push({tag:"vatcr",ok:g===q.c.length});
  }else{
    let g=0,t=0;
    for(const a in q.unk){const[w,dc]=q.unk[a];t+=2;const x=eqn(id("u",a),w);const ok=val(id("ud",a))===dc;cells[id("ud",a)]=ok;g+=x+(ok?1:0);tags.push({tag:"infer",ok:!!x&&ok})}
    parts.push({n:"反推",g,t});
    const pool=q.je.map((e,i)=>({k:e.join("|"),i})),kOk=q.je.map(()=>false);g=0;
    q.je.forEach((_,i)=>{const key=[val(id("jd",i)),val(id("jc",i)),num(val(id("ja",i)))].join("|");const k=pool.findIndex(x=>x.k===key),ok=k>=0;if(ok){kOk[pool[k].i]=true;pool.splice(k,1);g++}[id("jd",i),id("jc",i),id("ja",i)].forEach(x=>cells[x]=ok)});
    parts.push({n:"分錄",g,t:q.je.length});q.je.forEach((e,i)=>tags.push({tag:jeTag(e),ok:kOk[i]}));
    g=0;q.post.forEach(r=>{const kd=id("pd",r[0]),kc=id("pc",r[0]);const okD=(num(val(kd))||0)===(r[1]||0),okC=(num(val(kc))||0)===(r[2]||0);
      cells[kd]=okD&&!r[1]&&!val(kd)?null:okD;cells[kc]=okC&&!r[2]&&!val(kc)?null:okC;g+=okD&&okC?1:0});
    parts.push({n:"試算表",g,t:q.post.length});tags.push({tag:"tb",ok:g===q.post.length});
    if(o.fs){const fs=fsOf(q);g=0;fs.forEach((r,i)=>{g+=eqn(id("fs",i),r[1]);if(val(id("fs",i))==="")cells[id("fs",i)]=null});parts.push({n:"報表與結帳",g,t:fs.length,x:1});tags.push({tag:"fs",ok:g===fs.length})}
  }
  return{parts,cells,tags,all:parts.filter(p=>!p.x).every(p=>p.g===p.t)};
}
function score(q,g,wt){const w=q.jr?(W[wt].jr||[6,4]):q.tax?W[wt].tax:W[wt].tb;let pts=0,max=0;g.parts.filter(p=>!p.x).forEach((p,i)=>{max+=w[i];pts+=Math.round(w[i]*p.g/p.t*2)/2});return{pts,max,each:g.parts.filter(p=>!p.x).map((p,i)=>Math.round(w[i]*p.g/p.t*2)/2+"/"+w[i])}}
function addWrong(k,q,w){if(!st.wb.some(x=>x.k===k))st.wb.push({k,q,w})}
function dropWrong(k){const n=st.wb.length;st.wb=st.wb.filter(x=>x.k!==k);return st.wb.length<n}

/* ---------- 題目畫面 ---------- */
function accts(q){const s=new Set();q.pre.forEach(r=>s.add(r[0]));q.post.forEach(r=>s.add(r[0]));return[...s]}
function tbQ(q,o={}){
  const pre=q.pre.map(([a,d,c])=>d==="?"
    ?`<tr><td>${a}</td><td colspan="2" style="text-align:right"><input class="amt" id="${id("u",a)}" inputmode="numeric" placeholder="金額"> <select id="${id("ud",a)}"><option value="">借/貸</option><option value="D">借方</option><option value="C">貸方</option></select></td></tr>`
    :`<tr><td>${a}</td><td class="num">${d!=null?f(d):""}</td><td class="num">${c!=null?f(c):""}</td></tr>`).join("");
  const opts=`<option value="">選科目</option>`+accts(q).map(a=>`<option>${a}</option>`).join("");
  const ents=q.je.map((_,i)=>`<div class="ent"><span>借</span><select id="${id("jd",i)}">${opts}</select><span>貸</span><select id="${id("jc",i)}">${opts}</select><input class="amt" id="${id("ja",i)}" inputmode="numeric" placeholder="金額"></div>`).join("");
  const post=q.post.map(r=>`<tr><td>${r[0]}</td><td><input class="amt" id="${id("pd",r[0])}" inputmode="numeric"></td><td><input class="amt" id="${id("pc",r[0])}" inputmode="numeric"></td></tr>`).join("");
  const fsl=["收入合計","費用合計","本期淨利（淨損填負數）","資產總額（扣除累計折舊、備抵損失）","負債總額","結帳後業主資本"];
  const fsH=o.fs?`<div class="grid fsg"><div class="panel"><h3>④ 報表與結帳 <small>加練・不計入模擬考</small></h3><p class="note" style="margin:0 0 10px">依調整後試算表編製損益表與資產負債表，並把本期損益結轉業主資本（假設無提取或新增投資）。</p>
   <div class="fsrow">${fsl.map((l,i)=>`<label><span>${l}</span><input class="amt" id="${id("fs",i)}" inputmode="numeric"></label>`).join("")}</div></div></div>`:"";
  return`<div class="grid">
  <div class="panel"><h3>① 題幹與調整前試算表</h3><p class="stem">${q.stem}</p>
   <div class="scroll"><table><thead><tr><th>會計科目</th><th>借方</th><th>貸方</th></tr></thead><tbody>${pre}</tbody></table></div>
   <p class="note">先反推「待求」的金額與借貸方向。</p>
   <h3 style="margin-top:18px">② 調整分錄（共 ${q.je.length} 筆，順序不拘）</h3>${ents}</div>
  <div class="panel"><h3>③ 調整後餘額式試算表</h3>
   <div class="scroll"><table><thead><tr><th>會計科目</th><th>借方</th><th>貸方</th></tr></thead><tbody>${post}</tbody>
   <tfoot><tr><td>合計</td><td id="sumd">0</td><td id="sumc">0</td></tr></tfoot></table></div>
   <p class="note">合計會即時加總，借貸相等時變綠色。</p></div></div>${fsH}`;
}
function taxQ(q){
  if(st.fmt)return taxForm(q);
  const rows=(arr,k)=>arr.map((r,i)=>`<tr><td>${r[0]}</td><td><input class="amt" id="${id(k,"a",i)}" inputmode="numeric"></td><td><input class="amt" id="${id(k,"t",i)}" inputmode="numeric"></td></tr>`).join("");
  return`<div class="grid">
  <div class="panel"><h3>題幹</h3><p class="stem">${q.stem}</p>
   <h3 style="margin-top:18px">稅額計算</h3><div class="scroll"><table><thead><tr><th>項目</th><th>稅額</th></tr></thead><tbody>${q.c.map((r,i)=>`<tr><td>${r[0]}</td><td><input class="amt" id="${id("c",i)}" inputmode="numeric"></td></tr>`).join("")}</tbody></table></div></div>
  <div class="panel"><h3>401 銷項</h3><div class="scroll"><table><thead><tr><th>項目</th><th>未稅金額</th><th>稅額</th></tr></thead><tbody>${rows(q.s,"s")}</tbody></table></div>
   <h3 style="margin-top:18px">401 可扣抵進項</h3><div class="scroll"><table><thead><tr><th>項目</th><th>未稅金額</th><th>稅額</th></tr></thead><tbody>${rows(q.p,"p")}</tbody></table></div>
   <p class="note">金額為零時填 0。</p></div></div>`;
}
function taxForm(q){
  const nm=(q.stem.match(/([\u4e00-\u9fff]{2,6}商號)/)||["",""])[1],per=(q.stem.match(/(\d+～\d+) ?月/)||["",""])[1];
  const SL=["三聯式發票、電子計算機發票<small>開給營業人</small>","二聯式發票、收銀機發票（二聯式）<small>開給消費者・含稅金額要換算</small>","減：銷貨退回及折讓","應稅銷售合計"];
  const PL=["統一發票扣抵聯：進貨及費用","減：進貨退出及折讓","進貨及費用（退折後）","統一發票扣抵聯：固定資產"];
  const CC=["101","107","108","111","112","114","115"],CL=["銷項稅額合計","得扣抵進項稅額合計","上期累積留抵稅額","本期應實繳稅額","本期申報留抵稅額","本期應退稅額","本期累積留抵稅額"];
  const sec=(arr,k,L,vh)=>arr.map((r,i)=>`<tr${i===arr.length-1&&k==="s"?' class="sum"':""}>${i?"":`<td class="vh" rowspan="${arr.length}">${vh}</td>`}<td>${L[i]}</td><td><input class="amt" id="${id(k,"a",i)}" inputmode="numeric"></td><td><input class="amt" id="${id(k,"t",i)}" inputmode="numeric"></td></tr>`).join("");
  return`<div class="panel" style="margin-bottom:14px"><h3>題幹</h3><p class="stem">${q.stem}</p></div>
  <div class="grid f401"><div class="panel form">
   <div class="fh"><b>營業人銷售額與稅額申報書（401）</b><span>一般稅額計算・專營應稅營業人使用</span></div>
   <div class="fm"><span>營業人名稱<b>${nm||"＿＿＿＿"}</b></span><span>所屬年月份<b>${per?per+" 月":"＿＿"}</b></span><span>統一編號<b class="ub">□□□□□□□□</b></span></div>
   <div class="scroll"><table class="ft"><thead><tr><th class="vh"></th><th>區　分</th><th>銷售額</th><th>稅　額</th></tr></thead><tbody>${sec(q.s,"s",SL,"銷<br>項")}</tbody></table></div>
   <div class="scroll"><table class="ft"><thead><tr><th class="vh"></th><th>區　分</th><th>金　額</th><th>進項稅額</th></tr></thead><tbody>${sec(q.p,"p",PL,"進<br>項")}</tbody></table></div></div>
  <div class="panel form"><div class="fh"><b>稅額計算</b><span>代號依申報書欄位</span></div>
   <div class="scroll"><table class="ft"><thead><tr><th>代號</th><th>項　目</th><th>稅　額</th></tr></thead><tbody>${q.c.map((r,i)=>`<tr><td class="cd">${CC[i]}</td><td>${CL[i]}</td><td><input class="amt" id="${id("c",i)}" inputmode="numeric"></td></tr>`).join("")}</tbody></table></div>
   <p class="note">111 本期應實繳稅額＝101－107－108，為負數時填 0，差額填入 112 與 115。金額為零時填 0。</p></div></div>`;
}
const qBody=(q,o)=>q.jr?jrQ(q):q.tax?taxQ(q):tbQ(q,o);
const solHtml=(q,o={})=>q.sol.map(s=>/^(\[借\]|（\d)/.test(s)?`<p class="je">${s}</p>`:`<p>${s}</p>`).join("")+(o.fs&&!q.tax&&!q.jr?`<h3>報表與結帳</h3>${fsSol(q).map(s=>`<p>${s}</p>`).join("")}`:"");
function hintsOf(q){
  if(q.jr)return["每筆交易先問：哪些科目增加、哪些減少？資產與費用增加記借方，負債、業主權益與收入增加記貸方。","有三聯式發票的交易要把 5% 營業稅拆出：買進記「進項稅額」（借），賣出記「銷項稅額」（貸）。"].concat(q.sol);
  if(q.tax)return["先把對消費者的「含稅」銷售 ÷ 1.05 換成未稅，再 × 5% 算稅額；退回與進貨退出要減掉。"].concat(q.sol);
  let D=0,C=0;q.pre.forEach(([a,d,c])=>{if(d==="?")return;if(d!=null)D+=d;else C+=c});
  return[`已知借方合計 ${f(D)}，已知貸方合計 ${f(C)}。待求：${Object.keys(q.unk).join("、")}。先想：題幹給的是已發生還是尚未發生的金額？`].concat(q.sol);
}
const inputs=()=>[...$("#q").querySelectorAll(".grid input,.grid select")];

/* ---------- 題型標記、報表、診斷 ---------- */
const TAGN={prereal:"預付・以實轉虛",prenom:"預付・以虛轉實",unereal:"預收・以實轉虛",unenom:"預收・以虛轉實",accexp:"應計費用（薪資）",accrev:"應計收入",dep:"折舊",sup:"用品盤點",bad:"備抵損失",nir:"應收票據利息",nip:"應付票據利息",jrent:"交易分錄",jrtb:"過帳與試算",infer:"反推原始餘額",tb:"調整後試算表",fs:"報表與結帳",vats:"401 銷項與含稅換算",vatp:"401 進項",vatc:"401 稅額計算",vatcr:"401 留抵情況"};
const TAG2FOC={prereal:"prereal",prenom:"prenom",unereal:"unereal",unenom:"unenom",accexp:"accexp",accrev:"accrev",dep:"dep",sup:"sup",bad:"bad",nir:"nint",nip:"nint",jrent:"jr",jrtb:"jr",vats:"vat",vatp:"vat",vatc:"vat",vatcr:"vat"};
const TAGHINT={prereal:"原記在預付（資產）→ 以實轉虛：借費用、貸預付，金額是已耗用的部分",prenom:"原記在費用 → 以虛轉實：借預付、貸費用，金額是尚未耗用的部分",unereal:"原記在預收（負債）→ 以實轉虛：借預收、貸收入，金額是已賺得的部分",unenom:"原記在收入 → 以虛轉實：借收入、貸預收，金額是尚未賺得的部分",accexp:"應計費用：借費用、貸應付",accrev:"應計收入：借應收、貸收入",dep:"折舊：借折舊、貸累計折舊",sup:"用品：借文具用品、貸用品盤存，金額＝帳上－盤存",bad:"備抵損失：借預期信用減損損失、貸備抵損失，金額＝應有餘額－調整前貸餘",nir:"應收票據利息：借應收利息、貸利息收入，按月數計算",nip:"應付票據利息：借利息費用、貸應付利息，按月數計算",jrent:"交易分錄：先判斷影響哪些科目，含稅交易要拆出進項／銷項稅額",jrtb:"過帳：期初餘額加減各分錄，再編試算表"};
function jeTag([d,c]){
  if(c.startsWith("預付"))return"prereal";if(d.startsWith("預付"))return"prenom";
  if(d.startsWith("預收"))return"unereal";if(c.startsWith("預收"))return"unenom";
  if(c==="累計折舊")return"dep";if(d==="文具用品")return"sup";if(c.startsWith("備抵損失"))return"bad";if(d==="應收利息")return"nir";if(c==="應付利息")return"nip";
  if(d==="應收帳款")return"accrev";return"accexp";
}
function fsOf(q){
  let rev=0,exp=0,as=0,li=0,cap=0;
  q.post.forEach(([a,d,c])=>{const k=(ACC[a]||[""])[0],v=(d||0)-(c||0);
    if(k==="收入")rev-=v;else if(k==="費用")exp+=v;else if(k.startsWith("資產"))as+=v;else if(k==="負債")li-=v;else if(k==="業主權益")cap-=v});
  const ni=rev-exp;
  return[["收入合計",rev],["費用合計",exp],["本期淨利",ni],["資產總額",as],["負債總額",li],["結帳後業主資本",cap+ni]];
}
function fsSol(q){
  const[r,e,n,a,l,c]=fsOf(q).map(x=>x[1]);
  const revs=q.post.filter(x=>(ACC[x[0]]||[""])[0]==="收入").map(x=>`${x[0]} ${f(x[2])}`).join("＋");
  const exps=q.post.filter(x=>(ACC[x[0]]||[""])[0]==="費用").map(x=>`${x[0]} ${f(x[1])}`).join("＋");
  const ads=q.post.filter(x=>(ACC[x[0]]||[""])[0]==="資產的減項");
  return[`收入合計＝${revs}＝${f(r)}。`,`費用合計＝${exps}＝${f(e)}。`,`本期${n>=0?"淨利":"淨損"}＝${f(r)}－${f(e)}＝${n<0?"－":""}${f(Math.abs(n))}。`,
    `資產總額＝各資產合計${ads.length?`（扣除${ads.map(x=>`${x[0]} ${f(x[2])}`).join("、")}）`:""}＝${f(a)}；負債總額＝${f(l)}。`,
    `結帳分錄：借 各收入 ${f(r)}／貸 本期損益；借 本期損益／貸 各費用 ${f(e)}；${n>=0?`借 本期損益 ${f(n)}／貸 業主資本 ${f(n)}`:`借 業主資本 ${f(-n)}／貸 本期損益 ${f(-n)}`}。`,
    `結帳後業主資本＝${f(c-n)}${n>=0?"＋":"－"}${f(Math.abs(n))}＝${f(c)}。驗算：資產 ${f(a)}＝負債 ${f(l)}＋業主資本 ${f(c)}。`];
}
function preBal(q,a){const r=q.pre.find(x=>x[0]===a);if(!r)return null;if(r[1]==="?"){const[w,s]=q.unk[a];return s==="D"?w:-w}return r[1]!=null?r[1]:-r[2]}
function diagnose(q,v,o={}){
  if(q.jr)return diagJR(q,v);
  const out=[],val=k=>v[k]??"",N=k=>num(val(k));
  if(q.tax){
    const[s0,s1,s2,s3]=q.s,[p0,p1,p2,p3]=q.p,c=q.c;
    if(N(id("s","a",1))===s1[1]*21/20)out.push("對消費者銷售是「含稅」金額，要先 ÷ 1.05 才是未稅金額。");
    if(N(id("s","a",3))===s0[1]+s1[1]+s2[1]||N(id("s","t",3))===s0[2]+s1[2]+s2[2])out.push("應稅銷售合計要「減掉」銷貨退回，不是加上。");
    if(N(id("p","a",2))===p0[1]+p1[1]||N(id("p","t",2))===p0[2]+p1[2])out.push("進貨及費用淨額要「減掉」進貨退出。");
    if(p3[2]>0&&N(id("c",1))===p2[2])out.push("得扣抵進項稅額要再加上固定資產的進項稅額。");
    const pay=c[0][1]-c[1][1]-c[2][1],up=N(id("c",3));
    if(up!=null&&up<0)out.push("本期應實繳稅額不能是負數；不足的部分列為留抵稅額。");
    else if(c[2][1]>0&&up===c[0][1]-c[1][1])out.push("計算應實繳稅額時，別忘了扣除上期累積留抵稅額。");
    if(pay<0&&(N(id("c",4))!==-pay||N(id("c",6))!==-pay))out.push(`銷項 ${f(c[0][1])} 小於進項加上期留抵，差額 ${f(-pay)} 要同時列為本期申報留抵與本期累積留抵；題設無退稅事由，應退稅額為 0。`);
    const taxWrong=[...q.s.map((r,i)=>["s",i,r]),...q.p.map((r,i)=>["p",i,r])].some(([k,i,r])=>N(id(k,"a",i))===r[1]&&N(id(k,"t",i))!==r[2]);
    if(taxWrong)out.push("有未稅金額對了但稅額錯：稅額＝未稅金額 × 5%。");
    return out.slice(0,6);
  }
  for(const a in q.unk){const[w,dc]=q.unk[a],x=N(id("u",a)),d=val(id("ud",a));
    if(x==null)out.push(`「${a}」的原始餘額還沒填。`);
    else if(x===w&&d!==dc)out.push(`「${a}」金額對了，但方向錯：${(ACC[a]||[""])[0]}的餘額在${dc==="D"?"借方":"貸方"}。`);
    else if(x!==w){if(a==="業主資本")out.push("業主資本可用「借方合計＝貸方合計」反推：資本＝借方合計－其他貸方科目。");
      else if(q.je.some(e=>e[2]===x&&(e[0]===a||e[1]===a)))out.push(`「${a}」填的是本期調整金額 ${f(x)}，這裡要的是調整前的原始總額。`);
      else out.push(`「${a}」原始餘額不對：先由題幹求每月金額，再乘總月數。`)}}
  const U=q.je.map((_,i)=>({d:val(id("jd",i)),c:val(id("jc",i)),a:N(id("ja",i))}));
  const used=U.map(()=>false),miss=[];
  q.je.forEach(e=>{const j=U.findIndex((u,i)=>!used[i]&&u.d===e[0]&&u.c===e[1]&&u.a===e[2]);if(j>=0)used[j]=true;else miss.push(e)});
  let blank=0;
  miss.forEach(e=>{const tg=jeTag(e),hint=TAGHINT[tg]||"";
    let j=U.findIndex((u,i)=>!used[i]&&u.d===e[1]&&u.c===e[0]);
    if(j>=0){used[j]=true;out.push(`有一筆分錄借貸寫反了（${hint}）。`);return}
    j=U.findIndex((u,i)=>!used[i]&&u.d===e[0]&&u.c===e[1]);
    if(j>=0){used[j]=true;const u=U[j],org=[e[0],e[1]].find(x=>preBal(q,x)),pb=org?Math.abs(preBal(q,org)):null;
      if(u.a==null)out.push(`借 ${e[0]}、貸 ${e[1]} 那筆分錄還沒填金額。`);
      else if(pb&&u.a===pb-e[2]){const real=["資產","負債"].includes((ACC[org]||[""])[0]);out.push(`「${org}」那筆金額用反了：原帳記在${real?"實帳戶，要轉出「已發生」":"虛帳戶，要轉回「尚未發生」"}的部分，你填的是另一部分。`)}
      else if(pb&&u.a===pb)out.push(`「${org}」不是整筆轉出，只轉${["資產","負債"].includes((ACC[org]||[""])[0])?"已發生":"尚未發生"}的部分。`);
      else out.push(`借 ${e[0]}、貸 ${e[1]} 的科目對了，金額再算一次。${tg==="dep"?"折舊＝（成本－殘值）÷ 年限 × 使用月數/12。":""}`);return}
    j=U.findIndex((u,i)=>!used[i]&&(u.d||u.c||u.a!=null)&&(u.d===e[0]||u.c===e[1]||u.a===e[2]));
    if(j>=0){used[j]=true;out.push(`有一筆分錄科目不對（${hint}）。`);return}
    blank++;});
  if(blank)out.push(blank===q.je.length?"調整分錄還沒寫。":`還有 ${blank} 筆調整分錄沒寫或完全不對，回頭看題幹還有哪一項調整。`);
  const newA=[],stale=[],side=[];let other=0,anyPost=false;
  q.post.forEach(([a,d,c])=>{const ud=N(id("pd",a)),uc=N(id("pc",a));if(ud!=null||uc!=null)anyPost=true;
    if((ud||0)===(d||0)&&(uc||0)===(c||0))return;
    const pb=preBal(q,a),us=(ud||0)-(uc||0);
    if(ud==null&&uc==null){if(pb==null)newA.push(a);else other++;}
    else if((ud||0)===(c||0)&&(uc||0)===(d||0))side.push(a);
    else if(pb!=null&&us===pb)stale.push(a);
    else other++;});
  if(anyPost){
    if(newA.length)out.push(`調整後試算表要列出新增的科目：${newA.join("、")}。`);
    if(stale.length)out.push(`${stale.join("、")} 還是調整前的金額，忘了把調整分錄過入。`);
    if(side.length)out.push(`${side.join("、")} 金額對了，但放錯借貸邊。`);
    if(other)out.push(`另有 ${other} 個科目金額不對：用「原餘額 ± 調整分錄」逐科計算。`);
    let sd=0,sc=0;q.post.forEach(([a])=>{sd+=N(id("pd",a))||0;sc+=N(id("pc",a))||0});
    if(sd&&sc&&sd!==sc)out.push(`你的試算表借方合計 ${f(sd)}、貸方合計 ${f(sc)}，不平衡，差 ${f(Math.abs(sd-sc))}。`);
  }else out.push("調整後試算表還沒填。");
  if(o.fs){const fs=fsOf(q),x=i=>N(id("fs",i));
    if(fs.some((r,i)=>x(i)!=null&&x(i)!==r[1])){
      if(x(0)===fs[0][1]&&x(1)===fs[1][1]&&x(2)!==fs[2][1])out.push("本期淨利＝收入合計－費用合計。");
      const ct=q.post.filter(r=>(ACC[r[0]]||[""])[0]==="資產的減項");if(ct.length&&x(3)!=null&&ct.some(r=>x(3)===fs[3][1]+r[2])||ct.length>1&&x(3)===fs[3][1]+ct.reduce((a,r)=>a+r[2],0))out.push(`資產總額要扣除${ct.map(r=>r[0]).join("、")}（資產的減項）。`);
      if(x(5)!=null&&x(5)===fs[5][1]-fs[2][1])out.push("結帳後業主資本＝調整後業主資本＋本期淨利。");
      if(x(3)!=null&&x(4)!=null&&x(5)!=null&&x(3)!==x(4)+x(5))out.push("報表沒有平衡：資產總額應等於負債總額＋結帳後業主資本。");
    }}
  return out.slice(0,7);
}
const diagHtml=list=>list.length?`<div class="diag"><b>可能的錯誤原因</b><ul>${list.map(x=>`<li>${x}</li>`).join("")}</ul></div>`:"";
function recordFirst(k,tags){if(!k||st.first[k]||st.filled[k])return;st.first[k]=tags.map(t=>[t.tag,t.ok?1:0])}
function tagStats(){const m={};Object.values(st.first).forEach(arr=>arr.forEach(([t,ok])=>{m[t]=m[t]||{n:0,ok:0};m[t].n++;m[t].ok+=ok}));return m}

const collect=()=>{const d={};inputs().forEach(el=>{if(el.value)d[el.id]=el.value});return d};
const applyVals=v=>{if(!v)return;inputs().forEach(el=>{if(v[el.id]!=null)el.value=v[el.id]})};
const applyMarks=c=>inputs().forEach(el=>{el.classList.remove("ok","bad");if(c[el.id]===true)el.classList.add("ok");else if(c[el.id]===false)el.classList.add("bad")});
function sums(){const d=byId("sumd");if(!d)return;let a=0,b=0;inputs().forEach(el=>{if(el.id.startsWith("pd_"))a+=num(el.value)||0;if(el.id.startsWith("pc_"))b+=num(el.value)||0});d.textContent=f(a);byId("sumc").textContent=f(b);d.style.color=byId("sumc").style.color=a>0&&a===b?"var(--ok)":""}
function answerVals(q){if(q.jr)return jrAnswer(q);const v={};
  if(q.tax){q.s.forEach((r,i)=>{v[id("s","a",i)]=f(r[1]);v[id("s","t",i)]=f(r[2])});q.p.forEach((r,i)=>{v[id("p","a",i)]=f(r[1]);v[id("p","t",i)]=f(r[2])});q.c.forEach((r,i)=>v[id("c",i)]=f(r[1]))}
  else{for(const a in q.unk){v[id("u",a)]=f(q.unk[a][0]);v[id("ud",a)]=q.unk[a][1]}q.je.forEach((e,i)=>{v[id("jd",i)]=e[0];v[id("jc",i)]=e[1];v[id("ja",i)]=f(e[2])});
    q.post.forEach(r=>{v[id("pd",r[0])]=r[1]!=null?f(r[1]):"";v[id("pc",r[0])]=r[2]!=null?f(r[2]):""});fsOf(q).forEach((r,i)=>v[id("fs",i)]=f(r[1]))}
  return v}

/* ---------- 交易分錄（分錄 → 過帳 → 試算） ---------- */
const JRORD=["現金","應收帳款","應收票據","進項稅額","設備成本","應付帳款","銷項稅額","業主資本","業主往來","銷貨收入","進貨","進貨退出","薪資支出","水電費","租金支出"];
const JRCACHE={};
function genJR(seed){
  if(JRCACHE[seed])return JRCACHE[seed];
  const R=rng(seed),{ri,pick,shuf}=tools(R),nm=["東禾","青松","和光","晴川","合豐","大橋","安平","竹林","海山","明德"];
  const out=[];
  for(let n=0;n<5;n++){
    const C0=ri(60,150)*1000,A0=ri(10,40)*1000,P0=ri(8,30)*1000,cap=C0+A0-P0;
    const open=[["現金",C0],["應收帳款",A0],["應付帳款",-P0],["業主資本",-cap]];
    const bal={};open.forEach(([a,v])=>bal[a]=v);
    const T=[],add=(day,desc,lines,why)=>{lines.forEach(([a,s,v])=>bal[a]=(bal[a]||0)+(s==="D"?v:-v));T.push({day,desc,lines,why})};
    const tx5=v=>v/20;
    const pool=shuf(["buy","cashsale","crsale","util","wd","pay","coll","note","equip","ret","sal","inv"]);
    const want=pool.slice(0,5).sort((a,b)=>a==="ret"?1:b==="ret"?-1:0);
    let bought=0,day=2;
    want.forEach(k=>{day=Math.min(day+ri(1,5),28);
      if(k==="buy"||(k==="ret"&&!bought)){const U=ri(10,60)*1000,t=tx5(U);bought=U;add(day,`賒購商品，未稅 ${f(U)}，營業稅 ${f(t)}，取得三聯式統一發票。`,[["進貨","D",U],["進項稅額","D",t],["應付帳款","C",U+t]],"進貨記借方；支付的營業稅是進項稅額（可扣抵），借方；含稅總額記應付帳款。");
        if(k==="buy")return;day=Math.min(day+ri(1,4),30)}
      if(k==="ret"){const U=Math.max(1000,Math.round(bought*pick([.1,.2,.25])/1000)*1000),t=tx5(U);add(day,`將上述商品部分退還供應商，未稅 ${f(U)}，營業稅 ${f(t)}，沖減應付帳款。`,[["應付帳款","D",U+t],["進貨退出","C",U],["進項稅額","C",t]],"進貨退出記貸方，原先的進項稅額也要一起沖回（貸方）。")}
      else if(k==="cashsale"){const U=ri(20,90)*1000,t=tx5(U);add(day,`現銷商品，開立三聯式發票，未稅 ${f(U)}，營業稅 ${f(t)}。`,[["現金","D",U+t],["銷貨收入","C",U],["銷項稅額","C",t]],"收到的現金含稅；代收的營業稅是銷項稅額（負債性質），記貸方。")}
      else if(k==="crsale"){const inc=ri(10,60)*1050,U=inc/1.05,t=inc-U;add(day,`賒銷商品給一般消費者，含稅總額 ${f(inc)}（二聯式發票）。`,[["應收帳款","D",inc],["銷貨收入","C",U],["銷項稅額","C",t]],`含稅 ${f(inc)} ÷ 1.05＝未稅 ${f(U)}，稅額 ${f(t)}。`)}
      else if(k==="util"){const U=ri(2,9)*1000,t=tx5(U);add(day,`以現金支付本月水電費，未稅 ${f(U)}，營業稅 ${f(t)}，取得三聯式發票。`,[["水電費","D",U],["進項稅額","D",t],["現金","C",U+t]],"費用本身記借方；取得三聯式發票的營業稅可扣抵，另列進項稅額。")}
      else if(k==="wd"){const v=ri(2,8)*1000;add(day,`業主自公司提取現金 ${f(v)} 元供私人使用。`,[["業主往來","D",v],["現金","C",v]],"業主私人提取不是費用，借記業主往來（業主權益的減項）。")}
      else if(k==="pay"){const v=Math.max(1000,Math.min(ri(4,20)*1000,Math.floor(-bal["應付帳款"]*.6/1000)*1000));add(day,`以現金償還前欠供應商帳款 ${f(v)} 元。`,[["應付帳款","D",v],["現金","C",v]],"還款減少負債，應付帳款記借方。")}
      else if(k==="coll"){const v=Math.max(1000,Math.min(ri(4,20)*1000,Math.floor(bal["應收帳款"]*.6/1000)*1000));add(day,`收回客戶前欠帳款現金 ${f(v)} 元。`,[["現金","D",v],["應收帳款","C",v]],"收回帳款：現金增加、應收帳款減少。")}
      else if(k==="note"){const v=Math.max(1000,Math.min(ri(4,15)*1000,Math.floor(bal["應收帳款"]*.6/1000)*1000));add(day,`客戶開立 3 個月期票據一紙 ${f(v)} 元，抵償前欠帳款。`,[["應收票據","D",v],["應收帳款","C",v]],"以票據抵償帳款：應收票據增加、應收帳款減少。")}
      else if(k==="equip"){const U=ri(10,50)*1000,t=tx5(U);add(day,`以現金購入辦公設備，未稅 ${f(U)}，營業稅 ${f(t)}，取得三聯式發票。`,[["設備成本","D",U],["進項稅額","D",t],["現金","C",U+t]],"購入固定資產的進項稅額同樣可以扣抵。")}
      else if(k==="sal"){const v=ri(15,40)*1000;add(day,`以現金支付本月員工薪資 ${f(v)} 元。`,[["薪資支出","D",v],["現金","C",v]],"薪資不屬營業稅課稅範圍，直接借薪資支出、貸現金。")}
      else{const v=ri(8,20)*1000;add(day,`以現金支付本月店面租金 ${f(v)} 元（房東為個人，無營業稅）。`,[["租金支出","D",v],["現金","C",v]],"向個人承租沒有營業稅可扣抵，全額列租金支出。")}
    });
    if(bal["現金"]<0){const v=Math.ceil(-bal["現金"]/1000+5)*1000;open[0][1]+=v;open[3][1]-=v;bal["現金"]+=v;bal["業主資本"]-=v}
    const post=JRORD.filter(a=>a in bal).map(a=>bal[a]>0?[a,bal[a],null]:bal[a]<0?[a,null,-bal[a]]:[a,null,null]);
    const tD=post.reduce((s,r)=>s+(r[1]||0),0);
    const sol=[];
    T.forEach((x,i)=>{sol.push(`（${i+1}）${x.lines.filter(l=>l[1]==="D").map(l=>`借 ${l[0]} ${f(l[2])}`).join("、")}　／　${x.lines.filter(l=>l[1]==="C").map(l=>`貸 ${l[0]} ${f(l[2])}`).join("、")}`);sol.push(x.why)});
    sol.push(`過帳：期初餘額＋借方－貸方（貸方科目相反），結出各科目餘額，借貸合計各 ${f(tD)}。`);
    const opn=open.map(([a,v])=>v>=0?[a,v,null]:[a,null,-v]);
    const sn=pick(nm);out.push({jr:true,mon:(seed+n)%12+1,t:`${sn}商行・${T.length} 筆交易`,stem:`${sn}商行採定期盤存制，營業稅率 5%。本月期初餘額如下表，請依序作分錄，再過帳編製月底試算表。`,open:opn,tx:T,post,sol});
  }
  return JRCACHE[seed]=out;
}
function jrQ(q){
  if(st.fmt)return jrBook(q);
  const ac=[...new Set(JRORD.filter(a=>q.post.some(r=>r[0]===a)).concat(["應付票據","銷貨退回","預付租金"]))];
  const opts=`<option value="">選科目</option>`+ac.map(a=>`<option>${a}</option>`).join("");
  const ents=q.tx.map((x,i)=>`<div class="jtx"><p class="jd"><b>（${i+1}）</b>${x.desc}<small>共 ${x.lines.length} 行</small></p>${x.lines.map((_,j)=>`<div class="ent jl"><select id="${id("xa",i,j)}">${opts}</select><select id="${id("xs",i,j)}" aria-label="借貸"><option value="">借/貸</option><option value="D">借</option><option value="C">貸</option></select><input class="amt" id="${id("xm",i,j)}" inputmode="numeric" placeholder="金額"></div>`).join("")}</div>`).join("");
  const post=q.post.map(r=>`<tr><td>${r[0]}</td><td><input class="amt" id="${id("pd",r[0])}" inputmode="numeric"></td><td><input class="amt" id="${id("pc",r[0])}" inputmode="numeric"></td></tr>`).join("");
  return`<div class="grid">
  <div class="panel"><h3>① 期初餘額與交易</h3><p class="stem">${q.stem}</p>
   <div class="scroll"><table><thead><tr><th>期初</th><th>借方</th><th>貸方</th></tr></thead><tbody>${q.open.map(([a,d,c])=>`<tr><td>${a}</td><td class="num">${d!=null?f(d):""}</td><td class="num">${c!=null?f(c):""}</td></tr>`).join("")}</tbody></table></div>
   <h3 style="margin-top:18px">② 分錄（每筆內行序不拘）</h3>${ents}</div>
  <div class="panel"><h3>③ 過帳後試算表</h3>
   <div class="scroll"><table><thead><tr><th>會計科目</th><th>借方</th><th>貸方</th></tr></thead><tbody>${post}</tbody>
   <tfoot><tr><td>合計</td><td id="sumd">0</td><td id="sumc">0</td></tr></tfoot></table></div>
   <p class="note">餘額為 0 的科目兩格留空。合計借貸相等時變綠色。</p></div></div>`;
}
function jrBook(q){
  const ac=[...new Set(JRORD.filter(a=>q.post.some(r=>r[0]===a)).concat(["應付票據","銷貨退回","預付租金"]))];
  const opts=`<option value="">會計科目</option>`+ac.map(a=>`<option>${a}</option>`).join(""),mon=q.mon||1,nm=(q.t.match(/^(\S+?商行)/)||["",""])[1];
  const rows=q.tx.map((x,i)=>x.lines.map((_,j)=>`<tr>${j?"":`<td class="dt" rowspan="${x.lines.length+1}">${j?"":`${mon}/${x.day}`}</td>`}<td class="ac"><select id="${id("xa",i,j)}">${opts}</select></td><td><input class="amt" id="${id("xd",i,j)}" inputmode="numeric"></td><td><input class="amt" id="${id("xc",i,j)}" inputmode="numeric"></td></tr>`).join("")+`<tr class="memo"><td colspan="3">（${i+1}）${x.desc}</td></tr>`).join("");
  const o=q.open.find(r=>r[0]==="現金");
  const post=q.post.map(r=>`<tr><td>${r[0]}</td><td><input class="amt" id="${id("pd",r[0])}" inputmode="numeric"></td><td><input class="amt" id="${id("pc",r[0])}" inputmode="numeric"></td></tr>`).join("");
  return`<div class="grid jbk">
  <div class="panel"><h3>① 期初餘額</h3><p class="stem">${q.stem}</p>
   <div class="scroll"><table><thead><tr><th>期初</th><th>借方</th><th>貸方</th></tr></thead><tbody>${q.open.map(([a,d,c])=>`<tr><td>${a}</td><td class="num">${d!=null?f(d):""}</td><td class="num">${c!=null?f(c):""}</td></tr>`).join("")}</tbody></table></div>
</div>
  <div class="panel"><h3>② 日記簿 <small>每筆內行序不拘</small></h3>
   <div class="scroll"><table class="book"><thead><tr><th colspan="4" class="bt">${nm}　日　記　簿</th></tr><tr><th>日期</th><th>會計科目及摘要</th><th>借方金額</th><th>貸方金額</th></tr></thead><tbody>${rows}</tbody></table></div>
   <h3 style="margin-top:18px">③ 分類帳（T 字帳）・現金 <small>加練</small></h3>
   <div class="tacc"><div class="tt">現　金</div><div class="tl"><p><span>${mon}/1 期初</span><b>${f(o[1])}</b></p><label><span>本月借方合計</span><input class="amt" id="${id("tk",0)}" inputmode="numeric"></label></div>
    <div class="tr"><label><span>本月貸方合計</span><input class="amt" id="${id("tk",1)}" inputmode="numeric"></label></div>
    <label class="tb"><span>${mon}/${new Date(2026,mon,0).getDate()} 借餘</span><input class="amt" id="${id("tk",2)}" inputmode="numeric"></label></div>
   <h3 style="margin-top:18px">④ 試算表</h3>
   <div class="scroll"><table class="book"><thead><tr><th colspan="3" class="bt">${nm}　試　算　表<small>${mon} 月 ${new Date(2026,mon,0).getDate()} 日</small></th></tr><tr><th>會計科目</th><th>借方</th><th>貸方</th></tr></thead><tbody>${post}</tbody>
   <tfoot><tr><td>合計</td><td id="sumd">0</td><td id="sumc">0</td></tr></tfoot></table></div></div></div>`;
}
function jrUser(q,v,i){return q.tx[i].lines.map((_,j)=>{const a=v[id("xa",i,j)]||"",d=v[id("xd",i,j)]||"",c=v[id("xc",i,j)]||"";
  if(d||c)return{a,s:d&&c?"?":d?"D":"C",m:num(d||c)};return{a,s:v[id("xs",i,j)]||"",m:num(v[id("xm",i,j)]||"")}})}
function jrConv(q,v){if(!q||!q.jr||!v)return v;const o=Object.assign({},v);q.tx.forEach((x,i)=>x.lines.forEach((_,j)=>{const s=o[id("xs",i,j)],m=o[id("xm",i,j)],d=o[id("xd",i,j)],c=o[id("xc",i,j)];
  if((s||m)&&!d&&!c){if(s==="D")o[id("xd",i,j)]=m||"";else if(s==="C")o[id("xc",i,j)]=m||""}
  else if((d||c)&&!s&&!m){o[id("xs",i,j)]=d?"D":"C";o[id("xm",i,j)]=d||c}}));return o}
function cashT(q){let d=0,c=0;q.tx.forEach(x=>x.lines.forEach(l=>{if(l[0]==="現金")l[1]==="D"?d+=l[2]:c+=l[2]}));const o=q.open.find(r=>r[0]==="現金");return[d,c,(o[1]||0)+d-c]}
function gradeJR(q,v){
  const cells={},tags=[],val=k=>v[k]??"";let g=0;
  q.tx.forEach((x,i)=>{const U=jrUser(q,v,i),used=x.lines.map(()=>false);let ok=0;
    U.forEach((u,j)=>{const k=x.lines.findIndex((l,m)=>!used[m]&&l[0]===u.a&&l[1]===u.s&&l[2]===u.m);const hit=k>=0;if(hit){used[k]=true;ok++}[id("xa",i,j),id("xs",i,j),id("xm",i,j)].forEach(c=>cells[c]=hit);
      if(u.s==="D"){cells[id("xd",i,j)]=hit;cells[id("xc",i,j)]=null}else if(u.s==="C"){cells[id("xc",i,j)]=hit;cells[id("xd",i,j)]=null}else{cells[id("xd",i,j)]=cells[id("xc",i,j)]=hit}});
    const all=ok===x.lines.length;if(all)g++;tags.push({tag:"jrent",ok:all})});
  const parts=[{n:"分錄",g,t:q.tx.length}];g=0;
  q.post.forEach(r=>{const kd=id("pd",r[0]),kc=id("pc",r[0]);const okD=(num(val(kd))||0)===(r[1]||0),okC=(num(val(kc))||0)===(r[2]||0);
    cells[kd]=okD&&!r[1]&&!val(kd)?null:okD;cells[kc]=okC&&!r[2]&&!val(kc)?null:okC;g+=okD&&okC?1:0});
  parts.push({n:"試算表",g,t:q.post.length});tags.push({tag:"jrtb",ok:g===q.post.length});
  if([0,1,2].some(k=>val(id("tk",k))!=="")){const ct=cashT(q);g=0;ct.forEach((w,k)=>{const ok=(num(val(id("tk",k)))||0)===w;cells[id("tk",k)]=ok;g+=ok?1:0});parts.push({n:"現金帳",g,t:3,x:1})}
  return{parts,cells,tags,all:parts.filter(p=>!p.x).every(p=>p.g===p.t)};
}
function diagJR(q,v){
  const out=[],N=k=>num(v[k]??"");
  q.tx.forEach((x,i)=>{const U=jrUser(q,v,i).filter(u=>u.a||u.s||u.m!=null);
    const ok=x.lines.every(l=>U.some(u=>u.a===l[0]&&u.s===l[1]&&u.m===l[2]))&&U.length===x.lines.length;if(ok)return;
    if(!U.length){out.push(`第（${i+1}）筆分錄還沒寫。`);return}
    const tax=x.lines.find(l=>/項稅額/.test(l[0]));
    if(tax&&!U.some(u=>u.a===tax[0]))out.push(`第（${i+1}）筆含營業稅，要拆出「${tax[0]}」${f(tax[2])}${tax[0]==="進項稅額"?"（買進付的稅）":"（賣出代收的稅）"}。`);
    else if(x.lines.every(l=>U.some(u=>u.a===l[0]&&u.m===l[2]))&&x.lines.some(l=>U.some(u=>u.a===l[0]&&u.s&&u.s!==l[1])))out.push(`第（${i+1}）筆科目與金額對了，但有借貸方向寫反。`);
    else if(x.lines.some(l=>l[0]==="業主往來")&&!U.some(u=>u.a==="業主往來"))out.push(`第（${i+1}）筆是業主私人提取，不是公司費用，要記「業主往來」。`);
    else if(U.some(u=>u.a==="銷貨收入"&&u.m===x.lines.find(l=>l[0]==="現金"||l[0]==="應收帳款")?.[2]))out.push(`第（${i+1}）筆銷貨收入要用未稅金額，含稅總額記在現金或應收帳款。`);
    else out.push(`第（${i+1}）筆分錄有錯，再核對科目與金額。`)});
  let any=false,sd=0,sc=0,bad=0;q.post.forEach(([a,d,c])=>{const ud=N(id("pd",a)),uc=N(id("pc",a));if(ud!=null||uc!=null)any=true;sd+=ud||0;sc+=uc||0;if((ud||0)!==(d||0)||(uc||0)!==(c||0))bad++});
  if(!any)out.push("過帳後試算表還沒填。");
  else{if(bad)out.push(`試算表有 ${bad} 個科目不對：期初餘額＋本期借方－本期貸方（貸餘科目反過來算）。`);if(sd!==sc)out.push(`你的試算表借方 ${f(sd)}、貸方 ${f(sc)}，不平衡，差 ${f(Math.abs(sd-sc))}。`)}
  return out.slice(0,7);
}
function jrAnswer(q){const v={};cashT(q).forEach((w,k)=>v[id("tk",k)]=f(w));q.tx.forEach((x,i)=>x.lines.forEach((l,j)=>{v[id("xa",i,j)]=l[0];v[id("xs",i,j)]=l[1];v[id("xm",i,j)]=f(l[2]);v[id(l[1]==="D"?"xd":"xc",i,j)]=f(l[2])}));q.post.forEach(r=>{v[id("pd",r[0])]=r[1]!=null?f(r[1]):"";v[id("pc",r[0])]=r[2]!=null?f(r[2]):""});return v}

/* ---------- 快問快答 ---------- */
const ACC={現金:["資產","D"],應收帳款:["資產","D"],設備成本:["資產","D"],預付保險費:["資產","D"],預付租金:["資產","D"],用品盤存:["資產","D"],累計折舊:["資產的減項","C"],應收票據:["資產","D"],應收利息:["資產","D"],"備抵損失－應收帳款":["資產的減項","C"],應付票據:["負債","C"],應付利息:["負債","C"],利息收入:["收入","C"],利息費用:["費用","D"],預期信用減損損失:["費用","D"],進項稅額:["資產","D"],銷項稅額:["負債","C"],業主往來:["業主權益的減項","D"],應付帳款:["負債","C"],應付薪資:["負債","C"],預收服務收入:["負債","C"],預收租金:["負債","C"],業主資本:["業主權益","C"],服務收入:["收入","C"],其他服務收入:["收入","C"],租金收入:["收入","C"],保險費:["費用","D"],租金支出:["費用","D"],薪資支出:["費用","D"],水電費:["費用","D"],折舊:["費用","D"],文具用品:["費用","D"]};
function genQuiz(seed){
  const R=rng(seed),{ri,pick,shuf}=tools(R),out=[];
  const mk=(q,ans,wrong,exp)=>{const o=shuf([ans,...[...new Set(wrong.filter(w=>w!==ans))].slice(0,3)]);out.push({q,o,a:o.indexOf(ans),exp})};
  const scen=()=>{const d=pick(DEF),real=R()<.5,s=ri(7,12),e=13-s,N=pick([4,5,6,8,10,12].filter(n=>n>e)),m=ri(2,10)*1000;return{d,real,s,e,N,m,acct:real?d.real:d.nom}};
  const types=shuf(["cls","bal","basis","dr","amt","accr","dep","vat","pay","bad","nint","vje"]).slice(0,10);
  types.forEach(t=>{
    if(t==="cls"){const a=pick(Object.keys(ACC).filter(x=>!ACC[x][0].endsWith("減項")));mk(`「${a}」屬於哪一類會計科目？`,ACC[a][0],["資產","負債","業主權益","收入","費用"],`「${a}」是${ACC[a][0]}，正常餘額在${ACC[a][1]==="D"?"借方":"貸方"}。`)}
    else if(t==="bal"){const a=pick(Object.keys(ACC));mk(`「${a}」的正常餘額在哪一方？`,ACC[a][1]==="D"?"借方":"貸方",["借方","貸方"],`「${a}」是${ACC[a][0]}，${ACC[a][1]==="D"?"增加記借方，餘額在借方":"增加記貸方，餘額在貸方"}。`)}
    else if(t==="basis"){const c=scen();mk(`${c.s}/1 一次${c.d.verb} ${c.N} 個月的${c.d.noun}，入帳時記在「${c.acct}」。期末調整屬於哪一種？`,c.real?"以實轉虛":"以虛轉實",["以實轉虛","以虛轉實","應計項目","不需調整"],c.real?`原記在${c.d.k==="p"?"資產":"負債"}（實帳戶），期末把已${c.d.k==="p"?"耗用":"賺得"}的部分轉成${c.d.k==="p"?"費用":"收入"}。`:`原記在${c.d.k==="p"?"費用":"收入"}（虛帳戶），期末把尚未${c.d.k==="p"?"耗用":"賺得"}的部分轉回「${c.d.real}」。`)}
    else if(t==="dr"){const c=scen(),d=c.d;const je=d.k==="p"?(c.real?[d.nom,d.real]:[d.real,d.nom]):(c.real?[d.real,d.nom]:[d.nom,d.real]);
      mk(`${c.s}/1 一次${d.verb} ${c.N} 個月的${d.noun}，入帳時記在「${c.acct}」。期末調整分錄應如何記？`,`借 ${je[0]}／貸 ${je[1]}`,[`借 ${je[1]}／貸 ${je[0]}`,`借 ${je[0]}／貸 現金`,`借 現金／貸 ${je[1]}`],`${c.real?"以實轉虛":"以虛轉實"}：借 ${je[0]}、貸 ${je[1]}。`)}
    else if(t==="amt"){const c=scen(),d=c.d,tot=c.N*c.m,used=c.e*c.m,left=tot-used,ans=c.real?used:left;
      mk(`${c.s}/1 一次${d.verb} ${c.N} 個月的${d.noun}共 ${f(tot)} 元，入帳時記在「${c.acct}」。12/31 調整分錄的金額是？`,f(ans),[f(c.real?left:used),f(tot),f(c.m),f(c.m*(c.e+1))],`每月 ${f(c.m)}，到年底經過 ${c.e} 個月。${c.real?`轉出已${d.k==="p"?"耗用":"賺得"} ${c.e} 個月＝${f(used)}`:`轉回尚未${d.k==="p"?"耗用":"賺得"} ${c.N-c.e} 個月＝${f(left)}`}。`)}
    else if(t==="accr"){if(R()<.5){const a=ri(40,120)*100;mk(`年底已發生薪資 ${f(a)} 元，尚未付款也未入帳。調整分錄為？`,"借 薪資支出／貸 應付薪資",["借 應付薪資／貸 薪資支出","借 薪資支出／貸 現金","借 預付薪資／貸 薪資支出"],"應計費用：已發生未入帳，同時增加費用與負債。")}
      else{const a=ri(50,150)*100;mk(`已完成服務 ${f(a)} 元，尚未收款也未入帳。調整分錄為？`,"借 應收帳款／貸 服務收入",["借 服務收入／貸 應收帳款","借 現金／貸 服務收入","借 應收帳款／貸 預收服務收入"],"應計收入：已賺得未入帳，同時增加資產與收入。")}}
    else if(t==="dep"){const L=pick([4,5,6,8]),sm=pick([4,7,10]),mo=13-sm,A=1200*ri(8,20),sv=ri(5,15)*1000,cost=A*L+sv,dep=A*mo/12;
      mk(`設備成本 ${f(cost)}，殘值 ${f(sv)}，耐用 ${L} 年，${sm}/1 開始使用，直線法按月提列。本年度折舊為？`,f(dep),[f(A),f(Math.round(cost/L*mo/12)),f(A*(mo+1)/12)],`（${f(cost)}－${f(sv)}）÷ ${L} × ${mo}/12＝${f(dep)}。`)}
    else if(t==="vat"){const U=ri(20,300)*1000,inc=U*21/20;mk(`對消費者含稅銷售 ${f(inc)} 元，401 應填的未稅金額／稅額是？`,`${f(U)}／${f(U/20)}`,[`${f(inc)}／${f(inc/20)}`,`${f(Math.round(inc*0.95))}／${f(Math.round(inc*0.05))}`,`${f(U)}／${f(inc/20)}`],`${f(inc)} ÷ 1.05＝${f(U)}，稅額＝${f(U)} × 5%＝${f(U/20)}。`)}
    else if(t==="bad"){const AR=ri(10,80)*10000,r=pick([1,2,3]),req=AR*r/100,E=ri(0,Math.floor(req*.8/100))*100;
      mk(`期末應收帳款 ${f(AR)}，按 ${r}% 提列備抵損失；調整前「備抵損失」貸餘 ${f(E)}。本期應提列的預期信用減損損失為？`,f(req-E),[f(req),f(req+E),f(AR*r/1000)],`應有餘額 ${f(AR)} × ${r}%＝${f(req)}，扣掉已有貸餘 ${f(E)}，補提 ${f(req-E)}：借 預期信用減損損失／貸 備抵損失。`)}
    else if(t==="nint"){let F,r,m,it;do{F=ri(5,30)*10000;r=pick([6,8,9,10,12]);m=pick([9,10,11]);it=F*r/100*(13-m)/12}while(!Number.isInteger(it));const rc=R()<.5;
      mk(`${m}/1 ${rc?"收到":"開立"}面額 ${f(F)}、年利率 ${r}% 的 6 個月期票據，到期一次${rc?"收":"付"}息。12/31 調整分錄為？`,`借 ${rc?"應收利息":"利息費用"} ${f(it)}／貸 ${rc?"利息收入":"應付利息"} ${f(it)}`,[`借 ${rc?"應收利息":"利息費用"} ${f(F*r/100/2)}／貸 ${rc?"利息收入":"應付利息"} ${f(F*r/100/2)}`,`借 ${rc?"利息收入":"應付利息"} ${f(it)}／貸 ${rc?"應收利息":"利息費用"} ${f(it)}`,`借 ${rc?"應收利息":"利息費用"} ${f(F*r/100)}／貸 ${rc?"利息收入":"應付利息"} ${f(F*r/100)}`],`${m}/1～12/31 共 ${13-m} 個月：${f(F)} × ${r}% × ${13-m}/12＝${f(it)}。只認列已經過的月數，不是整張票據的利息。`)}
    else if(t==="vje"){const U=ri(10,200)*1000,tx=U/20,buy=R()<.5;
      mk(buy?`賒購商品未稅 ${f(U)}、營業稅 ${f(tx)}（取得三聯式發票）。分錄為？`:`現銷商品未稅 ${f(U)}、營業稅 ${f(tx)}（開立三聯式發票）。分錄為？`,
        buy?`借 進貨 ${f(U)}、進項稅額 ${f(tx)}／貸 應付帳款 ${f(U+tx)}`:`借 現金 ${f(U+tx)}／貸 銷貨收入 ${f(U)}、銷項稅額 ${f(tx)}`,
        buy?[`借 進貨 ${f(U+tx)}／貸 應付帳款 ${f(U+tx)}`,`借 進貨 ${f(U)}、銷項稅額 ${f(tx)}／貸 應付帳款 ${f(U+tx)}`,`借 進貨 ${f(U)}／貸 應付帳款 ${f(U)}、進項稅額 ${f(tx)}`]:[`借 現金 ${f(U+tx)}／貸 銷貨收入 ${f(U+tx)}`,`借 現金 ${f(U+tx)}／貸 銷貨收入 ${f(U)}、進項稅額 ${f(tx)}`,`借 現金 ${f(U)}、銷項稅額 ${f(tx)}／貸 銷貨收入 ${f(U+tx)}`],
        buy?"買進時付的稅是「進項稅額」（資產性質，將來可扣抵），記借方。":"賣出時代收的稅是「銷項稅額」（負債性質，要繳給國稅局），記貸方。")}
    else{const s=ri(10,40)*500,i2=ri(8,40)*500,pc=ri(0,40)*100,p=s-i2-pc;
      const ans=p>=0?`應繳 ${f(p)}`:`應繳 0，留抵 ${f(-p)}`;mk(`銷項稅額 ${f(s)}、得扣抵進項稅額 ${f(i2)}、上期累積留抵 ${f(pc)}，本期結果是？`,ans,[p>=0?`應繳 0，留抵 ${f(p)}`:`應繳 ${f(-p)}`,`應繳 ${f(s-i2)}`,`應繳 ${f(s-i2+pc)}`,`應退 ${f(Math.abs(p))}`],`${f(s)}－${f(i2)}－${f(pc)}＝${p>=0?f(p):"－"+f(-p)}。${p>=0?"正數為應實繳稅額。":"負數轉為留抵；題設無退稅事由，不退稅。"}`)}
  });
  return out;
}
/* ---------- 列印 ---------- */
function pBlank(q,n){
  if(q.jr)return`<section class="pq"><h2>第 ${n} 題｜${q.t}</h2><p>${q.stem}</p><table><thead><tr><th>期初</th><th>借方</th><th>貸方</th></tr></thead><tbody>${q.open.map(([a,d,c])=>`<tr><td>${a}</td><td>${d!=null?f(d):""}</td><td>${c!=null?f(c):""}</td></tr>`).join("")}</tbody></table>${q.tx.map((x,i)=>`<p>（${i+1}）${x.desc}</p>${x.lines.map(()=>`<p class="line">　＿＿＿＿＿＿＿＿　借／貸　金額 ＿＿＿＿＿＿</p>`).join("")}`).join("")}<table><thead><tr><th>試算表</th><th>借方</th><th>貸方</th></tr></thead><tbody>${q.post.map(r=>`<tr><td>${r[0]}</td><td></td><td></td></tr>`).join("")}<tr><td><b>合計</b></td><td></td><td></td></tr></tbody></table></section>`;
  if(q.tax){const t=(h,arr)=>`<table><thead><tr><th>${h}</th><th>未稅金額</th><th>稅額</th></tr></thead><tbody>${arr.map(r=>`<tr><td>${r[0]}</td><td></td><td></td></tr>`).join("")}</tbody></table>`;
    return`<section class="pq"><h2>第 ${n} 題｜${q.t}</h2><p>${q.stem}</p>${t("401 銷項",q.s)}${t("401 進項",q.p)}<table><thead><tr><th>稅額計算</th><th>金額</th></tr></thead><tbody>${q.c.map(r=>`<tr><td>${r[0]}</td><td></td></tr>`).join("")}</tbody></table></section>`}
  return`<section class="pq"><h2>第 ${n} 題｜${q.t}</h2><p>${q.stem}</p>
  <table><thead><tr><th>調整前試算表</th><th>借方</th><th>貸方</th></tr></thead><tbody>${q.pre.map(([a,d,c])=>`<tr><td>${a}</td><td>${d==="?"?"待求":d!=null?f(d):""}</td><td>${d==="?"?"待判":c!=null?f(c):""}</td></tr>`).join("")}</tbody></table>
  <p><b>調整分錄</b></p>${q.je.map((_,i)=>`<p class="line">${i+1}. 借 ＿＿＿＿＿＿＿＿　貸 ＿＿＿＿＿＿＿＿　金額 ＿＿＿＿＿＿</p>`).join("")}
  ${q.extra?`<p class="line">${q.extra.map(e=>`${e[0]} ＿＿＿＿＿＿`).join("　")}</p>`:""}
  <table><thead><tr><th>調整後試算表</th><th>借方</th><th>貸方</th></tr></thead><tbody>${q.post.map(r=>`<tr><td>${r[0]}</td><td></td><td></td></tr>`).join("")}<tr><td><b>合計</b></td><td></td><td></td></tr></tbody></table></section>`}
function pAns(q,n){
  if(q.jr)return`<div class="pa"><h3>第 ${n} 題</h3>${q.sol.map(s=>`<p>${s.replace(/^\[借\]/,"")}</p>`).join("")}<p>試算表：${q.post.filter(r=>r[1]||r[2]).map(r=>`${r[0]} ${r[1]!=null?"借 "+f(r[1]):"貸 "+f(r[2])}`).join("；")}</p></div>`;
  if(q.tax)return`<div class="pa"><h3>第 ${n} 題</h3><p>${q.s.concat(q.p).map(r=>`${r[0]} ${f(r[1])}／${f(r[2])}`).join("；")}</p><p>${q.c.map(r=>`${r[0]} ${f(r[1])}`).join("；")}</p>${q.sol.map(s=>`<p>${s}</p>`).join("")}</div>`;
  return`<div class="pa"><h3>第 ${n} 題</h3><p>反推：${Object.entries(q.unk).map(([a,[w,s]])=>`${a} ${f(w)}（${s==="D"?"借":"貸"}）`).join("；")}</p>${q.je.map(e=>`<p>${jeLine(e)}</p>`).join("")}
  <p>調整後：${q.post.map(r=>`${r[0]} ${r[1]!=null?"借 "+f(r[1]):"貸 "+f(r[2])}`).join("；")}</p>${q.sol.map(s=>`<p>${s}</p>`).join("")}</div>`}

/* ---------- 導覽 ---------- */
const ICON={
 home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
 prac:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
 wb:'<path d="M6 3h12v18l-6-4-6 4z"/>',
 exam:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
 quiz:'<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
 sk:'<path d="M4 4h16v16H4zM4 10h16M10 10v10"/>',
 xk:'<path d="M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z"/>'};
const NAV=[["home","首頁"],["prac","練習"],["wb","錯題本"],["exam","模擬考"],["sk","術科"],["xk","學科"]];
function drawNav(){
  const h=NAV.map(([k,n])=>`<button class="nv" data-tab="${k}" aria-current="${st.tab===k||k==="xk"&&st.tab==="quiz"?"page":"false"}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg><span>${n}${k==="wb"&&(st.wb.length+skWrong().length)?`<i class="cnt">${st.wb.length+skWrong().length}</i>`:""}</span></button>`).join("");
  $("#nav").innerHTML=h;
}
let timer=null;
function draw(){
  drawNav();clearInterval(timer);
  document.body.dataset.view=st.tab;
  ({home:drawHome,prac:drawPractice,wb:drawPractice,exam:drawExam,quiz:drawQuiz,xk:drawXK,sk:drawSK}[st.tab]||drawHome)();
}
const PS=()=>st.tab==="wb"?"wb":st.set;

/* ---------- 首頁 ---------- */
function doneIn(set){const qs=qsOf(set);return qs.filter((_,j)=>st.res[keyOf(set,j)]==="ok").length}
function drawHome(){
  const rows=[["r2","練習 1",R2.length,"6 大題・試算表＋401"],["r3","練習 2",R3.length,"10 大題・試算表＋401"],["rnd","隨機練習",10,"每組 10 題，可無限換新"],["jr","交易分錄",5,"分錄・營業稅拆帳・過帳試算"]];
  const hist=st.hist||[],last=hist[hist.length-1],best=hist.reduce((a,h)=>Math.max(a,h.score),0);
  const ql=st.qzlast;
  $("#q").innerHTML=`<section class="home">
  <div class="hello"><h1>人工記帳丙級練習</h1><p>練習題 ${R2.length+R3.length} 題加上隨機題與交易分錄，歷屆術科 ${SKP.length} 套 ${SKP.length*5} 題、學科題庫 ${XKQ.length} 題，以及錯題本和計時模擬考。直接在表格上作答，按「批改」就知道哪一格錯。</p></div>
  <div class="cards hc">
   <div class="card prog"><h2>題目練習</h2>
    ${rows.map(([k,n,t,d])=>{const dn=doneIn(k);return`<button class="prow" data-go="${k}"><span class="pn"><b>${n}</b><small>${d}</small></span><span class="pb"><i style="width:${dn/t*100}%"></i></span><span class="pc">${dn}/${t}</span></button>`}).join("")}
   </div>
   <div class="card"><h2>錯題本</h2><p class="kpi">${st.wb.length+skWrong().length}<small> 題待複習</small></p><p class="note">沒全對的題目自動收進來，答到全對自動移出。</p><button class="btn ${(st.wb.length+skWrong().length)?"":"ghost"}" data-tab="wb">${(st.wb.length+skWrong().length)?"開始複習":"查看錯題本"}</button></div>
   <div class="card"><h2>模擬考</h2><p class="kpi">${last?last.score+"<small> 分・最近一次</small>":"未考<small> 還沒有紀錄</small>"}</p><p class="note">${hist.length?`共考 ${hist.length} 次，最高 ${best} 分。`:"照原卷配分計時作答，交卷後看每題失分。"}</p><button class="btn" data-tab="exam">${st.exam&&!st.exam.done?"繼續考試":"開始考試"}</button></div>
   <div class="card"><h2>歷屆術科</h2><p class="kpi">${(()=>{const h=st.skh||[];return h.length?h[h.length-1].score+"<small> 分・最近一次計時</small>":SKP.length+"<small> 套・"+SKP.length*5+" 題</small>"})()}</p><p class="note">公開術科試題，可整套計時、依題型練，每題線上批改。</p><button class="btn ghost" data-tab="sk">進入術科</button></div>
   <div class="card"><h2>學科測驗</h2><p class="kpi">${(()=>{const h=(st.xk&&st.xk.hist)||[];return h.length?h[h.length-1].score+"<small> 分・最近一次</small>":XKQ.length+"<small> 題題庫</small>"})()}</p><p class="note">歷屆官方試題附答案，依工作項目分開練、整卷計時重考，也有 80 題模擬測驗。</p><button class="btn ghost" data-tab="xk">進入學科</button></div>
  </div>
  ${statusHtml()}
  <h2 class="sec">四種調整的判斷口訣</h2>
  <div class="tgrid">
   <div><b>原列資產或負債 → 以實轉虛</b>預付款、預收款先記在實帳戶。期末把<em>已發生</em>的部分轉成費用或收入。</div>
   <div><b>原列費用或收入 → 以虛轉實</b>付款、收款時全記虛帳戶。期末把<em>尚未發生</em>的部分轉回預付或預收。</div>
   <div><b>應計項目</b>已發生未入帳：借費用、貸應付；或借應收、貸收入。票據利息＝面額 × 年利率 × 已過月數/12。</div>
   <div><b>折舊、用品、備抵</b>折舊＝（成本－殘值）÷ 年限 × 月數/12。用品耗用＝帳上－盤存。備抵補提＝應收帳款 × 比率－調整前貸餘。</div>
   <div><b>401 含稅換算</b>含稅 ÷ 1.05＝未稅；稅額＝未稅 × 5%。應納＝銷項－進項－上期留抵，負數轉為留抵。</div>
   <div><b>作答順序</b>反推待求餘額與方向 → 寫調整分錄 → 逐科編調整後試算表，最後確認借貸合計相等。</div>
  </div>
  <details id="scope"><summary>術科範圍對照</summary><p class="note">依公開的考試範圍與歷屆題型整理（術科約 4～6 大題、120 分鐘）。</p>
   <table class="scope"><tbody>
    <tr><td>交易分錄</td><td><span class="lv y">已涵蓋</span> 交易分錄練習：進銷貨、營業稅拆帳、業主往來、票據抵償</td></tr>
    <tr><td>過帳與試算</td><td><span class="lv y">已涵蓋</span> 交易分錄練習的過帳試算表；調整後試算表</td></tr>
    <tr><td>期末調整</td><td><span class="lv y">已涵蓋</span> 預付、預收（實虛兩法）、應計、折舊、用品、備抵損失、票據利息</td></tr>
    <tr><td>結帳與報表</td><td><span class="lv y">已涵蓋</span> 每題 ④ 報表與結帳：收入、費用、淨利、資產、負債、結帳後資本</td></tr>
    <tr><td>401 申報書</td><td><span class="lv y">已涵蓋</span> 含稅換算、退回與退出、固定資產進項、留抵；考場格式附稅額計算欄位代號</td></tr>
    <tr><td>帳簿格式</td><td><span class="lv y">已涵蓋</span> 「更多」選單開啟考場格式：日記簿、現金 T 字帳、401 申報書版面；也可列印空白卷練手寫</td></tr>
   </tbody></table></details>
  <details id="howto"><summary>安裝到手機桌面、離線使用</summary><ol>
   <li><b>iPhone／iPad</b>：用 Safari 開啟本網頁，點下方「分享」，選「加入主畫面」。</li>
   <li><b>Android</b>：用 Chrome 開啟，點右上角「⋮」，選「安裝應用程式」或「加到主畫面」。</li>
   <li>安裝後只要開過一次，之後沒有網路也能練習。作答進度存在這台裝置上。</li>
   ${location.protocol==="file:"?`<li><b>你正在使用離線版</b>：進度存在這個瀏覽器，和線上版分開，可用下方「進度備份與轉移」搬移。</li>`:`<li><b>電腦離線版</b>：<a href="offline.html" download="人工記帳丙級練習-離線版.html">下載離線版</a>（單一 HTML 檔，約 0.9 MB），存到電腦後用瀏覽器開啟即可，完全不需網路。進度和線上版分開，可用備份碼轉移。</li>`}</ol></details>
  <details id="bk"><summary>進度備份與轉移</summary><p class="note">換手機或換瀏覽器時，先在舊裝置產生備份碼並複製，再到新裝置貼上還原。備份包含作答、錯題本、考試紀錄與弱點分析。</p>
   <div class="acts"><button class="btn ghost sm" id="bkmake">產生備份碼</button><button class="btn ghost sm" id="bkcopy">複製備份碼</button></div>
   <textarea id="bkout" readonly rows="3" placeholder="按「產生備份碼」"></textarea>
   <label class="bkl" for="bkin">在新裝置還原</label><textarea id="bkin" rows="3" placeholder="把備份碼貼在這裡"></textarea>
   <div class="acts"><button class="btn sm" id="bkload">還原進度</button></div><p class="note" id="bkmsg" role="status"></p></details>
  <p class="foot">練習 1、2 的題目與詳解取自兩份 14901 橫式雙欄模擬卷，隨機題與快問快答由程式依相同題型產生。歷屆術科取自公開的術科測試試題，參考解答由本站撰寫；學科為公開歷屆學科試題（附官方答案）與自編補充題。</p>
  </section>`;
}

/* ---------- 練習 ---------- */
let hintN=0,removedCur=false;
function drawPractice(){
  const set=PS(),qs=qsOf(set);hintN=0;removedCur=false;
  const seg=st.tab==="wb"?`<h2 class="vt">錯題本<small>${st.wb.length+skWrong().length} 題</small></h2>`
    :`<div class="seg" role="tablist">${[["r2","練習 1"],["r3","練習 2"],["rnd","隨機練習"],["jr","交易分錄"]].map(([k,n])=>`<button role="tab" aria-selected="${st.set===k}" data-set="${k}">${n}</button>`).join("")}</div>`;
  const skw=st.tab==="wb"?skWbHtml():"";
  if(!qs.length){$("#q").innerHTML=`<div class="phead">${seg}</div>${skw}<div class="empty"><h2>${skw?"練習題目前沒有錯題":"目前沒有錯題"}</h2><p>練習或模擬考批改後，沒有全對的題目會自動收進這裡；答到全對時自動移出。</p><button class="btn" data-tab="prac">去練習</button></div>`;return}
  let i=Math.min(st.idx[set]||0,qs.length-1);st.idx[set]=i;
  const q=qs[i],k=keyOf(set,i),done=qs.filter((_,j)=>st.res[keyOf(set,j)]==="ok").length;
  const chips=qs.map((x,j)=>{const s=st.res[keyOf(set,j)];return`<button class="chip ${s==="ok"?"done":s==="bad"?"part":""}" aria-current="${j===i}" data-q="${j}" title="${x.t}">${j+1}</button>`}).join("");
  const wk=set==="wb"?st.wb[i].k:"",src=set==="wb"?(/^rn/.test(wk)?"隨機題":wk.startsWith("jr")?"交易分錄":wk.startsWith("r2")?"練習 1":"練習 2"):SETS[set].name;
  $("#q").innerHTML=`<div class="phead">${seg}<span class="score">全對 ${done}/${qs.length}</span></div>${skw}
  ${set==="jr"?`<div class="rtools"><span class="note" style="margin:0;flex:1">每組 5 題，含營業稅拆帳、業主往來與票據。</span><button class="btn ghost sm" id="newset">換一組</button></div>`:""}${set==="rnd"?`<div class="rtools"><label class="fsel" for="focus">題型</label><select id="focus">${Object.entries(FOC).map(([k,n])=>`<option value="${k}" ${st.focus===k?"selected":""}>${n}</option>`).join("")}</select><button class="btn ghost sm" id="newset">換一組</button><button class="btn ghost sm" id="share">分享</button></div>`:""}
  <div class="chips">${chips}</div>
  <div class="qhead"><div><span class="tag">${src}・${q.jr?"分錄・過帳・試算":q.tax?"401 填表":"試算表與期末調整"}</span><h2>第 ${i+1} 題　${q.t}</h2></div>
   <div class="arrows"><button class="btn ghost sm" id="prev" ${i?"":"disabled"} aria-label="上一題">‹</button><button class="btn ghost sm" id="next2" aria-label="下一題">›</button></div></div>
  ${qBody(q,{fs:true})}
  <div class="fb"><div class="res" id="res"></div><div id="diag"></div><div class="hints" id="hints"></div><div class="sol" id="sol"><h3>詳解</h3>${solHtml(q,{fs:true})}</div></div>
  <div class="dock"><div class="dk">
   <button class="btn" id="chk">批改</button><button class="btn ghost" id="hint">提示</button><button class="btn ghost" id="show">詳解</button>
   <details class="more"><summary class="btn ghost">更多</summary><div class="menu">
    <button id="fill">填入答案</button><button id="clr">清空重做</button><button id="pr1">列印本題</button><button id="prall">列印${set==="wb"?"全部錯題":"整回"}空白卷</button>
    <label class="ck"><input type="checkbox" id="pans" ${st.pans?"checked":""}> 列印時附解答</label><label class="ck"><input type="checkbox" id="fmt" ${st.fmt?"checked":""}> 考場格式</label></div></details>
   <button class="btn ghost nx" id="next">下一題<span class="ar"> →</span></button></div></div>`;
  applyVals(jrConv(q,st.draft[k]));sums();
}
function pCur(){const set=PS(),qs=qsOf(set),i=st.idx[set];return{set,qs,i,q:qs[i],k:keyOf(set,i),w:wOf(set,i)}}
function doGrade(){
  const{set,q,k,w,i}=pCur(),vals=collect(),g=grade(q,vals,{fs:true});applyMarks(g.cells);recordFirst(k,g.tags);
  const sc=score(q,g,w);st.res[k]=g.all?"ok":"bad";
  let note="";
  if(g.all){if(dropWrong(k)){note="，已從錯題本移出";if(set==="wb")removedCur=true}}else{addWrong(k,q,w);note="，已收進錯題本"}
  save();
  const r=$("#res");r.className="res show "+(g.all?"good":"meh");
  const pt=g.parts.map(p=>`${p.n} ${p.g}/${p.t}`).join("・");
  const fsp=g.parts.find(p=>p.x),dg=diagnose(q,vals,{fs:true});
  $("#diag").innerHTML=g.all&&(!fsp||fsp.g===fsp.t)?"":diagHtml(dg);
  r.innerHTML=g.all?`<span class="stamp">全對</span><span>每一格都正確${note}。<small>${pt}</small></span>`:`<span class="stamp">${sc.pts}/${sc.max}</span><span>紅色格子還要再算一次${note}。<small>${pt}（依原卷配分估算）</small></span>`;
  if(!removedCur){const c=document.querySelector(`.chip[data-q="${i}"]`);if(c){c.classList.remove("done","part");c.classList.add(g.all?"done":"part")}}
  const s=$(".score");if(s)s.textContent=`全對 ${q&&pCur().qs.filter((_,j)=>st.res[keyOf(set,j)]==="ok").length}/${pCur().qs.length}`;
  drawNav();r.scrollIntoView({behavior:"smooth",block:"nearest"});
}
function doHint(){const{q}=pCur(),hs=hintsOf(q);if(hintN>=hs.length)return;hintN++;
  $("#hints").innerHTML=hs.slice(0,hintN).map((h,j)=>`<p class="${/^(\[借\]|（\d)/.test(h)?"je":""}"><b>提示 ${j+1}</b>${h}</p>`).join("");
  byId("hint").textContent=hintN>=hs.length?"提示已完":`提示 ${hintN}/${hs.length}`;$("#hints").lastElementChild.scrollIntoView({behavior:"smooth",block:"nearest"})}
function go(d){const{set,qs,i}=pCur();if(set==="wb"&&removedCur&&d>0)st.idx.wb=Math.min(i,Math.max(0,st.wb.length-1));else st.idx[set]=(i+d+qs.length)%qs.length;save();draw();scrollTo({top:0,behavior:"smooth"})}

/* ---------- 模擬考 ---------- */
const EX3={};
function paper3(seed){if(EX3[seed])return EX3[seed];const g=gen(seed,"all",2),tb=[],out=[{q:genJR(seed)[0],k:`jr${seed}:0`}];
  g.forEach((q,i)=>{if(!q.tax&&tb.length<3)tb.push({q,k:rndKey(seed,"all",i,2)})});const ti=g.findIndex(q=>q.tax);
  return EX3[seed]=out.concat(tb,[{q:g[ti],k:rndKey(seed,"all",ti,2)}])}
function examQs(){const e=st.exam;return e.src==="r2"?R2:e.src==="r3"?R3:e.gv>=3?paper3(e.seed).map(x=>x.q):gen(e.seed,"all",e.gv)}
const examKey=i=>{const e=st.exam;return e.src==="rnd"?(e.gv>=3?paper3(e.seed)[i].k:rndKey(e.seed,"all",i,e.gv)):`${e.src}:${i}`};
const exW=()=>st.exam.src==="r2"?"2":st.exam.src==="rnd"&&st.exam.gv>=3?"4":"3";
const SRCN={r2:"練習 1",r3:"練習 2",rnd:"隨機新卷"};
function drawExam(){
  const e=st.exam;
  if(!e){const hist=(st.hist||[]).slice().reverse();
    $("#q").innerHTML=`<div class="exstart"><div class="card"><h2 class="vt">模擬考</h2><p>計時作答，考試中不能批改或看詳解，交卷後才顯示成績與每題失分。</p>${st.examSeed?`<p class="banner">已載入分享的考卷（代碼 ${st.examSeed}）。選「隨機新卷」後開始，就是同一份題目。<button class="btn ghost sm" id="exclr">改用新題目</button></p>`:""}
    <div class="opt"><span>試卷</span><label><input type="radio" name="src" value="r2" ${st.examSeed?"":"checked"}> 練習 1（6 大題）</label><label><input type="radio" name="src" value="r3"> 練習 2（10 大題）</label><label><input type="radio" name="src" value="rnd" ${st.examSeed?"checked":""}> 隨機新卷（仿正式 5 大題）</label></div>
    <div class="opt"><span>時間</span><label><input type="radio" name="min" value="60"> 60 分鐘</label><label><input type="radio" name="min" value="90"> 90 分鐘</label><label><input type="radio" name="min" value="120" checked> 120 分鐘</label><label><input type="radio" name="min" value="0"> 不計時</label></div>
    <div class="opt"><span>格式</span><label class="ck"><input type="checkbox" id="fmt" ${st.fmt?"checked":""}> 考場格式（日記簿、401 申報書）</label></div>
    <button class="btn" id="exgo">開始考試</button>
    <p class="note">配分：練習 1每題試算表 16 分（反推 4、分錄 6、試算表 6），401 20 分；練習 2每題 10 分（反推 2、分錄 4、試算表 4；401 銷項 3、進項 3、稅額 4）。隨機新卷仿正式術科共 5 大題、每題 20 分：交易分錄與過帳試算 1 題（分錄 12、試算表 8）、期末調整 3 題（反推 4、分錄 8、試算表 8）、401 1 題（銷項 6、進項 6、稅額 8）。各部分依答對比例給分。</p></div>
    <div class="card"><h2>歷屆術科試題</h2><p>${SKP.length} 套公開試題（每套 5 大題、100 分），先在紙上作答，再看參考解答自評。</p><button class="btn ghost" data-tab="sk">看歷屆術科</button></div>
    <div class="card"><h2>考試紀錄</h2>${hist.length?`<table class="rep"><thead><tr><th>日期</th><th>試卷</th><th>分數</th></tr></thead><tbody>${hist.slice(0,10).map(h=>`<tr><td>${h.d}</td><td>${SRCN[h.src]}${h.seed?`<small class="code">#${h.seed}</small>`:""}</td><td class="${h.score>=60?"g":"b"}">${h.score}</td></tr>`).join("")}</tbody></table>`:`<p class="note">還沒有紀錄。交卷後會在這裡列出最近 10 次成績。</p>`}</div></div>`;return}
  const qs=examQs();if(e.done)return drawReport();
  const i=e.i,q=qs[i],w=W[exW()];
  const chips=qs.map((x,j)=>{const has=e.ans[j]&&Object.keys(e.ans[j]).length;return`<button class="chip ${has?"filled":""}" aria-current="${j===i}" data-eq="${j}">${j+1}</button>`}).join("");
  $("#q").innerHTML=`<div class="exbar"><span class="clock" id="clock"></span><span class="exn">${SRCN[e.src]}</span><span class="exsub" id="exsub"><button class="btn sm" id="exsubmit">交卷</button></span></div>
  <div class="chips">${chips}</div>
  <div class="qhead"><div><span class="tag">${q.jr?"分錄・過帳・試算":q.tax?"401 填表":"試算表與期末調整"}・${(q.jr?(w.jr||[6,4]):q.tax?w.tax:w.tb).reduce((a,b)=>a+b)} 分</span><h2>第 ${i+1} 大題　${q.t}</h2></div></div>
  ${qBody(q)}
  <div class="dock"><div class="dk ex"><button class="btn ghost" id="exprev" ${i?"":"disabled"}>← 上一題</button><button class="btn" id="exnext" ${i<qs.length-1?"":"disabled"}>下一題 →</button><button class="btn warn nx" id="exquit">放棄考試</button></div></div>`;
  applyVals(jrConv(q,e.ans[i]));sums();tick();if(e.mins)timer=setInterval(tick,1000);
}
function tick(){const e=st.exam,c=byId("clock");if(!e||e.done||!c)return;
  if(!e.mins){c.textContent="不計時";return}
  const left=Math.round((e.start+e.mins*60000-Date.now())/1000);
  if(left<=0){clearInterval(timer);submitExam();return}
  c.textContent=`剩 ${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}`;c.classList.toggle("late",left<300)}
function submitExam(){const e=st.exam,qs=examQs();
  e.result=qs.map((q,i)=>{const g=grade(q,e.ans[i]||{}),s=score(q,g,exW());if(!g.all)addWrong(examKey(i),q,exW());else dropWrong(examKey(i));st.res[examKey(i)]=g.all?"ok":"bad";return{pts:s.pts,max:s.max,each:s.each,all:g.all}});
  e.done=true;e.review=null;e.end=Date.now();
  const dt=new Date();st.hist=(st.hist||[]).concat({d:`${dt.getMonth()+1}/${dt.getDate()}`,src:e.src,seed:e.src==="rnd"?e.seed:null,score:e.result.reduce((a,r)=>a+r.pts,0)}).slice(-30);
  save();draw()}
function drawReport(){const e=st.exam,qs=examQs();
  if(e.review!=null){const i=e.review,q=qs[i],g=grade(q,e.ans[i]||{});
    $("#q").innerHTML=`<div class="phead"><button class="btn ghost sm" id="exback">← 回成績單</button><span class="score">得分 ${e.result[i].pts}/${e.result[i].max}</span></div>
    <div class="qhead"><div><span class="tag">檢討</span><h2>第 ${i+1} 大題　${q.t}</h2></div></div>${qBody(q)}
    <div class="fb"><div class="res show ${g.all?"good":"meh"}"><span>${g.parts.map(p=>`${p.n} ${p.g}/${p.t}`).join("・")}。<small>綠色是答對，紅色是答錯。</small></span></div>${g.all?"":diagHtml(diagnose(q,e.ans[i]||{}))}<div class="sol show"><h3>詳解</h3>${solHtml(q)}</div></div>`;
    applyVals(jrConv(q,e.ans[i]||{}));applyMarks(g.cells);sums();inputs().forEach(el=>el.disabled=true);return}
  const tot=e.result.reduce((a,r)=>a+r.pts,0),used=e.end&&e.start?Math.round((e.end-e.start)/60000):0;
  $("#q").innerHTML=`<div class="report"><div class="big"><span class="stamp ${tot>=60?"pass":"fail"}">${tot}</span><div><h2>${tot>=60?"及格":"未達 60 分"}</h2><p>${SRCN[e.src]}・總分 ${tot} / 100・用時 ${used} 分鐘<br>沒全對的題目已收進錯題本。</p></div></div>
  <div class="scroll"><table class="rep"><thead><tr><th>大題</th><th>得分</th><th>各部分</th><th></th></tr></thead><tbody>
  ${qs.map((q,i)=>{const r=e.result[i];return`<tr><td>${i+1}. ${q.t}</td><td class="${r.all?"g":"b"}">${r.pts} / ${r.max}</td><td>${r.each.join("・")}</td><td><button class="btn ghost sm" data-rev="${i}">檢討</button></td></tr>`}).join("")}
  </tbody></table></div>
  <p class="note">各部分順序：試算表題為 反推・分錄・試算表；交易分錄題為 分錄・試算表；401 題為 銷項・進項・稅額計算。分數依答對比例估算，正式評分以考場標準為準。</p>
  ${e.src==="rnd"?`<p class="note">試卷代碼 ${e.seed}：把這份考卷分享給同學，大家寫同一份題目再比分數。</p>`:""}<div class="acts"><button class="btn" id="exagain">再考一次</button>${e.src==="rnd"?`<button class="btn ghost" id="exshare">分享這份考卷</button>`:""}<button class="btn ghost" data-tab="wb">去錯題本練習</button></div></div>`}

/* ---------- 學科測驗 ---------- */
const XKT={g1:"會計基本概念",g2:"平時會計處理程序",g3:"期末會計處理程序",g4:"會計資訊系統概念",g5:"相關法令之規定",g6:"共同科目（職安・倫理・環保・節能）"};
const K2G={k1:"g1",k2:"g1",k3:"g2",k4:"g2",k5:"g3",k6:"g3",k7:"g5",k8:"g5",k9:"g6"};
const XKQ=[],XKPS={};
(()=>{const seq={};(window.XK||[]).forEach(([c,t,q,o,a,e])=>{seq[c]=(seq[c]||0)+1;XKQ.push({id:c+"-"+seq[c],c:K2G[c],t,q,o,a:a.split("").map(x=>+x-1),e,own:1})});
  (window.XKP||[]).forEach(x=>{const id=`p${x.p}-${x.n}`,ap=x.s||[[x.p,x.n]];XKQ.push({id,c:x.u,t:"s",q:x.q,o:x.o,a:[x.a],e:x.e||"",p:x.p,n:x.n,k:ap.length});
    ap.forEach(([p,n,o])=>(XKPS[p]=XKPS[p]||[]).push({n,id,o:o?o.split("").map(Number):[0,1,2,3]}))});
  Object.values(XKPS).forEach(l=>l.sort((a,b)=>a.n-b.n))})();
const XKI=Object.fromEntries(XKQ.map(x=>[x.id,x]));
const XKPN=window.XKP_PAPERS||{};
const xkPL=p=>p.slice(0,3)+" 年"+(p[3]==="s"?"在校生":p[3]==="n"?"全國":"");
const xkSrc=q=>q.own?"自編":`${xkPL(q.p)}第 ${q.n} 題${q.k>1?`・考過 ${q.k} 次`:""}`;
const xkPool=c=>XKQ.filter(x=>(!c||x.c===c)&&(st.xksrc==="past"?!x.own:st.xksrc==="own"?x.own:1));
function xkState(){if(!st.xk)st.xk={res:{},wrong:[],hist:[]};if(!st.xksrc)st.xksrc="all";return st.xk}
function xkStart(mode,c){
  const S=xkState(),seed=1+Math.floor(Math.random()*1e9),R=rng(seed),{shuf}=tools(R);let ids,keep=false,pn;
  if(mode==="exam"){const sg=XKQ.filter(x=>x.t==="s");ids=shuf(shuf(sg.filter(x=>x.c==="g6")).slice(0,8).concat(shuf(sg.filter(x=>x.c!=="g6")).slice(0,72)).map(x=>x.id))}
  else if(mode==="paper"){const l=XKPS[c]||[];ids=l.map(x=>x.id);keep=Object.fromEntries(l.map(x=>[x.id,x.o]));pn=Object.fromEntries(l.map(x=>[x.id,x.n]))}
  else if(mode==="wrong")ids=shuf(xkDue());
  else ids=shuf(xkPool(c).map(x=>x.id));
  const ord={};ids.forEach(id=>ord[id]=keep?keep[id]:shuf([0,1,2,3]));
  const timed=mode==="exam"||mode==="paper";
  st.xr={mode,c,ids,ord,pn,i:0,sel:{},shown:{},start:Date.now(),mins:timed?100:0,done:false};save();draw();scrollTo(0,0)}
const xkOk=(q,sel)=>sel&&sel.length===q.a.length&&q.a.every(x=>sel.includes(x));
const XKSR=[1,3,7],xkDay=()=>new Date().setHours(0,0,0,0);
function xkMark(id,ok){const S=xkState();S.res[id]=ok?1:0;S.sr=S.sr||{};
  if(!ok){S.sr[id]={lv:0,due:0};if(!S.wrong.includes(id))S.wrong.push(id);return}
  if(!S.wrong.includes(id))return;const r=S.sr[id]||{lv:0,due:0};if(r.due>Date.now())return;
  r.lv++;if(r.lv>XKSR.length){S.wrong=S.wrong.filter(x=>x!==id);delete S.sr[id];return}
  r.due=xkDay()+XKSR[r.lv-1]*864e5;S.sr[id]=r}
const xkDue=()=>{const S=xkState(),now=Date.now();return S.wrong.filter(id=>XKI[id]&&!((S.sr||{})[id]&&S.sr[id].due>now))};
const xkTimed=r=>r.mode==="exam"||r.mode==="paper";
function drawXK(){
  const S=xkState(),r=st.xr;
  if(r&&xkTimed(r)&&r.done)return xkReport();
  if(r)return xkRun();
  const pool=xkPool(),n=c=>pool.filter(x=>x.c===c).length,ok=c=>pool.filter(x=>x.c===c&&S.res[x.id]===1).length;
  const h=S.hist||[],last=h[h.length-1],best=h.reduce((a,x)=>Math.max(a,x.score),0),np=XKQ.filter(x=>!x.own).length,no=XKQ.length-np;
  const papers=Object.keys(XKPN).sort().reverse();
  $("#q").innerHTML=`<section class="home xk">
  <div class="hello"><h1>學科測驗</h1><p>歷屆官方試題 ${np} 題（${papers.length} 份試卷，重複出現的題目只算一次，附官方答案），加上自編補充題 ${no} 題。正式學科為單選 80 題、每題 1.25 分、100 分鐘，60 分及格。</p></div>
  <div class="cards c3">
   <div class="card"><h2>學科模擬測驗</h2><p class="kpi">${last?last.score+"<small> 分・最近一次</small>":"未考<small> 還沒有紀錄</small>"}</p><p class="note">從題庫隨機抽 80 題單選（共同科目 8 題），每題 1.25 分，100 分鐘。${h.length?`共考 ${h.length} 次，最高 ${best} 分。`:""}</p><button class="btn" id="xkexam">開始測驗</button></div>
   <div class="card"><h2>學科錯題</h2>${(()=>{const d=xkDue().length,w=S.wrong.filter(id=>XKI[id]).length,nx=S.wrong.map(id=>(S.sr||{})[id]).filter(r=>r&&r.due>Date.now()).map(r=>r.due).sort((a,b)=>a-b)[0];
     return`<p class="kpi">${d}<small> 題今天要複習</small></p><p class="note">答錯的題目會在答對後隔 1、3、7 天再出現，連續答對 4 次才移出。${w>d?`另有 ${w-d} 題排程中${nx?`，下一批在 ${new Date(nx).getMonth()+1}/${new Date(nx).getDate()}`:""}。`:""}</p><button class="btn ${d?"":"ghost"}" id="xkwrong" ${d?"":"disabled"}>${d?"複習到期錯題":"今天沒有到期的錯題"}</button>`})()}</div>
   <div class="card"><h2>觀念快問快答</h2><p class="kpi">${st.qzlast!=null?st.qzlast+"/10<small> 上一組</small>":"未答<small> 每組 10 題</small>"}</p><p class="note">隨機產生的計算與判斷題，每組 10 題。</p><button class="btn ghost" id="xkquiz">來一組</button></div>
  </div>
  <div class="card prog"><h2>依工作項目練習</h2>
   <div class="seg xsrc" role="tablist">${[["all","全部"],["past","歷屆試題"],["own","自編補充"]].map(([k,t])=>`<button role="tab" aria-selected="${st.xksrc===k}" data-xsrc="${k}">${t}</button>`).join("")}</div>
   <p class="note">每題作答後立即顯示答案。進度為答對題數。</p>
   ${Object.keys(XKT).map(c=>n(c)?`<button class="prow" data-xk="${c}"><span class="pn"><b>${XKT[c]}</b><small>${n(c)} 題</small></span><span class="pb"><i style="width:${ok(c)/n(c)*100}%"></i></span><span class="pc">${ok(c)}/${n(c)}</span></button>`:"").join("")}</div>
  <details class="card prog xkpp"><summary><h2>歷屆試卷<small>${papers.length} 份</small></h2></summary><p class="note">依原卷題序與選項順序作答，計時 100 分鐘，交卷後計分。</p>
   ${papers.map(p=>{const qs=(XKPS[p]||[]).map(x=>XKI[x.id]),k=qs.filter(x=>S.res[x.id]===1).length;return`<button class="prow" data-xpaper="${p}"><span class="pn"><b>${xkPL(p)}</b><small>${XKPN[p].replace(/學科測試試題/,"").replace(/[（）]/g," ").trim()}・${qs.length} 題${qs.length<80?"（看圖題已略過）":""}</small></span><span class="pb"><i style="width:${k/qs.length*100}%"></i></span><span class="pc">${k}/${qs.length}</span></button>`}).join("")}</details>
  <p class="foot">歷屆試題取自公開的技術士技能檢定學科測試試卷（107、110 年度，以及 111～115 年度的在校生專案與全國第 3 梯次），答案為試卷所附官方答案，解說由本站撰寫。不同試卷重複的題目已自動合併，依工作項目練習與模擬測驗都不會重複出題；歷屆試卷仍維持原卷 80 題。107 年度試題沿用當時用語（如「呆帳」，現行改稱「預期信用減損損失」）。自編補充題由本站依學科範圍編寫。</p></section>`;
}
function xkRun(){
  const r=st.xr,id=r.ids[r.i],q=XKI[id];
  if(!q){st.xr=null;save();return drawXK()}
  const ex=xkTimed(r),sel=r.sel[id]||[],shown=!ex&&r.shown[id],ord=r.ord[id],multi=q.t==="m";
  const right=r.ids.filter(x=>r.shown[x]&&xkOk(XKI[x],r.sel[x])).length;
  const title=r.mode==="exam"?"學科模擬測驗":r.mode==="paper"?XKPN[r.c]:r.mode==="wrong"?"學科錯題":XKT[r.c];
  const done=r.ids.filter(x=>(r.sel[x]||[]).length).length;
  $("#q").innerHTML=`<div class="quiz xkrun">
   ${ex?`<div class="exbar"><span class="clock" id="clock"></span><span class="exn">已作答 ${done}/${r.ids.length}</span><span class="exsub"><button class="btn sm" id="xksubmit">交卷</button></span></div>`:`<div class="qzbar"><span>${title}・第 ${r.i+1} / ${r.ids.length} 題</span><span>答對 ${right}</span></div>`}
   <div class="meter"><i style="width:${(r.i+1)/r.ids.length*100}%"></i></div>
   <p class="xktag"><span class="tag">${multi?"複選題":"單選題"}</span><span class="note">${XKT[q.c]}・${r.mode==="paper"?`第 ${(r.pn||{})[id]||q.n} 題`:xkSrc(q)}</span></p>
   <h2 class="qzq">${q.q}</h2>
   ${multi&&!shown?`<p class="note" style="margin-top:-6px">複選題：選出所有正確的選項，再按「確定」。</p>`:""}
   <div class="opts">${ord.map((k,j)=>{const on=sel.includes(k),cls=shown?(q.a.includes(k)?"right":on?"wrong":""):on?"on":"";return`<button class="opt-b ${cls}" data-xo="${k}" ${shown?"disabled":""} aria-pressed="${on}"><b>${"ABCD"[j]}</b>${q.o[k]}</button>`}).join("")}</div>
   ${shown?`<div class="res show ${xkOk(q,sel)?"good":"meh"}"><span>${xkOk(q,sel)?"答對了。":`答錯了，正確答案是 ${ord.map((k,j)=>q.a.includes(k)?"ABCD"[j]:"").join("")}。`}${q.own?"":`（官方答案，${xkSrc(q)}）`}${q.e}</span></div>`:""}
   <div class="acts">${!ex&&!shown&&multi?`<button class="btn" id="xkok" ${sel.length?"":"disabled"}>確定</button>`:""}
    <button class="btn ghost" id="xkprev" ${r.i?"":"disabled"}>← 上一題</button>
    ${r.i<r.ids.length-1?`<button class="btn ${shown||ex?"":"ghost"}" id="xknext">下一題 →</button>`:ex?`<button class="btn" id="xksubmit2">交卷</button>`:`<button class="btn" id="xkend">完成</button>`}
    <button class="btn warn" id="xkquit">${ex?"放棄測驗":"離開"}</button></div>
   ${ex?`<details class="xkmap"><summary>題目總覽</summary><div class="chips">${r.ids.map((x,j)=>`<button class="chip ${(r.sel[x]||[]).length?"filled":""}" aria-current="${j===r.i}" data-xj="${j}">${j+1}</button>`).join("")}</div></details>`:""}
  </div>`;
  if(ex){xkTick();timer=setInterval(xkTick,1000)}
}
function xkTick(){const r=st.xr,c=byId("clock");if(!r||r.done||!c)return;const left=Math.round((r.start+r.mins*60000-Date.now())/1000);
  if(left<=0){clearInterval(timer);xkSubmit();return}c.textContent=`剩 ${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}`;c.classList.toggle("late",left<300)}
function xkSubmit(){const r=st.xr,S=xkState();let k=0;
  r.ids.forEach(id=>{const ok=xkOk(XKI[id],r.sel[id]);if(ok)k++;xkMark(id,ok)});
  r.done=true;r.end=Date.now();r.right=k;r.score=Math.round(k*1.25*100)/100;const dt=new Date();
  S.hist=(S.hist||[]).concat({d:`${dt.getMonth()+1}/${dt.getDate()}`,score:r.score,src:r.mode==="paper"?r.c:"rnd"}).slice(-30);save();draw();scrollTo(0,0)}
function xkReport(){const r=st.xr,bad=r.ids.filter(id=>!xkOk(XKI[id],r.sel[id])),used=Math.round((r.end-r.start)/60000);
  const by={};r.ids.forEach(id=>{const q=XKI[id];by[q.c]=by[q.c]||{n:0,ok:0};by[q.c].n++;if(xkOk(q,r.sel[id]))by[q.c].ok++});
  $("#q").innerHTML=`<div class="report"><div class="big"><span class="stamp ${r.score>=60?"pass":"fail"}">${r.score}</span><div><h2>${r.score>=60?"及格":"未達 60 分"}</h2><p>${r.mode==="paper"?XKPN[r.c]:"學科模擬測驗"}・答對 ${r.right}/${r.ids.length}（每題 1.25 分）・用時 ${used} 分鐘<br>答錯的題目已收進學科錯題。</p></div></div>
  <div class="scroll"><table class="rep"><thead><tr><th>工作項目</th><th>答對</th></tr></thead><tbody>${Object.keys(XKT).filter(c=>by[c]).map(c=>`<tr><td>${XKT[c]}</td><td class="${by[c].ok/by[c].n>=.6?"g":"b"}">${by[c].ok} / ${by[c].n}</td></tr>`).join("")}</tbody></table></div>
  <h2 class="sec">錯題檢討（${bad.length} 題）</h2>
  <div class="xkrev">${bad.map(id=>{const q=XKI[id],o=r.ord[id],s=r.sel[id]||[];const L=a=>o.map((k,j)=>a.includes(k)?"ABCD"[j]:"").join("")||"未答";
    return`<div class="xkr"><p class="xq"><span class="tag">${xkSrc(q)}</span> ${r.ids.indexOf(id)+1}. ${q.q}</p><ol type="A">${o.map(k=>`<li class="${q.a.includes(k)?"ok":s.includes(k)?"no":""}">${q.o[k]}</li>`).join("")}</ol><p class="note">你的答案 ${L(s)}，正確答案 ${L(q.a)}。${q.e}</p></div>`}).join("")||`<p class="note">全部答對。</p>`}</div>
  <div class="acts">${r.mode==="paper"?`<button class="btn" data-xpaper="${r.c}">再考一次</button>`:`<button class="btn" id="xkexam">再考一次</button>`}<button class="btn ghost" id="xkhome">回學科首頁</button></div></div>`}

/* ---------- 快問快答畫面 ---------- */
function drawQuiz(){
  if(!st.quiz)st.quiz={seed:1+Math.floor(Math.random()*1e9),i:0,right:0,picked:null};
  const z=st.quiz,qs=genQuiz(z.seed);
  if(z.i>=qs.length){st.qzlast=z.right;save();$("#q").innerHTML=`<div class="quiz"><div class="big"><span class="stamp ${z.right>=7?"pass":"fail"}">${z.right}/10</span><div><h2>${z.right===10?"全部答對":z.right>=7?"觀念很穩":"再來一組加強"}</h2><p>每組 10 題，題目每次隨機產生。</p></div></div><button class="btn" id="qzagain">再來一組</button></div>`;return}
  const q=qs[z.i],p=z.picked;
  $("#q").innerHTML=`<div class="quiz"><div class="qzbar"><span>快問快答・第 ${z.i+1} / ${qs.length} 題</span><span>答對 ${z.right}</span></div>
   <div class="meter"><i style="width:${(z.i+(p!=null?1:0))/qs.length*100}%"></i></div>
   <h2 class="qzq">${q.q}</h2>
   <div class="opts">${q.o.map((o,j)=>`<button class="opt-b ${p!=null?(j===q.a?"right":j===p?"wrong":""):""}" data-opt="${j}" ${p!=null?"disabled":""}><b>${"ABCD"[j]}</b>${o}</button>`).join("")}</div>
   ${p!=null?`<div class="res show ${p===q.a?"good":"meh"}"><span>${p===q.a?"答對了。":"答錯了。"}${q.exp}</span></div><div class="acts"><button class="btn" id="qznext">${z.i<qs.length-1?"下一題 →":"看結果"}</button></div>`:""}</div>`;
}

/* ---------- 列印 ---------- */
function doPrint(qs,title,start){
  $("#print").innerHTML=`<h1>${title}</h1><p>姓名＿＿＿＿＿＿　日期＿＿＿＿＿＿　得分＿＿＿＿</p>`+qs.map((q,i)=>pBlank(q,start+i)).join("")+(st.pans?`<section class="pq"><h2>解答</h2>${qs.map((q,i)=>pAns(q,start+i)).join("")}</section>`:"");
  const m=document.querySelector("details.more");if(m)m.open=false;
  if(window.self!==window.top){const r=$("#res");if(r){r.className="res show meh";r.textContent="在 Claude 預覽視窗裡無法列印，請用 GitHub Pages 網址開啟後再按列印。"}}
  try{window.print()}catch(e){}
}

/* ---------- 歷屆術科 ---------- */
const SKP=window.SKP||[];
const SKC={jr:"日記簿（交易分錄）",adj:"調整分錄",tb:"試算表與帳簿更正",fs:"財務報表與結帳",tax:"營業稅與 401 申報書"};
const SKQ={};SKP.forEach((p,pi)=>p.qs.forEach((q,k)=>(SKQ[q.c]=SKQ[q.c]||[]).push([pi,k])));
const skE=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const skTot=id=>{const a=(st.sks||{})[id]||[];return a.some(v=>v!=null&&v!=="")?a.reduce((t,v)=>t+(+v||0),0):null};
const skSc=(id,k)=>{const v=((st.sks||{})[id]||[])[k];return v==null||v===""?null:+v};
const skRun=id=>{const t=st.skt;return!!(t&&t.pid===id&&!t.end)};
const skLast=id=>{const h=(st.skh||[]).filter(x=>x.pid===id);return h.length?h[h.length-1]:null};
const skN=s=>{s=String(s==null?"":s).replace(/（[^）]*）/g,"").replace(/[$＄,，\s()（）]/g,"");if(s==="")return null;const m=s.match(/^(借|貸)?(-?\d+(?:\.\d+)?)%?$/);return m?(m[1]||"")+Number(m[2]):"x:"+s};
const skT=s=>String(s==null?"":s).replace(/（[^）]*）|\([^)]*\)/g,"").replace(/[\s　]/g,"").replace(/[－—–]/g,"-");
const skSuf=s=>{const m=String(s).match(/（[^）]*）/);return m?m[0]:""};
function skWork(pi,k){const P=SKP[pi],q=P.qs[k],key=P.id+":"+k,v=(st.skin||{})[key]||{},g=(st.skg||{})[key],run=skRun(P.id);
  return`<details class="skw" open><summary>線上作答・自動批改</summary>
  <p class="note">${q.g.some(t=>t.j)?"每筆分錄填會計項目與借、貸金額，順序不拘；每筆多留一列空白，用不到就留空。整筆完全正確才算對。":"依答案紙格式填寫：金額欄填數字，分錄的「會計項目」也要填；該格不用填就留空。"}批改只看表格，文字說明請對照參考解答。</p>
  ${q.g.map((t,ti)=>t.j?skJT(t,ti,key,v):`${t.cap?`<p class="skcap">${skE(t.cap)}</p>`:""}<div class="scroll"><table class="sk skin"><thead><tr>${t.h.map(x=>`<th>${skE(x)}</th>`).join("")}</tr></thead><tbody>${t.r.map((r,ri)=>`<tr>${r.map((c,ci)=>{const ty=t.t[ci],id=`${ti}.${ri}.${ci}`,val=v[id]??"";
    if(ty==="n"){const sf=skSuf(c);return`<td class="n"><input class="amt skn" inputmode="decimal" autocomplete="off" aria-label="${skE(t.h[ci])}" data-skin="${key}" data-c="${id}" value="${skE(val)}">${sf?`<small>${skE(sf)}</small>`:""}</td>`}
    if(ty==="t")return`<td><input class="skt" autocomplete="off" aria-label="會計項目" data-skin="${key}" data-c="${id}" value="${skE(val)}"></td>`;
    return`<td${c.length>14?' class="w"':""}>${skE(c)}</td>`}).join("")}</tr>`).join("")}</tbody></table></div>`).join("")}
  <div class="acts">${run?`<span class="note">計時中，交卷後自動批改。</span>`:`<button class="btn" data-skchk="${pi}.${k}">批改</button>`}<button class="btn ghost" data-skclr="${pi}.${k}">清除作答</button></div>
  <div class="skres" id="skres-${pi}-${k}">${g&&!run?skResTxt(g,pi,k):""}</div></details>`}
function skJT(t,ti,key,v){return`${t.cap?`<p class="skcap">${skE(t.cap)}</p>`:""}<div class="scroll"><table class="sk skin skj"><thead><tr>${t.h.map(x=>`<th>${skE(x)}</th>`).join("")}</tr></thead><tbody>${t.e.map((e,ei)=>{const n=Math.max(e.l.length,2)+1;let h="";
  for(let li=0;li<n;li++){const c=x=>`${ti}.e${ei}.${li}.${x}`,iv=x=>skE(v[c(x)]??"");h+=`<tr class="${li?"":"e0"}" data-er="${ti}.${ei}"><td>${li?"":skE(e.d)}</td><td><input class="skt" autocomplete="off" aria-label="會計項目" data-skin="${key}" data-c="${c(0)}" value="${iv(0)}"></td><td class="n"><input class="amt skn" inputmode="decimal" autocomplete="off" aria-label="借方" data-skin="${key}" data-c="${c(1)}" value="${iv(1)}"></td><td class="n"><input class="amt skn" inputmode="decimal" autocomplete="off" aria-label="貸方" data-skin="${key}" data-c="${c(2)}" value="${iv(2)}"></td></tr>`}
  return h}).join("")}</tbody></table></div>`}
const skResTxt=(g,pi,k)=>`<div class="res show ${g.ok===g.n?"good":"meh"}"><span>${g.u==="筆"?"分錄答對":"表格答對"} ${g.ok} / ${g.n} ${g.u||"格"}（${g.n?Math.round(g.ok/g.n*100):0}%）。${g.ok===g.n?"全部正確。":"紅色是答錯或不該填的格子。"}</span>${g.ok<g.n&&pi!=null?`<button class="btn ghost sm" data-skfix="${pi}.${k}">看錯處答案</button>`:""}</div>`;
function skGrade(pi,k,fill){const P=SKP[pi],q=P.qs[k],key=P.id+":"+k,v=(st.skin||{})[key]||{};let ok=0,n=0,ent=0;const marks={},ents={};
  const L=(x,y,z)=>`${skT(x)}|${skN(y)}|${skN(z)}`;
  q.g.forEach((t,ti)=>{
    if(t.j){t.e.forEach((e,ei)=>{ent++;n++;const exp=e.l.map(l=>L(l[0],l[1],l[2])),used=exp.map(()=>0),rows=Math.max(e.l.length,2)+1;let good=true,any=false;
      for(let li=0;li<rows;li++){const c=x=>`${ti}.e${ei}.${li}.${x}`,a=v[c(0)]??"",d=v[c(1)]??"",cr=v[c(2)]??"";if(![a,d,cr].some(x=>String(x).trim()))continue;any=true;
        const j=exp.findIndex((x,i)=>!used[i]&&x===L(a,d,cr));if(j>=0)used[j]=1;else good=false;[0,1,2].forEach(x=>marks[c(x)]=j>=0)}
      if(used.some(x=>!x))good=false;ents[`${ti}.${ei}`]=good;if(good)ok++;
      else if(!any){const c=`${ti}.e${ei}.0.0`;marks[c]=false}});return}
    t.r.forEach((r,ri)=>r.forEach((c,ci)=>{const ty=t.t[ci];if(ty==="l")return;const id=`${ti}.${ri}.${ci}`,u=v[id]??"",has=String(u).trim()!=="";
      let exp,good;if(ty==="n"){exp=skN(c);good=exp==null?!has:has&&skN(u)===exp}else{exp=skT(c)||null;good=exp==null?!has:skT(u)===exp}
      if(exp==null&&!has)return;n++;if(good)ok++;marks[id]=good}))});
  const g={ok,n,marks,ents,u:ent&&ent===n?"筆":"格"};st.skg=st.skg||{};st.skg[key]={ok,n,u:g.u};
  st.skau=st.skau||{};if(fill&&n&&(skSc(P.id,k)==null||st.skau[key])){const a=(st.sks[P.id]=st.sks[P.id]||[]);a[k]=Math.round(20*ok/n);st.skau[key]=1}
  return g}
function skNote(q,d){if(!q.nt||!d)return"";const day=d.includes("/")?d.split("/").pop():d,re=/^\d+$/.test(d)&&q.c==="adj"?new RegExp(`(^|[　；。])${day}\\.\\s?`):new RegExp(`(^|[　；。])${day} ?日`);return q.nt.find(x=>re.test(x))||""}
function skUnfix(pi,k){document.querySelectorAll(`#skq-${pi}-${k} .skfix,#skq-${pi}-${k} .skfx`).forEach(e=>e.remove())}
function skFix(pi,k){const P=SKP[pi],q=P.qs[k],key=P.id+":"+k,g=skGrade(pi,k,false);skUnfix(pi,k);const root=byId(`skq-${pi}-${k}`);if(!root)return;
  q.g.forEach((t,ti)=>{if(t.j){t.e.forEach((e,ei)=>{if(g.ents[`${ti}.${ei}`])return;const rows=root.querySelectorAll(`tr[data-er="${ti}.${ei}"]`),last=rows[rows.length-1];if(!last)return;
      const tr=document.createElement("tr");tr.className="skfix";const nt=skNote(q,e.d);
      tr.innerHTML=`<td></td><td colspan="3"><b>參考答案</b>${e.l.map(l=>`<span>${l[1].trim()?"借":"　貸"} ${skE(l[0].trim())} ${skE((l[1]||l[2]).trim())}</span>`).join("")}${nt?`<small>${skE(nt)}</small>`:""}</td>`;last.after(tr)});return}
    t.r.forEach((r,ri)=>r.forEach((c,ci)=>{const id=`${ti}.${ri}.${ci}`;if(g.marks[id]!==false)return;const el=root.querySelector(`[data-skin="${key}"][data-c="${id}"]`);if(!el)return;
      const sm=document.createElement("small");sm.className="skfx";sm.textContent=`應為 ${c.trim()||"空白"}`;el.after(sm)}))});}
function skMark(pi,k,g){const key=SKP[pi].id+":"+k;document.querySelectorAll(`[data-skin="${key}"]`).forEach(el=>{el.classList.remove("ok","bad");const m=g.marks[el.dataset.c];if(m!=null)el.classList.add(m?"ok":"bad")})}
function skCard(pi,k,from){const P=SKP[pi],q=P.qs[k],id=P.id,key=id+":"+k,run=skRun(id),sc=skSc(id,k),end=st.skt&&st.skt.pid===id&&st.skt.end;
  return`<article class="card skq" id="skq-${pi}-${k}"><h2>${from?`<small class="skfrom">第 ${pi+1} 套・試題編號 ${id}</small>`:""}${q.h}</h2><div class="skst">${q.s}</div>
   ${q.g?skWork(pi,k):""}
   ${run?`<p class="note sklock">計時作答中，交卷後才能看參考解答。</p>`:`<details class="ska" ${end?"open":""}><summary>看參考解答</summary><p class="banner">本站參考解答，非官方答案。</p>${q.a}</details>`}
   <label class="skself">自評得分 <input type="number" inputmode="numeric" min="0" max="20" step="1" data-skid="${id}" data-skq="${k}" value="${sc??""}"> / 20</label></article>`}
function skBreak(P,sc,title){const L=P.qs.map((q,k)=>({q,k,s:sc[k]})).filter(x=>x.s!=null);if(!L.length)return"";const w=L.reduce((a,x)=>x.s<a.s?x:a);
  return`<div class="card skbk"><h2>${title}</h2><div class="skbr">${P.qs.map((q,k)=>{const v=sc[k];return`<span class="${v!=null&&v<12?"lo":""}"><b>${"一二三四五"[k]}</b>${SKC[q.c]}<i>${v==null?"—":v+"/20"}</i></span>`}).join("")}</div>
   ${w.s<20?`<p class="note">失分最多：第${"一二三四五"[w.k]}題（${SKC[w.q.c]}），${w.s}/20。<button class="btn ghost sm" data-skc="${w.q.c}">練習這個題型</button></p>`:`<p class="note">每題都滿分。</p>`}</div>`}
function skAvg(c){const L=(SKQ[c]||[]).map(([pi,k])=>skSc(SKP[pi].id,k)).filter(x=>x!=null);return{n:L.length,avg:L.length?L.reduce((a,b)=>a+b,0)/L.length:null}}
function skCheckTime(){const t=st.skt;if(t&&!t.end&&Date.now()>=t.start+t.mins*60000)skFinish(t.start+t.mins*60000)}
function skFinish(at){const t=st.skt;if(!t||t.end)return;t.end=at||Date.now();const pi=SKP.findIndex(p=>p.id===t.pid);
  if(pi>=0)SKP[pi].qs.forEach((q,k)=>{if(q.g){const v=(st.skin||{})[t.pid+":"+k];if(v&&Object.keys(v).length)skGrade(pi,k,true)}});save()}
function skTick(){const t=st.skt,c=byId("clock");if(!t||t.end||!c)return;const left=Math.round((t.start+t.mins*60000-Date.now())/1000);
  if(left<=0){clearInterval(timer);skFinish(t.start+t.mins*60000);draw();return}
  c.textContent=`剩 ${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}`;c.classList.toggle("late",left<600)}
function drawSK(){
  skCheckTime();
  const t=st.skt;
  if(st.skc&&SKQ[st.skc]){const L=SKQ[st.skc];
    if(st.ski==null||!L[st.ski]){
      const a=skAvg(st.skc);
      $("#q").innerHTML=`<section class="skp"><div class="phead"><button class="btn ghost sm" id="skback">← 歷屆術科</button><span class="score">${a.avg==null?"尚未自評":`自評平均 ${a.avg.toFixed(1)} / 20`}</span></div>
      <h1 class="vt">${SKC[st.skc]}<small>${L.length} 題</small></h1><p class="note">各套同一題型放在一起，連續練習。每題都可以線上作答、自動批改，也可以在紙上寫完再對照參考解答自評。</p>
      <div class="card prog">${L.map(([pi,k],j)=>{const P=SKP[pi],s=skSc(P.id,k);return`<button class="prow skr" data-skc="${st.skc}" data-ski="${j}"><span class="pn"><b>第 ${pi+1} 套<small>試題編號 ${P.id}</small></b><small>${P.qs[k].h}</small></span><span class="pc">${s==null?"未自評":s+" / 20"}</span></button>`}).join("")}</div></section>`;return}
    const [pi,k]=L[st.ski],j=st.ski;
    $("#q").innerHTML=`<section class="skp"><div class="phead"><button class="btn ghost sm" data-skc="${st.skc}">← ${SKC[st.skc]}</button><span class="score">第 ${j+1} / ${L.length} 題</span></div>
     ${skCard(pi,k,true)}
     <div class="acts">${j>0?`<button class="btn ghost" data-skc="${st.skc}" data-ski="${j-1}">← 上一題</button>`:""}${j<L.length-1?`<button class="btn" data-skc="${st.skc}" data-ski="${j+1}">下一題 →</button>`:""}</div></section>`;return}
  const i=st.skp,P=SKP[i];
  if(!P){const v=st.skv==="type"?"type":"paper";
    $("#q").innerHTML=`<section class="home sk">
   <div class="hello"><h1>歷屆術科試題</h1><p>技術士技能檢定人工記帳丙級的公開術科試題 ${SKP.length} 套。每套 5 大題、每題 20 分，共 100 分，60 分及格，測試時間 2 小時。可以整套計時作答，也可以依題型連續練習；每題都可以線上作答、自動批改。</p></div>
   ${t&&!t.end?`<p class="banner">第 ${SKP.findIndex(p=>p.id===t.pid)+1} 套正在計時作答。<button class="btn sm" data-skp="${SKP.findIndex(p=>p.id===t.pid)}">回到作答</button></p>`:""}
   <div class="seg skv" role="tablist">${[["paper","依套別"],["type","依題型"]].map(([k,n])=>`<button role="tab" aria-selected="${v===k}" data-skv="${k}">${n}</button>`).join("")}</div>
   ${v==="paper"?`<div class="card prog"><h2>試題列表</h2>${SKP.map((p,j)=>{const s=skTot(p.id),h=skLast(p.id);return`<button class="prow skr" data-skp="${j}"><span class="pn"><b>第 ${j+1} 套<small>試題編號 ${p.id}</small></b><small>${p.sub}</small></span><span class="pc">${h?h.score+" 分<small>計時作答</small>":s==null?"未自評":s+" 分<small>自評</small>"}</span></button>`}).join("")}</div>`
   :`<div class="card prog"><h2>依題型練習</h2>${Object.keys(SKC).map(c=>{const a=skAvg(c),L=SKQ[c]||[];return`<button class="prow" data-skc="${c}"><span class="pn"><b>${SKC[c]}</b><small>${L.length} 題</small></span><span class="pb"><i style="width:${a.avg==null?0:a.avg/20*100}%"></i></span><span class="pc">${a.avg==null?"未自評":a.avg.toFixed(1)+" / 20"}</span></button>`}).join("")}</div>`}
   <p class="foot">試題取自公開的技術士技能檢定會計事務－人工記帳丙級術科測試試題。參考解答由本站撰寫，不是官方答案；答案紙預印的 0 與格位依各卷答案紙安排，有疑義時請以官方公告為準。</p></section>`;return}
  const tot=skTot(P.id),run=skRun(P.id),end=t&&t.pid===P.id&&t.end,other=t&&!t.end&&t.pid!==P.id,hist=(st.skh||[]).filter(x=>x.pid===P.id);
  const used=end?Math.max(1,Math.round((t.end-t.start)/60000)):0;
  $("#q").innerHTML=`<section class="skp">${run?`<div class="exbar"><span class="clock" id="clock"></span><span class="exn">第 ${i+1} 套・計時作答</span><span class="exsub"><button class="btn sm" id="sksubmit">交卷</button></span></div>`:""}
   <div class="phead"><button class="btn ghost sm" id="skback">← 試題列表</button><span class="score" id="sktot">自評 ${tot==null?"—":tot} / 100</span></div>
   <h1 class="vt">第 ${i+1} 套　<small>試題編號 ${P.id}</small></h1><p class="note">${P.sub}</p>
   ${end?`<div class="banner skend"><span>已交卷，用時 ${used} 分鐘。參考解答已打開，線上作答的題目已自動批改並填入分數；其餘題目請對照解答自評，再按「記錄成績」。</span><button class="btn sm" id="skrec">記錄成績</button></div>`
    :run?"":other?`<p class="banner">第 ${SKP.findIndex(p=>p.id===t.pid)+1} 套正在計時作答，交卷後才能開始另一套。</p>`
    :`<div class="card sktm"><p>模擬正式考試：計時 120 分鐘，作答時看不到參考解答，交卷後再自評、記錄成績。</p><button class="btn" id="skstart">開始計時作答</button></div>`}
   ${end?skBreak(P,P.qs.map((_,k)=>skSc(P.id,k)),"目前自評"):hist.length&&hist[hist.length-1].q?skBreak(P,hist[hist.length-1].q,`上次計時作答（${hist[hist.length-1].d}，${hist[hist.length-1].score} 分）`):""}
   ${hist.length?`<p class="note">作答紀錄：${hist.slice(-5).reverse().map(h=>`${h.d} ${h.score} 分（${h.used} 分鐘）`).join("・")}</p>`:""}
   ${P.qs.map((q,k)=>skCard(i,k)).join("")}
   <div class="acts">${i>0?`<button class="btn ghost" data-skp="${i-1}">← 第 ${i} 套</button>`:""}${i<SKP.length-1?`<button class="btn" data-skp="${i+1}">第 ${i+2} 套 →</button>`:""}</div></section>`;
  if(run){skTick();timer=setInterval(skTick,1000)}
  P.qs.forEach((q,k)=>{const g=(st.skg||{})[P.id+":"+k];if(q.g&&g&&!run)skMark(i,k,skGrade(i,k,false))});
}
const skWrong=()=>{const o=[];Object.keys(SKQ).forEach(c=>SKQ[c].forEach(([pi,k],j)=>{const g=(st.skg||{})[SKP[pi].id+":"+k];if(g&&g.n&&g.ok<g.n)o.push({c,j,pi,k,g})}));return o};
function skWbHtml(){const L=skWrong();if(!L.length)return"";
  return`<div class="card prog skwb"><h2>術科待複習<small>${L.length} 題</small></h2><p class="note">歷屆術科線上批改沒全對的題目，再批改全對就自動移出。</p>${L.map(x=>{const P=SKP[x.pi];return`<button class="prow skr" data-skc="${x.c}" data-ski="${x.j}"><span class="pn"><b>第 ${x.pi+1} 套<small>${SKC[x.c]}</small></b><small>${P.qs[x.k].h}</small></span><span class="pc">${x.g.ok}/${x.g.n}<small>${x.g.u||"格"}</small></span></button>`}).join("")}</div>`}
function statusHtml(){
  const S=xkState(),by={};Object.keys(S.res||{}).forEach(id=>{const q=XKI[id];if(!q)return;const b=by[q.c]=by[q.c]||{n:0,ok:0};b.n++;if(S.res[id]===1)b.ok++});
  let dl="";if(st.exd){const d=Math.round((new Date(st.exd+"T00:00:00")-new Date(new Date().toDateString()))/864e5);dl=isNaN(d)?"":d>0?`距離考試還有 <b>${d}</b> 天`:d===0?"今天就是考試日，加油！":"考試日期已過"}
  const row=(name,p,sub,btn)=>`<div class="wr${p<.6?" lo":""}"><span class="wn">${name}</span><span class="pb"><i style="width:${Math.max(p*100,2)}%"></i></span><span class="wp">${Math.round(p*100)}%<small>${sub}</small></span>${btn||"<span></span>"}</div>`;
  const sec=(title,rows,empty)=>{rows.sort((a,b)=>a.p-b.p);return`<div class="sts"><h3>${title}</h3>${rows.length?rows.slice(0,3).map(r=>r.h).join("")+(rows.length>3?`<details class="stm"><summary>其餘 ${rows.length-3} 項</summary>${rows.slice(3).map(r=>r.h).join("")}</details>`:""):`<p class="note">${empty}</p>`}</div>`};
  const xr=Object.keys(XKT).filter(c=>by[c]&&by[c].n).map(c=>{const p=by[c].ok/by[c].n;return{p,h:row(XKT[c],p,by[c].n+" 題",`<button class="btn ghost sm" data-xk="${c}">練習</button>`)}});
  const sr=Object.keys(SKC).map(c=>({c,a:skAvg(c)})).filter(x=>x.a.n).map(({c,a})=>{const p=a.avg/20;return{p,h:row(SKC[c],p,a.avg.toFixed(1)+"/20",`<button class="btn ghost sm" data-skc="${c}">練習</button>`)}});
  const ts=tagStats(),pr=Object.entries(ts).filter(([t])=>TAGN[t]).map(([t,v])=>{const p=v.ok/v.n,fo=TAG2FOC[t];return{p,h:row(TAGN[t],p,v.n+" 次",fo&&p<1?`<button class="btn ghost sm" data-focus="${fo}">專練</button>`:"")}});
  return`<div class="card ov"><div class="ovh"><h2>學習狀況</h2><label class="ovd">考試日期 <input type="date" id="exd" value="${st.exd||""}"></label><span class="ovc">${dl||"設定日期後顯示倒數天數"}</span></div>
  <div class="ovg">${sec("學科・各工作項目答對率",xr,"還沒練習學科。")}${sec("歷屆術科・各題型平均",sr,"還沒有自評或批改歷屆術科。")}${sec("練習題・各題型首次批改答對率",pr,"批改幾題之後會列出答對率最低的題型。")}</div>
  <p class="note">每類只列最弱的 3 項，低於 60% 標紅；按「練習」或「專練」直接練那一類。</p></div>`}

/* ---------- 事件 ---------- */
document.addEventListener("click",ev=>{
  const b=ev.target.closest("button");if(!b)return;
  if(b.dataset.tab){st.tab=b.dataset.tab;if(st.tab==="sk"){st.skp=null;st.skc=null}save();draw();scrollTo(0,0);return}
  if(b.dataset.go){st.tab="prac";st.set=b.dataset.go;save();draw();scrollTo(0,0);return}
  if(b.dataset.set){st.set=b.dataset.set;save();draw();return}
  if(b.dataset.focus){st.tab="prac";if(b.dataset.focus==="jr"){st.set="jr";st.jseed=1+Math.floor(Math.random()*1e9);st.idx.jr=0;save();draw();scrollTo(0,0);return}st.set="rnd";st.gv=2;st.focus=b.dataset.focus;st.seed=1+Math.floor(Math.random()*1e9);st.idx.rnd=0;save();draw();scrollTo(0,0);return}
  if(b.dataset.smode){shareState.mode=b.dataset.smode;renderShare();return}
  if(b.dataset.q!=null){st.idx[PS()]=+b.dataset.q;save();draw();return}
  if(b.dataset.eq!=null){st.exam.i=+b.dataset.eq;save();draw();return}
  if(b.dataset.rev!=null){st.exam.review=+b.dataset.rev;save();draw();scrollTo(0,0);return}
  if(b.dataset.opt!=null){const z=st.quiz,q=genQuiz(z.seed)[z.i];z.picked=+b.dataset.opt;if(z.picked===q.a)z.right++;save();draw();return}
  if(b.dataset.xk){xkStart("topic",b.dataset.xk);return}
  if(b.dataset.xpaper){xkStart("paper",b.dataset.xpaper);return}
  if(b.dataset.skp!=null){st.tab="sk";st.skp=+b.dataset.skp;st.skc=null;save();draw();scrollTo(0,0);return}
  if(b.dataset.skc){st.tab="sk";st.skp=null;st.skc=b.dataset.skc;st.ski=b.dataset.ski!=null?+b.dataset.ski:null;save();draw();scrollTo(0,0);return}
  if(b.dataset.skv){st.skv=b.dataset.skv;save();draw();return}
  if(b.dataset.skchk){const[pi,k]=b.dataset.skchk.split(".").map(Number),g=skGrade(pi,k,true);save();skMark(pi,k,g);skUnfix(pi,k);byId(`skres-${pi}-${k}`).innerHTML=skResTxt(g,pi,k);drawNav();
    const inp=document.querySelector(`input[data-skid="${SKP[pi].id}"][data-skq="${k}"]`);if(inp)inp.value=skSc(SKP[pi].id,k)??"";const tt=byId("sktot"),tv=skTot(SKP[pi].id);if(tt)tt.textContent=`自評 ${tv==null?"—":tv} / 100`;return}
  if(b.dataset.skfix){const[pi,k]=b.dataset.skfix.split(".").map(Number);skFix(pi,k);b.remove();return}
  if(b.dataset.skclr){const[pi,k]=b.dataset.skclr.split(".").map(Number),key=SKP[pi].id+":"+k;delete st.skin[key];delete st.skg[key];save();
    document.querySelectorAll(`[data-skin="${key}"]`).forEach(el=>{el.value="";el.classList.remove("ok","bad")});byId(`skres-${pi}-${k}`).innerHTML="";skUnfix(pi,k);return}
  if(b.dataset.xsrc){st.xksrc=b.dataset.xsrc;save();draw();return}
  if(b.dataset.xj!=null){st.xr.i=+b.dataset.xj;save();draw();return}
  if(b.dataset.xo!=null){const r=st.xr,id=r.ids[r.i],q=XKI[id],k=+b.dataset.xo,ex=xkTimed(r);let sel=r.sel[id]||[];
    if(q.t==="s")sel=[k];else sel=sel.includes(k)?sel.filter(x=>x!==k):sel.concat(k);r.sel[id]=sel;
    if(!ex&&q.t==="s"){r.shown[id]=1;xkMark(id,xkOk(q,sel))}save();draw();return}
  const close=()=>{const m=document.querySelector("details.more");if(m)m.open=false};
  switch(b.id){
    case"skback":st.skp=null;st.skc=null;save();draw();scrollTo(0,0);return;
    case"skstart":{const P=SKP[st.skp];if(!P)return;st.skt={pid:P.id,start:Date.now(),mins:120};save();draw();scrollTo(0,0);return}
    case"sksubmit":b.id="sksubok";b.classList.add("warn");b.textContent="確定交卷？";return;
    case"sksubok":skFinish();draw();scrollTo(0,0);return;
    case"skrec":{const t=st.skt;if(!t)return;const dt=new Date();st.skh=(st.skh||[]).concat({pid:t.pid,d:`${dt.getMonth()+1}/${dt.getDate()}`,score:skTot(t.pid)||0,q:SKP.find(p=>p.id===t.pid).qs.map((_,k)=>skSc(t.pid,k)),used:Math.max(1,Math.round((t.end-t.start)/60000))}).slice(-50);st.skt=null;save();draw();return}
    case"xkexam":return xkStart("exam");
    case"xkwrong":return xkStart("wrong");
    case"xkquiz":st.tab="quiz";save();draw();scrollTo(0,0);return;
    case"xkok":{const r=st.xr,id=r.ids[r.i];r.shown[id]=1;xkMark(id,xkOk(XKI[id],r.sel[id]));save();draw();return}
    case"xkprev":st.xr.i--;save();draw();return;
    case"xknext":st.xr.i++;save();draw();return;
    case"xksubmit":case"xksubmit2":{const r=st.xr,left=r.ids.filter(x=>!(r.sel[x]||[]).length).length;b.id="xksubok";b.classList.add("warn");b.textContent=left?`還有 ${left} 題未答，確定交卷？`:"確定交卷？";return}
    case"xksubok":return xkSubmit();
    case"xkquit":{if(st.xr&&xkTimed(st.xr)){b.id="xkquitok";b.textContent="確定放棄？";return}st.xr=null;save();draw();scrollTo(0,0);return}
    case"xkquitok":case"xkend":case"xkhome":st.xr=null;save();draw();scrollTo(0,0);return;
    case"chk":return doGrade();
    case"hint":return doHint();
    case"show":{const s=$("#sol");s.classList.toggle("show");if(s.classList.contains("show"))s.scrollIntoView({behavior:"smooth",block:"nearest"});return}
    case"fill":{close();st.filled[pCur().k]=1;applyVals(answerVals(pCur().q));inputs().forEach(el=>el.classList.remove("ok","bad"));st.draft[pCur().k]=collect();save();sums();$("#sol").classList.add("show");return}
    case"clr":{close();const{k}=pCur();inputs().forEach(el=>{el.value="";el.classList.remove("ok","bad")});delete st.res[k];delete st.draft[k];save();sums();$("#res").className="res";$("#sol").classList.remove("show");$("#hints").innerHTML="";hintN=0;byId("hint").textContent="提示";return}
    case"next":case"next2":return go(1);
    case"prev":return go(-1);
    case"newset":{if(st.set==="jr"){st.jseed=1+Math.floor(Math.random()*1e9);st.idx.jr=0;save();draw();return}st.seed=1+Math.floor(Math.random()*1e9);st.gv=2;st.idx.rnd=0;save();draw();return}
    case"pr1":{const{q,i,set}=pCur();return doPrint([q],`人工記帳丙級・${SETS[set].name}`,i+1)}
    case"prall":{const{qs,set}=pCur();return doPrint(qs,`人工記帳丙級・${SETS[set].name}`,1)}
    case"exgo":{const src=$('input[name="src"]:checked').value,mins=+$('input[name="min"]:checked').value;st.exam={src,seed:src==="rnd"&&st.examSeed?st.examSeed:1+Math.floor(Math.random()*1e9),mins,gv:src==="rnd"&&st.examSeed?(st.examGv||2):3,start:Date.now(),i:0,ans:{},done:false};st.examSeed=null;save();draw();return}
    case"exprev":st.exam.i--;save();draw();scrollTo(0,0);return;
    case"exnext":st.exam.i++;save();draw();scrollTo(0,0);return;
    case"exsubmit":{const n=examQs().filter((_,j)=>!(st.exam.ans[j]&&Object.keys(st.exam.ans[j]).length)).length;
      $("#exsub").innerHTML=`<span class="warnt">${n?`還有 ${n} 題沒作答，`:""}確定交卷？</span><button class="btn sm" id="exok">確定</button><button class="btn ghost sm" id="excancel">取消</button>`;return}
    case"excancel":$("#exsub").innerHTML=`<button class="btn sm" id="exsubmit">交卷</button>`;return;
    case"exok":return submitExam();
    case"exquit":{b.id="exquit2";b.textContent="確定放棄？再按一次";return}
    case"exquit2":case"exagain":st.exam=null;save();draw();return;
    case"exback":st.exam.review=null;save();draw();return;
    case"qznext":st.quiz.i++;st.quiz.picked=null;save();draw();return;
    case"qzagain":st.quiz=null;save();draw();return;
    case"inst":return doInstall();
    case"share":return openShare(st.seed,st.focus,"paper");
    case"exshare":return openShare(st.exam.seed,"all","exam",st.exam.gv>=3?3:2);
    case"scopy":return copyText(byId("surl").value,"smsg",byId("surl"));
    case"sclose":return closeShare();
    case"exclr":st.examSeed=null;save();draw();return;
    case"bkmake":byId("bkout").value=mkBackup();byId("bkmsg").textContent="已產生，請按「複製備份碼」或長按選取複製。";return;
    case"bkcopy":{if(!byId("bkout").value)byId("bkout").value=mkBackup();return copyText(byId("bkout").value,"bkmsg",byId("bkout"))}
    case"bkload":{try{loadBackup(byId("bkin").value);b.id="bkload2";b.textContent="確定覆蓋目前進度？再按一次";byId("bkmsg").textContent="備份碼有效。還原會取代這台裝置目前的進度。"}catch(e){byId("bkmsg").textContent="備份碼無法辨識，請確認是否完整複製（開頭應為 AB14901:）。"}return}
    case"bkload2":{try{const o=loadBackup(byId("bkin").value);Object.keys(st).forEach(k=>delete st[k]);Object.assign(st,DEFAULTS(),o);norm();save();draw();const m=byId("bkmsg");if(m){byId("bk").open=true;m.textContent="已還原進度。"}}catch(e){byId("bkmsg").textContent="還原失敗，請重新複製備份碼。"}return}
  }
});
document.addEventListener("input",ev=>{const el=ev.target;if(el.id==="pans"){st.pans=el.checked;save();return}
  if(el.id==="exd"){st.exd=el.value;save();draw();return}
  if(el.dataset.skin){const v=(st.skin[el.dataset.skin]=st.skin[el.dataset.skin]||{});if(el.value.trim())v[el.dataset.c]=el.value;else delete v[el.dataset.c];el.classList.remove("ok","bad");save();return}
  if(el.dataset.skq!=null){const id=el.dataset.skid;if(!id)return;let v=el.value===""?null:Math.max(0,Math.min(20,Math.round(+el.value)));if(v!=null&&isNaN(v))v=null;const a=(st.sks[id]=st.sks[id]||[]);a[+el.dataset.skq]=v;if(st.skau)delete st.skau[id+":"+el.dataset.skq];if(v!=null&&String(v)!==el.value)el.value=v;save();const t=skTot(id),s=byId("sktot");if(s)s.textContent=`自評 ${t==null?"—":t} / 100`;return}
  if(el.id==="fmt"){if(st.tab==="prac"||st.tab==="wb"){const{k,q}=pCur();if(q)st.draft[k]=jrConv(q,collect())}else if(st.exam&&!st.exam.done){const e=st.exam;e.ans[e.i]=jrConv(examQs()[e.i],collect())}st.fmt=el.checked;save();if(st.tab!=="exam"||st.exam)draw();return}
  if(el.id==="focus"){if(st.focus!==el.value){st.focus=el.value;st.idx.rnd=0;if(el.value==="bad"||el.value==="nint")st.gv=2;save();draw()}return}
  if(!el.closest(".grid"))return;el.classList.remove("ok","bad");sums();
  if(st.tab==="exam"&&st.exam&&!st.exam.done){st.exam.ans[st.exam.i]=collect();save();
    const c=document.querySelector(`.chip[data-eq="${st.exam.i}"]`);if(c)c.classList.toggle("filled",Object.keys(st.exam.ans[st.exam.i]).length>0)}
  else if(st.tab==="prac"||st.tab==="wb"){st.draft[pCur().k]=collect();save()}});
document.addEventListener("change",ev=>ev.target.dispatchEvent(new Event("input",{bubbles:true})),true);
document.addEventListener("blur",ev=>{const el=ev.target;if(el.classList&&el.classList.contains("amt")){const v=num(el.value);if(v!=null&&!isNaN(v))el.value=f(v)}},true);
document.addEventListener("click",ev=>{const m=document.querySelector("details.more[open]");if(m&&!m.contains(ev.target))m.open=false});

/* ---------- 弱點分析 ---------- */
function weakHtml(){
  const ts=tagStats(),arr=Object.entries(ts).map(([t,v])=>({t,n:v.n,p:v.ok/v.n})).filter(x=>TAGN[x.t]).sort((a,b)=>a.p-b.p||b.n-a.n);
  const tot=arr.reduce((a,x)=>a+x.n,0);
  return`<div class="card weak"><div class="wh"><h2>弱點分析</h2><p class="note">依每題「第一次批改」的結果統計各題型答對率${tot?`，共 ${Object.keys(st.first).length} 題`:""}。用「填入答案」後才批改的題目不列入。</p></div>
  ${arr.length?`<div class="wl">${(()=>{let nb=0,seen={};return arr.slice(0,8).map(x=>{const pc=Math.round(x.p*100),lo=x.p<.6,fo=TAG2FOC[x.t],btn=fo&&x.p<1&&nb<3&&!seen[fo];if(btn){nb++;seen[fo]=1}return`<div class="wr${lo?" lo":""}"><span class="wn">${TAGN[x.t]}</span><span class="pb"><i style="width:${Math.max(pc,2)}%"></i></span><span class="wp">${pc}%<small>${x.n} 次</small></span>${btn?`<button class="btn ghost sm" data-focus="${fo}">專練</button>`:`<span></span>`}</div>`}).join("")})()}</div>`
  :`<p class="note">批改幾題之後，這裡會列出答對率最低的題型，並可按「專練」只練那一種。</p>`}</div>`;
}
/* ---------- 分享 ---------- */
const PUB="https://vicky-sucoot.github.io/test-14901/";
const baseURL=()=>/github\.io$/.test(location.hostname)?location.origin+location.pathname:PUB;
const shareURL=(m,seed,focus,v)=>baseURL()+"#"+(m==="exam"?`exam-${seed}${v===2?"":"-n"}`:`paper-${seed}${focus&&focus!=="all"?"-"+focus:""}`);
let shareState={};
function openShare(seed,focus,mode,v){shareState={seed,focus,mode,v};renderShare();byId("modal").hidden=false;document.body.classList.add("lock");byId("scopy").focus()}
function closeShare(){const m=byId("modal");if(m&&!m.hidden){m.hidden=true;document.body.classList.remove("lock")}}
function renderShare(){const{seed,focus,mode,v}=shareState,url=shareURL(mode,seed,focus,v),fo=focus&&focus!=="all";
  byId("modal").innerHTML=`<div class="mbox" role="dialog" aria-modal="true" aria-labelledby="mt"><h2 id="mt">分享給同學</h2>
  <div class="seg"><button data-smode="paper" aria-selected="${mode==="paper"}">練習模式</button><button data-smode="exam" aria-selected="${mode==="exam"}" ${fo?"disabled":""}>考試模式</button></div>
  <p class="note">${mode==="exam"?`對方打開後進入模擬考，選「隨機新卷」開始，就是同一份${v===2?" 10 大題":"仿正式 5 大題"}考卷，交卷後可以互相比分數。`:`對方打開後直接進入同一組隨機練習題${fo?`（${FOC[focus]}）`:""}。`}試卷代碼 ${seed}。${fo?"專練題組只能用練習模式分享。":""}</p>
  <div class="qr" id="qr"></div>
  <div class="urlrow"><input id="surl" readonly value="${url}" aria-label="分享連結"><button class="btn sm" id="scopy">複製連結</button></div>
  <p class="note" id="smsg" role="status"></p><div class="acts"><button class="btn ghost" id="sclose">關閉</button></div></div>`;
  try{const q=qrcode(0,"M");q.addData(url);q.make();byId("qr").innerHTML=q.createSvgTag(5,8)}catch(e){byId("qr").textContent="無法產生 QR Code，請改用複製連結。"}}
function copyText(t,msgId,el){const m=byId(msgId);
  const fall=()=>{if(el){el.focus();el.select()}if(m)m.textContent="請長按（或 Ctrl+C）複製已選取的文字。"};
  try{navigator.clipboard.writeText(t).then(()=>{if(m)m.textContent="已複製。"},fall)}catch(e){fall()}}
function route(){const m=location.hash.match(/^#(paper|exam)-(\d{1,10})(?:-([a-z]+))?$/);if(!m)return false;
  const seed=+m[2];
  if(m[1]==="paper"){st.tab="prac";st.set="rnd";st.gv=2;st.seed=seed;st.focus=FOC[m[3]]?m[3]:"all";st.idx.rnd=0}
  else{st.tab="exam";if(st.exam&&st.exam.done)st.exam=null;st.examSeed=seed;st.examGv=m[3]==="n"?3:2}
  save();try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}return true}
/* ---------- 備份 ---------- */
function qFromKey(k){let m=k.match(/^(r2|r3):(\d+)$/);if(m)return(m[1]==="r2"?R2:R3)[+m[2]];m=k.match(/^rn([dx])(\d+)(?:-([a-z]+))?:(\d+)$/);if(m)return gen(+m[2],m[3]||"all",m[1]==="x"?2:1)[+m[4]];m=k.match(/^jr(\d+):(\d+)$/);if(m)return genJR(+m[1])[+m[2]];return null}
function mkBackup(){const o=Object.assign({},st,{wb:st.wb.map(x=>qFromKey(x.k)?{k:x.k,w:x.w}:x),exam:st.exam&&!st.exam.done?st.exam:null});
  const keep=new Set([...Object.keys(st.res).filter(k=>st.res[k]!=="ok"),...st.wb.map(x=>x.k)]);
  o.draft=Object.fromEntries(Object.entries(st.draft).filter(([k])=>keep.has(k)||!/^(rn[dx]|jr)/.test(k)));
  return"AB14901:"+btoa(unescape(encodeURIComponent(JSON.stringify(o))))}
function loadBackup(t){t=(t||"").replace(/\s+/g,"");if(!t.startsWith("AB14901:"))throw new Error("bad");const o=JSON.parse(decodeURIComponent(escape(atob(t.slice(8)))));if(!o||typeof o!=="object"||!o.idx)throw new Error("bad");
  o.wb=(o.wb||[]).map(x=>x.q?x:{k:x.k,w:x.w,q:qFromKey(x.k)}).filter(x=>x.q);return o}

/* ---------- 安裝到手機 ---------- */
let deferred=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;byId("inst").hidden=false});
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)&&!window.navigator.standalone;
if(isIOS&&window.self===window.top)byId("inst").hidden=false;
function doInstall(){if(deferred){deferred.prompt();deferred=null;byId("inst").hidden=true;return}st.tab="home";save();draw();const d=byId("howto");d.open=true;d.scrollIntoView({behavior:"smooth"})}
if("serviceWorker" in navigator&&location.protocol==="https:"&&window.self===window.top){navigator.serviceWorker.register("sw.js").catch(()=>{})}

norm();route();
window.addEventListener("hashchange",()=>{if(route())draw()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeShare()});
byId("modal").addEventListener("click",e=>{if(e.target.id==="modal")closeShare()});
if(["r2","r3","rnd"].includes(st.tab)){st.set=st.tab;st.tab="prac"}
if(!["r2","r3","rnd","jr"].includes(st.set))st.set="r2";
if(!NAV.some(t=>t[0]===st.tab)&&st.tab!=="sk")st.tab="home";
draw();
}
