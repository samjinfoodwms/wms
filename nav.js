// 왼쪽 메뉴. 새 모듈은 MENU 맨 아래에 한 줄 추가하면 됩니다. (min: 이 권한 이상에게만 보임)
const MENU=[
  {name:'재고 현황',href:'index.html#stock',min:'viewer',ic:'box'},
  {name:'입출고 이력',href:'index.html#history',min:'viewer',ic:'hist'},
  {name:'재고 요청',href:'index.html#req',min:'prod',ic:'clip'},
  {group:'발주 관리',ic:'cart',items:[
    {name:'발주서',href:'index.html#po',min:'admin',ic:'doc'},
    {name:'발주 내역',href:'index.html#pocal',min:'admin',ic:'cal'},
    {name:'수주 · 예상 사용량',href:'index.html#orders',min:'viewer',ic:'trend'},
    {name:'BOM 관리',href:'index.html#bom',min:'viewer',ic:'layers'}]},
  {group:'QR · 포장재',ic:'qr',items:[
    {name:'QR 라벨 만들기',href:'index.html#label',min:'admin',ic:'tag'},
    {name:'QR 관리',href:'index.html#qr',min:'admin',ic:'qr'},
    {name:'포장재 이미지',href:'index.html#img',min:'viewer',ic:'img'}]},
  {group:'설정',ic:'gear',items:[
    {name:'기초재고 등록',href:'index.html#upload',min:'admin',ic:'up'},
    {name:'사용자 관리',href:'index.html#users',min:'admin',ic:'users'}]},
  {name:'모바일 홈',href:'m.html',min:'worker',ic:'phone'},
];

const IC={box:'<path d="M16.5 9.4 7.5 4.21"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
hist:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
clip:'<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
cart:'<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
doc:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
cal:'<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
trend:'<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
layers:'<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
tag:'<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
qr:'<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>',
img:'<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
up:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
phone:'<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
gear:'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
chev:'<path d="m9 18 6-6-6-6"/>',left:'<path d="m15 18-6-6 6-6"/>',lock:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>'};
const icon=(k,sz)=>`<svg width="${sz||18}" height="${sz||18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]||''}</svg>`;
const NAV_FONT="'Pretendard','Noto Sans KR','Malgun Gothic','Apple SD Gothic Neo',sans-serif";
(()=>{
  // 모든 화면 공통: 글꼴·상단 제목 줄 (삼진 BI 화면과 같은 느낌)
  const base=document.createElement('style');
  base.textContent=`html,body,input,select,button,textarea{font-family:${NAV_FONT}!important}body{background:#f3f5f8!important;letter-spacing:-.1px}
  header{background:#fff!important;color:#14243d!important;border-bottom:1px solid #e3e8ef;box-shadow:none}
  header b,header #title{color:#14243d}header small{display:block;color:#7a8799;font-size:12px;font-weight:400;line-height:1.2}
  header a,header button{color:#14243d!important;border-color:#cfd7e3!important;background:#fff!important}header button:hover,header a:hover{background:#f0f4fa!important}
  header #live{color:#7a8799}
  section,.tile{border-color:#e3e8ef!important;box-shadow:0 1px 2px #14243d0d}
  th{background:#f0f3f8!important;color:#3a4a60}`;
  document.head.append(base);
})();
(()=>{
  // 재고 현황 페이지 안에 끼워 넣어 보여 줄 때(?embed=1)는 메뉴·상단 제목을 그리지 않습니다
  if(new URLSearchParams(location.search).get('embed')){const c=document.createElement('style');c.textContent='header{display:none!important}body{padding-left:0!important}';document.head.append(c);document.documentElement.style.setProperty('--sbw','0px');return}
  const W=232,WC=68;let collapsed=store.get('wms_nav_c')==='1';
  const css=document.createElement('style');
  css.textContent=`body{padding-left:var(--sbw)!important;transition:padding-left .18s}
  #side{position:fixed;left:0;top:0;bottom:0;width:var(--sbw);background:#14243d;overflow-x:hidden;overflow-y:auto;z-index:5;display:flex;flex-direction:column;transition:width .18s;color:#cfdaea;font-size:15px}
  #side svg{flex:none}
  #side .logo{padding:20px 18px 14px;margin-bottom:8px}
  #side .logo img{display:block;width:158px;max-width:100%;height:auto}
  #side .logo small{display:block;margin-top:8px;color:#9fb3cc;font-size:12.5px;white-space:nowrap}
  #side .it,#side .grp>button{display:flex;align-items:center;gap:12px;width:calc(100% - 20px);margin:2px 10px;padding:11px 12px;border-radius:10px;border:1px solid transparent;background:none;color:#e4ebf6;font:inherit;font-weight:700;text-decoration:none;cursor:pointer;text-align:left;white-space:nowrap}
  #side .it:hover,#side .grp>button:hover{background:#ffffff12}
  #side .it span,#side .grp>button span{flex:1;overflow:hidden;text-overflow:ellipsis}
  #side .grp>button .cv{transition:transform .15s;color:#8fa6c4}#side .grp.open>button .cv{transform:rotate(90deg)}
  #side .grp.has>button{background:#ffffff0d;border-color:#ffffff14;color:#fff}
  #side .grp.has>button::before{content:"";width:7px;height:7px;border-radius:50%;background:#7fb2f0;box-shadow:0 0 0 3px #7fb2f033;margin-right:-4px;flex:none;order:-1}
  #side .grp.has>button svg:first-of-type{display:none}
  #side .sub{display:none;padding:2px 0 6px}#side .grp.open .sub{display:block}
  #side .sub .it{font-weight:500;color:#cfdaea;padding:9px 12px 9px 14px;font-size:14.5px}
  #side .it[aria-current=page]{background:linear-gradient(90deg,#2a4a78,#23406a);border-color:#6a9be0;color:#fff;box-shadow:0 0 0 1px #6a9be033,0 2px 10px #0006}
  #side .bot{margin-top:auto;padding:10px 0 0;border-top:1px solid #ffffff1c}
  #side .bot .it{font-weight:500;font-size:14px;color:#cfdaea}
  #side .who{padding:6px 22px 2px;font-size:12.5px;color:#9fb3cc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #side .ver{padding:10px 22px 14px;font-size:11.5px;color:#7f93b0;line-height:1.5;border-top:1px solid #ffffff12;margin-top:8px;white-space:nowrap}
  #side .ver b{color:#a9bbd4}
  body.sbc #side .logo small,body.sbc #side .it span,body.sbc #side .grp>button span,body.sbc #side .cv,body.sbc #side .who,body.sbc #side .ver,body.sbc #side .sub{display:none!important}
  body.sbc #side .logo img{width:36px;height:36px;object-fit:cover;object-position:left center}
  body.sbc #side .it,body.sbc #side .grp>button{justify-content:center;padding:11px 0}
  body.sbc #side .grp.has>button::before{display:none}body.sbc #side .grp.has>button svg:first-of-type{display:block}
  #side .tg svg{transition:transform .18s}body.sbc #side .tg svg{transform:rotate(180deg)}
  @media(max-width:760px){body{padding-left:0!important}#side{position:static;width:auto!important;flex-direction:row;flex-wrap:wrap}#side .logo{width:100%;padding:10px 16px;margin:0}#side .logo img{width:120px}#side .grp,#side .bot{width:100%}#side .tg{display:none}}
  @media print{#side{display:none}body{padding-left:0!important}}`;
  document.head.append(css);
  const setW=()=>{document.documentElement.style.setProperty('--sbw',(collapsed?WC:W)+'px');document.body.classList.toggle('sbc',collapsed)};
  const build=()=>{
  const user=me(),old=document.getElementById('side');if(old)old.remove();
  const nav=document.createElement('nav');nav.id='side';
  const lg=document.createElement('div');lg.className='logo';
  const im=document.createElement('img');im.src='logo.png';im.alt='Samjin Food';im.onerror=()=>{im.remove()};lg.append(im);
  const sm=document.createElement('small');sm.textContent='장림공장 · 자재창고 WMS';lg.append(sm);nav.append(lg);
  const prod=user.role==='prod';
  const here=()=>(location.pathname.split('/').pop()||'index.html')+(location.pathname.endsWith('index.html')||location.pathname.endsWith('/')?(location.hash||'#stock'):'');
  const phone=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||matchMedia('(max-width:760px)').matches;
  const ok=m=>ROLE_N[user.role]>=ROLE_N[m.min]&&!(m.href==='m.html'&&!phone);
  let openG={};try{openG=JSON.parse(store.get('wms_nav_open')||'{}')||{}}catch(e){}
  const link=m=>{const a=document.createElement('a');a.className='it';a.href=prod&&m.href==='index.html#req'?'req.html':m.href;a.title=m.name;a.innerHTML=icon(m.ic);a.append(Object.assign(document.createElement('span'),{textContent:m.name}));return a};
  const groups=[];
  for(const m of MENU){
    if(!m.group){if(ok(m))nav.append(link(m));continue}
    const kids=m.items.filter(ok);if(!kids.length)continue;
    if(kids.length===1){nav.append(link(kids[0]));continue}
    const g=document.createElement('div');g.className='grp';
    const hb=document.createElement('button');hb.type='button';hb.title=m.group;hb.innerHTML=icon(m.ic)+'<span></span><span class="cv" style="flex:none;display:inline-flex">'+icon('chev',15)+'</span>';hb.children[1].textContent=m.group;
    const sub=document.createElement('div');sub.className='sub';for(const k of kids)sub.append(link(k))
    hb.onclick=()=>{if(collapsed){collapsed=false;store.set('wms_nav_c','0');setW()}g.classList.toggle('open');openG[m.group]=g.classList.contains('open');try{store.set('wms_nav_open',JSON.stringify(openG))}catch(e){}};
    g.append(hb,sub);nav.append(g);groups.push(g);
    if(openG[m.group])g.classList.add('open');
  }
  const bot=document.createElement('div');bot.className='bot';
  const who=document.createElement('div');who.className='who';who.textContent=user.name+' ('+ROLE_KO[user.role]+')';bot.append(who);
  const mkb=(ic,t,fn,cls)=>{const b=document.createElement('button');b.type='button';b.className='it '+(cls||'');b.title=t;b.innerHTML=icon(ic)+'<span>'+t+'</span>';b.onclick=fn;return b};
  bot.append(mkb('lock','비밀번호 변경',changePassword),mkb('out','로그아웃',logout),
    mkb('left','메뉴 접기',()=>{collapsed=!collapsed;store.set('wms_nav_c',collapsed?'1':'0');setW()},'tg'));
  const ver=document.createElement('div');ver.className='ver';ver.innerHTML='<b>자재창고 WMS</b><br>v2.0 · 2026 · SAMJIN FOOD';bot.append(ver);nav.append(bot);
  document.body.prepend(nav);setW();
  const mark=()=>{const h=here();for(const a of nav.querySelectorAll('a.it'))a.getAttribute('href')===h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
    for(const g of groups){const has=!!g.querySelector('a[aria-current=page]');g.classList.toggle('has',has);if(has)g.classList.add('open')}};
  mark();addEventListener('hashchange',mark)};
  // 저장해 둔 로그인 정보가 있으면 서버 응답을 기다리지 않고 메뉴를 바로 그립니다 (페이지를 옮길 때 메뉴가 사라졌다 나타나지 않게)
  ensureLogin().then(async()=>{
    const first=me();build();
    try{const m=await call('me');const changed=!first||m.role!==first.role||m.name!==first.name;store.set('wms_user',JSON.stringify(m));if(changed)build()}
    catch(e){if(e.status===401){clearAuth();location.reload()}}
  });
})();
