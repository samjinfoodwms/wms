// 왼쪽 메뉴. 새 모듈은 MENU 맨 아래에 한 줄 추가하면 됩니다. (min: 이 권한 이상에게만 보임)
const MENU=[
  {name:'재고 현황',href:'index.html#stock',min:'viewer'},
  {name:'입출고 이력',href:'index.html#history',min:'viewer'},
  {name:'모바일 스캔',href:'scan.html',min:'worker'},
  {name:'QR 라벨 만들기',href:'index.html#label',min:'admin'},
  {name:'QR 관리',href:'index.html#qr',min:'admin'},
  {name:'BOM 관리',href:'index.html#bom',min:'viewer'},
  {name:'수주 · 예상 사용량',href:'index.html#orders',min:'viewer'},
  {name:'발주서',href:'index.html#po',min:'admin'},
  {name:'기초재고 등록',href:'index.html#upload',min:'admin'},
  {name:'사용자 관리',href:'index.html#users',min:'admin'},
];
(async()=>{
  // 재고 현황 페이지 안에 끼워 넣어 보여 줄 때(?embed=1)는 메뉴·상단 제목을 그리지 않습니다
  if(new URLSearchParams(location.search).get('embed')){const c=document.createElement('style');c.textContent='header{display:none!important}body{padding-left:0!important}';document.head.append(c);return}
  const css=document.createElement('style');
  css.textContent=`body{padding-left:200px!important}
  #side{position:fixed;left:0;top:0;bottom:0;width:200px;background:#16293f;overflow:auto;z-index:5;display:flex;flex-direction:column}
  #side b{display:block;color:#fff;font-size:17px;padding:16px}
  #side a{display:block;color:#cfdaea;text-decoration:none;padding:12px 16px;border-left:4px solid transparent}
  #side a[aria-current=page]{background:#2a4870;color:#fff;border-left-color:#7fb2f0;font-weight:700}
  #side .me{margin-top:auto;padding:12px 16px;color:#9fb3cc;font-size:13px;border-top:1px solid #ffffff22}
  #side .me button{display:block;background:none;border:0;color:#cfdaea;padding:4px 0;font:inherit;cursor:pointer;text-decoration:underline}
  @media(max-width:760px){body{padding-left:0!important}#side{position:static;width:auto;flex-direction:row;flex-wrap:wrap}#side b{width:100%;padding:10px 16px}#side .me{width:100%;margin:0}}
  @media print{#side{display:none}body{padding-left:0!important}}`;
  document.head.append(css);
  const u=await ensureLogin();
  try{const m=await call('me');store.set('wms_user',JSON.stringify(m))}catch(e){if(e.status===401){clearAuth();location.reload();return}}
  const user=me()||u,nav=document.createElement('nav');nav.id='side';
  const t=document.createElement('b');t.textContent='자재창고 WMS';nav.append(t);
  const here=(location.pathname.split('/').pop()||'index.html')+(location.pathname.endsWith('index.html')||location.pathname.endsWith('/')?(location.hash||'#stock'):'');
  // 모바일 스캔 메뉴는 휴대폰에서만 보입니다 (PC는 숨김). 필요하면 PC에서도 주소창에 scan.html 로 접근 가능
  const phone=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||matchMedia('(max-width:760px)').matches;
  for(const m of MENU){if(ROLE_N[user.role]<ROLE_N[m.min])continue;if(m.href==='scan.html'&&!phone)continue;const a=document.createElement('a');a.href=m.href;a.textContent=m.name;if(m.href===here)a.setAttribute('aria-current','page');nav.append(a)}
  const box=document.createElement('div');box.className='me';box.append(document.createTextNode(user.name+' ('+ROLE_KO[user.role]+')'));
  const b1=el('button','비밀번호 변경');b1.onclick=changePassword;const b2=el('button','로그아웃');b2.onclick=logout;box.append(b1,b2);nav.append(box);
  document.body.prepend(nav);
  addEventListener('hashchange',()=>{const h=(location.pathname.split('/').pop()||'index.html')+location.hash;for(const a of nav.querySelectorAll('a'))a.getAttribute('href')===h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
})();
