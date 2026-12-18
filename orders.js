// 수주상세현황 엑셀(수만 행)을 읽어 월·품목별 수주량으로 합산합니다. (브라우저/노드 공용, fflate 필요)
// 큰 파일이라 필요한 열(수주일자, 품목코드, 품목명, 품목구분, 수주량, 단위, Box입수)만 골라 읽습니다.
(function(root){
const NEED={date:'수주일자',code:'품목코드',name:'품목명',type:'품목구분',qty:'수주량',unit:'단위',box:'Box입수'};
function colIdx(s){let n=0;for(const ch of s)n=n*26+ch.charCodeAt(0)-64;return n-1}
const unesc=s=>s.indexOf('&')<0?s:s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
function monthOf(serial){const d=new Date((serial-25569)*864e5);return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')}

async function parseOrders(file,onProgress){
  const buf=file instanceof Uint8Array?file:new Uint8Array(await file.arrayBuffer());
  let names;try{names=fflate.unzipSync(buf,{filter:f=>f.name==='xl/workbook.xml'||f.name==='xl/_rels/workbook.xml.rels'||f.name==='xl/sharedStrings.xml'})}catch(e){throw new Error('.xlsx 파일을 읽을 수 없습니다')}
  const dec=new TextDecoder();
  // 첫 번째 시트 파일 찾기
  const wb=dec.decode(names['xl/workbook.xml']||new Uint8Array()),rl=dec.decode(names['xl/_rels/workbook.xml.rels']||new Uint8Array());
  const rid=(wb.match(/<sheet [^>]*r:id="([^"]+)"/)||[])[1];let target='worksheets/sheet1.xml';
  if(rid){const m=rl.match(new RegExp('<Relationship [^>]*Id="'+rid+'"[^>]*>'));if(m){const t=(m[0].match(/Target="([^"]+)"/)||[])[1];if(t)target=t.replace(/^\//,'').replace(/^xl\//,'')}}
  const sstXml=names['xl/sharedStrings.xml']?dec.decode(names['xl/sharedStrings.xml']):'';
  const sst=[];const re=/<si>([\s\S]*?)<\/si>/g;let mm;
  while((mm=re.exec(sstXml))){const inner=mm[1].replace(/<rPh[\s\S]*?<\/rPh>/g,'');let s='',t;const tr=/<t[^>]*>([\s\S]*?)<\/t>/g;while((t=tr.exec(inner)))s+=t[1];sst.push(unesc(s))}
  let sheet;try{sheet=fflate.unzipSync(buf,{filter:f=>f.name==='xl/'+target})['xl/'+target]}catch(e){throw new Error('시트를 읽을 수 없습니다')}
  if(!sheet)throw new Error('시트를 찾지 못했습니다');
  // 청크 단위로 행을 읽습니다
  const CH=4*1024*1024,td=new TextDecoder();let rest='',cols=null;const months={};let nrows=0,skipped=0,done=0;
  const cellRe=/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
  function rowText(r){
    cellRe.lastIndex=0;const cells={};let c;
    while((c=cellRe.exec(r))){
      const ci=colIdx(c[1]);if(cols&&!cols.has(ci))continue;
      const inner=c[3];if(!inner)continue;const v=inner.match(/<v>([\s\S]*?)<\/v>/);if(!v)continue;
      const t=c[2].match(/ t="(\w+)"/);cells[ci]=t&&t[1]==='s'?sst[+v[1]]:t&&t[1]==='inlineStr'?'':unesc(v[1]);
    }
    return cells;
  }
  let H=null;
  for(let off=0;off<sheet.length;off+=CH){
    rest+=td.decode(sheet.subarray(off,Math.min(off+CH,sheet.length)),{stream:off+CH<sheet.length});
    const cut=rest.lastIndexOf('</row>');if(cut<0)continue;
    const body=rest.slice(0,cut+6);rest=rest.slice(cut+6);
    const rr=/<row [^>]*>([\s\S]*?)<\/row>/g;let m;
    while((m=rr.exec(body))){
      if(!H){
        const cells=rowText(m[1]);const byName={};for(const k in cells)byName[String(cells[k]).replace(/\s/g,'')]=+k;
        if(NEED.code.replace(/\s/g,'') in byName&&NEED.qty in byName&&NEED.date in byName){H={};for(const k in NEED)H[k]=byName[NEED[k]]===undefined?null:byName[NEED[k]];cols=new Set(Object.values(H).filter(v=>v!==null))}
        continue;
      }
      const c=rowText(m[1]);const code=c[H.code];if(!code){continue}
      const serial=Number(c[H.date]);if(!isFinite(serial)||serial<30000){skipped++;continue}
      const q=Number(c[H.qty]);if(!isFinite(q)){skipped++;continue}
      const mo=monthOf(serial);const M=months[mo]||(months[mo]=new Map());
      let e=M.get(code);if(!e){e={code:code.replace(/\.0$/,''),name:'',type:'',q:0,box:0,boxn:0,unit:''};M.set(code,e)}
      e.q+=q;if(!e.name&&H.name!==null)e.name=c[H.name]||'';if(!e.type&&H.type!==null)e.type=c[H.type]||'';
      const u=H.unit!==null?c[H.unit]:'';if(u==='Box'){e.box+=q;e.boxn+=q*(Number(c[H.box])||0)}
      nrows++;
    }
    done=off+CH;if(onProgress)onProgress(Math.min(1,done/sheet.length));
    await new Promise(r=>setTimeout(r,0));
  }
  if(!H)throw new Error("'수주일자', '품목코드', '수주량' 열이 있는 시트를 찾지 못했습니다");
  return{months,nrows,skipped};
}
// Box 단위로 들어온 수주는 BOM 단위가 '봉' 같은 낱개 단위일 때 Box입수를 곱해 환산합니다
function effQty(e,bomUnit){return bomUnit&&bomUnit!=='Box'&&e.box>0&&e.boxn>0?e.q-e.box+e.boxn:e.q}
const api={parseOrders,effQty,monthOf};
if(typeof module!=='undefined')module.exports=api;else root.ORD=api;
})(typeof window!=='undefined'?window:globalThis);
