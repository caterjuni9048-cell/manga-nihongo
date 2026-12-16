{
const APP_VER='/*VER*/',APP_DATE='/*DATE*/';
const UPD={msg:'',ready:null};
// ===== 기본 도구 =====
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ruby=m=>esc(m).replace(/\{([^|}]+)\|([^}]+)\}/g,'<ruby>$1<rt>$2</rt></ruby>');
const plain=m=>m.replace(/\{([^|}]+)\|([^}]+)\}/g,'$1');
const yomi=m=>m.replace(/\{([^|}]+)\|([^}]+)\}/g,'$2');
const pad=n=>String(n).padStart(2,'0');
const dstr=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>dstr(new Date());
const addDays=(s,n)=>{const [y,m,d]=s.split('-').map(Number);return dstr(new Date(y,m-1,d+n))};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a,n)=>shuffle(a).slice(0,n);
const KATA=c=>String.fromCharCode(c.charCodeAt(0)+0x60);
const ALLK=[...HIRA.filter(Boolean),...DAKU];
const ICON={
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M3 11 12 3l9 8v10h-6v-6H9v6H3z"/></svg>',
  learn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M4 4h7v16H4zM13 4h7v16h-7z"/><path d="M6.5 8h2M15.5 8h2"/></svg>',
  manga:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 12h9M12 3v18"/></svg>',
  words:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M5 3h12l2 2v16H5z"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
  stats:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 20V12M12 20V5M19 20v-9"/></svg>',
  spk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
  del:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg>'
};
const TABS=[['home','홈'],['learn','배우기'],['manga','만화'],['words','단어장'],['stats','기록']];

// ===== 저장 (이 기기 + 계정 동기화) =====
const KEY='mangaNihongo.v1';
const blank=()=>({v:1,updated:0,log:{},kana:{},deck:{},eps:{},set:{furi:true,ko:false,goal:20,remind:'20:00',rate:0.9}});
let S=blank();
try{const raw=localStorage.getItem(KEY);if(raw){const o=JSON.parse(raw);S=Object.assign(blank(),o);S.set=Object.assign(blank().set,o.set||{})}}catch(e){}
let syncRef=null,syncState='이 기기에만 저장 (다른 기기로는 백업 복사로 옮기기)',pushTimer=null,pushing=false;
function save(){
  S.updated=Date.now();
  try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
  if(syncRef){clearTimeout(pushTimer);pushTimer=setTimeout(push,2500)}
}
async function push(){
  if(!syncRef||pushing)return;pushing=true;
  try{await syncRef.set({json:JSON.stringify(S),updated:S.updated});syncState='켜짐 (휴대폰·태블릿 자동 맞춤)'}catch(e){syncState='저장 실패: 이 기기에만 저장됨'}
  pushing=false;
}
async function startSync(){
  try{
    if(!window.claude||!claude.use)return;
    const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);
    if(!db||!user)return;
    const id=await user.id();if(!id)return;
    const ref=db.doc('data/users/'+id+'/state');
    const snap=await ref.get();
    if(snap.exists){
      const r=snap.data();
      if(r&&r.updated>S.updated&&r.json){
        const o=JSON.parse(r.json);S=Object.assign(blank(),o);S.set=Object.assign(blank().set,o.set||{});
        try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
        syncRef=ref;syncState='켜짐 (휴대폰·태블릿 자동 맞춤)';render();toast('다른 기기의 기록을 불러왔어요');return;
      }
      syncRef=ref;syncState='켜짐 (휴대폰·태블릿 자동 맞춤)';
      if(S.updated>(r&&r.updated||0))push();
    }else if(!(snap.metadata&&snap.metadata.fromCache)){
      syncRef=ref;syncState='켜짐 (휴대폰·태블릿 자동 맞춤)';push();
    }
  }catch(e){syncState='연결 안 됨 (이 기기에만 저장)'}
}

// ===== 학습 기록 =====
function day(d=today()){return S.log[d]||(S.log[d]={xp:0,kana:0,words:0,lines:0,eps:0,sec:0})}
function addXP(n,kind){const d=day();d.xp+=n;if(kind)d[kind]=(d[kind]||0)+1;const before=d.xp-n;if(before<S.set.goal&&d.xp>=S.set.goal)toast('오늘 목표 달성!');save();hdr()}
function streak(){let n=0,d=today();if(!(S.log[d]&&S.log[d].xp>0))d=addDays(d,-1);while(S.log[d]&&S.log[d].xp>0){n++;d=addDays(d,-1)}return n}
function hdr(){$('#hdrStreak').textContent=streak()+'일 연속'}
setInterval(()=>{if(document.visibilityState==='visible'){day().sec+=20;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}},20000);

// ===== 실력 계산 =====
const kanaOK=c=>{const r=S.kana[c];return r&&r[0]-r[1]>=3};
function kanaPct(kata){const list=HIRA.filter(Boolean).map(x=>kata?KATA(x[0]):x[0]);return Math.round(list.filter(kanaOK).length/list.length*100)}
const INTV=[0,1,3,7,14,30,60];
const dueList=()=>Object.keys(S.deck).filter(id=>W[id]&&S.deck[id].due<=today());
const known=()=>Object.keys(S.deck).filter(id=>S.deck[id].b>=2).length;
function addWord(id){if(!S.deck[id]){S.deck[id]={b:0,due:today(),r:0,w:0,add:today()};day().words++;save();return true}return false}
function grade(id,g){const c=S.deck[id];if(!c)return;if(g===0){c.b=0;c.due=today();c.w++}else if(g===1){c.due=addDays(today(),1)}else{c.b=Math.min(c.b+1,INTV.length-1);c.due=addDays(today(),INTV[c.b]);c.r++}save()}
function epWords(ep){const s=new Set();ep.panels.forEach(p=>p.b.forEach(l=>l.w.forEach(w=>s.add(w))));return[...s]}
function epNew(ep){return epWords(ep).filter(w=>W[w][3]!=='조사'&&!(S.deck[w]&&S.deck[w].b>=2))}
function nextStep(){
  const due=dueList().length;
  const steps=[];
  if(due)steps.push({t:`단어 복습 ${due}개`,d:'잊기 전에 다시 보면 오래 기억돼요.',a:'goReview'});
  const hp=kanaPct(false),kp=kanaPct(true);
  if(hp<70)steps.push({t:'히라가나 연습',d:`익힌 글자 ${hp}%. 70%가 넘으면 만화가 훨씬 쉬워요.`,a:'goKanaQuiz',k:'h'});
  const nx=EPS.find(e=>!(S.eps[e.id]&&S.eps[e.id].done));
  if(nx&&(hp>=40||nx.lv===1))steps.push({t:`만화: ${plain(nx.title)}`,d:`Lv${nx.lv} · ${nx.ko} · 새 단어 ${epNew(nx).length}개`,a:'openEp',id:nx.id});
  if(hp>=70&&kp<70)steps.push({t:'가타카나 연습',d:`익힌 글자 ${kp}%. 외래어와 이름에 쓰여요.`,a:'goKanaQuiz',k:'k'});
  if(!nx)steps.push({t:'바깥 만화 읽기',d:'오리지널 만화를 다 읽었어요. 진짜 만화로 넘어가 볼까요?',a:'goMore'});
  if(!steps.length)steps.push({t:'기초 단어 보기',d:'주제별 단어를 단어장에 넣어 보세요.',a:'goWords'});
  return steps;
}

// ===== 음성 =====
let voices=[],warned=0;
function loadVoices(){try{voices=speechSynthesis.getVoices().filter(v=>/^ja/i.test(v.lang))}catch(e){}}
try{loadVoices();speechSynthesis.onvoiceschanged=loadVoices}catch(e){}
const PITCH={pepper:1.25,saffron:1.1,shop:.75,narr:1,sfx:1.1,pon:1.6,ken:.85,granny:1.1,staff:.8,clerk:1.1,mina:1.2};
function speak(t,who,slow,onend){
  try{
    if(!('speechSynthesis' in window)){toast('이 화면에서는 음성을 쓸 수 없어요');onend&&onend();return}
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';if(voices[0])u.voice=voices[0];
    u.rate=(slow?.6:1)*S.set.rate;u.pitch=PITCH[who]||1;
    if(onend){u.onend=onend;u.onerror=onend}
    speechSynthesis.speak(u);
    if(!voices.length&&!warned)setTimeout(()=>{loadVoices();if(!voices.length&&!warned){warned=1;toast('일본어 음성이 안 들리면 기기 설정에서 일본어 음성을 받아 주세요')}},400);
  }catch(e){onend&&onend()}
}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2400)}

// ===== 설치 =====
const INSTALL_URL='https://caterjuni9048-cell.github.io/manga-nihongo/';
const inFrame=(()=>{try{return window.top!==window}catch(e){return true}})();
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let installEvt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;if(tab==='home'||tab==='stats')render()});
addEventListener('appinstalled',()=>{installEvt=null;toast('설치됐어요. 홈 화면의 아이콘으로 여세요');render()});
function installCard(full){
  if(standalone())return full?'<div class="card"><b>설치된 앱으로 쓰는 중</b><p class="mut">인터넷이 없어도 열려요. 기록은 이 기기에 저장돼요.</p></div>':'';
  if(inFrame)return `<div class="card"><b>휴대폰에 앱으로 설치하기</b><p class="mut">이 화면에서는 설치가 안 돼요. 휴대폰 브라우저(안드로이드는 Chrome, 아이폰은 Safari)로 아래 주소를 열어 설치하세요.</p><p class="jp" style="word-break:break-all"><a href="${INSTALL_URL}" target="_blank" rel="noopener">${INSTALL_URL}</a></p></div>`;
  if(installEvt)return `<div class="card hero"><b>홈 화면에 앱 설치</b><p class="mut">아이콘을 누르면 바로 열리고, 인터넷 없이도 공부할 수 있어요.</p><button class="btn" data-a="install">설치하기</button></div>`;
  if(isIOS)return `<div class="card hero"><b>아이폰·아이패드에 설치</b><p>Safari 아래쪽(아이패드는 위쪽) <b>공유 버튼</b>(네모에 위 화살표) → <b>홈 화면에 추가</b> → <b>추가</b>를 누르세요.</p></div>`;
  return full?'<div class="card"><b>앱 설치</b><p class="mut">Chrome 메뉴(점 3개) → <b>홈 화면에 추가</b> 또는 <b>앱 설치</b>를 누르세요.</p></div>':'';
}

// ===== 화면 =====
let tab='home',sub=null; // sub: {v:'kana'|'kq'|'cat'|'quiz'|'reader'|'review', ...}
function setTab(t){tab=t;sub=null;if(location.hash!=='#'+t)history.replaceState(null,'','#'+t);render();scrollTo(0,0)}
function go(s){try{A.closeSheet()}catch(e){}sub=s;render();scrollTo(0,0)}
function back(){sub=null;render();scrollTo(0,0)}
function nav(){$('#tabs').innerHTML=TABS.map(([k,n])=>`<a href="#${k}" data-a="tab" data-t="${k}" ${k===tab?'aria-current="page"':''}>${ICON[k]}${n}</a>`).join('')}
function layoutBubbles(){
  document.querySelectorAll('.panel').forEach(pn=>{
    const bs=[...pn.querySelectorAll('.bub')];bs.forEach(b=>b.style.marginTop='');
    const P=pn.getBoundingClientRect();
    for(let i=1;i<bs.length;i++){
      const c=bs[i].getBoundingClientRect();
      for(let j=0;j<i;j++){const a=bs[j].getBoundingClientRect();
        const ix=Math.min(a.right,c.right)-Math.max(a.left,c.left),iy=Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top);
        if(ix>0&&iy>-4){bs[i].style.marginTop=(a.bottom-c.top+8)+'px'}}
    }
  });
}
addEventListener('resize',()=>{clearTimeout(window.__lb);window.__lb=setTimeout(layoutBubbles,150)});
try{document.fonts&&document.fonts.ready.then(layoutBubbles)}catch(e){}
function render(){
  const ub=UPD.ready?`<div class="banner" style="margin:0"><span style="flex:1">새 버전 ${esc(UPD.ready.ver)}이 있어요. 기록은 그대로 남아요.</span><button class="btn sm" data-a="doUpdate">지금 업데이트</button></div>`:'';
  document.body.classList.toggle('nofuri',!S.set.furi);
  nav();hdr();
  const m=$('#main');
  m.innerHTML=ub+(sub?SUB[sub.v](sub):VIEW[tab]());
  if(sub&&sub.after)sub.after();
  if(sub&&sub.v==='reader')layoutBubbles();
}
const backBtn=(t='뒤로')=>`<button class="btn sec sm" data-a="back">← ${t}</button>`;
const spkBtn=(t,who='',slow='')=>`<button class="ib" data-a="say" data-t="${esc(t)}" data-who="${who}" data-slow="${slow}" aria-label="듣기">${ICON.spk}</button>`;
function wordRow(id,opt={}){
  const w=W[id];const inDeck=!!S.deck[id];
  return `<li><div class="w"><div class="jp">${ruby(w[0])}</div><div class="ko">${esc(w[1])} · ${esc(w[2])}</div></div>${spkBtn(w[1])}${opt.del?`<button class="ib" data-a="delWord" data-id="${id}" aria-label="삭제">${ICON.del}</button>`:`<button class="ib ${inDeck?'on':''}" data-a="addWord" data-id="${id}" aria-label="${inDeck?'단어장에 있음':'단어장에 넣기'}">${inDeck?ICON.check:ICON.plus}</button>`}</li>`;
}

function epCard(e){const st=S.eps[e.id]||{};return `<button class="card ep" data-a="openEp" data-id="${e.id}"><div class="th">${e.kind==='pc'?`<img src="${e.panels[1].img}" alt="" loading="lazy">`:drawPanel(e.panels[0])}</div><div class="tx"><span class="lv">Lv${e.lv}</span>${st.done?`<span class="done">다 읽음${st.best!=null?' · 퀴즈 '+st.best+'점':''}</span>`:''}<b class="jp">${ruby(e.title)}</b><span class="mut">${esc(e.ko)} · 새 단어 ${epNew(e).length}개</span></div></button>`}
const VIEW={
home(){
  const d=day(),g=S.set.goal,pct=Math.min(100,Math.round(d.xp/g*100));
  const steps=nextStep();const s0=steps[0];
  const due=dueList().length;
  let ban='';
  const [hh,mm]=S.set.remind.split(':').map(Number);const now=new Date();
  if(d.xp<g&&(now.getHours()>hh||(now.getHours()===hh&&now.getMinutes()>=mm)))ban=`<div class="banner"><span style="flex:1">복습 시간이에요. 오늘 목표까지 ${g-d.xp}점 남았어요.</span></div>`;
  return `${ban}${installEvt||(isIOS&&!standalone()&&!inFrame)?installCard(false):''}<div class="card hero"><p class="mut" style="margin:0">오늘 할 것</p><h2 style="margin:4px 0">${esc(s0.t)}</h2><p>${esc(s0.d)}</p><div class="row" style="margin-top:10px"><button class="btn" data-a="${s0.a}" data-id="${s0.id||''}" data-k="${s0.k||''}">시작하기</button></div></div>
  <div class="card"><div class="row" style="justify-content:space-between"><b>오늘 목표 ${d.xp} / ${g}점</b><span class="mut">${Math.round(d.sec/60)}분 공부</span></div><div class="bar" style="margin-top:8px"><i style="width:${pct}%"></i></div></div>
  <div class="grid2"><div class="card stat"><b>${streak()}일</b><span>연속 학습</span></div><div class="card stat"><b>${due}개</b><span>오늘 복습할 단어</span></div><div class="card stat"><b>${kanaPct(false)}%</b><span>히라가나 익힘</span></div><div class="card stat"><b>${known()}개</b><span>아는 단어</span></div></div>
  ${steps.length>1?`<h3>그다음 추천</h3>${steps.slice(1).map(s=>`<button class="card" style="display:block;width:100%;text-align:left" data-a="${s.a}" data-id="${s.id||''}" data-k="${s.k||''}"><b>${esc(s.t)}</b><p class="mut">${esc(s.d)}</p></button>`).join('')}`:''}`;
},
learn(){
  return `<h2>배우기</h2><p class="mut">순서: 히라가나 → 가타카나 → 기초 단어 → 만화</p>
  <button class="card" style="display:block;width:100%;text-align:left" data-a="goKana" data-k="h"><b style="font-size:20px">1. 히라가나 <span class="kana">あいう</span></b><div class="bar" style="margin:8px 0"><i style="width:${kanaPct(false)}%"></i></div><span class="mut">익힘 ${kanaPct(false)}% · 글자를 누르면 소리가 나요</span></button>
  <button class="card" style="display:block;width:100%;text-align:left" data-a="goKana" data-k="k"><b style="font-size:20px">2. 가타카나 <span class="kana">アイウ</span></b><div class="bar" style="margin:8px 0"><i style="width:${kanaPct(true)}%"></i></div><span class="mut">익힘 ${kanaPct(true)}% · 외래어·이름에 써요</span></button>
  <button class="card" style="display:block;width:100%;text-align:left" data-a="goKana" data-k="d"><b style="font-size:20px">3. 탁음·반탁음 <span class="kana">がぱ</span></b><p class="mut">점(゛)과 동그라미(゜)가 붙은 글자</p></button>
  <h3>4. 기초 단어</h3><div class="grid2">${CATS.map(c=>{const ids=Object.keys(W).filter(k=>W[k][3]===c);const n=ids.filter(k=>S.deck[k]).length;return `<button class="card" style="margin:0;text-align:left" data-a="goCat" data-c="${c}"><b>${c}</b><div class="mut">${n} / ${ids.length} 저장</div></button>`}).join('')}</div>`;
},
manga(){
  return `<h2>만화</h2><p class="mut">말풍선을 누르면 읽는 법·뜻·발음이 나와요. 이 앱을 위해 새로 만든 4컷 만화예요.</p>
  ${EPS.filter(e=>e.kind!=='pc').map(epCard).join('')}
  <h3>진짜 만화: Pepper&amp;Carrot 일본어판</h3><p class="mut">프랑스 작가 David Revoy의 만화를 일본어로 옮긴 판이에요. 말풍선을 누르면 풀이가 나와요.</p>
  ${EPS.filter(e=>e.kind==='pc').map(epCard).join('')}
  <h3>다음 단계: 바깥 만화</h3>${MORE.map(x=>`<div class="card"><b>${esc(x.t)}</b><p class="mut">${esc(x.d)}</p>${x.u?`<a href="${x.u}" target="_blank" rel="noopener">읽으러 가기</a>`:''}</div>`).join('')}`;
},
words(){
  const ids=Object.keys(S.deck).filter(id=>W[id]).sort((a,b)=>S.deck[b].add.localeCompare(S.deck[a].add));
  const due=dueList().length;
  return `<h2>단어장</h2><div class="row"><button class="btn" data-a="goReview" ${due?'':'disabled style="opacity:.5"'}>복습 ${due}개</button><button class="btn blue" data-a="deckQuiz" ${ids.length>=4?'':'disabled style="opacity:.5"'}>퀴즈</button><button class="btn sec" data-a="deckListen" ${ids.length>=4?'':'disabled style="opacity:.5"'}>듣기 퀴즈</button></div>
  <p class="mut" style="margin-top:10px">저장 ${ids.length}개 · 아는 단어 ${known()}개 (복습에서 두 번 이상 맞힌 단어)</p>
  ${ids.length?`<input type="text" id="wsearch" placeholder="찾기 (일본어·한국어)" aria-label="단어 찾기"><ul class="wl" id="wlist">${ids.map(id=>wordRow(id,{del:1})).join('')}</ul>`:`<div class="card"><p>아직 저장한 단어가 없어요. 만화 말풍선이나 기초 단어에서 + 를 눌러 넣어 보세요.</p></div>`}`;
},
stats(){
  const t=today();let tot=0,days=0,sec=0;Object.values(S.log).forEach(d=>{tot+=d.xp;sec+=d.sec||0;if(d.xp>0)days++});
  const w7=[...Array(7)].map((_,i)=>addDays(t,i-6));const mx=Math.max(S.set.goal,...w7.map(d=>(S.log[d]||{}).xp||0));
  const start=addDays(t,-27-((new Date().getDay()+6)%7));
  const cells=[];for(let d=start;d<=t;d=addDays(d,1))cells.push(d);
  const epsDone=EPS.filter(e=>S.eps[e.id]&&S.eps[e.id].done).length;
  return `<h2>기록</h2>
  <div class="grid2"><div class="card stat"><b>${streak()}일</b><span>연속 학습</span></div><div class="card stat"><b>${days}일</b><span>공부한 날</span></div><div class="card stat"><b>${tot}점</b><span>모은 점수</span></div><div class="card stat"><b>${Math.round(sec/60)}분</b><span>공부한 시간</span></div></div>
  <h3>최근 7일 점수</h3><div class="card"><div class="bars">${w7.map(d=>{const v=(S.log[d]||{}).xp||0;return `<div><span>${v}</span><i style="height:${Math.round(v/mx*85)}%"></i><span>${Number(d.slice(8))}일</span></div>`}).join('')}</div></div>
  <h3>달력</h3><div class="card"><div class="cal">${['월','화','수','목','금','토','일'].map(x=>`<div style="background:none">${x}</div>`).join('')}${cells.map(d=>{const v=(S.log[d]||{}).xp||0;const l=v<=0?'':v<S.set.goal/2?'l1':v<S.set.goal?'l2':'l3';return `<div class="${l} ${d===t?'td':''}">${Number(d.slice(8))}</div>`}).join('')}</div><p class="mut">진한 빨강: 목표 달성한 날</p></div>
  <h3>실력</h3><div class="card"><p>히라가나 ${kanaPct(false)}% · 가타카나 ${kanaPct(true)}%</p><p>아는 단어 ${known()}개 / 저장 ${Object.keys(S.deck).length}개</p><p>만화 ${epsDone} / ${EPS.length}편 읽음</p></div>
  <h3>앱 설치</h3>${installCard(true)}
  <h3>설정</h3><div class="card">
   <label class="row" style="justify-content:space-between;min-height:44px"><span>하루 목표 점수</span><select id="sGoal" style="width:auto">${[10,20,30,50].map(v=>`<option ${v===S.set.goal?'selected':''}>${v}</option>`).join('')}</select></label>
   <label class="row" style="justify-content:space-between;min-height:44px"><span>복습 알림 시각</span><input type="time" id="sRemind" value="${S.set.remind}" style="width:auto"></label>
   <label class="row" style="justify-content:space-between;min-height:44px"><span>말하기 속도</span><select id="sRate" style="width:auto">${[[.7,'느리게'],[.9,'보통'],[1.1,'빠르게']].map(([v,n])=>`<option value="${v}" ${v===S.set.rate?'selected':''}>${n}</option>`).join('')}</select></label>
   <div class="row" style="margin-top:8px"><button class="btn sec sm" data-a="testVoice">음성 시험</button><button class="btn sec sm" data-a="askNotify">휴대폰 알림 켜기</button></div>
   <p class="mut" id="voiceInfo">일본어 음성: ${voices.length?esc(voices[0].name):'확인 중 (음성 시험을 눌러 보세요)'}</p>
   <p class="mut">기기 간 동기화: ${esc(syncState)}</p>
  </div>
  <h3>백업</h3><div class="card"><p class="mut">기록을 글자로 복사해 두었다가 붙여 넣어 되살릴 수 있어요.</p><div class="row"><button class="btn sec sm" data-a="copyBackup">백업 복사</button><button class="btn sec sm" data-a="showRestore">되살리기</button></div><div id="restoreBox"></div></div>
  <h3>버전</h3><div class="card"><p><b>만화로 일본어 ${APP_VER}</b> · ${APP_DATE}</p><p class="mut">새 버전은 앱을 열 때 자동으로 받아요. 공부 중이면 위에 '지금 업데이트' 버튼이 떠요.</p>${canUpd()?'<button class="btn sec sm" data-a="checkUpd">업데이트 확인</button>':''}${UPD.msg?`<p class="mut">${esc(UPD.msg)}</p>`:''}</div>
  <h3>정보·출처</h3><div class="card mut"><p>만화·그림·대본·한국어 뜻은 이 앱을 위해 새로 만든 것입니다.</p><p>발음은 기기에 들어 있는 음성(Web Speech API)을 씁니다.</p><p>Pepper&amp;Carrot 일본어판 1~3화: David Revoy 작, CC BY 4.0, 일본어 번역 Pepper&amp;Carrot 번역 참여자(3화 guruguru). 이 앱에서 크기를 줄이고 풀이를 더함.</p><p>추천 만화: Pepper&amp;Carrot (David Revoy, CC BY 4.0), ブラックジャックによろしく (佐藤秀峰, 2차 이용 자유).</p></div>`;
}
};

// ===== 하위 화면 =====
function pcReader(e,read){
  const html=e.panels.map((p,pi)=>`<div class="pcpage" style="aspect-ratio:${p.ar}"><img src="${p.img}" alt="" ${pi>1?'loading="lazy"':''}>${p.b.map((l,bi)=>`<button class="hot ${read.has(pi+'.'+bi)?'read':''}" style="left:${l.x}%;top:${l.y}%;width:${l.bw}%;height:${l.bh}%" data-a="line" data-p="${pi}" data-b="${bi}" id="b${pi}_${bi}" aria-label="${esc(plain(l.t))}"></button>`).join('')}</div>${p.b.length?`<ul class="kocap">${p.b.map(l=>`<li>${esc(l.ko)}</li>`).join('')}</ul>`:''}`).join('');
  const total=e.panels.reduce((a,p)=>a+p.b.length,0);
  return `<div class="reader-top"><div class="row" style="justify-content:space-between">${backBtn('목록')}<div class="chips"><button class="chip" aria-pressed="${S.set.hot!==false}" data-a="tHot">말풍선 표시</button><button class="chip" aria-pressed="${S.set.ko}" data-a="tKo">한국어</button><button class="chip" data-a="playAll">전체 듣기</button></div></div></div>
  <h2 class="jp">${ruby(e.title)} <span class="mut" style="font-size:16px">${esc(e.ko)}</span></h2>
  <p class="mut">점선 칸(말풍선·소리 글자)을 누르면 읽는 법·뜻·발음이 나와요. 다 본 칸은 초록색이 돼요.</p>
  <div class="${S.set.ko?'showko':''} ${S.set.hot!==false?'showhot':''}">${html}</div>
  <p class="mut" id="readCnt">읽은 말풍선 ${read.size} / ${total}</p>
  <div class="row"><button class="btn" data-a="epQuiz" data-id="${e.id}">다 읽었어요 → 확인 퀴즈</button><button class="btn sec" data-a="epAddAll" data-id="${e.id}">새 단어 모두 저장</button></div>
  <p class="credit">그림·일본어 대사: <a href="https://www.peppercarrot.com" target="_blank" rel="noopener">Pepper&amp;Carrot</a> by David Revoy, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. 일본어 번역: Pepper&amp;Carrot 번역 참여자${e.id==='pc3'?' (guruguru)':''}, 2017년 공식 번역 저장소판. 이 앱에서 그림 크기를 줄이고 누르는 칸과 풀이를 더했어요.</p>`;
}
const SUB={
kana(s){
  const src=s.k==='d'?DAKU:HIRA;const conv=x=>s.k==='k'?KATA(x):x;
  const title=s.k==='h'?'히라가나':s.k==='k'?'가타카나':'탁음·반탁음';
  const showBoth=s.k==='d';
  return `<div class="row" style="justify-content:space-between">${backBtn()}<button class="btn sm" data-a="goKanaQuiz" data-k="${s.k}">퀴즈 10문제</button></div><h2>${title}</h2><p class="mut">글자를 누르면 소리가 나요. 빨간 점은 익힌 글자.</p>
  <div class="kgrid">${src.map(x=>x?`<button class="k ${kanaOK(conv(x[0]))?'m':''}" data-a="say" data-t="${conv(x[0])}"><span class="kana">${conv(x[0])}${showBoth?`<span style="font-size:.55em;color:var(--mut)"> ${KATA(x[0])}</span>`:''}</span><small>${x[1]} · ${x[2]}</small></button>`:'<div class="k empty"></div>').join('')}</div>
  ${s.k==='h'?'<div class="note">は가 "~은/는" 뜻으로 쓰일 때는 "와"로, へ가 "~에(방향)"일 때는 "에"로, を는 "오"로 읽어요.</div>':''}
  ${s.k==='k'?'<div class="note">ー(긴 줄)는 앞 소리를 길게 늘이라는 뜻이에요. 예: ラーメン 라-멘</div>':''}`;
},
cat(s){
  const ids=Object.keys(W).filter(k=>W[k][3]===s.c);
  return `<div class="row" style="justify-content:space-between">${backBtn()}<div class="row"><button class="btn sec sm" data-a="addAll" data-c="${s.c}">모두 저장</button><button class="btn sm" data-a="catQuiz" data-c="${s.c}">퀴즈</button></div></div><h2>${esc(s.c)}</h2><ul class="wl">${ids.map(id=>wordRow(id)).join('')}</ul>`;
},
reader(s){
  const e=EPS.find(x=>x.id===s.id);const st=S.eps[e.id]||{};const read=new Set(st.read||[]);
  let n=0;
  if(e.kind==='pc')return pcReader(e,read);
  const html=e.panels.map((p,pi)=>`<div class="panel">${drawPanel(p)}${p.b.map((l,bi)=>{const key=pi+'.'+bi;const r=l.x>=40;return `<button class="bub ${r?'r':''} ${read.has(key)?'read':''}" style="${r?'right:'+Math.max(2,100-l.x-50)+'%':'left:'+l.x+'%'};top:${l.y}%" data-a="line" data-p="${pi}" data-b="${bi}" id="b${pi}_${bi}"><span class="jp">${ruby(l.t)}</span><span class="sub">${esc(l.ko)}</span></button>`}).join('')}</div>`).join('');
  return `<div class="reader-top"><div class="row" style="justify-content:space-between">${backBtn('목록')}<div class="chips"><button class="chip" aria-pressed="${S.set.furi}" data-a="tFuri">후리가나</button><button class="chip" aria-pressed="${S.set.ko}" data-a="tKo">한국어</button><button class="chip" data-a="playAll">전체 듣기</button></div></div></div>
  <h2 class="jp">${ruby(e.title)} <span class="mut" style="font-size:16px">${esc(e.ko)}</span></h2>
  <div class="${S.set.ko?'showko':''}">${html}</div>
  <p class="mut" id="readCnt">읽은 말풍선 ${read.size} / ${e.panels.reduce((a,p)=>a+p.b.length,0)}</p>
  <div class="row"><button class="btn" data-a="epQuiz" data-id="${e.id}">다 읽었어요 → 확인 퀴즈</button><button class="btn sec" data-a="epAddAll" data-id="${e.id}">새 단어 모두 저장</button></div>`;
},
quiz(s){
  const q=s.items[s.i];
  if(!q){
    const sc=Math.round(s.ok/s.items.length*100);
    if(s.done&&!s.fin){s.fin=1;s.done(sc)}
    return `<div class="card hero" style="text-align:center"><p class="mut">${esc(s.title)}</p><h2 style="font-size:52px;margin:8px 0">${sc}점</h2><p>${s.items.length}문제 중 ${s.ok}개 맞힘</p></div>
    ${s.wrong.length?`<h3>틀린 것</h3><ul class="wl">${s.wrong.map(w=>`<li><div class="w"><div class="jp">${w.a}</div><div class="ko">${w.b}</div></div></li>`).join('')}</ul>`:''}
    <div class="row" style="margin-top:14px"><button class="btn" data-a="quizAgain">다시 하기</button><button class="btn sec" data-a="back">끝내기</button></div>`;
  }
  return `<div class="row" style="justify-content:space-between">${backBtn('그만')}<span class="prog">${s.i+1} / ${s.items.length} · 맞힘 ${s.ok}</span></div>
  <p class="mut" style="text-align:center;margin-top:14px">${esc(q.ask)}</p>
  <div class="q ${q.md?'md':''} jp">${q.q}</div>
  ${q.say?`<div class="row" style="justify-content:center"><button class="btn sec" data-a="say" data-t="${esc(q.say)}">${ICON.spk} 다시 듣기</button></div>`:''}
  <div class="opts">${q.opts.map((o,i)=>`<button class="opt jp" data-a="ans" data-i="${i}">${o}</button>`).join('')}</div>
  <div id="qnext"></div>`;
},
review(s){
  const id=s.list[s.i];
  if(!id)return `<div class="card hero" style="text-align:center"><h2>복습 끝!</h2><p>${s.n}개를 다시 봤어요.</p></div><button class="btn" data-a="back">돌아가기</button>`;
  const w=W[id];
  return `<div class="row" style="justify-content:space-between">${backBtn('그만')}<span class="prog">남은 카드 ${s.list.length-s.i}</span></div>
  <div class="flash"><div class="jp ${s.show?'':'nofuriX'}">${s.show?ruby(w[0]):esc(plain(w[0]))}</div>${s.show?`<p style="font-size:20px;font-weight:800;margin:6px 0">${esc(w[2])}</p><p class="mut">${esc(w[1])}</p>`:'<p class="mut">뜻을 떠올려 보세요</p>'}<div class="row" style="justify-content:center;margin-top:10px">${spkBtn(w[1])}</div></div>
  ${s.show?`<div class="opts" style="grid-template-columns:repeat(3,minmax(0,1fr))"><button class="opt" data-a="rv" data-g="0">몰라요</button><button class="opt" data-a="rv" data-g="1">헷갈려요</button><button class="opt" data-a="rv" data-g="2">알아요</button></div>`:`<button class="btn" style="width:100%" data-a="rvShow">뜻 보기</button>`}`;
}
};

// ===== 퀴즈 만들기 =====
function kanaQuiz(k){
  let pool=k==='d'?DAKU:HIRA.filter(Boolean);
  const conv=x=>k==='k'?KATA(x):x;
  const wt=x=>{const r=S.kana[conv(x[0])]||[0,0];return 1/(1+Math.max(0,r[0]-r[1]))};
  const chosen=[];const cand=pool.slice();
  while(chosen.length<10&&cand.length){let t=cand.reduce((a,x)=>a+wt(x),0)*Math.random();let i=0;for(;i<cand.length-1;i++){t-=wt(cand[i]);if(t<=0)break}chosen.push(cand.splice(i,1)[0])}
  const items=chosen.map((x,n)=>{
    const ch=conv(x[0]);const others=pick(pool.filter(y=>y[1]!==x[1]),3);
    const listen=n%3===2;
    if(listen){const all=shuffle([x,...others]);return {ask:'소리를 듣고 맞는 글자를 고르세요',q:'?',say:ch,opts:all.map(y=>conv(y[0])),ans:all.indexOf(x),res:ok=>kanaRes(ch,ok),fb:[ch,x[1]+' · '+x[2]]}}
    const all=shuffle([x,...others]);
    return {ask:'이 글자는 어떻게 읽을까요?',q:ch,opts:all.map(y=>`${y[1]}<br><small>${y[2]}</small>`),ans:all.indexOf(x),res:ok=>kanaRes(ch,ok),fb:[ch,x[1]+' · '+x[2]],sayAfter:ch};
  });
  startQuiz((k==='h'?'히라가나':k==='k'?'가타카나':'탁음')+' 퀴즈',items,()=>kanaQuiz(k));
}
function kanaRes(ch,ok){const r=S.kana[ch]||(S.kana[ch]=[0,0]);r[ok?0:1]++;if(ok)addXP(1,'kana');else save()}
function wordItems(ids,mode){
  const all=Object.keys(W).filter(k=>W[k][3]!=='조사');
  return shuffle(ids).slice(0,10).map((id,n)=>{
    const w=W[id];const others=pick(all.filter(k=>k!==id&&W[k][2]!==w[2]&&plain(W[k][0])!==plain(w[0])),3);const opts=shuffle([id,...others]);
    const m=mode||['jk','kj','jk','listen'][n%4];
    const res=ok=>{if(S.deck[id]){const c=S.deck[id];if(ok)c.r++;else c.w++}if(ok)addXP(2,'quiz');else save()};
    const fb=[ruby(w[0]),esc(w[1]+' · '+w[2])];
    if(m==='kj')return {ask:'이 뜻의 일본어는?',q:esc(w[2]),md:1,opts:opts.map(k=>ruby(W[k][0])),ans:opts.indexOf(id),res,fb,sayAfter:w[1]};
    if(m==='listen')return {ask:'듣고 뜻을 고르세요',q:'?',say:w[1],opts:opts.map(k=>esc(W[k][2])),ans:opts.indexOf(id),res,fb};
    return {ask:'이 말의 뜻은?',q:ruby(w[0]),md:1,opts:opts.map(k=>esc(W[k][2])),ans:opts.indexOf(id),res,fb,sayAfter:w[1]};
  });
}
function startQuiz(title,items,again,done){go({v:'quiz',title,items,i:0,ok:0,wrong:[],again,done,locked:false,ret:{tab,sub}})}

// ===== 버튼 동작 =====
const A={
  doUpdate(){applyUpdate()},
  checkUpd(){checkUpdate(true)},
  async install(){if(!installEvt)return;installEvt.prompt();try{await installEvt.userChoice}catch(e){}installEvt=null;render()},
  tab(d){A.closeSheet();setTab(d.t)},
  back(){if(sub&&sub.ret&&sub.ret.sub){const r=sub.ret.sub;r.fin=0;sub=r;render();scrollTo(0,0)}else back()},
  say(d){speak(d.t,d.who,d.slow==='1')},
  goKana(d){go({v:'kana',k:d.k})},
  goKanaQuiz(d){kanaQuiz(d.k||'h')},
  goCat(d){go({v:'cat',c:d.c})},
  goReview(){const l=shuffle(dueList());if(!l.length){toast('오늘 복습할 단어가 없어요');return}go({v:'review',list:l,i:0,n:0,show:false})},
  goWords(){setTab('learn')},
  goMore(){setTab('manga');setTimeout(()=>{const h=[...document.querySelectorAll('h3')].pop();h&&h.scrollIntoView()},50)},
  openEp(d){go({v:'reader',id:d.id})},
  addWord(d,el){if(addWord(d.id)){toast('단어장에 넣었어요');addXP(1)}else{toast('이미 단어장에 있어요')}el.classList.add('on');el.innerHTML=ICON.check},
  delWord(d,el){const w=W[d.id];if(el.dataset.sure){delete S.deck[d.id];save();el.closest('li').remove();toast('지웠어요')}else{el.dataset.sure=1;el.style.background='var(--red)';el.style.color='#fff';toast(`한 번 더 누르면 "${plain(w[0])}"을(를) 지워요`)}},
  addAll(d){let n=0;Object.keys(W).filter(k=>W[k][3]===d.c).forEach(k=>{if(addWord(k))n++});toast(n+'개 넣었어요');render()},
  catQuiz(d){const ids=Object.keys(W).filter(k=>W[k][3]===d.c);startQuiz(d.c+' 퀴즈',wordItems(ids),()=>A.catQuiz(d))},
  deckQuiz(){startQuiz('단어장 퀴즈',wordItems(Object.keys(S.deck).filter(k=>W[k])),A.deckQuiz)},
  deckListen(){startQuiz('듣기 퀴즈',wordItems(Object.keys(S.deck).filter(k=>W[k]),'listen'),A.deckListen)},
  tFuri(){S.set.furi=!S.set.furi;save();render()},
  tKo(){S.set.ko=!S.set.ko;save();render()},
  tHot(){S.set.hot=S.set.hot===false;save();render()},
  line(d){openLine(sub.id,+d.p,+d.b)},
  playAll(){
    const e=EPS.find(x=>x.id===sub.id);const q=[];e.panels.forEach((p,pi)=>p.b.forEach((l,bi)=>q.push([pi,bi,l])));
    let i=0;const step=()=>{document.querySelectorAll('.bub.play').forEach(b=>b.classList.remove('play'));if(i>=q.length||!sub||sub.v!=='reader')return;const [pi,bi,l]=q[i++];const b=$('#b'+pi+'_'+bi);if(b){b.classList.add('play');b.scrollIntoView({block:'center',behavior:'smooth'})}speak(yomi(l.t),l.s,false,()=>setTimeout(step,350))};step();
  },
  epAddAll(d){const e=EPS.find(x=>x.id===d.id);let n=0;epWords(e).filter(w=>W[w][3]!=='조사').forEach(w=>{if(addWord(w))n++});toast(n+'개 새로 넣었어요')},
  epQuiz(d){
    const e=EPS.find(x=>x.id===d.id);
    const ids=epWords(e).filter(w=>W[w][3]!=='조사');
    const items=wordItems(ids,'jk').slice(0,5);
    const lines=[];e.panels.forEach(p=>p.b.forEach(l=>lines.push(l)));
    const allLines=[];EPS.forEach(x=>x.panels.forEach(p=>p.b.forEach(l=>allLines.push(l))));
    pick(lines.filter(l=>plain(l.t).length>4),2).forEach(l=>{const o=shuffle([l,...pick(allLines.filter(x=>x.ko!==l.ko),3)]);items.push({ask:'이 대사의 뜻은?',q:ruby(l.t),md:1,opts:o.map(x=>esc(x.ko)),ans:o.indexOf(l),res:ok=>{if(ok)addXP(2,'quiz')},fb:[ruby(l.t),esc(l.ko)],sayAfter:yomi(l.t)})});
    startQuiz(plain(e.title)+' 확인 퀴즈',items,()=>A.epQuiz(d),sc=>{const st=S.eps[e.id]||(S.eps[e.id]={read:[]});const first=!st.done;st.done=true;st.best=Math.max(st.best||0,sc);if(first){addXP(10,'eps');toast('에피소드 완료! +10점')}else save()});
  },
  ans(d,el){
    const s=sub;if(s.locked)return;s.locked=true;const q=s.items[s.i];const i=+d.i;const ok=i===q.ans;
    const bs=document.querySelectorAll('.opt');bs[q.ans].classList.add('ok');if(!ok)el.classList.add('no');
    if(ok)s.ok++;else s.wrong.push({a:q.fb[0],b:q.fb[1]});
    q.res&&q.res(ok);
    if(q.say)$('.q').innerHTML=q.opts[q.ans];
    const sp=q.sayAfter||q.say;if(sp)speak(sp);
    $('#qnext').innerHTML=`<p style="text-align:center;font-weight:900;font-size:20px;color:${ok?'#1fae5b':'var(--red)'}">${ok?'정답!':'아쉬워요'} <span class="jp" style="color:var(--ink)">${q.fb[0]}</span> <span class="mut">${q.fb[1]}</span></p><button class="btn" style="width:100%" data-a="qNext">다음</button>`;
  },
  qNext(){sub.i++;sub.locked=false;render();if(sub.items[sub.i]&&sub.items[sub.i].say)setTimeout(()=>speak(sub.items[sub.i].say),200)},
  quizAgain(){const r=sub.ret;const again=sub.again;sub=r.sub;again()},
  rvShow(){sub.show=true;render();const w=W[sub.list[sub.i]];speak(w[1])},
  rv(d){const id=sub.list[sub.i];const g=+d.g;grade(id,g);sub.n++;if(g===0)sub.list.push(id);addXP(g===2?2:1,'');sub.i++;sub.show=false;render()},
  testVoice(){loadVoices();speak('こんにちは。いっしょに にほんごを べんきょうしましょう。');setTimeout(()=>{loadVoices();const el=$('#voiceInfo');if(el)el.textContent='일본어 음성: '+(voices.length?voices[0].name:'못 찾음. 기기 설정 > 언어/음성에서 일본어 음성을 받아 주세요')},800)},
  async askNotify(){
    try{if(!('Notification' in window))throw 0;const p=await Notification.requestPermission();if(p==='granted'){new Notification('만화로 일본어',{body:'알림이 켜졌어요. 앱을 열면 복습 개수를 알려 드려요.'});toast('알림이 켜졌어요')}else throw 0}
    catch(e){toast('이 화면에서는 휴대폰 알림을 쓸 수 없어요. 앱 안 알림만 나와요')}
  },
  async copyBackup(){try{await navigator.clipboard.writeText(JSON.stringify(S));toast('복사했어요. 메모장 등에 붙여 두세요')}catch(e){toast('복사가 막혔어요')}},
  showRestore(){$('#restoreBox').innerHTML='<textarea id="rtext" placeholder="백업 글자를 붙여 넣으세요" aria-label="백업 붙여넣기"></textarea><button class="btn sm" data-a="doRestore" style="margin-top:8px">이걸로 되살리기 (지금 기록은 덮어써짐)</button>'},
  doRestore(){try{const o=JSON.parse($('#rtext').value);if(!o||o.v!==1||!o.log)throw 0;S=Object.assign(blank(),o);S.set=Object.assign(blank().set,o.set||{});save();render();toast('되살렸어요')}catch(e){toast('백업 글자가 올바르지 않아요')}}
};
function openLine(eid,pi,bi){
  const e=EPS.find(x=>x.id===eid);const l=e.panels[pi].b[bi];
  const st=S.eps[eid]||(S.eps[eid]={read:[]});const key=pi+'.'+bi;
  if(!st.read.includes(key)){st.read.push(key);addXP(1,'lines');const b=$('#b'+pi+'_'+bi);b&&b.classList.add('read');const rc=$('#readCnt');if(rc)rc.textContent=rc.textContent.replace(/\d+ \//,st.read.length+' /')}
  const sh=$('#sheet');
  sh.innerHTML=`<div class="grab"></div><p class="mut" style="margin:0">${esc(NAMES[l.s]||'')}</p><div class="big jp">${ruby(l.t)}</div><p class="mut jp" style="margin:0 0 4px">${esc(yomi(l.t))}</p><p style="font-size:19px;font-weight:700;margin:6px 0">${esc(l.ko)}</p>
  <div class="row"><button class="btn blue sm" data-a="say" data-t="${esc(yomi(l.t))}" data-who="${l.s}">${ICON.spk} 듣기</button><button class="btn sec sm" data-a="say" data-t="${esc(yomi(l.t))}" data-who="${l.s}" data-slow="1">천천히</button><button class="btn sec sm" data-a="closeSheet">닫기</button></div>
  ${l.g?`<div class="note"><b>문법</b> ${esc(l.g)}</div>`:''}
  <h3 style="margin-top:14px">단어</h3><ul class="wl">${l.w.map(id=>wordRow(id)).join('')}</ul>`;
  sh.classList.add('open');$('#scrim').classList.add('open');sh.scrollTop=0;
  speak(yomi(l.t),l.s);
}
A.closeSheet=()=>{$('#sheet').classList.remove('open');$('#scrim').classList.remove('open')};
$('#scrim').addEventListener('click',A.closeSheet);

document.addEventListener('click',ev=>{
  const el=ev.target.closest('[data-a]');if(!el||el.disabled)return;
  const f=A[el.dataset.a];if(f){ev.preventDefault();f(el.dataset,el)}
});
document.addEventListener('input',ev=>{
  if(ev.target.id==='wsearch'){const q=ev.target.value.trim().toLowerCase();document.querySelectorAll('#wlist li').forEach(li=>{li.style.display=!q||li.textContent.toLowerCase().includes(q)?'':'none'})}
});
document.addEventListener('change',ev=>{
  const t=ev.target;
  if(t.id==='sGoal'){S.set.goal=+t.value;save()}
  if(t.id==='sRemind'){S.set.remind=t.value||'20:00';save()}
  if(t.id==='sRate'){S.set.rate=+t.value;save()}
});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')A.closeSheet()});
function fromHash(){const h=location.hash.slice(1);if(TABS.some(t=>t[0]===h)){tab=h;sub=null;A.closeSheet();render();scrollTo(0,0)}}
addEventListener('hashchange',fromHash);
const h0=location.hash.slice(1);if(TABS.some(t=>t[0]===h0))tab=h0;
render();
startSync();
// 따로 호스팅할 때만 오프라인 설치(서비스 워커) 사용
// ===== 자동 업데이트 =====
// 열 때·다시 돌아올 때·30분마다 서버의 version.json을 확인 → 새 버전이면 받아서 적용(공부 중이면 끝난 뒤 버튼으로)
function canUpd(){return !inFrame&&/^https:|^http:\/\/localhost/.test(location.href)&&!/claude/.test(location.host);}
let swReg=null;
function applyUpdate(){try{sessionStorage.setItem('mn.updated',APP_VER)}catch(e){}location.reload()}
function idle(){return !sub&&!$('#sheet').classList.contains('open')}
async function checkUpdate(manual){
  if(!canUpd()){if(manual)toast('이 화면에서는 업데이트 확인을 할 수 없어요');return}
  try{
    if(swReg)swReg.update().catch(()=>{});
    const v=await fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.json());
    if(v&&v.ver&&v.ver!==APP_VER){
      UPD.ready=v;
      if(idle()&&!manual){applyUpdate();return}
      UPD.msg=`새 버전 ${v.ver}이 있어요`;
      if(manual)applyUpdate();else render();
    }else if(manual){UPD.msg='이미 최신 버전이에요 ('+APP_VER+')';render();toast(UPD.msg)}
  }catch(e){if(manual)toast('인터넷 연결을 확인하고 다시 눌러 주세요')}
}
if(canUpd()){
  try{
    if('serviceWorker' in navigator){
      navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{swReg=r}).catch(()=>{});
    }
  }catch(e){}
  setTimeout(()=>checkUpdate(false),1500);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkUpdate(false)});
  setInterval(()=>{if(document.visibilityState==='visible')checkUpdate(false)},30*60*1000);
  try{const u=sessionStorage.getItem('mn.updated');if(u){sessionStorage.removeItem('mn.updated');setTimeout(()=>toast('새 버전 '+APP_VER+'으로 업데이트됐어요'),600)}}catch(e){}
}
// 시험용으로 내부 상태 노출
window.__app={get S(){return S},A,render,W,EPS};
}
