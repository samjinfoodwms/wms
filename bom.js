// BOM 계산 엔진 + 엑셀 읽기 (브라우저/노드 공용). 화면에서 계산하므로 서버 부담이 없습니다.
(function(root){
const COLS=['rev','start','pcode','pname','pspec','ptype','pcat','punit','pqty','ccode','cname','cspec','ctype','ccat','cunit','need','loss','req'];
const HEAD={rev:'Rev.차수',start:'적용시작일',pcode:'모품목코드',pname:'모품목명',pspec:'규격',ptype:'구분',pcat:'대분류',punit:'단위',pqty:'생산량',
 ccode:'자품목코드',cname:'자품목명',cspec:'자품목규격',ctype:'자품목구분',ccat:'자품목대분류',cunit:'자품목단위',need:'생산소요량',loss:'Loss(%)',req:'실소요량'};

// ---------- 엑셀 읽기 ----------
async function parseBom(file){
  const buf=new Uint8Array(await file.arrayBuffer());let z;
  try{z=fflate.unzipSync(buf)}catch(e){throw new Error('.xlsx 파일을 읽을 수 없습니다')}
  if(!z['xl/workbook.xml'])throw new Error('.xlsx 파일을 읽을 수 없습니다');
  const dec=new TextDecoder(),dom=n=>new DOMParser().parseFromString(dec.decode(z[n]),'application/xml');
  const txt=el=>[...el.getElementsByTagName('t')].filter(t=>t.parentNode.nodeName!=='rPh').map(t=>t.textContent).join('');
  const ci=ref=>{let n=0;for(const ch of ref){if(!/[A-Za-z]/.test(ch))break;n=n*26+ch.toUpperCase().charCodeAt(0)-64}return n-1};
  const shared=[];if(z['xl/sharedStrings.xml'])for(const si of dom('xl/sharedStrings.xml').getElementsByTagName('si'))shared.push(txt(si));
  const rels={};for(const r of dom('xl/_rels/workbook.xml.rels').getElementsByTagName('Relationship'))rels[r.getAttribute('Id')]=r.getAttribute('Target');
  for(const s of dom('xl/workbook.xml').getElementsByTagName('sheet')){
    const rid=s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')||s.getAttribute('r:id');
    let t=rels[rid];if(!t)continue;t=t.startsWith('/')?t.slice(1):'xl/'+t;if(!z[t])continue;
    const d=dom(t);let head=null;const out=[];const warns=[];let noChild=0,skipped=0;
    for(const row of d.getElementsByTagName('row')){
      const rn=+row.getAttribute('r')||0,cells={};
      for(const c of row.getElementsByTagName('c')){
        const ty=c.getAttribute('t'),v=c.getElementsByTagName('v')[0];let val;
        if(ty==='inlineStr')val=txt(c);else if(!v||ty==='e')continue;else if(ty==='s')val=shared[+v.textContent];else val=v.textContent;
        cells[ci(c.getAttribute('r'))]=String(val).trim();
      }
      if(!head){
        const names={};for(const k in cells)names[cells[k].replace(/\s/g,'')]=+k;
        if('모품목코드' in names&&'자품목코드' in names&&'실소요량' in names){head={};for(const k of COLS){const i=names[HEAD[k].replace(/\s/g,'')];head[k]=i===undefined?null:i}}
        else if(rn>30)break;
        continue;
      }
      const g=k=>head[k]===null?'':(cells[head[k]]||'');
      const pcode=g('pcode').replace(/\.0$/,''),ccode=g('ccode').replace(/\.0$/,'');
      if(!pcode&&!ccode)continue;            // 빈 줄, 머리글 아래 보조 제목줄
      if(!pcode){skipped++;continue}
      if(!ccode){noChild++;continue}          // 자품목이 비어 있는 행
      const n=k=>{const s=g(k).replace(/,/g,'');return s===''?NaN:Number(s)};
      let pqty=n('pqty'),need=n('need'),loss=n('loss'),req=n('req');
      if(!(pqty>0))pqty=1;
      if(!isFinite(need))need=isFinite(req)?req:0;
      if(!isFinite(loss)||loss<=0)loss=100;
      if(!isFinite(req))req=need/(loss/100);
      let start=g('start');if(/^\d{5}(\.\d+)?$/.test(start))start=new Date((Number(start)-25569)*864e5).toISOString().slice(0,10);else start=start.slice(0,10);
      out.push([g('rev'),start,pcode,g('pname'),g('pspec'),g('ptype'),g('pcat'),g('punit'),pqty,ccode,g('cname'),g('cspec'),g('ctype'),g('ccat'),g('cunit'),need,loss,req]);
    }
    if(head){if(noChild)warns.push('자품목코드가 비어 있어 제외한 행: '+noChild+'개');if(skipped)warns.push('모품목코드가 비어 있어 제외한 행: '+skipped+'개');return{sheet:s.getAttribute('name'),rows:out,warns}}
  }
  throw new Error("'모품목코드', '자품목코드', '실소요량' 열이 있는 시트를 찾지 못했습니다");
}

// ---------- 계산 ----------
function build(list){  // list: 서버가 준 배열 행들
  const rows=list.map(r=>{const o={};COLS.forEach((k,i)=>o[k]=r[i]);return o});
  const byP=new Map(),byC=new Map();
  for(const r of rows){let p=byP.get(r.pcode);if(!p){p={code:r.pcode,rows:[],rev:-1,revs:new Set()};byP.set(r.pcode,p)}p.revs.add(r.rev)}
  // 모품목마다 가장 높은 Rev(같으면 적용시작일이 늦은 것)만 사용
  const best=new Map();
  for(const r of rows){const rv=Number(r.rev)||0,key=rv*1e0+'|'+r.start,b=best.get(r.pcode);
    if(!b||rv>b.rv||(rv===b.rv&&r.start>b.start))best.set(r.pcode,{rv,start:r.start,rev:r.rev})}
  for(const r of rows){const b=best.get(r.pcode);if(r.rev!==b.rev||r.start!==b.start)continue;
    const p=byP.get(r.pcode);p.rows.push(r);p.name=r.pname;p.spec=r.pspec;p.type=r.ptype;p.cat=r.pcat;p.unit=r.punit;p.pqty=r.pqty;p.rev=r.rev;p.start=r.start;
    let c=byC.get(r.ccode);if(!c){c={code:r.ccode,name:r.cname,type:r.ctype,cat:r.ccat,unit:r.cunit,spec:r.cspec,uses:[]};byC.set(r.ccode,c)}c.uses.push(r)}
  const idx={rows,byP,byC,parents:[...byP.values()].sort((a,b)=>a.code<b.code?-1:1),cache:new Map()};
  return idx;
}
// code 1개를 qty만큼 만들 때 필요한 하위 자재. 하위에 BOM이 있는 품목(반제품·세트)은 계속 풀어서 자재(잎)까지 내려갑니다.
function explode(idx,code,qty){
  const leaves=new Map(),warns=[],tree=[];
  const walk=(c,q,depth,path)=>{
    const p=idx.byP.get(c);if(!p)return;
    for(const r of p.rows){
      const need=q*r.req/p.pqty;
      const sub=idx.byP.get(r.ccode);
      const node={level:depth,code:r.ccode,name:r.cname,type:r.ctype,unit:r.cunit,qty:need,spec:r.cspec,cat:r.ccat,expanded:false};
      tree.push(node);
      if(sub&&!path.has(r.ccode)&&depth<12){node.expanded=true;path.add(r.ccode);walk(r.ccode,need,depth+1,path);path.delete(r.ccode)}
      else{
        if(sub&&path.has(r.ccode))warns.push('순환 참조: '+r.ccode+' ('+r.cname+')');
        else if(r.ctype==='반제품')warns.push('반제품 BOM 없음: '+r.ccode+' '+r.cname);
        let l=leaves.get(r.ccode);if(!l){l={code:r.ccode,name:r.cname,type:r.ctype,cat:r.ccat,unit:r.cunit,spec:r.cspec,qty:0};leaves.set(r.ccode,l)}
        l.qty+=need;
      }
    }
  };
  walk(code,qty,0,new Set([code]));
  return{leaves:[...leaves.values()],tree,warns:[...new Set(warns)]};
}
// 완제품 1단위당 자재 소요 (캐시)
function perUnit(idx,code){let v=idx.cache.get(code);if(!v){const p=idx.byP.get(code);v=explode(idx,code,p?p.pqty:1);idx.cache.set(code,v)}return v}
// 자재가 어느 모품목에 얼마나 들어가는지: 직접 사용처 + 최종 제품 기준(1단위당)
function whereUsed(idx,code){
  const c=idx.byC.get(code);const direct=c?c.uses.map(r=>({pcode:r.pcode,pname:r.pname,ptype:r.ptype,punit:r.punit,pqty:r.pqty,req:r.req,cunit:r.cunit})):[];
  const finals=[];
  for(const p of idx.parents){if(p.type!=='제품')continue;
    const l=perUnit(idx,p.code).leaves.find(x=>x.code===code);
    if(l)finals.push({pcode:p.code,pname:p.name,punit:p.unit,pqty:p.pqty,qty:l.qty/p.pqty,unit:l.unit})}
  return{direct,finals};
}
const api={parseBom,build,explode,perUnit,whereUsed,COLS};
if(typeof module!=='undefined')module.exports=api;else root.BOM=api;
})(typeof window!=='undefined'?window:globalThis);
