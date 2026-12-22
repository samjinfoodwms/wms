// 왼쪽 메뉴. 새 모듈은 MENU 맨 아래에 한 줄 추가하면 됩니다. (min: 이 권한 이상에게만 보임)
const MENU=[
  {name:'재고 현황',href:'index.html#stock',min:'viewer'},
  {name:'입출고 이력',href:'index.html#history',min:'viewer'},
  {name:'재고 요청',href:'req.html',min:'prod'},
  {group:'발주 관리',items:[
    {name:'발주서',href:'index.html#po',min:'admin'},
    {name:'발주 내역',href:'index.html#pocal',min:'admin'},
    {name:'수주 · 예상 사용량',href:'index.html#orders',min:'viewer'},
    {name:'BOM 관리',href:'index.html#bom',min:'viewer'}]},
  {group:'QR · 포장재',items:[
    {name:'QR 라벨 만들기',href:'index.html#label',min:'admin'},
    {name:'QR 관리',href:'index.html#qr',min:'admin'},
    {name:'포장재 이미지',href:'index.html#img',min:'viewer'}]},
  {group:'설정',items:[
    {name:'기초재고 등록',href:'index.html#upload',min:'admin'},
    {name:'사용자 관리',href:'index.html#users',min:'admin'}]},
  {name:'모바일 홈',href:'m.html',min:'worker'},
];
(async()=>{
  // 재고 현황 페이지 안에 끼워 넣어 보여 줄 때(?embed=1)는 메뉴·상단 제목을 그리지 않습니다
  if(new URLSearchParams(location.search).get('embed')){const c=document.createElement('style');c.textContent='header{display:none!important}body{padding-left:0!important}';document.head.append(c);return}
  const css=document.createElement('style');
  css.textContent=`body{padding-left:200px!important}
  #side{position:fixed;left:0;top:0;bottom:0;width:200px;background:#14243d;overflow:auto;z-index:5;display:flex;flex-direction:column}
  #side .logo{padding:18px 16px 14px;border-bottom:1px solid #ffffff18;margin-bottom:6px}
  #side .logo img{display:block;width:150px;max-width:100%;height:auto}
  #side .logo small{display:block;margin-top:8px;color:#9fb3cc;font-size:12px;letter-spacing:.3px}
  #side .grp>button{display:flex;width:100%;justify-content:space-between;align-items:center;background:none;border:0;border-left:4px solid transparent;color:#e8eef8;font:inherit;font-weight:700;padding:12px 16px;cursor:pointer;text-align:left}
  #side .grp>button:hover{background:#ffffff10}
  #side .grp>button i{font-style:normal;font-size:11px;color:#9fb3cc;transition:transform .15s}
  #side .grp.open>button i{transform:rotate(90deg)}
  #side .grp.has>button{color:#fff}
  #side .sub{display:none;background:#0f1c30;padding:2px 0}
  #side .grp.open .sub{display:block}
  #side .sub a{padding:9px 16px 9px 28px;font-size:13.5px}
  #side a{display:block;color:#cfdaea;text-decoration:none;padding:12px 16px;border-left:4px solid transparent}
  #side a[aria-current=page]{background:#2a4870;color:#fff;border-left-color:#7fb2f0;font-weight:700}
  #side .me{margin-top:auto;padding:12px 16px;color:#9fb3cc;font-size:13px;border-top:1px solid #ffffff22}
  #side .me button{display:block;background:none;border:0;color:#cfdaea;padding:4px 0;font:inherit;cursor:pointer;text-decoration:underline}
  @media(max-width:760px){body{padding-left:0!important}#side{position:static;width:auto;flex-direction:row;flex-wrap:wrap}#side .logo{width:100%;padding:10px 16px;margin:0}#side .logo img{width:120px}#side .grp{width:100%}#side .me{width:100%;margin:0}}
  @media print{#side{display:none}body{padding-left:0!important}}`;
  document.head.append(css);
  const u=await ensureLogin();
  try{const m=await call('me');store.set('wms_user',JSON.stringify(m))}catch(e){if(e.status===401){clearAuth();location.reload();return}}
  const user=me()||u,nav=document.createElement('nav');nav.id='side';
  const lg=document.createElement('div');lg.className='logo';
  const im=document.createElement('img');im.src='logo.png';im.alt='Samjin Food';im.onerror=()=>{im.remove()};lg.append(im);
  const sm=document.createElement('small');sm.textContent='자재창고 WMS';lg.append(sm);nav.append(lg);
  const here=()=>(location.pathname.split('/').pop()||'index.html')+(location.pathname.endsWith('index.html')||location.pathname.endsWith('/')?(location.hash||'#stock'):'');
  // 모바일 스캔 메뉴는 휴대폰에서만 보입니다 (PC는 숨김). 필요하면 PC에서도 주소창에 scan.html 로 접근 가능
  const phone=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||matchMedia('(max-width:760px)').matches;
  const ok=m=>ROLE_N[user.role]>=ROLE_N[m.min]&&!(m.href==='m.html'&&!phone);
  let openG={};try{openG=JSON.parse(store.get('wms_nav_open')||'{}')||{}}catch(e){}
  const link=m=>{const a=document.createElement('a');a.href=m.href;a.textContent=m.name;return a};
  const groups=[];
  for(const m of MENU){
    if(!m.group){if(ok(m))nav.append(link(m));continue}
    const kids=m.items.filter(ok);if(!kids.length)continue;
    if(kids.length===1){nav.append(link(kids[0]));continue}  // 하위 메뉴가 하나뿐이면 그룹 없이 바로 보여 줍니다
    const g=document.createElement('div');g.className='grp';
    const hb=document.createElement('button');hb.type='button';hb.innerHTML='<span></span><i>▶</i>';hb.firstChild.textContent=m.group;
    const sub=document.createElement('div');sub.className='sub';for(const k of kids)sub.append(link(k));
    hb.onclick=()=>{g.classList.toggle('open');openG[m.group]=g.classList.contains('open');try{store.set('wms_nav_open',JSON.stringify(openG))}catch(e){}};
    g.append(hb,sub);g._name=m.group;nav.append(g);groups.push(g);
    if(openG[m.group])g.classList.add('open');
  }
  const box=document.createElement('div');box.className='me';box.append(document.createTextNode(user.name+' ('+ROLE_KO[user.role]+')'));
  const b1=el('button','비밀번호 변경');b1.onclick=changePassword;const b2=el('button','로그아웃');b2.onclick=logout;box.append(b1,b2);nav.append(box);
  document.body.prepend(nav);
  const mark=()=>{const h=here();for(const a of nav.querySelectorAll('a'))a.getAttribute('href')===h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
    for(const g of groups){const has=!!g.querySelector('a[aria-current=page]');g.classList.toggle('has',has);if(has)g.classList.add('open')}};
  mark();addEventListener('hashchange',mark);
})();
