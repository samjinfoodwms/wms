// 예상 수량 · 자재 예상 사용량 · 회전일 계산 (브라우저/노드 공용)
(function(root){
const pad=n=>String(n).padStart(2,'0');
function prevMonth(m){let[y,mo]=m.split('-').map(Number);mo--;if(mo<1){mo=12;y--}return y+'-'+pad(mo)}
function lastYear(m){const[y,mo]=m.split('-');return(Number(y)-1)+'-'+mo}
function curMonth(d){d=d||new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)}
// 제품별 예상 수량 = 작년 당월과 전월 중 큰 값 (수정값이 있으면 수정값이 최종)
function products(P,month){
  const ly=lastYear(month),pm=prevMonth(month),A=new Map(),B=new Map(),info=new Map();
  for(const[mo,map]of[[ly,A],[pm,B]])for(const r of P.months[mo]||[]){map.set(r[0],(map.get(r[0])||0)+r[3]);if(!info.has(r[0]))info.set(r[0],{name:r[1],type:r[2]})}
  const ov=(P.ovr&&P.ovr[month])||{};
  const codes=new Set([...A.keys(),...B.keys(),...Object.keys(ov)]);
  const out=[];
  for(const c of codes){const a=A.get(c)||0,b=B.get(c)||0,base=Math.max(a,b),has=Object.prototype.hasOwnProperty.call(ov,c);
    const i=info.get(c)||{};out.push({code:c,name:i.name||'',type:i.type||'',ly:a,pm:b,base,ovr:has?ov[c]:null,final:has?ov[c]:base})}
  return{list:out,ly,pm,haveLy:!!(P.months[ly]&&P.months[ly].length),havePm:!!(P.months[pm]&&P.months[pm].length)};
}
// 제품별 최종 수량 × BOM → 자재별 월 예상 사용량
function usage(idx,list){
  const u=new Map(),noBom=[];
  for(const p of list){if(!(p.final>0))continue;
    if(!idx.byP.has(p.code)){if(p.type==='제품')noBom.push(p);continue}
    for(const l of BOM.explode(idx,p.code,p.final).leaves)u.set(l.code,(u.get(l.code)||0)+l.qty)}
  return{usage:u,noBom};
}
function turnover(stock,monthUse,workdays){if(!(monthUse>0))return null;return stock/(monthUse/workdays)}
const api={prevMonth,lastYear,curMonth,products,usage,turnover};
if(typeof module!=='undefined')module.exports=api;else root.PLAN=api;
})(typeof window!=='undefined'?window:globalThis);
