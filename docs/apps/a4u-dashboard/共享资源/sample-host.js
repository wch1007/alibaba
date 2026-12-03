'use strict';
// Local adapter for the original V8 shell. Every displayed record is synthetic.
if (!['8','8.0','80'].includes(new URLSearchParams(location.search).get('beta'))) {
  const route=new URL(location.href);route.searchParams.set('beta','8.0');route.searchParams.set('bound','1');location.replace(route.href);
}
const v8=true, currentTab='overview', expertIds=['intl','manager'];
const names={intl:'国际站生意助手',manager:'电商管家'};
const getExpert=id=>({id,name:names[id]});
const avatar=(id,size=32)=>'<span class="avatar" style="width:'+size+'px;height:'+size+'px" aria-label="'+names[id]+'">'+I(id==='intl'?'shop':'box')+'</span>';
const B31={deck,avatar,icon:I};
const ASSETS={LOGO_SRC:'共享资源/alibaba.svg'};
const QUERY_GROUPS={'店铺分析':[['比较最近一周的流量来源'],['分析店铺商机漏斗']],'客户接待':[['查看近七天的接待情况']],'市场洞察':[['盘点本周的市场变化']]};
const sampleScope={id:'intl:sample',name:'公开示例店铺',badge:'国际站'};
const samplePeriod={start:'11月25日',end:'12月1日'};
const B60={currentScope:()=>sampleScope,period:()=>samplePeriod,isIntl:()=>S.selectedExpert==='intl',scopeEntry:()=>sampleScope};
const B60Data={stores:[sampleScope]};
const S={view:'home',selectedExpert:'intl',store:sampleScope.id,cat:'店铺分析',bound:new URLSearchParams(location.search).get('bound')!=='0',draft:'',refs:[],betaThreads:[]};
let expanded=false,latest=null,statusTimer;
function toast(msg){const bar=document.querySelector('#sample-status');bar.textContent=msg;clearTimeout(statusTimer);statusTimer=setTimeout(()=>bar.textContent='',3200)}
const AW={accountHTML:()=>'<span class="sample-note">公开演示 · 虚构店铺与指标</span>',boards:{close:()=>{DashboardV8.leave();S.view='home';render()}}};
const DashboardV7Routes={routeFor:()=>({skillId:'sample-analysis',skillName:'经营分析示例',instruction:'比较来源与转化。'}),queryFor:(r,c)=>'请分析「'+c.title+'」在'+c.period.start+'至'+c.period.end+'的变化。'};
function openBoard(){
  S.view='board';const url=new URL(location.href);url.searchParams.set('entry',S.selectedExpert==='manager'?'manager':'intl');history.replaceState(null,'',url);render();
}
const DashboardV7={tab:()=>currentTab,frame:()=>document.querySelector('iframe'),openIntl:openBoard,openManager:openBoard,submitTask:task=>{
  latest=task;
  // The source dock announces submission after it writes to the host. Keep the dock mounted until then.
  queueMicrotask(()=>{S.view='conversation';render()});
}};
function render(){
  const root=document.querySelector('#workspace');
  if(S.view==='home'){root.innerHTML=DashboardV8.home();return}
  if(S.view==='board'){
    root.innerHTML='<section class="v7-native-workspace">'+nativeHeader()+nativeBoard(sampleScope.id)+DashboardV8.surface()+'</section>';
    root.querySelector('.v7-native-navigation .v7-template-management')?.remove();
    return;
  }
  root.innerHTML=topbar()+'<article class="sample-task"><small>公开演示 · 本地任务</small><h1>已提交看板问题</h1><p>'+esc(latest.query)+'</p><h2>引用资料</h2>'+(latest.references?.length?'<ul>'+latest.references.map(r=>'<li>'+esc(r.title)+'</li>').join('')+'</ul>':'<p>本次问题未附带引用。</p>')+'<button type="button" data-return-board>返回店铺看板</button> <button type="button" data-new-home>返回助手首页</button></article>';
}
document.addEventListener('input',e=>{if(e.target.matches('[data-input="query"]')){S.draft=e.target.value;document.querySelector('[data-action="send"]').disabled=!S.draft.trim()}});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const data=b.dataset;
  if('b31Deck'in data||'b31All'in data){expanded=!expanded;render()}
  if('b31SelectExpert'in data||'b31ExpertInfo'in data){S.selectedExpert=data.b31SelectExpert||data.b31ExpertInfo;expanded=false;render()}
  if('queryIndex'in data||'b31Prompt'in data){S.draft=data.b31Prompt||QUERY_GROUPS[S.cat][+data.queryIndex][0];render();document.querySelector('[data-input=query]').focus()}
  if('cat'in data){S.cat=data.cat;render()}
  if(data.action==='send' && S.draft.trim()){latest={query:S.draft,references:[]};S.draft='';S.view='conversation';render()}
  if('returnBoard'in data)openBoard();
  if('newHome'in data){AW.boards.close();const u=new URL(location.href);u.searchParams.delete('entry');history.replaceState(null,'',u)}
  if('v7Refresh'in data){render();toast('已刷新公开样例')}
  if(data.action==='binding'){S.bound=true;render();toast('已关联公开示例店铺')}
  if(data.action==='nav'||'awAccount'in data)toast('当前账号：公开演示用户');
  if(data.action==='add-reference')openBoard();
});
window.addEventListener('message',e=>{
  // Only accept the active, sandboxed local report frame.
  if(e.source!==DashboardV7.frame()?.contentWindow||!e.data||typeof e.data!=='object')return;
  if(e.data.type==='sample:pick'){
    const key=e.data.key;
    if(!['traffic','funnel','orders'].includes(key))return;
    const title={traffic:'流量来源',funnel:'商机漏斗',orders:'经营待办'}[key];
    const period={start:e.data.days===30?'11月2日':samplePeriod.start,end:samplePeriod.end};
    DashboardV8.pick({key:key+'-'+(e.data.days===30?'30':'7'),context:{title,scopeLabel:sampleScope.name,scopeId:sampleScope.id,module:key,period,data:{}},route:DashboardV7Routes.routeFor()});
  } else if(e.data.type.startsWith('b80:')) DashboardV8.receive(e.data);
});
if(new URLSearchParams(location.search).has('entry'))S.view='board';
render();
