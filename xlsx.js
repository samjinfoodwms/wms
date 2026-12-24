// 엑셀(.xlsx)을 브라우저에서 읽어 품목코드·수량 열이 있는 시트를 찾아 돌려줍니다. (fflate 필요)
async function parseXlsx(file){
  const buf=new Uint8Array(await file.arrayBuffer());let z;
  try{z=fflate.unzipSync(buf)}catch(e){throw new Error('.xlsx 파일을 읽을 수 없습니다')}
  if(!z['xl/workbook.xml'])throw new Error('.xlsx 파일을 읽을 수 없습니다');
  const dec=new TextDecoder(),dom=n=>new DOMParser().parseFromString(dec.decode(z[n]),'application/xml');
  const ci=ref=>{let n=0;for(const ch of ref){if(!/[A-Za-z]/.test(ch))break;n=n*26+ch.toUpperCase().charCodeAt(0)-64}return n-1};
  const shared=[];
  if(z['xl/sharedStrings.xml'])for(const si of dom('xl/sharedStrings.xml').getElementsByTagName('si'))shared.push([...si.getElementsByTagName('t')].map(t=>t.textContent).join(''));
  const rels={};for(const r of dom('xl/_rels/workbook.xml.rels').getElementsByTagName('Relationship'))rels[r.getAttribute('Id')]=r.getAttribute('Target');
  const NAMES={qty:['자재창고','자재동','기초재고','재고수량','수량'],name:['품목명'],unit:['단위'],cat:['대분류'],safety:['안전재고'],loc:['적재위치','위치'],per:['입수량'],pack:['포장단위'],spec:['규격'],vendor:['업체명','업체','공급업체','공급사'],moq:['MOQ','최소발주수량','최소발주'],lead:['리드타임(일)','리드타임','리드타임일','납기일수'],poqty:['발주수량','발주재고','발주한재고','발주잔량'],poeta:['입고예정일','입고예정','입고예정일자']};
  const out=[];
  for(const s of dom('xl/workbook.xml').getElementsByTagName('sheet')){
    const rid=s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')||s.getAttribute('r:id');
    let t=rels[rid];if(!t)continue;t=t.startsWith('/')?t.slice(1):'xl/'+t;if(!z[t])continue;
    const d=dom(t);let head=null;const rows=[];
    for(const row of d.getElementsByTagName('row')){
      const rn=+row.getAttribute('r')||0,cells={};
      for(const c of row.getElementsByTagName('c')){
        const ty=c.getAttribute('t'),v=c.getElementsByTagName('v')[0];let val;
        if(ty==='inlineStr')val=[...c.getElementsByTagName('t')].map(x=>x.textContent).join('');
        else if(!v||v.textContent==null||ty==='e')continue;
        else if(ty==='s')val=shared[+v.textContent];else val=v.textContent;
        cells[ci(c.getAttribute('r'))]=String(val).trim();
      }
      if(!head){
        const names={};for(const k in cells)names[cells[k].replace(/\s/g,'')]=+k;
        const q=NAMES.qty.find(n=>n in names);
        if('품목코드' in names&&q!==undefined){
          head={code:names['품목코드'],qty:names[q]};
          for(const k of Object.keys(NAMES)){if(k==='qty')continue;const f=NAMES[k].find(n=>n in names);head[k]=f===undefined?null:names[f]}
        }else if(rn>30)break;
        continue;
      }
      const code=(cells[head.code]||'').replace(/\.0$/,'');
      if(!code)continue;
      const r={row:rn,code};for(const k in head)if(k!=='code')r[k]=head[k]===null?'':(cells[head[k]]||'');
      rows.push(r);
    }
    if(head)out.push({name:s.getAttribute('name'),rows});
  }
  return out;
}
