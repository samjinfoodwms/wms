const $=id=>document.getElementById(id);
const store={get(k){try{return localStorage.getItem(k)||''}catch(e){return ''}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
let TOKEN=store.get('wms_token');
const ROLE_N={prod:0,viewer:1,worker:2,admin:3},ROLE_KO={prod:'생산팀',viewer:'조회',worker:'작업자',admin:'관리자'};
function me(){try{return JSON.parse(store.get('wms_user')||'null')}catch(e){return null}}
function can(r){const u=me();return !!u&&ROLE_N[u.role]>=ROLE_N[r]}
function need(r){if(!can(r))throw new Error(r==='admin'?'관리자 권한이 필요합니다':'권한이 없습니다')}
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
const fmt=n=>Number(n).toLocaleString('ko-KR',{maximumFractionDigits:3});
function clearAuth(){TOKEN='';store.del('wms_token');store.del('wms_user')}
function logout(){clearAuth();location.reload()}
// 서버 호출
async function call(action,params){
  let r;
  try{r=await fetch(window.WMS.API,{method:'POST',body:JSON.stringify(Object.assign({},params,{action,token:TOKEN})),redirect:'follow'})}
  catch(e){throw Object.assign(new Error('서버에 연결할 수 없습니다. 인터넷 연결을 확인하세요'),{net:true})}
  let d;try{d=await r.json()}catch(e){throw Object.assign(new Error('서버 응답을 읽을 수 없습니다. config.js의 주소와 배포 설정을 확인하세요'),{net:true})}
  if(!d.ok){const e=new Error(d.error||'오류');e.status=d.code;throw e}
  return d.data;
}
// 로그인 창
let _login=null;
function ensureLogin(){
  if(TOKEN&&me())return Promise.resolve(me());
  if(_login)return _login;
  _login=new Promise(res=>{
    const css=el('style','#lg{position:fixed;inset:0;background:#16293fee;z-index:99;display:flex;align-items:center;justify-content:center;padding:16px}#lg form{background:#fff;border-radius:12px;padding:22px;width:100%;max-width:340px;color:#17202c;font:16px/1.5 sans-serif}#lg h2{margin:0 0 12px;font-size:18px}#lg input{width:100%;padding:11px;margin:4px 0 10px;border:1px solid #b9c3d2;border-radius:8px;font:inherit}#lg button{width:100%;padding:13px;border:0;border-radius:8px;background:#1f3a5f;color:#fff;font:700 17px sans-serif}#lgm{color:#b3261e;font-size:14px;min-height:20px}');
    const box=el('div');box.id='lg';
    box.innerHTML='<form><h2>자재창고 WMS 로그인</h2><label>아이디<input id="lgid" autocomplete="username" autocapitalize="off"></label><label>비밀번호<input id="lgpw" type="password" autocomplete="current-password"></label><div id="lgm" role="alert"></div><button>로그인</button></form>';
    document.head.append(css);document.body.append(box);
    box.querySelector('form').onsubmit=async e=>{e.preventDefault();$('lgm').textContent='';
      try{const d=await call('login',{id:$('lgid').value,pw:$('lgpw').value});TOKEN=d.token;store.set('wms_token',d.token);store.set('wms_user',JSON.stringify(d.user));box.remove();css.remove();_login=null;res(d.user)}
      catch(err){$('lgm').textContent=err.message}};
    setTimeout(()=>$('lgid').focus(),50);
  });
  return _login;
}
// 이전 화면 코드와 호환: login(true)=관리자 권한 확인
async function login(admin){await ensureLogin();if(admin)need('admin');return me().role}
async function api(path,body){
  const [p,qs]=path.split('?');let action=p.replace('/api/','').replace(/\//g,'.');
  if(body!==undefined&&action==='item')action='item.save';
  const params=body!==undefined?body:Object.fromEntries(new URLSearchParams(qs||''));
  await ensureLogin();
  try{return await call(action,params)}
  catch(e){if(e.status===401){clearAuth();await ensureLogin();return call(action,params)}throw e}
}
async function changePassword(){
  const o=prompt('현재 비밀번호');if(o===null)return;const n=prompt('새 비밀번호 (6자 이상)');if(n===null)return;
  try{const r=await api('/api/password',{old:o,'new':n});TOKEN=r.token;store.set('wms_token',r.token);alert('비밀번호를 바꿨습니다')}catch(e){alert(e.message)}
}
// 스캔 주소(라벨 QR이 여는 페이지)
function homeUrl(){return new URL('m.html',location.href).href}
function scanUrl(){return new URL('scan.html',location.href).href}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});

// 화면 가운데 '불러오는 중' 안내 (왼쪽 메뉴는 가리지 않습니다)
function busy(msg){let o=document.getElementById('busy');
  if(!msg){if(o)o.hidden=true;return}
  if(!o){const st=document.createElement('style');st.textContent='#busy{position:fixed;top:0;right:0;bottom:0;left:var(--sbw,0px);z-index:30;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#f3f5f8d9;color:#14243d;font-weight:700;font-size:17px;text-align:center;padding:16px}#busy[hidden]{display:none}#busy i{width:42px;height:42px;border:4px solid #c9d4e4;border-top-color:#2f6db3;border-radius:50%;animation:bz .8s linear infinite}#busy small{font-weight:400;color:#5a6678;font-size:13px}@keyframes bz{to{transform:rotate(360deg)}}';document.head.append(st);
    o=document.createElement('div');o.id='busy';o.setAttribute('role','status');o.innerHTML='<i></i><span></span><small>서버에서 최신 정보를 가져오고 있습니다</small>';document.body.append(o)}
  o.querySelector('span').textContent=msg;o.hidden=false}
// 작업이 delay(ms)보다 오래 걸릴 때만 안내를 띄웁니다 (순식간에 끝나는 작업은 깜빡이지 않게)
async function withBusy(p,msg,delay){let on=false;const t=setTimeout(()=>{on=true;busy(msg)},delay===undefined?250:delay);try{return await p}finally{clearTimeout(t);if(on)busy(false)}}
