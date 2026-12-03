'use strict';
const account='intl-sample';
const scopes=['搜索','直接访问','站内推荐','其他来源'];
function dataset(days){
  const sources=scopes.map((name,i)=>({name,visitors:(4-i)*days*3,inquiries:(4-i)*days,tm:4-i,overlap:1}));
  const total=sources.reduce((sum,s)=>sum+s.visitors,0);
  return {traffic:{customType:'sources',sources,total},funnel:{customType:'funnel',stages:[['访客',total,'人'],['商机',days*10,'人'],['成交买家',days,'人']]},orders:{customType:'backlog',backlog:{rfq:4,replies:3,orders:[2,1],statuses:['待发货','待确认']}}};
}
const data={7:dataset(7),30:dataset(30)};
const ranges=Object.fromEntries(Object.entries(data).map(([days,v])=>[days,{topics:[{id:'traffic',panels:[v.traffic]}]}]));
window.COMMERCE_DASHBOARD_DATA={accounts:{platforms:[{accounts:[{storeAccountId:account}]}]},stores:{[account]:{views:{overview:{ranges}}}}};
window.B60_CONFIG={range:7,scope:'intl:sample',intlModel:true,v7:true,questions:{}};
let period=7;
function draw(){
  const model=data[period],ui=window.B60IntlUI;
  const cards=[['traffic','流量来源'],['funnel','商机漏斗'],['orders','经营待办']];
  document.querySelector('#content').innerHTML='<header><small>公开示例店铺</small><h1>店铺经营概览</h1><div class="period">'+[7,30].map(d=>'<button data-range="'+d+'" class="'+(d===period?'is-active':'')+'">近 '+d+' 天</button>').join('')+'</div></header>'+cards.map(([key,title])=>'<section class="analysis-card" data-report-id="'+key+'"><header><h2>'+title+'</h2><button data-select="'+key+'">引用此模块</button></header>'+ui.renderPanel(model[key])+'</section>').join('');
  ui.enhance();
}
window.addEventListener('DOMContentLoaded',draw);
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-range')){period=+b.dataset.range;B60_CONFIG.range=period;draw();parent.postMessage({type:'b80:period',period:{start:period===7?'11月25日':'11月2日',end:'12月1日'}},'*')}
  const key=b.dataset.select||('b60Todo'in b.dataset?'orders':null);
  if(key)parent.postMessage({type:'sample:pick',key,days:period},'*');
});
window.addEventListener('message',e=>{
  if(e.source!==parent||!e.data)return;
  if(e.data.type==='b80:marks'){
    document.querySelectorAll('[data-select]').forEach(b=>{const mark=e.data.refs.find(item=>item.key===b.dataset.select+'-'+period);b.textContent=mark?'已引用 '+mark.no:'引用此模块';b.setAttribute('aria-pressed',Boolean(mark))});
  }
  if(e.data.type==='b80:focus-ref'){
    const [key,days]=String(e.data.key).split('-');
    if(Number(days)!==period){parent.postMessage({type:'b80:locate-missing'},'*');return}
    document.querySelector('[data-select="'+CSS.escape(key)+'"]')?.scrollIntoView({block:'center',behavior:'smooth'});
  }
  if(e.data.type==='b80:wheel')window.scrollBy(0,e.data.delta);
});
