{
const {R2,R3}=window.DATA;
const f=n=>Number(n).toLocaleString("en-US");
const $=s=>document.querySelector(s);
const byId=k=>document.getElementById(k);
const num=v=>{if(v==null)return null;const x=String(v).replace(/[,，\s]/g,"");return x===""?null:Number(x)};
const id=(...a)=>a.join("_");
const W={"2":{tb:[4,6,6],tax:[6,6,8]},"3":{tb:[2,4,4],tax:[3,3,4]}};

/* ---------- 隨機題目產生器 ---------- */
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function tools(R){const ri=(a,b,s=1)=>a+Math.floor(R()*(Math.floor((b-a)/s)+1))*s;const pick=a=>a[Math.floor(R()*a.length)];const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};return{ri,pick,shuf}}
const DEF=[
 {k:"p",nom:"保險費",real:"預付保險費",noun:"保險費",verb:"支付",t:"預付保險"},
 {k:"p",nom:"租金支出",real:"預付租金",noun:"租金",verb:"支付",t:"預付租金"},
 {k:"u",nom:"服務收入",real:"預收服務收入",noun:"服務款",verb:"收取",t:"預收服務費"},
 {k:"u",nom:"租金收入",real:"預收租金",noun:"租金款",verb:"收取",t:"預收租金"}];
const SEC={sal:"應計薪資",ar:"未入帳服務收入",dep:"設備折舊",sup:"用品盤點"};
const jeLine=e=>`[借] ${e[0]} ${f(e[2])}　[貸] ${e[1]} ${f(e[2])}`;

function postFrom(pre,unk,je){
  const bal={},order=[];
  const add=(a,v)=>{if(!(a in bal)){bal[a]=0;order.push(a)}bal[a]+=v};
  pre.forEach(([a,d,c])=>{if(d==="?"){const[w,s]=unk[a];add(a,s==="D"?w:-w)}else add(a,d!=null?d:-c)});
  je.forEach(([d,c,v])=>{add(d,v);add(c,-v)});
  return order.map(a=>bal[a]>=0?[a,bal[a]]:[a,null,-bal[a]]);
}

function genTB(R,d,sk){
  const{ri,pick}=tools(R);
  const s=ri(7,12),e=13-s,N=pick([3,4,5,6,8,9,10,12,15,18].filter(n=>n>e));
  const m=ri(2,16)*500,tot=N*m,usedA=e*m,left=(N-e)*m;
  const real=R()<.5,acct=real?d.real:d.nom,side=d.k==="p"?"D":"C";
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
const genCache={};
function gen(seed){
  if(genCache[seed])return genCache[seed];
  const R=rng(seed),{shuf}=tools(R);
  const ds=shuf(DEF).concat(shuf(DEF)),ss=shuf(Object.keys(SEC)).concat(shuf(Object.keys(SEC)));
  const qs=[];for(let i=0;i<8;i++)qs.push(genTB(R,ds[i],ss[i]));
  qs.push(gen401(R),gen401(R));
  return genCache[seed]=qs;
}
window.__gen={gen,postFrom};

/* ---------- 狀態 ---------- */
const KEY="ab14901-v2";
let st={tab:"home",set:"r2",hist:[],qzlast:null,idx:{r2:0,r3:0,rnd:0,wb:0},res:{},draft:{},seed:1+Math.floor(Math.random()*1e9),wb:[],exam:null,quiz:null,pans:false};
try{const old=JSON.parse(localStorage.getItem("ab14901-v1")||"null");if(old&&old.draft){for(const k in old.draft)st.draft[k.replace(/^0-/,"r2:").replace(/^1-/,"r3:")]=old.draft[k]}}catch(e){}
try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};

const SETS={r2:{name:"第 2 回",w:"2"},r3:{name:"第 3 回",w:"3"},rnd:{name:"隨機練習",w:"3"},wb:{name:"錯題本",w:"3"}};
function qsOf(tab){return tab==="r2"?R2:tab==="r3"?R3:tab==="rnd"?gen(st.seed):st.wb.map(x=>x.q)}
function keyOf(tab,i){return tab==="rnd"?`rnd${st.seed}:${i}`:tab==="wb"?(st.wb[i]&&st.wb[i].k):`${tab}:${i}`}
function wOf(tab,i){return tab==="wb"?(st.wb[i]&&st.wb[i].w)||"3":SETS[tab].w}

/* ---------- 批改 ---------- */
function grade(q,v){
  const cells={},parts=[],val=k=>v[k]??"";
  const eqn=(k,w)=>{const ok=num(val(k))===w;cells[k]=ok;return ok?1:0};
  if(q.tax){
    const sec=(arr,k,n)=>{let g=0;arr.forEach((r,i)=>{g+=eqn(id(k,"a",i),r[1])+eqn(id(k,"t",i),r[2])});parts.push({n,g,t:arr.length*2})};
    sec(q.s,"s","銷項");sec(q.p,"p","進項");
    let g=0;q.c.forEach((r,i)=>g+=eqn(id("c",i),r[1]));parts.push({n:"稅額計算",g,t:q.c.length});
  }else{
    let g=0,t=0;
    for(const a in q.unk){const[w,dc]=q.unk[a];t+=2;g+=eqn(id("u",a),w);const ok=val(id("ud",a))===dc;cells[id("ud",a)]=ok;g+=ok?1:0}
    parts.push({n:"反推",g,t});
    const pool=q.je.map(e=>e.join("|"));g=0;
    q.je.forEach((_,i)=>{const key=[val(id("jd",i)),val(id("jc",i)),num(val(id("ja",i)))].join("|");const k=pool.indexOf(key),ok=k>=0;if(ok){pool.splice(k,1);g++}[id("jd",i),id("jc",i),id("ja",i)].forEach(x=>cells[x]=ok)});
    parts.push({n:"分錄",g,t:q.je.length});
    g=0;q.post.forEach(r=>{const kd=id("pd",r[0]),kc=id("pc",r[0]);const okD=(num(val(kd))||0)===(r[1]||0),okC=(num(val(kc))||0)===(r[2]||0);
      cells[kd]=okD&&!r[1]&&!val(kd)?null:okD;cells[kc]=okC&&!r[2]&&!val(kc)?null:okC;g+=okD&&okC?1:0});
    parts.push({n:"試算表",g,t:q.post.length});
    if(q.extra){g=0;q.extra.forEach(e=>g+=eqn(id("x",e[0]),e[1]));parts.push({n:"報表驗算",g,t:q.extra.length,x:1})}
  }
  return{parts,cells,all:parts.every(p=>p.g===p.t)};
}
function score(q,g,wt){const w=q.tax?W[wt].tax:W[wt].tb;let pts=0,max=0;g.parts.filter(p=>!p.x).forEach((p,i)=>{max+=w[i];pts+=Math.round(w[i]*p.g/p.t*2)/2});return{pts,max,each:g.parts.filter(p=>!p.x).map((p,i)=>Math.round(w[i]*p.g/p.t*2)/2+"/"+w[i])}}
function addWrong(k,q,w){if(!st.wb.some(x=>x.k===k))st.wb.push({k,q,w})}
function dropWrong(k){const n=st.wb.length;st.wb=st.wb.filter(x=>x.k!==k);return st.wb.length<n}

/* ---------- 題目畫面 ---------- */
function accts(q){const s=new Set();q.pre.forEach(r=>s.add(r[0]));q.post.forEach(r=>s.add(r[0]));return[...s]}
function tbQ(q){
  const pre=q.pre.map(([a,d,c])=>d==="?"
    ?`<tr><td>${a}</td><td colspan="2" style="text-align:right"><input class="amt" id="${id("u",a)}" inputmode="numeric" placeholder="金額"> <select id="${id("ud",a)}"><option value="">借/貸</option><option value="D">借方</option><option value="C">貸方</option></select></td></tr>`
    :`<tr><td>${a}</td><td class="num">${d!=null?f(d):""}</td><td class="num">${c!=null?f(c):""}</td></tr>`).join("");
  const opts=`<option value="">選科目</option>`+accts(q).map(a=>`<option>${a}</option>`).join("");
  const ents=q.je.map((_,i)=>`<div class="ent"><span>借</span><select id="${id("jd",i)}">${opts}</select><span>貸</span><select id="${id("jc",i)}">${opts}</select><input class="amt" id="${id("ja",i)}" inputmode="numeric" placeholder="金額"></div>`).join("");
  const post=q.post.map(r=>`<tr><td>${r[0]}</td><td><input class="amt" id="${id("pd",r[0])}" inputmode="numeric"></td><td><input class="amt" id="${id("pc",r[0])}" inputmode="numeric"></td></tr>`).join("");
  const extra=q.extra?`<div class="extra">`+q.extra.map(e=>`<label>${e[0]} <input class="amt" id="${id("x",e[0])}" inputmode="numeric"></label>`).join("")+`</div>`:"";
  return`<div class="grid">
  <div class="panel"><h3>① 題幹與調整前試算表</h3><p class="stem">${q.stem}</p>
   <div class="scroll"><table><thead><tr><th>會計科目</th><th>借方</th><th>貸方</th></tr></thead><tbody>${pre}</tbody></table></div>
   <p class="note">先反推「待求」的金額與借貸方向。</p>
   <h3 style="margin-top:18px">② 調整分錄（共 ${q.je.length} 筆，順序不拘）</h3>${ents}${extra}</div>
  <div class="panel"><h3>③ 調整後餘額式試算表</h3>
   <div class="scroll"><table><thead><tr><th>會計科目</th><th>借方</th><th>貸方</th></tr></thead><tbody>${post}</tbody>
   <tfoot><tr><td>合計</td><td id="sumd">0</td><td id="sumc">0</td></tr></tfoot></table></div>
   <p class="note">合計會即時加總，借貸相等時變綠色。</p></div></div>`;
}
function taxQ(q){
  const rows=(arr,k)=>arr.map((r,i)=>`<tr><td>${r[0]}</td><td><input class="amt" id="${id(k,"a",i)}" inputmode="numeric"></td><td><input class="amt" id="${id(k,"t",i)}" inputmode="numeric"></td></tr>`).join("");
  return`<div class="grid">
  <div class="panel"><h3>題幹</h3><p class="stem">${q.stem}</p>
   <h3 style="margin-top:18px">稅額計算</h3><div class="scroll"><table><thead><tr><th>項目</th><th>稅額</th></tr></thead><tbody>${q.c.map((r,i)=>`<tr><td>${r[0]}</td><td><input class="amt" id="${id("c",i)}" inputmode="numeric"></td></tr>`).join("")}</tbody></table></div></div>
  <div class="panel"><h3>401 銷項</h3><div class="scroll"><table><thead><tr><th>項目</th><th>未稅金額</th><th>稅額</th></tr></thead><tbody>${rows(q.s,"s")}</tbody></table></div>
   <h3 style="margin-top:18px">401 可扣抵進項</h3><div class="scroll"><table><thead><tr><th>項目</th><th>未稅金額</th><th>稅額</th></tr></thead><tbody>${rows(q.p,"p")}</tbody></table></div>
   <p class="note">金額為零時填 0。</p></div></div>`;
}
const qBody=q=>q.tax?taxQ(q):tbQ(q);
const solHtml=q=>q.sol.map(s=>s.startsWith("[借]")?`<p class="je">${s}</p>`:`<p>${s}</p>`).join("");
function hintsOf(q){
  if(q.tax)return["先把對消費者的「含稅」銷售 ÷ 1.05 換成未稅，再 × 5% 算稅額；退回與進貨退出要減掉。"].concat(q.sol);
  let D=0,C=0;q.pre.forEach(([a,d,c])=>{if(d==="?")return;if(d!=null)D+=d;else C+=c});
  return[`已知借方合計 ${f(D)}，已知貸方合計 ${f(C)}。待求：${Object.keys(q.unk).join("、")}。先想：題幹給的是已發生還是尚未發生的金額？`].concat(q.sol);
}
const inputs=()=>[...$("#q").querySelectorAll(".grid input,.grid select")];
const collect=()=>{const d={};inputs().forEach(el=>{if(el.value)d[el.id]=el.value});return d};
const applyVals=v=>{if(!v)return;inputs().forEach(el=>{if(v[el.id]!=null)el.value=v[el.id]})};
const applyMarks=c=>inputs().forEach(el=>{el.classList.remove("ok","bad");if(c[el.id]===true)el.classList.add("ok");else if(c[el.id]===false)el.classList.add("bad")});
function sums(){const d=byId("sumd");if(!d)return;let a=0,b=0;inputs().forEach(el=>{if(el.id.startsWith("pd_"))a+=num(el.value)||0;if(el.id.startsWith("pc_"))b+=num(el.value)||0});d.textContent=f(a);byId("sumc").textContent=f(b);d.style.color=byId("sumc").style.color=a>0&&a===b?"var(--ok)":""}
function answerVals(q){const v={};
  if(q.tax){q.s.forEach((r,i)=>{v[id("s","a",i)]=f(r[1]);v[id("s","t",i)]=f(r[2])});q.p.forEach((r,i)=>{v[id("p","a",i)]=f(r[1]);v[id("p","t",i)]=f(r[2])});q.c.forEach((r,i)=>v[id("c",i)]=f(r[1]))}
  else{for(const a in q.unk){v[id("u",a)]=f(q.unk[a][0]);v[id("ud",a)]=q.unk[a][1]}q.je.forEach((e,i)=>{v[id("jd",i)]=e[0];v[id("jc",i)]=e[1];v[id("ja",i)]=f(e[2])});
    q.post.forEach(r=>{v[id("pd",r[0])]=r[1]!=null?f(r[1]):"";v[id("pc",r[0])]=r[2]!=null?f(r[2]):""});(q.extra||[]).forEach(e=>v[id("x",e[0])]=f(e[1]))}
  return v}

/* ---------- 快問快答 ---------- */
const ACC={現金:["資產","D"],應收帳款:["資產","D"],設備成本:["資產","D"],預付保險費:["資產","D"],預付租金:["資產","D"],用品盤存:["資產","D"],累計折舊:["資產的減項","C"],應付帳款:["負債","C"],應付薪資:["負債","C"],預收服務收入:["負債","C"],預收租金:["負債","C"],業主資本:["業主權益","C"],服務收入:["收入","C"],其他服務收入:["收入","C"],租金收入:["收入","C"],保險費:["費用","D"],租金支出:["費用","D"],薪資支出:["費用","D"],水電費:["費用","D"],折舊:["費用","D"],文具用品:["費用","D"]};
function genQuiz(seed){
  const R=rng(seed),{ri,pick,shuf}=tools(R),out=[];
  const mk=(q,ans,wrong,exp)=>{const o=shuf([ans,...[...new Set(wrong.filter(w=>w!==ans))].slice(0,3)]);out.push({q,o,a:o.indexOf(ans),exp})};
  const scen=()=>{const d=pick(DEF),real=R()<.5,s=ri(7,12),e=13-s,N=pick([4,5,6,8,10,12].filter(n=>n>e)),m=ri(2,10)*1000;return{d,real,s,e,N,m,acct:real?d.real:d.nom}};
  const types=shuf(["cls","bal","basis","basis","dr","amt","accr","dep","vat","pay"]);
  types.forEach(t=>{
    if(t==="cls"){const a=pick(Object.keys(ACC).filter(x=>x!=="累計折舊"));mk(`「${a}」屬於哪一類會計科目？`,ACC[a][0],["資產","負債","業主權益","收入","費用"],`「${a}」是${ACC[a][0]}，正常餘額在${ACC[a][1]==="D"?"借方":"貸方"}。`)}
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
    else{const s=ri(10,40)*500,i2=ri(8,40)*500,pc=ri(0,40)*100,p=s-i2-pc;
      const ans=p>=0?`應繳 ${f(p)}`:`應繳 0，留抵 ${f(-p)}`;mk(`銷項稅額 ${f(s)}、得扣抵進項稅額 ${f(i2)}、上期累積留抵 ${f(pc)}，本期結果是？`,ans,[p>=0?`應繳 0，留抵 ${f(p)}`:`應繳 ${f(-p)}`,`應繳 ${f(s-i2)}`,`應繳 ${f(s-i2+pc)}`,`應退 ${f(Math.abs(p))}`],`${f(s)}－${f(i2)}－${f(pc)}＝${p>=0?f(p):"－"+f(-p)}。${p>=0?"正數為應實繳稅額。":"負數轉為留抵；題設無退稅事由，不退稅。"}`)}
  });
  return out;
}
/* ---------- 列印 ---------- */
function pBlank(q,n){
  if(q.tax){const t=(h,arr)=>`<table><thead><tr><th>${h}</th><th>未稅金額</th><th>稅額</th></tr></thead><tbody>${arr.map(r=>`<tr><td>${r[0]}</td><td></td><td></td></tr>`).join("")}</tbody></table>`;
    return`<section class="pq"><h2>第 ${n} 題｜${q.t}</h2><p>${q.stem}</p>${t("401 銷項",q.s)}${t("401 進項",q.p)}<table><thead><tr><th>稅額計算</th><th>金額</th></tr></thead><tbody>${q.c.map(r=>`<tr><td>${r[0]}</td><td></td></tr>`).join("")}</tbody></table></section>`}
  return`<section class="pq"><h2>第 ${n} 題｜${q.t}</h2><p>${q.stem}</p>
  <table><thead><tr><th>調整前試算表</th><th>借方</th><th>貸方</th></tr></thead><tbody>${q.pre.map(([a,d,c])=>`<tr><td>${a}</td><td>${d==="?"?"待求":d!=null?f(d):""}</td><td>${d==="?"?"待判":c!=null?f(c):""}</td></tr>`).join("")}</tbody></table>
  <p><b>調整分錄</b></p>${q.je.map((_,i)=>`<p class="line">${i+1}. 借 ＿＿＿＿＿＿＿＿　貸 ＿＿＿＿＿＿＿＿　金額 ＿＿＿＿＿＿</p>`).join("")}
  ${q.extra?`<p class="line">${q.extra.map(e=>`${e[0]} ＿＿＿＿＿＿`).join("　")}</p>`:""}
  <table><thead><tr><th>調整後試算表</th><th>借方</th><th>貸方</th></tr></thead><tbody>${q.post.map(r=>`<tr><td>${r[0]}</td><td></td><td></td></tr>`).join("")}<tr><td><b>合計</b></td><td></td><td></td></tr></tbody></table></section>`}
function pAns(q,n){
  if(q.tax)return`<div class="pa"><h3>第 ${n} 題</h3><p>${q.s.concat(q.p).map(r=>`${r[0]} ${f(r[1])}／${f(r[2])}`).join("；")}</p><p>${q.c.map(r=>`${r[0]} ${f(r[1])}`).join("；")}</p>${q.sol.map(s=>`<p>${s}</p>`).join("")}</div>`;
  return`<div class="pa"><h3>第 ${n} 題</h3><p>反推：${Object.entries(q.unk).map(([a,[w,s]])=>`${a} ${f(w)}（${s==="D"?"借":"貸"}）`).join("；")}</p>${q.je.map(e=>`<p>${jeLine(e)}</p>`).join("")}
  <p>調整後：${q.post.map(r=>`${r[0]} ${r[1]!=null?"借 "+f(r[1]):"貸 "+f(r[2])}`).join("；")}</p>${q.sol.map(s=>`<p>${s}</p>`).join("")}</div>`}

/* ---------- 導覽 ---------- */
const ICON={
 home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
 prac:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
 wb:'<path d="M6 3h12v18l-6-4-6 4z"/>',
 exam:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
 quiz:'<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>'};
const NAV=[["home","首頁"],["prac","練習"],["wb","錯題本"],["exam","模擬考"],["quiz","快問快答"]];
function drawNav(){
  const h=NAV.map(([k,n])=>`<button class="nv" data-tab="${k}" aria-current="${st.tab===k?"page":"false"}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg><span>${n}${k==="wb"&&st.wb.length?`<i class="cnt">${st.wb.length}</i>`:""}</span></button>`).join("");
  $("#nav").innerHTML=h;
}
let timer=null;
function draw(){
  drawNav();clearInterval(timer);
  document.body.dataset.view=st.tab;
  ({home:drawHome,prac:drawPractice,wb:drawPractice,exam:drawExam,quiz:drawQuiz}[st.tab]||drawHome)();
}
const PS=()=>st.tab==="wb"?"wb":st.set;

/* ---------- 首頁 ---------- */
function doneIn(set){const qs=set==="rnd"?gen(st.seed):set==="r2"?R2:R3;return qs.filter((_,j)=>st.res[set==="rnd"?`rnd${st.seed}:${j}`:`${set}:${j}`]==="ok").length}
function drawHome(){
  const rows=[["r2","第 2 回",R2.length,"6 大題・試算表＋401"],["r3","第 3 回",R3.length,"10 大題・試算表＋401"],["rnd","隨機練習",10,"每組 10 題，可無限換新"]];
  const hist=st.hist||[],last=hist[hist.length-1],best=hist.reduce((a,h)=>Math.max(a,h.score),0);
  const ql=st.qzlast;
  $("#q").innerHTML=`<section class="home">
  <div class="hello"><h1>人工記帳丙級<br>期末調整與 401 練習</h1><p>兩份模擬卷共 16 題，加上隨機題、錯題本、計時模擬考與觀念快問快答。直接在表格上作答，按「批改」就知道哪一格錯。</p></div>
  <div class="cards">
   <div class="card prog"><h2>題目練習</h2>
    ${rows.map(([k,n,t,d])=>{const dn=doneIn(k);return`<button class="prow" data-go="${k}"><span class="pn"><b>${n}</b><small>${d}</small></span><span class="pb"><i style="width:${dn/t*100}%"></i></span><span class="pc">${dn}/${t}</span></button>`}).join("")}
   </div>
   <div class="card"><h2>錯題本</h2><p class="kpi">${st.wb.length}<small> 題待複習</small></p><p class="note">沒全對的題目自動收進來，答到全對自動移出。</p><button class="btn ${st.wb.length?"":"ghost"}" data-tab="wb">${st.wb.length?"開始複習":"查看錯題本"}</button></div>
   <div class="card"><h2>模擬考</h2><p class="kpi">${last?last.score+"<small> 分・最近一次</small>":"未考<small> 還沒有紀錄</small>"}</p><p class="note">${hist.length?`共考 ${hist.length} 次，最高 ${best} 分。`:"照原卷配分計時作答，交卷後看每題失分。"}</p><button class="btn" data-tab="exam">${st.exam&&!st.exam.done?"繼續考試":"開始考試"}</button></div>
   <div class="card"><h2>快問快答</h2><p class="kpi">${ql!=null?ql+"/10<small> 上一組</small>":"未答<small> 每組 10 題</small>"}</p><p class="note">科目分類、借貸方向、調整方式、折舊與 401 換算。</p><button class="btn ghost" data-tab="quiz">來一組</button></div>
  </div>
  <h2 class="sec">四種調整的判斷口訣</h2>
  <div class="tgrid">
   <div><b>原列資產或負債 → 以實轉虛</b>預付款、預收款先記在實帳戶。期末把<em>已發生</em>的部分轉成費用或收入。</div>
   <div><b>原列費用或收入 → 以虛轉實</b>付款、收款時全記虛帳戶。期末把<em>尚未發生</em>的部分轉回預付或預收。</div>
   <div><b>應計項目</b>已發生未入帳：借費用、貸應付；或借應收、貸收入。</div>
   <div><b>折舊與用品</b>折舊＝（成本－殘值）÷ 年限 × 月數/12。用品耗用＝帳上－盤存。</div>
   <div><b>401 含稅換算</b>含稅 ÷ 1.05＝未稅；稅額＝未稅 × 5%。應納＝銷項－進項－上期留抵，負數轉為留抵。</div>
   <div><b>作答順序</b>反推待求餘額與方向 → 寫調整分錄 → 逐科編調整後試算表，最後確認借貸合計相等。</div>
  </div>
  <details id="howto"><summary>安裝到手機桌面、離線使用</summary><ol>
   <li><b>iPhone／iPad</b>：用 Safari 開啟本網頁，點下方「分享」，選「加入主畫面」。</li>
   <li><b>Android</b>：用 Chrome 開啟，點右上角「⋮」，選「安裝應用程式」或「加到主畫面」。</li>
   <li>安裝後只要開過一次，之後沒有網路也能練習。作答進度存在這台裝置上。</li></ol></details>
  <p class="foot">題目與詳解取自兩份 14901 橫式雙欄模擬卷；隨機題與快問快答由程式依相同題型產生。</p>
  </section>`;
}

/* ---------- 練習 ---------- */
let hintN=0,removedCur=false;
function drawPractice(){
  const set=PS(),qs=qsOf(set);hintN=0;removedCur=false;
  const seg=st.tab==="wb"?`<h2 class="vt">錯題本<small>${st.wb.length} 題</small></h2>`
    :`<div class="seg" role="tablist">${[["r2","第 2 回"],["r3","第 3 回"],["rnd","隨機練習"]].map(([k,n])=>`<button role="tab" aria-selected="${st.set===k}" data-set="${k}">${n}</button>`).join("")}</div>`;
  if(!qs.length){$("#q").innerHTML=`<div class="phead">${seg}</div><div class="empty"><h2>目前沒有錯題</h2><p>練習或模擬考批改後，沒有全對的題目會自動收進這裡；答到全對時自動移出。</p><button class="btn" data-tab="prac">去練習</button></div>`;return}
  let i=Math.min(st.idx[set]||0,qs.length-1);st.idx[set]=i;
  const q=qs[i],k=keyOf(set,i),done=qs.filter((_,j)=>st.res[keyOf(set,j)]==="ok").length;
  const chips=qs.map((x,j)=>{const s=st.res[keyOf(set,j)];return`<button class="chip ${s==="ok"?"done":s==="bad"?"part":""}" aria-current="${j===i}" data-q="${j}" title="${x.t}">${j+1}</button>`}).join("");
  const src=set==="wb"?(st.wb[i].k.startsWith("rnd")?"隨機題":st.wb[i].k.startsWith("r2")?"第 2 回":"第 3 回"):SETS[set].name;
  $("#q").innerHTML=`<div class="phead">${seg}<span class="score">全對 ${done}/${qs.length}</span>${set==="rnd"?`<button class="btn ghost sm" id="newset">換一組新題目</button>`:""}</div>
  <div class="chips">${chips}</div>
  <div class="qhead"><div><span class="tag">${src}・${q.tax?"401 填表":"試算表與期末調整"}</span><h2>第 ${i+1} 題　${q.t}</h2></div>
   <div class="arrows"><button class="btn ghost sm" id="prev" ${i?"":"disabled"} aria-label="上一題">‹</button><button class="btn ghost sm" id="next2" aria-label="下一題">›</button></div></div>
  ${qBody(q)}
  <div class="fb"><div class="res" id="res"></div><div class="hints" id="hints"></div><div class="sol" id="sol"><h3>詳解</h3>${solHtml(q)}</div></div>
  <div class="dock"><div class="dk">
   <button class="btn" id="chk">批改</button><button class="btn ghost" id="hint">提示</button><button class="btn ghost" id="show">詳解</button>
   <details class="more"><summary class="btn ghost">更多</summary><div class="menu">
    <button id="fill">填入答案</button><button id="clr">清空重做</button><button id="pr1">列印本題</button><button id="prall">列印${set==="wb"?"全部錯題":"整回"}空白卷</button>
    <label class="ck"><input type="checkbox" id="pans" ${st.pans?"checked":""}> 列印時附解答</label></div></details>
   <button class="btn ghost nx" id="next">下一題<span class="ar"> →</span></button></div></div>`;
  applyVals(st.draft[k]);sums();
}
function pCur(){const set=PS(),qs=qsOf(set),i=st.idx[set];return{set,qs,i,q:qs[i],k:keyOf(set,i),w:wOf(set,i)}}
function doGrade(){
  const{set,q,k,w,i}=pCur(),g=grade(q,collect());applyMarks(g.cells);
  const sc=score(q,g,w);st.res[k]=g.all?"ok":"bad";
  let note="";
  if(g.all){if(dropWrong(k)){note="，已從錯題本移出";if(set==="wb")removedCur=true}}else{addWrong(k,q,w);note="，已收進錯題本"}
  save();
  const r=$("#res");r.className="res show "+(g.all?"good":"meh");
  const pt=g.parts.map(p=>`${p.n} ${p.g}/${p.t}`).join("・");
  r.innerHTML=g.all?`<span class="stamp">全對</span><span>每一格都正確${note}。<small>${pt}</small></span>`:`<span class="stamp">${sc.pts}/${sc.max}</span><span>紅色格子還要再算一次${note}。<small>${pt}（依原卷配分估算）</small></span>`;
  if(!removedCur){const c=document.querySelector(`.chip[data-q="${i}"]`);if(c){c.classList.remove("done","part");c.classList.add(g.all?"done":"part")}}
  const s=$(".score");if(s)s.textContent=`全對 ${q&&pCur().qs.filter((_,j)=>st.res[keyOf(set,j)]==="ok").length}/${pCur().qs.length}`;
  drawNav();r.scrollIntoView({behavior:"smooth",block:"nearest"});
}
function doHint(){const{q}=pCur(),hs=hintsOf(q);if(hintN>=hs.length)return;hintN++;
  $("#hints").innerHTML=hs.slice(0,hintN).map((h,j)=>`<p class="${h.startsWith("[借]")?"je":""}"><b>提示 ${j+1}</b>${h}</p>`).join("");
  byId("hint").textContent=hintN>=hs.length?"提示已完":`提示 ${hintN}/${hs.length}`;$("#hints").lastElementChild.scrollIntoView({behavior:"smooth",block:"nearest"})}
function go(d){const{set,qs,i}=pCur();if(set==="wb"&&removedCur&&d>0)st.idx.wb=Math.min(i,Math.max(0,st.wb.length-1));else st.idx[set]=(i+d+qs.length)%qs.length;save();draw();scrollTo({top:0,behavior:"smooth"})}

/* ---------- 模擬考 ---------- */
function examQs(){const e=st.exam;return e.src==="r2"?R2:e.src==="r3"?R3:gen(e.seed)}
const examKey=i=>{const e=st.exam;return e.src==="rnd"?`rnd${e.seed}:${i}`:`${e.src}:${i}`};
const exW=()=>st.exam.src==="r2"?"2":"3";
const SRCN={r2:"第 2 回",r3:"第 3 回",rnd:"隨機新卷"};
function drawExam(){
  const e=st.exam;
  if(!e){const hist=(st.hist||[]).slice().reverse();
    $("#q").innerHTML=`<div class="exstart"><div class="card"><h2 class="vt">模擬考</h2><p>計時作答，考試中不能批改或看詳解，交卷後才顯示成績與每題失分。</p>
    <div class="opt"><span>試卷</span><label><input type="radio" name="src" value="r2" checked> 第 2 回（6 大題）</label><label><input type="radio" name="src" value="r3"> 第 3 回（10 大題）</label><label><input type="radio" name="src" value="rnd"> 隨機新卷（10 大題）</label></div>
    <div class="opt"><span>時間</span><label><input type="radio" name="min" value="60"> 60 分鐘</label><label><input type="radio" name="min" value="90" checked> 90 分鐘</label><label><input type="radio" name="min" value="120"> 120 分鐘</label><label><input type="radio" name="min" value="0"> 不計時</label></div>
    <button class="btn" id="exgo">開始考試</button>
    <p class="note">配分：第 2 回每題試算表 16 分（反推 4、分錄 6、試算表 6），401 20 分；第 3 回與隨機卷每題 10 分（反推 2、分錄 4、試算表 4；401 銷項 3、進項 3、稅額 4）。各部分依答對比例給分。</p></div>
    <div class="card"><h2>考試紀錄</h2>${hist.length?`<table class="rep"><thead><tr><th>日期</th><th>試卷</th><th>分數</th></tr></thead><tbody>${hist.slice(0,10).map(h=>`<tr><td>${h.d}</td><td>${SRCN[h.src]}</td><td class="${h.score>=60?"g":"b"}">${h.score}</td></tr>`).join("")}</tbody></table>`:`<p class="note">還沒有紀錄。交卷後會在這裡列出最近 10 次成績。</p>`}</div></div>`;return}
  const qs=examQs();if(e.done)return drawReport();
  const i=e.i,q=qs[i],w=W[exW()];
  const chips=qs.map((x,j)=>{const has=e.ans[j]&&Object.keys(e.ans[j]).length;return`<button class="chip ${has?"filled":""}" aria-current="${j===i}" data-eq="${j}">${j+1}</button>`}).join("");
  $("#q").innerHTML=`<div class="exbar"><span class="clock" id="clock"></span><span class="exn">${SRCN[e.src]}</span><span class="exsub" id="exsub"><button class="btn sm" id="exsubmit">交卷</button></span></div>
  <div class="chips">${chips}</div>
  <div class="qhead"><div><span class="tag">${q.tax?"401 填表":"試算表與期末調整"}・${(q.tax?w.tax:w.tb).reduce((a,b)=>a+b)} 分</span><h2>第 ${i+1} 大題　${q.t}</h2></div></div>
  ${qBody(q)}
  <div class="dock"><div class="dk ex"><button class="btn ghost" id="exprev" ${i?"":"disabled"}>← 上一題</button><button class="btn" id="exnext" ${i<qs.length-1?"":"disabled"}>下一題 →</button><button class="btn warn nx" id="exquit">放棄考試</button></div></div>`;
  applyVals(e.ans[i]);sums();tick();if(e.mins)timer=setInterval(tick,1000);
}
function tick(){const e=st.exam,c=byId("clock");if(!e||e.done||!c)return;
  if(!e.mins){c.textContent="不計時";return}
  const left=Math.round((e.start+e.mins*60000-Date.now())/1000);
  if(left<=0){clearInterval(timer);submitExam();return}
  c.textContent=`剩 ${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}`;c.classList.toggle("late",left<300)}
function submitExam(){const e=st.exam,qs=examQs();
  e.result=qs.map((q,i)=>{const g=grade(q,e.ans[i]||{}),s=score(q,g,exW());if(!g.all)addWrong(examKey(i),q,exW());else dropWrong(examKey(i));st.res[examKey(i)]=g.all?"ok":"bad";return{pts:s.pts,max:s.max,each:s.each,all:g.all}});
  e.done=true;e.review=null;e.end=Date.now();
  const dt=new Date();st.hist=(st.hist||[]).concat({d:`${dt.getMonth()+1}/${dt.getDate()}`,src:e.src,score:e.result.reduce((a,r)=>a+r.pts,0)}).slice(-30);
  save();draw()}
function drawReport(){const e=st.exam,qs=examQs();
  if(e.review!=null){const i=e.review,q=qs[i],g=grade(q,e.ans[i]||{});
    $("#q").innerHTML=`<div class="phead"><button class="btn ghost sm" id="exback">← 回成績單</button><span class="score">得分 ${e.result[i].pts}/${e.result[i].max}</span></div>
    <div class="qhead"><div><span class="tag">檢討</span><h2>第 ${i+1} 大題　${q.t}</h2></div></div>${qBody(q)}
    <div class="fb"><div class="res show ${g.all?"good":"meh"}"><span>${g.parts.map(p=>`${p.n} ${p.g}/${p.t}`).join("・")}。<small>綠色是答對，紅色是答錯。</small></span></div><div class="sol show"><h3>詳解</h3>${solHtml(q)}</div></div>`;
    applyVals(e.ans[i]||{});applyMarks(g.cells);sums();inputs().forEach(el=>el.disabled=true);return}
  const tot=e.result.reduce((a,r)=>a+r.pts,0),used=e.end&&e.start?Math.round((e.end-e.start)/60000):0;
  $("#q").innerHTML=`<div class="report"><div class="big"><span class="stamp ${tot>=60?"pass":"fail"}">${tot}</span><div><h2>${tot>=60?"及格":"未達 60 分"}</h2><p>${SRCN[e.src]}・總分 ${tot} / 100・用時 ${used} 分鐘<br>沒全對的題目已收進錯題本。</p></div></div>
  <div class="scroll"><table class="rep"><thead><tr><th>大題</th><th>得分</th><th>各部分</th><th></th></tr></thead><tbody>
  ${qs.map((q,i)=>{const r=e.result[i];return`<tr><td>${i+1}. ${q.t}</td><td class="${r.all?"g":"b"}">${r.pts} / ${r.max}</td><td>${r.each.join("・")}</td><td><button class="btn ghost sm" data-rev="${i}">檢討</button></td></tr>`}).join("")}
  </tbody></table></div>
  <p class="note">各部分順序：試算表題為 反推・分錄・試算表；401 題為 銷項・進項・稅額計算。分數依答對比例估算，正式評分以考場標準為準。</p>
  <div class="acts"><button class="btn" id="exagain">再考一次</button><button class="btn ghost" data-tab="wb">去錯題本練習</button></div></div>`}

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

/* ---------- 事件 ---------- */
document.addEventListener("click",ev=>{
  const b=ev.target.closest("button");if(!b)return;
  if(b.dataset.tab){st.tab=b.dataset.tab;save();draw();scrollTo(0,0);return}
  if(b.dataset.go){st.tab="prac";st.set=b.dataset.go;save();draw();scrollTo(0,0);return}
  if(b.dataset.set){st.set=b.dataset.set;save();draw();return}
  if(b.dataset.q!=null){st.idx[PS()]=+b.dataset.q;save();draw();return}
  if(b.dataset.eq!=null){st.exam.i=+b.dataset.eq;save();draw();return}
  if(b.dataset.rev!=null){st.exam.review=+b.dataset.rev;save();draw();scrollTo(0,0);return}
  if(b.dataset.opt!=null){const z=st.quiz,q=genQuiz(z.seed)[z.i];z.picked=+b.dataset.opt;if(z.picked===q.a)z.right++;save();draw();return}
  const close=()=>{const m=document.querySelector("details.more");if(m)m.open=false};
  switch(b.id){
    case"chk":return doGrade();
    case"hint":return doHint();
    case"show":{const s=$("#sol");s.classList.toggle("show");if(s.classList.contains("show"))s.scrollIntoView({behavior:"smooth",block:"nearest"});return}
    case"fill":{close();applyVals(answerVals(pCur().q));inputs().forEach(el=>el.classList.remove("ok","bad"));st.draft[pCur().k]=collect();save();sums();$("#sol").classList.add("show");return}
    case"clr":{close();const{k}=pCur();inputs().forEach(el=>{el.value="";el.classList.remove("ok","bad")});delete st.res[k];delete st.draft[k];save();sums();$("#res").className="res";$("#sol").classList.remove("show");$("#hints").innerHTML="";hintN=0;byId("hint").textContent="提示";return}
    case"next":case"next2":return go(1);
    case"prev":return go(-1);
    case"newset":{st.seed=1+Math.floor(Math.random()*1e9);st.idx.rnd=0;save();draw();return}
    case"pr1":{const{q,i,set}=pCur();return doPrint([q],`人工記帳丙級・${SETS[set].name}`,i+1)}
    case"prall":{const{qs,set}=pCur();return doPrint(qs,`人工記帳丙級・${SETS[set].name}`,1)}
    case"exgo":{const src=$('input[name="src"]:checked').value,mins=+$('input[name="min"]:checked').value;st.exam={src,seed:1+Math.floor(Math.random()*1e9),mins,start:Date.now(),i:0,ans:{},done:false};save();draw();return}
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
  }
});
document.addEventListener("input",ev=>{const el=ev.target;if(el.id==="pans"){st.pans=el.checked;save();return}
  if(!el.closest(".grid"))return;el.classList.remove("ok","bad");sums();
  if(st.tab==="exam"&&st.exam&&!st.exam.done){st.exam.ans[st.exam.i]=collect();save();
    const c=document.querySelector(`.chip[data-eq="${st.exam.i}"]`);if(c)c.classList.toggle("filled",Object.keys(st.exam.ans[st.exam.i]).length>0)}
  else if(st.tab==="prac"||st.tab==="wb"){st.draft[pCur().k]=collect();save()}});
document.addEventListener("change",ev=>ev.target.dispatchEvent(new Event("input",{bubbles:true})),true);
document.addEventListener("blur",ev=>{const el=ev.target;if(el.classList&&el.classList.contains("amt")){const v=num(el.value);if(v!=null&&!isNaN(v))el.value=f(v)}},true);
document.addEventListener("click",ev=>{const m=document.querySelector("details.more[open]");if(m&&!m.contains(ev.target))m.open=false});

/* ---------- 安裝到手機 ---------- */
let deferred=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;byId("inst").hidden=false});
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)&&!window.navigator.standalone;
if(isIOS&&window.self===window.top)byId("inst").hidden=false;
function doInstall(){if(deferred){deferred.prompt();deferred=null;byId("inst").hidden=true;return}st.tab="home";save();draw();const d=byId("howto");d.open=true;d.scrollIntoView({behavior:"smooth"})}
if("serviceWorker" in navigator&&location.protocol==="https:"&&window.self===window.top){navigator.serviceWorker.register("sw.js").catch(()=>{})}

if(["r2","r3","rnd"].includes(st.tab)){st.set=st.tab;st.tab="prac"}
if(!["r2","r3","rnd"].includes(st.set))st.set="r2";
if(!NAV.some(t=>t[0]===st.tab))st.tab="home";
draw();
}
