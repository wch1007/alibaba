const version = PLGV3Model.version || 3;
const usesV5Flow = version >= 5;
const isV4 = version >= 4;
const params = new URLSearchParams(location.search);
const returningDemo = isV4 && params.get('mode') === 'returning';
const dailySeries = usesV5Flow && params.get('mode') === 'daily';
const dailyV2 = dailySeries && params.get('version') === '2';
const dailyV3 = dailySeries && params.get('version') === '3';
const dailyV4 = dailySeries && params.get('version') === '4';
const dailyTaskRewards = dailyV3 || dailyV4;
const dailyVersion = dailyV4 ? 4 : dailyV3 ? 3 : dailyV2 ? 2 : 1;
const slgDesign = usesV5Flow && !returningDemo && !dailySeries;
const topDock = version === 6 && slgDesign;
const BASE_STORAGE_KEY = 'portfolio-' + (`afu-international-plg-v${version}`);
const STORAGE_KEY = returningDemo ? `${BASE_STORAGE_KEY}-returning` : dailySeries ? `${BASE_STORAGE_KEY}-daily${dailyVersion>1?`-v${dailyVersion}`:''}` : BASE_STORAGE_KEY;
const VERSION_PATH = `plg-v${version}.html`;
const CHECKLIST_LABEL = isV4 ? '新手任务' : '新手任务奖励';
const DOCK_REWARD_DURATION = 4500;
const NEWBIE_SEND_DURATION = 650;
const source = (params.get('src') || '').toLowerCase();
const merchantSources = new Set(['alibaba','alibaba.com','alibaba_com','sample_seller','intl']);
const isMerchant = merchantSources.has(source);
const canonicalSource = isMerchant ? 'alibaba' : source;
const taskIds = ['dashboard','opportunity','followup'];
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const icons = {arrow:'M5 12h14m-6-6 6 6-6 6',close:'m6 6 12 12M6 18 18 6',check:'m5 12 4 4L19 6',plus:'M12 5v14M5 12h14',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',clock:'M12 7v6l3 2M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0',gift:'M3 8h18v5H3zM5 13v8h14v-8M12 8v13M12 8C2 8 6-2 12 8c6-10 10 0 0 0',file:'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6',folder:'M3 6h7l2 3h9v12H3z',edit:'m16 3 5 5M4 20l4-1L21 6l-4-4L4 15v5',panel:'M3 4h18v16H3zM9 4v16',refresh:'M20 7A9 9 0 1 0 21 16M20 2v6h-6',search:'m21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a8 8 0 0 1 16 0v2',plugin:'M9 3h6v5h3a3 3 0 1 1 0 6h-3v7H9v-5H6a3 3 0 1 1 0-6h3z',support:'M4 13v-2a8 8 0 0 1 16 0v7h-5M4 12H2v6h4v-6M20 12h2v6h-4v-6',down:'m5 9 7 7 7-7',coin:'M19 6c0 2-3 4-7 4S5 8 5 6s3-4 7-4 7 2 7 4ZM5 6v12c0 2 3 4 7 4s7-2 7-4V6',chat:'M3 3h18v14H9l-6 4z'};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name] || icons.file}"/></svg>`;
const stamp = () => new Date().toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false});

function originalKnowledge() {
  try {
    const saved=JSON.parse(localStorage.getItem('portfolio-afu-custom-v1'));
    const documents={};
    for (const [id,document] of Object.entries(saved?.docs || {})) {
      if (!Object.hasOwn(AFU.docs,id) || typeof document?.text!=='string') continue;
      documents[`legacy-${id}`]={content:document.text,version:Number(document.version)||1,updatedAt:document.updated || AFU.generated,source:document.source || '定制包资料'};
    }
    return documents;
  } catch { return {}; }
}


function strategySnapshot() {
  const period=state.completed.dashboard?.config?.period || state.configs.dashboard.period;
  const summary=PLGNative.summary({...state,dashboardData:PLGV3Model.dashboardDemo,dashboardRange:period==='近7天'?7:30});
  return {...summary, values:[...summary.values], period, inquiryAnalyzed:Boolean(state.completed.followup)};
}

function taskDirective(id,config) {
  const directives={
    dashboard:`采集${config.period}的店铺流量、商机与交易指标，保留统计窗口和指标来源，积累可比较的历史数据后整理变化。`,
    opportunity:`围绕${config.keyword}和${config.markets}寻找采购需求，结合维修厂、分销商与车队等买家类型保留来源、适配信息和匹配依据。`,
    followup:`回看${config.period}的历史询盘，优先关注${config.focus}，结合采购数量、适配车型、OE 号与交期复盘沟通断点，形成潜客清单和下一步建议。`
  };
  return directives[id];
}

function executionCadence(id) {
  const plan=state.growth.schedules.find(item=>item.taskId===id && item.enabled);
  return plan?`已设置 ${plan.frequency} ${plan.time} 执行。`:'由你主动执行，需要时可设置定时任务。';
}

function prepareStrategyPackage() {
  if (state.strategyPackage?.profile?.shop===state.shop && state.strategyPackage.reportReady) return state.strategyPackage;
  const at=stamp();
  const profile={shop:state.shop, category:'汽车零部件及配件', products:state.configs.opportunity.keyword, markets:state.configs.opportunity.markets};
  const directives=Object.fromEntries(taskIds.map(id=>[id,taskDirective(id,state.configs[id])]));
  const profileContent=`商家经营档案\n\n店铺名称  ${profile.shop}\n主营类目  ${profile.category}\n主要产品  ${profile.products}\n目标市场  ${profile.markets}\n\n当前为示例店铺档案。商品适配、OE 号、认证、库存与交付信息待结合店铺资料核实。`;
  const strategyContent=`经营策略与执行约定\n\n数据采集\n${directives.dashboard}\n${executionCadence('dashboard')}\n\n全网商机开发\n${directives.opportunity}\n${executionCadence('opportunity')}\n\n潜客开发与跟进复盘\n${directives.followup}\n本次复盘范围为${state.configs.followup.period}，优先关注${state.configs.followup.focus}。\n\n商品与店铺经营\n优化标题时保留原始标题、修改理由和待核实属性；装修先提供模块预览；搬品发品先生成草稿，由商家确认素材与商品属性后发布。\n\n自动使用\n国际站生意助手执行任务时读取本档案、执行约定和诊断报告，并结合本次指令生成结果。时区为北京时间。`;
  state.strategyPackage={
    version:'1.0', revision:1, createdAt:at, reportAt:at, updatedAt:at,
    profile, directives, taskDefaults:JSON.parse(JSON.stringify(state.configs)),
    reportReady:true, reportProgress:3, snapshot:strategySnapshot(), consumedBy:{},
    documents:[
      {id:'profile',name:'商家经营档案.md',content:profileContent,status:'ready',revision:1,updatedAt:at},
      {id:'strategy',name:'经营策略与执行约定.md',content:strategyContent,status:'ready',revision:1,updatedAt:at},
      {id:'report',name:'店铺全面诊断报告.html',format:'HTML',content:'',status:'ready',revision:1,updatedAt:at}
    ]
  };
  refreshDiagnosisFile();
  return state.strategyPackage;
}

function refreshDiagnosisFile(targetState=state) {
  const record=targetState.strategyPackage?.documents?.find(document=>document.id==='report');
  if (!record || !targetState.strategyPackage.reportReady) return;
  record.name='店铺全面诊断报告.html';
  record.format='HTML';
  record.textContent=PLGDiagnosis.plainText(targetState);
  record.content=PLGDiagnosis.htmlDocument(targetState).replaceAll('plg.html?','plg-v3.html?');
}

function enrichStrategyReport(id) {
  const pack=state.strategyPackage;
  if (!pack?.reportReady || !['dashboard','followup'].includes(id)) return;
  pack.snapshot=strategySnapshot();
  pack.revision+=1;
  pack.updatedAt=stamp();
  const document=pack.documents.find(item=>item.id==='report');
  document.revision=pack.revision;
  document.updatedAt=pack.updatedAt;
  refreshDiagnosisFile();
}


function openKnowledge(id,editing=false) {
  if (id==='report') {openReport(); return;}
  const document=PLGKnowledge.get(state,id);
  const asset=['asset-design','asset-publishing'].includes(id);
  if (!document && !asset) return;
  state.knowledgePreview=id;
  state.knowledgeDocument=document?.folder==='strategy'?id:state.knowledgeDocument;
  state.libraryTab=asset?'materials':'personal';
  state.libraryFolder=document?.folder || state.libraryFolder;
  state.knowledgeEditing=Boolean(editing && document && id!=='report');
  state.knowledgeDraft=document?.content || '';
  state.knowledgeEditVersion=document?.version || 0;
  persist();
  render();
}

function saveKnowledge(content) {
  try {syncGrowth();} catch { /* Preserve the editor when browser storage is unavailable. */ }
  const id=state.knowledgePreview;
  const document=PLGKnowledge.get(state,id);
  if (!state.knowledgeEditing || !document || id==='report') return;
  if (!content.trim()) {toast('资料不能为空，请补充内容或取消修改。'); return;}
  if (document.version!==state.knowledgeEditVersion) {toast('资料版本已变化，请重新打开后修改。'); return;}
  const previousPackage=state.strategyPackage;
  const previousOverrides=state.knowledgeOverrides;
  if (content!==document.content) {
    const at=stamp();
    if (document.folder==='custom') {
      state.knowledgeOverrides={...previousOverrides,[id]:{content,version:document.version+1,updatedAt:at,source:'知识库编辑'}};
    } else {
      state.strategyPackage={...previousPackage,revision:previousPackage.revision+1,updatedAt:at,documents:previousPackage.documents.map(item=>item.id===id?{...item,content,revision:document.version+1,updatedAt:at,source:'知识库编辑'}:item)};
    }
  }
  if (!persist()) {
    state.strategyPackage=previousPackage;
    state.knowledgeOverrides=previousOverrides;
    toast('修改尚未保存，请下载资料后重试。');
    return;
  }
  state.knowledgeEditing=false;
  persist(); render(); toast('已保存，资料版本已更新。');
}

function downloadKnowledge(id) {
  const record=PLGKnowledge.get(state,id);
  if (!record) return;
  const type=record.format==='HTML'?'text/html;charset=utf-8':'text/markdown;charset=utf-8';
  const url=URL.createObjectURL(new Blob([record.content],{type}));
  const link=document.createElement('a');
  link.href=url;
  link.download=record.name;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

function openReportWindow() {
  const record=PLGKnowledge.get(state,'report');
  if (!record) return;
  const url=URL.createObjectURL(new Blob([record.content],{type:'text/html;charset=utf-8'}));
  window.open(url,'_blank','noopener,noreferrer');
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}


function freshState() {
  const startAtHome=topDock || returningDemo || dailySeries;
  return {
    version,source:canonicalSource,stage:'home',loggedIn:isMerchant,installed:isMerchant,giftClaimed:isMerchant,giftAt:stamp(),credits:isMerchant?500:0,
    bound:startAtHome,useSample:false,shop:dailySeries?'示例包装店':'示例服装店',storeUrl:'',connectionType:'connector',authError:'',onboardingScreen:'consent',parseProgress:0,
    introPhase:isMerchant && !startAtHome?'features':'',featureIndex:0,introSeen:startAtHome,
    chatDraft:'',draftTaskId:'',draftDailyId:'',draftDailyFiles:[],pendingTaskId:'',pendingScheduleTaskId:'',newbieCompletionSeen:false,
    draftFromNewbie:false,pendingNewbie:false,
    growth:PLGV3Model.createState(),growthEpoch:0,selectedRun:'',emailLaunches:{},selectedSubscription:'',
    poolLibraryOpen:false,poolReturnAfterBind:false,
    scheduleGrouping:'status',guide:true,sidebar:true,toolsOpen:false,sidebarGroup:'experts',homeCategory:dailySeries?'每日推荐':slgDesign?'店铺分析':'为你推荐',homeDeckExpanded:false,draft:'',selectedTask:'dashboard',
    completed:returningDemo || dailySeries?{dashboard:{config:{period:'近30天'}}}:{},runs:{},chatHistory:{dashboard:[],opportunity:[],followup:[]},schedules:{dashboard:false,opportunity:false,followup:false},
    configs:{dashboard:{period:'近30天',time:'09:00',frequency:'每天'},opportunity:{keyword:dailySeries?'咖啡包装袋':'发动机配件',markets:'美国、德国',time:'09:00',frequency:'每天'},followup:{period:'近90天',focus:'高意向未成交买家'}},
    dashboardRange:30,dashboardTab:'overview',collectionSelected:true,collectionEnabled:false,
    strategyPackage:null,knowledgeDocument:'profile',knowledgePreview:null,knowledgeEditing:false,knowledgeDraft:'',knowledgeEditVersion:0,knowledgeOverrides:originalKnowledge(),knowledgeArchiveImported:true,
    libraryFolder:'',libraryTab:'personal',librarySearch:'',reportView:'preview',reportZoom:100,reportReturnStage:'home'
  };
}

function loadState() {
  const initial = freshState();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || saved.version!==version || saved.source!==canonicalSource) {
      if (returningDemo) {
        const legacy=JSON.parse(localStorage.getItem(BASE_STORAGE_KEY));
        initial.growth=PLGV3Model.normalize({...initial.growth,runs:legacy?.growth?.runs?.filter(run=>run.dailyDate) || []});
      }
      return initial;
    }
    const restored = {...initial,...saved};
    delete restored.campExpanded;
    restored.growth = PLGV3Model.normalize(saved.growth);
    for (const key of ['selectedTasks','emailReminderOptIn','autoScheduleEnabled','newbieUIVersion','taskSchedules','taskScheduleTimes','taskScheduleDefaultsVersion','scheduleSelected','scheduleTime','demoDayOffset','campDay']) delete restored[key];
    restored.featureIndex = Math.max(0,Math.min(PLGV3Model.featureTaskIds.length-1,Number(saved.featureIndex)||0));
    restored.emailLaunches = saved.emailLaunches && typeof saved.emailLaunches==='object' ? saved.emailLaunches : {};
    if(restored.homeCategory==='店铺装修') restored.homeCategory='为你推荐';
    restored.scheduleGrouping = saved.scheduleGrouping==='expert'?'expert':'status';
    restored.knowledgeEditing = false;
    restored.knowledgeDraft = '';
    const previewStages=slgDesign?['starter']:usesV5Flow && returningDemo?['today']:[];
    if (!['home','chat','knowledge','report','dashboard','collection','schedules','pool',...previewStages].includes(restored.stage)) restored.stage='home';
    restored.poolLibraryOpen=Boolean(saved.poolLibraryOpen);
    restored.poolReturnAfterBind=Boolean(saved.poolReturnAfterBind);
    if (topDock && !restored.bound) {
      restored.bound=true;
      restored.stage='home';
      restored.introPhase='';
      restored.introSeen=true;
      restored.pendingTaskId='';
      restored.pendingNewbie=false;
      restored.pendingScheduleTaskId='';
      restored.poolReturnAfterBind=false;
    }
    if (restored.stage==='chat' && !restored.growth.runs.some(run=>run.id===restored.selectedRun)) {
      if (restored.draftTaskId && restored.chatDraft) {restored.draft=restored.chatDraft;restored.chatDraft='';}
      restored.stage='home';
    }
    if(restored.growth.runs.find(run=>run.id===restored.selectedRun)?.taskId==='decoration') restored.stage='home';
    if(isV4 && !returningDemo && !dailyTaskRewards && restored.growth.runs.find(run=>run.id===restored.selectedRun)?.dailyDate) restored.stage='home';
    if (restored.onboardingScreen==='waiting') restored.onboardingScreen='consent';
    refreshDiagnosisFile(restored);
    return restored;
  } catch {return initial;}
}

let state = loadState();
let dailyConfig = null;
let modal = null;
let runTimer = null;
let onboardingTimer = null;
let toastTimer = null;
let dockRewardTimer = null;
let dockReward = null;
let newbieSendTimer = null;
let dailyReminderTimer = null;
let storageWarning = false;
let mobileSidebar = false;
let dashboardExample = false;
let dockExpanded = usesV5Flow && state.bound && !returningDemo;
let dockPointerInside = false;
let slgExpertsExpanded = true;
let returnFocus = null;
let renderedView = '';
let scopeOpen = false;
let scopeRegion = 'coverage';
const experts = {intl:{name:'国际站生意助手',avatar:'intl-avatar.png'},design:{name:'设计专家',avatar:'designer-avatar.png'},opportunity:{name:'商机开发专家',avatar:'development-avatar.png'},negotiation:{name:'谈单专家',avatar:'negotiation-avatar.png'}};

function now() {return new Date();}
function syncGrowth() {
  const stored=JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (stored?.version!==version || stored.source!==canonicalSource) return;
  if ((stored.growthEpoch || 0)<(state.growthEpoch || 0)) return;
  state.emailLaunches={...stored.emailLaunches,...state.emailLaunches};
  if ((stored.growthEpoch || 0)>(state.growthEpoch || 0)) {
    state.growth=PLGV3Model.normalize(stored.growth);
    state.growthEpoch=stored.growthEpoch;
    state.completed={};
    state.strategyPackage=stored.strategyPackage || null;
  } else if ((stored.growthEpoch || 0)===(state.growthEpoch || 0)) state.growth=PLGV3Model.merge(state.growth,stored.growth);
  if (stored.strategyPackage && (!state.strategyPackage || stored.strategyPackage.revision>state.strategyPackage.revision)) state.strategyPackage=stored.strategyPackage;
  for (const [id,document] of Object.entries(stored.knowledgeOverrides || {})) {
    if (!state.knowledgeOverrides[id] || document.version>state.knowledgeOverrides[id].version) state.knowledgeOverrides[id]=document;
  }
  syncDerivedResults();
}
function syncDerivedResults() {
  const completed=state.growth.runs.filter(run=>run.status==='complete');
  for (const id of taskIds) state.schedules[id]=state.growth.schedules.some(plan=>plan.taskId===id && plan.enabled);
  const dashboard=completed.filter(run=>['dashboard','daily-insight'].includes(run.taskId)).at(-1);
  const followup=completed.filter(run=>run.taskId==='followup').at(-1);
  if (dashboard) state.completed.dashboard={finishedAt:dashboard.finishedAt,config:{...state.configs.dashboard}};
  if (followup) state.completed.followup={finishedAt:followup.finishedAt,config:{...state.configs.followup}};
  if (!isV4 && completed.some(run=>run.taskId==='strategy') && !state.strategyPackage?.reportReady) prepareStrategyPackage();
  if (state.strategyPackage?.reportReady && JSON.stringify(state.strategyPackage.snapshot)!==JSON.stringify(strategySnapshot())) enrichStrategyReport('dashboard');
}
function persist({reset=false}={}) {
  try {
    if (!reset) syncGrowth();
    syncDerivedResults();
    state.credits=creditBalance();
    localStorage.setItem(STORAGE_KEY,JSON.stringify(state));
    return true;
  } catch {
    if (!storageWarning) {storageWarning=true; toast('浏览器存储不可用，本次演示可继续。');}
    return false;
  }
}
function creditBalance() {
  return (state.giftClaimed?500:0)+PLGV3Model.earned(state.growth);
}
function toast(message,{sideReward=false,dailyReward=false}={}) {
  const node=document.querySelector('#toast');
  if (dailyReward) node.innerHTML=`<span class="daily-reward-check" aria-hidden="true">${icon('check')}</span><span>${escapeHTML(message)}</span>`;
  else node.textContent=message;
  node.classList.toggle('is-side-reward',sideReward);
  node.classList.toggle('is-daily-reward',dailyReward);
  node.classList.add('visible');
  clearTimeout(toastTimer);
  // Keep the reward visible for two seconds after the entrance transition.
  const duration=dailyReward ? 2000 + (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180) : 3500;
  toastTimer=setTimeout(()=>node.classList.remove('visible'),duration);
}
function showDockReward(runs) {
  const amount=runs.reduce((sum,run)=>sum+run.rewardGranted,0);
  const sidebarVisible=matchMedia('(max-width:760px)').matches?mobileSidebar:state.sidebar;
  if (slgDesign) {
    dockReward={amount};
    if (!topDock && !sidebarVisible) toast(`+${amount} 积分已到账。`,{sideReward:true});
    return;
  }
  const dashboardCollected=usesV5Flow && runs.some(run=>run.taskId==='dashboard' && run.autoBackground);
  const title=dashboardCollected?'已为您完成首次店铺数据的采集':runs.length===1
    ? `${runs[0].task.title}已${runs[0].newbieSentAt?'发送':'完成'}`
    : `${runs.length} 项新手任务已完成`;
  if (!sidebarVisible || modal || state.introPhase) {
    toast(`${title}，+${amount} 积分已到账。`,{sideReward:usesV5Flow});
    return;
  }
  clearTimeout(dockRewardTimer);
  dockReward={title,amount,shownAt:Date.now()};
  dockRewardTimer=setTimeout(()=>{
    dockRewardTimer=null;
    dockReward=null;
    const notice=document.querySelector('.v4-dock-reward');
    notice?.remove();
    if (usesV5Flow && PLGV3Model.newbieProgress(state.growth).complete) renderSidebar();
  },DOCK_REWARD_DURATION);
}
function navigate(stage) {
  modal=null;
  state.introPhase='';
  mobileSidebar=false;
  state.knowledgeEditing=false;
  state.stage=stage;
  persist(); render();
}
function showBinding() {
  state.introSeen=true;
  state.introPhase='bind';
  state.onboardingScreen='consent';
  modal=null;
  persist(); render();
}
function finishBinding() {
  const returnToPool=state.poolReturnAfterBind;
  const pendingTask=state.pendingTaskId;
  const pendingNewbie=state.pendingNewbie;
  const pendingScheduleTask=state.pendingScheduleTaskId;
  state.bound=true;
  state.introPhase=returnToPool || usesV5Flow?'':'tasks';
  if (usesV5Flow && !returningDemo && !returnToPool) {
    dockExpanded=true;
    if (!topDock) {
      state.sidebar=true;
      mobileSidebar=matchMedia('(max-width:760px)').matches;
    }
  }
  state.stage=returnToPool?'pool':'home';
  state.poolReturnAfterBind=false;
  state.pendingTaskId='';
  state.pendingNewbie=false;
  state.pendingScheduleTaskId='';
  startBackgroundTasks();
  if (pendingTask) {selectTask(pendingTask,{newbie:pendingNewbie});return;}
  persist(); render();
  if (pendingScheduleTask) {openScheduleSetup(pendingScheduleTask);return;}
  if (!returnToPool) maybeLaunchEmailTasks();
}
function withGrowthLock(operation, scope='pool') {
  const update=()=>{
    try {syncGrowth();} catch { /* Continue in this session when storage is unavailable. */ }
    return operation();
  };
  return navigator.locks?.request
    ? navigator.locks.request(`${STORAGE_KEY}-${scope}`,{mode:'exclusive'},update)
    : update();
}
function choosePoolTask(taskId,roundId,fromLibrary=false) {
  return withGrowthLock(()=>{
    let round=PLGV3Model.getPoolRound(state.growth);
    if (!round || round.id!==roundId) {
      toast('推荐内容已更新，请从当前任务卡中选择。');
      render();
      return null;
    }
    if (fromLibrary && ['complete','cancelled'].includes(round.status)) {
      round=PLGV3Model.refreshPool(state.growth,{roundId:round.id,now:now()});
    }
    const selected=round && PLGV3Model.selectPoolTask(state.growth,taskId,{roundId:round.id,fromLibrary,now:now()});
    if (selected) state.poolLibraryOpen=false;
    else toast('当前任务状态已变化，请按页面提示继续。');
    persist(); render();
    if (selected) document.querySelector(`[data-v3-pool-task="${taskId}"]`)?.focus();
    return selected;
  });
}
function openModal(type,details={}) {
  returnFocus=document.activeElement;
  modal={type,...details};
  renderModal();
}
function restartDemo() {
  scopeOpen=false;
  scopeRegion='coverage';
  clearInterval(runTimer);
  clearTimeout(onboardingTimer);
  clearTimeout(toastTimer);
  clearTimeout(dockRewardTimer);
  clearTimeout(dailyReminderTimer);
  clearTimeout(newbieSendTimer);
  runTimer=null;
  onboardingTimer=null;
  dockRewardTimer=null;
  dailyReminderTimer=null;
  newbieSendTimer=null;
  dockReward=null;
  dailyConfig=null;
  document.querySelector('#toast').classList.remove('visible');
  dockExpanded=topDock;
  dockPointerInside=false;
  slgExpertsExpanded=true;
  mobileSidebar=false;
  dashboardExample=false;
  renderedView='';
  returnFocus=null;
  PLGV3Publishing.resetDrafts();

  const growthEpoch=Math.max(Date.now(),state.growthEpoch+1);
  state=freshState();
  state.growthEpoch=growthEpoch;
  modal=null;

  const previousQuery=params.toString();
  for (const name of ['view','emailReminder','mailTask','mailSchedule']) params.delete(name);
  const query=params.toString();
  if (query!==previousQuery && typeof history!=='undefined') {
    history.replaceState(null,'',`${location.pathname}${query?`?${query}`:''}${location.hash}`);
  }

  persist({reset:true});
  render();
}
function closeModal() {
  const fileModal=modal?.type==='conversation-files' || modal?.type==='file-preview';
  const conversationStatus=fileModal && document.querySelector('.v3-conversation')?.dataset?.runStatus;
  if (modal?.type==='reset' || fileModal && conversationStatus && conversationStatus===activeRun()?.status) {
    modal=null;
    renderModal({focus:false});
    if (returnFocus?.isConnected) returnFocus.focus();
    return;
  }
  const returnToChecklist=modal?.returnToChecklist;
  modal=null;
  if (state.introPhase==='bind' && state.poolReturnAfterBind) {
    state.stage='pool';
    state.poolReturnAfterBind=false;
  }
  const wasSelectingTask=state.introPhase==='bind' && (state.pendingTaskId || state.pendingScheduleTaskId);
  if (wasSelectingTask) {state.pendingTaskId='';state.pendingNewbie=false;state.pendingScheduleTaskId='';}
  if (state.introPhase) {state.introSeen=true; state.introPhase='';}
  if (!usesV5Flow && (returnToChecklist || wasSelectingTask)) state.introPhase='tasks';
  clearTimeout(onboardingTimer); onboardingTimer=null;
  persist(); render();
  if (returnFocus?.isConnected) returnFocus.focus();
}
function openCamp() {
  if (returningDemo) return;
  if (dailySeries) {state.homeCategory='每日推荐';navigate('home');return;}
  if (usesV5Flow) {
    if (!state.bound) {showBinding();return;}
    if (PLGV3Model.newbieExpired(state.growth,now())) return;
    dockExpanded=true;
    if (!topDock) {
      state.sidebar=true;
      mobileSidebar=matchMedia('(max-width:760px)').matches;
    }
  }
  startBackgroundTasks();
  state.introPhase=usesV5Flow?'':'tasks';
  modal=null;
  persist(); render();
}
function startBackgroundTasks() {
  if (!state.bound || returningDemo || dailySeries) return;
  PLGV3Model.ensureBackground(state.growth,{now:now(),shop:state.shop,profile:contextSnapshot()});
}
function selectTask(taskId,{newbie=false}={}) {
  const task=PLGV3Model.getTask(taskId);
  if (!task || newbieSendTimer!==null) return;
  if (usesV5Flow && newbie && PLGV3Model.newbieExpired(state.growth,now())) return;
  if (!state.bound) {state.pendingTaskId=taskId;state.pendingNewbie=newbie;showBinding();return;}
  if (topDock && newbie) {
    const epoch=state.growthEpoch;
    return withGrowthLock(()=>{
      if (state.growthEpoch===epoch) return startTasks([taskId],{newbie:true});
    },'newbie-send');
  }
  const status=usesV5Flow && newbie
    ? PLGV3Model.newbieProgress(state.growth).tasks.find(item=>item.id===taskId)
    : PLGV3Model.taskStatus(state.growth,taskId);
  if (usesV5Flow && newbie && status?.completed) {openRun(status.run.id);return;}
  if (['running','waiting'].includes(status.status)) {openRun(status.run.id);return;}
  if (dailyV3) dailyConfig=null;
  if ((usesV5Flow && newbie) || state.draftTaskId!==taskId || !state.draft.trim()) state.draft=task.prompt;
  state.draftTaskId=taskId;
  state.draftDailyId='';
  state.draftDailyFiles=[];
  state.draftFromNewbie=newbie;
  state.introSeen=true;
  if (updateSlgComposer({focus:true})) {persist();return;}
  navigate('home');
  document.querySelector('#task-prompt')?.focus();
}
function openScheduleSetup(taskId,{runId='',template=false}={}) {
  const available=PLGV3Model.newScheduleTaskIds;
  if (taskId && !available.includes(taskId)) return;
  const id=taskId || available.find(id=>!state.growth.schedules.some(plan=>plan.taskId===id)) || available[0];
  if (!state.bound) {state.pendingScheduleTaskId=id;showBinding();return;}
  const task=PLGV3Model.getTask(id);
  const existing=state.growth.schedules.find(plan=>plan.taskId===id);
  const inConversation=state.stage==='chat' && !state.introPhase;
  const run=state.growth.runs.find(item=>item.id===(runId || (inConversation?state.selectedRun:'')) && item.taskId===id);
  const prompt=run?.prompt || (state.stage==='home' && state.draftTaskId===id ? state.draft : '');
  const returnToChecklist=state.introPhase==='tasks' || Boolean(modal?.returnToChecklist);
  const chooseTask=!taskId || Boolean(modal?.chooseTask);
  state.introPhase='';
  const draft=existing || {taskId:id,name:task.title,prompt:template ? task.prompt : prompt || task.prompt};
  openModal('schedule',{returnToChecklist,chooseTask,draft});
}
function openRun(id) {
  const run=PLGV3Model.open(state.growth,id);
  if (!run) return;
  if (state.selectedRun!==id) state.chatDraft='';
  state.selectedRun=id;
  navigate('chat');
}
function contextSnapshot() {
  return {shop:state.shop,category:dailySeries?'食品包装':'汽车零部件及配件',products:state.configs.opportunity.keyword,markets:state.configs.opportunity.markets,documents:(state.strategyPackage?.documents || []).map(doc=>({id:doc.id,name:doc.name,revision:doc.revision,content:doc.textContent || doc.content}))};
}
function sendPublishClarification(runId,prompt,{files=[],templateId=''}={}) {
  try {syncGrowth();} catch { /* Continue in the current session. */ }
  const run=PLGV3Model.resumePublish(state.growth,runId,{prompt,files,templateId,now:now()});
  if (!run) {
    const message='请先提供商品链接、附件、发品模板或具体商品资料。';
    const feedback=document.querySelector('#v3-publish-feedback');
    if (feedback) feedback.textContent=message;
    else toast(message);
    return;
  }
  PLGV3Publishing.clearDraft(runId);
  state.chatDraft='';
  openRun(run.id);
}
function startTasks(ids,{prompt='',parentRunId='',existingScheduleIds=[],poolRoundId='',subscription=null,newbie=false,quickOpportunity=false,dailyRequest=null}={}) {
  if (!state.bound) {
    if (poolRoundId) state.poolReturnAfterBind=true;
    showBinding();
    return;
  }
  try {
    syncGrowth();
  } catch { /* Continue with the current session if storage is unavailable. */ }
  const context={now:now(),shop:state.shop,profile:contextSnapshot()};
  const dailySubscription=quickOpportunity ? PLGV3Home.dailyOpportunityContext(prompt) : subscription;
  const recommended=dailyTaskRewards && Boolean(dailyRequest?.id) && !dailyRequest.publishing;
  const outcome=dailySubscription && !recommended ? PLGV3Model.startDailyOpportunity(state.growth,{...context,subscription:dailySubscription,prompt})
    : poolRoundId ? PLGV3Model.startPool(state.growth,{...context,roundId:poolRoundId,taskId:ids[0]})
    : PLGV3Model.start(state.growth,ids,{...context,schedule:false,day:0,prompt,parentRunId,newbie,
      publishCard:dailyV4 && Boolean(dailyRequest?.publishing),materialsFiles:dailyRequest?.files});
  const parent=parentRunId && state.growth.runs.find(run=>run.id===parentRunId);
  if(parent) {
    for(const run of outcome.runs) {
      run.parentRunId=parentRunId;
      if (run.taskId===parent.taskId && parent.opportunitySubscription) run.opportunitySubscription=parent.opportunitySubscription;
    }
  }
  for(const run of outcome.runs) {
    if(dailyRequest) run.dailyRequest=dailyRequest;
    if (recommended) {
      run.dailyDate=PLGV3Model.dayKey(run.startedAt);
      if (dailySubscription) run.opportunitySubscription=dailySubscription;
    }
    const plan=state.growth.schedules.find(item=>item.taskId===run.taskId && existingScheduleIds.includes(item.id));
    if(plan) {run.scheduleId=plan.id;run.scheduleSnapshot=JSON.parse(JSON.stringify(plan));run.prompt=plan.prompt || run.prompt;}
    if (slgDesign && run.newbieSentAt && run.taskId==='dashboard') {
      const time=/(?:^|[。！？，；\n])\s*(?:请\s*)?(?:每天|每日)\s*(?:上午\s*)?(\d{1,2})(?:点(?:(\d{1,2})分)?|[:：](\d{2}))\s*(?:运行|执行|采集)/.exec(run.prompt);
      if (time) {
        const existing=state.growth.schedules.find(item=>item.taskId==='dashboard');
        PLGV3Model.saveSchedule(state.growth,{...existing,taskId:'dashboard',name:'店铺数据采集',
          time:`${time[1].padStart(2,'0')}:${(time[2] || time[3] || '0').padStart(2,'0')}`,frequency:'每天',prompt:run.prompt,enabled:true},context.now);
      }
    }
  }
  if (!outcome.runs.length) {
    if (usesV5Flow && newbie) {
      const rejection=outcome.rejected[0]?.reason;
      if (rejection==='newbie-expired') {toast('新手任务已过期。');renderSidebar();return outcome;}
      if (rejection==='newbie-complete') {
        const previous=PLGV3Model.newbieProgress(state.growth).tasks.find(task=>task.id===ids[0]);
        if (previous?.run) openRun(previous.run.id);
        return outcome;
      }
    }
    if (dailySubscription && !recommended) {
      const {run}=PLGV3Model.dailyOpportunity(state.growth,context.now);
      if (run) openRun(run.id);
      else toast('已有一项商机开发正在执行，完成后可再次查找。');
      return outcome;
    }
    if (poolRoundId) {
      const round=PLGV3Model.getPoolRound(state.growth);
      const previous=round?.id===poolRoundId && state.growth.runs.find(run=>run.id===round.runId);
      if (previous) openRun(previous.id);
      else {
        toast(outcome.rejected.some(item=>item.reason==='already-running')?'这项任务正在执行，可以选择另一项任务。':'推荐内容已更新，请重新选择本次任务。');
        persist(); render();
      }
      return outcome;
    }
    const running=state.growth.runs.find(run=>ids.includes(run.taskId) && ['running','waiting'].includes(run.status));
    if (running) openRun(running.id);
    toast('这项任务已有会话，可继续查看。');
    return outcome;
  }
  state.introSeen=true;
  state.introPhase='';
  state.selectedRun=outcome.runs[0].id;
  state.chatDraft='';
  state.stage='chat';
  if (subscription || topDock && newbie) mobileSidebar=false;
  modal=null;
  persist();
  const sent=newbie && activeRun();
  if (dailyTaskRewards && sent?.newbieSentAt && sent.rewardGranted) modal={type:'daily-newbie-reward',amount:sent.rewardGranted};
  else if (slgDesign && sent?.newbieSentAt && sent.rewardGranted) showDockReward([sent]);
  else if (!recommended) toast(`已开始 ${outcome.runs.length} 项任务，可在左侧查看执行进度。`);
  render();
  return outcome;
}

function maybeLaunchEmailTasks() {
  const date=params.get('emailReminder');
  const ids=[...new Set((params.get('mailTask') || '').split(','))].filter(id=>PLGV3Model.canSchedule(id));
  if(!isMerchant || !/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !ids.length) return;
  if(!state.bound) {showBinding(); return;}
  const key=`${date}:${ids.slice().sort().join(',')}`;
  const clearEntry=()=>{
    if(typeof history==='undefined' || !location.pathname) return;
    const query=new URLSearchParams(location.search);
    for(const name of ['emailReminder','mailTask','mailSchedule']) query.delete(name);
    history.replaceState(null,'',`${location.pathname}?${query}`);
  };
  const launch=()=>{
    try {syncGrowth();} catch { /* Continue with this browser session. */ }
    const previous=state.emailLaunches[key];
    if(previous) {
      const run=state.growth.runs.find(item=>previous.runIds?.includes(item.id));
      if(run) openRun(run.id);
      clearEntry();
      return;
    }
    const existingScheduleIds=(params.get('mailSchedule') || '').split(',');
    const outcome=startTasks(ids,{existingScheduleIds});
    const started=new Set((outcome?.runs || []).map(run=>run.id));
    const runs=state.growth.runs.filter(run=>started.has(run.id) || ids.includes(run.taskId) && run.status==='running');
    if(!runs?.length) return;
    state.emailLaunches[key]={runIds:runs.map(run=>run.id),openedAt:now().toISOString()};
    persist(); render();
    clearEntry();
    toast('已从邮件回到客户端，开始运行今日经营任务。');
  };
  if(navigator.locks?.request) return navigator.locks.request(`${STORAGE_KEY}-email`,{mode:'exclusive'},launch);
  return launch();
}

function downloadResult(runId,name) {
  const run=state.growth.runs.find(item=>item.id===runId);
  const file=run && PLGV3Results.files(run).find(item=>item.name===name);
  if(!file) return;
  const url=URL.createObjectURL(new Blob([file.content],{type:file.type}));
  const link=document.createElement('a');
  link.href=url;link.download=file.name;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function handleCompleted(run) {
  if (['dashboard','daily-insight'].includes(run.taskId)) {
    state.completed.dashboard={finishedAt:run.finishedAt,config:{...state.configs.dashboard}};
    state.dashboardRange=30;
    enrichStrategyReport('dashboard');
  }
  if (run.taskId==='followup') {state.completed.followup={finishedAt:run.finishedAt,config:{...state.configs.followup}}; enrichStrategyReport('followup');}
  if (run.taskId==='strategy') prepareStrategyPackage();
  if (state.stage==='chat' && state.selectedRun===run.id && !modal && !(dailyTaskRewards && run.dailyRequest?.id)) PLGV3Model.open(state.growth,run.id);
}
function tickRuns() {
  try {syncGrowth();} catch { /* Keep running when browser storage is unavailable. */ }
  const completed=PLGV3Model.tick(state.growth,now());
  for (const run of completed) handleCompleted(run);
  persist();
  const completedIds=new Set(completed.map(run=>run.id));
  const announced=state.growth.runs.filter(run=>completedIds.has(run.id) &&
    (run.rewardGranted || run.scheduleSnapshot?.notifyInApp!==false && !(dailyTaskRewards && run.dailyRequest?.id)));
  const newbieRewards=isV4 && !returningDemo?announced.filter(run=>run.rewardKey?.startsWith('newbie:') && run.rewardGranted && !run.newbieSentAt):[];
  const dailyReward=dailySeries && announced.find(run=>run.dailyDate && run.rewardGranted);
  if (dailyReward) toast(`每日推荐任务完成，奖励 ${dailyReward.rewardGranted} 积分`,{dailyReward:true});
  else if (newbieRewards.length) {
    if (!slgDesign || !PLGV3Model.newbieProgress(state.growth).complete) showDockReward(newbieRewards);
  }
  else if (announced.length) {
    const reward=announced.reduce((sum,run)=>sum+(run.newbieSentAt?0:run.rewardGranted || 0),0);
    toast(`${announced.length===1?announced[0].task.title:`${announced.length} 项任务`}已完成${reward?`，奖励 +${reward} 积分已到账`:'，成果已保存在会话'}。`);
  }
  const editing=state.knowledgeEditing || ['knowledge-search','v3-chat-prompt','task-prompt','daily-config-notes'].includes(document.activeElement?.id) || publishReplyOpen();
  if (!editing && !modal && !state.introPhase) render();
  else {
    renderSidebar();
    refreshDailyRewardUI();
  }
  if (completed.length && state.introPhase==='tasks') renderModal({focus:false});
  ensureRunTimer();
}
function ensureRunTimer() {
  const running=PLGV3Model.runningCount(state.growth)>0;
  if (running && !runTimer) runTimer=setInterval(tickRuns,1600);
  if (!running && runTimer) {clearInterval(runTimer); runTimer=null;}
}
function slgGuideNav() {
  const current=scopeOpen?'scope':state.introPhase || state.stage;
  const tabs=[
    ['scope','项目范围','slg-guide-scope'],
    ['features','功能介绍'],
    ['bind','绑定店铺'],
    ['starter','新手任务'],
    ['today','今日推荐'],
    ['home','首页'],
    ['dashboard','数据看板'],
    ['knowledge','知识库'],
    ['pool','任务池推荐模式 <small>【弃稿】</small>','v3-guide-draft']
  ];
  return `<nav aria-label="演示流程">${tabs.map(([view,label,style=''])=>{
    const attrs=`class="${style}"${current===view && (!returningDemo || view==='today')?' aria-current="page"':''}`;
    if (view==='today' && !returningDemo) return `<a ${attrs} href="${VERSION_PATH}?src=alibaba&amp;mode=returning&amp;view=today">${label}</a>`;
    if (returningDemo && view!=='today') return `<a ${attrs} href="${VERSION_PATH}?src=alibaba&amp;view=${view}">${label}</a>`;
    return `<button ${attrs} data-action="slg-guide-view" data-view="${view}">${label}</button>`;
  }).join('')}</nav>`;
}
function closeScope() {
  scopeOpen=false;
  if (params.get('view')==='scope') {
    params.delete('view');
    if (typeof history!=='undefined') history.replaceState(null,'',`${VERSION_PATH}?${params}`);
  }
}
function setSlgGuideView(view) {
  if (view==='scope') {scopeOpen=true; return;}
  if (scopeOpen) closeScope();

  clearTimeout(onboardingTimer);
  onboardingTimer=null;
  modal=null;
  mobileSidebar=false;
  state.knowledgeEditing=false;
  state.pendingTaskId='';
  state.pendingNewbie=false;
  state.pendingScheduleTaskId='';
  state.poolReturnAfterBind=false;
  state.introPhase=['features','bind'].includes(view)?view:'';
  if (view==='bind') state.onboardingScreen='consent';
  state.stage=state.introPhase?'home':view;
  if (view==='knowledge') {
    state.libraryFolder=state.strategyPackage?'strategy':'';
    state.libraryTab='personal';
    state.librarySearch='';
    state.knowledgePreview=null;
  }
  if (view==='pool') {
    state.poolLibraryOpen=false;
    PLGV3Model.ensurePool(state.growth,{now:now()});
  }
  if (view==='dashboard') dashboardExample=true;
}
function guide() {
  const emailExample=!state.growth.schedules.some(plan=>plan.enabled && PLGV3Model.canSchedule(plan.taskId)) && !state.growth.newbie.emailOptIn;
  const emailQuery=new URLSearchParams();
  if (isV4) emailQuery.set('client','v4');
  if (emailExample) emailQuery.set('example','1');
  const guideRoot=document.querySelector('#flow-guide');
  const navScroll=guideRoot.querySelector('nav')?.scrollLeft || 0;
  guideRoot.innerHTML=`<div class="guide-row">
    <a class="back-schemes" href="index.html" aria-label="方案">${icon('grid')}<span>方案</span></a>
    <span class="guide-divider"></span>
    <strong class="v3-guide-version">${dailySeries?`每日推荐 V${dailyVersion}`:`SLG V${version}`}</strong>
    <button class="v3-guide-restart" data-action="reset">${icon('refresh')}重启演示</button>
    ${state.guide?dailySeries?`<nav aria-label="演示流程"><button data-action="v3-camp-open">推荐首页</button><button data-action="dashboard-open">店铺全景</button></nav>`:usesV5Flow?slgGuideNav():`<nav aria-label="演示流程">
      ${returningDemo?`<a href="${VERSION_PATH}?src=alibaba&amp;view=features">功能介绍</a>
      <a href="${VERSION_PATH}?src=alibaba&amp;view=bind">绑定店铺</a>
      <a class="v4-guide-starter" href="${VERSION_PATH}?src=alibaba&amp;view=starter">新手任务</a>`:`<button data-action="v3-features-open">功能介绍</button>
      <button data-action="v3-bind">绑定店铺</button>
      <button class="${isV4?'v4-guide-starter':''}" data-action="v3-camp-open">${CHECKLIST_LABEL}</button>`}
      ${isV4?(returningDemo?'<button class="v4-guide-today" data-action="v4-today-open" aria-current="page">今日推荐</button>':`<a class="v4-guide-today" href="${VERSION_PATH}?src=alibaba&amp;mode=returning&amp;configure=1">今日推荐</a>`):''}
      <button data-action="home">首页</button>
      <button data-action="dashboard-open">数据看板</button>
      <button data-action="strategy-knowledge">知识库</button>
      <button class="v3-guide-draft" data-action="v3-pool-open" ${state.stage==='pool'?'aria-current="page"':''}>任务池推荐模式 <small>【弃稿】</small></button>
      
    </nav>`:`<span class="guide-summary">${dailySeries?'国际站商家 · 每日经营':returningDemo?'存量商家 · 今日推荐':'国际站商家新手体验'}</span>`}
    <div class="guide-tools">
      <span class="demo-indicator">交互演示 · 示例数据</span>
      <button data-action="toggle-guide" aria-label="${state.guide?'收起':'展开'}演示流程" aria-expanded="${state.guide}">${icon('panel')}</button>
    </div>
  </div>`;
  const nav=guideRoot.querySelector('nav');
  if(nav) nav.scrollLeft=navScroll;
}
function dock({dialog=false,guidePage=false}={}) {
  if (dailySeries && !dialog) return '';
  if (returningDemo) return state.stage==='today'?'':dailyReminder();
  if (slgDesign && !guidePage && (!state.bound || state.stage==='starter')) return '';
  const expired=usesV5Flow && PLGV3Model.newbieExpired(state.growth,now());
  if (expired && !guidePage) return '';
  const progress=PLGV3Model.newbieProgress(state.growth);
  if (slgDesign && progress.complete && !guidePage) return state.newbieCompletionSeen ? '' : PLGViews.slgFinished(PLGV3Model.newbieTaskReward);
  if (slgDesign && dockReward && !guidePage) return PLGViews.slgFinished(dockReward.amount,{title:'任务已完成',action:'slg-reward-continue',label:'去完成其他任务'});
  const totalReward=progress.tasks.reduce((sum,task)=>sum+task.reward,0);
  const remainingReward=progress.tasks.reduce((sum,task)=>sum+(task.completed?0:task.reward),0);
  const rewardPreview=usesV5Flow && remainingReward?`<small class="v5-dock-benefit">${progress.done?'还可得':'可得'} <b>${remainingReward}</b> 积分</small>`:'';
  if (usesV5Flow && !state.bound && !guidePage) return `<section class="v3-newbie-dock" aria-label="${CHECKLIST_LABEL}"><button class="v3-camp-toggle" data-action="v3-bind"><span>${CHECKLIST_LABEL}</span>${rewardPreview}${icon('arrow')}</button></section>`;
  const slgChecklist=slgDesign || dialog;
  const pendingAction=topDock?'v6-send-newbie':'v3-task-draft';
  const rows=progress.tasks.map(task=>{
    const inProgress=['running','waiting'].includes(task.status);
    const action=task.action || (task.completed || inProgress?'v3-open-run':pendingAction);
    const label=slgChecklist?task.dockTitle:task.title;
    const status=task.run?.newbieSentAt && task.completed?'已发送':task.completed?'已完成':task.status==='waiting'?'待回复':inProgress?'执行中':'';
    const actionLabel=task.status==='waiting'?'去回复':task.status==='running'?'查看进度':task.completed?'查看会话':topDock && state.bound?'发送任务':task.dockAction || '去体验';
    const a11yLabel=usesV5Flow
      ? [label,status,`${task.completed?'已获得':'首次发送奖励'} ${task.reward} 积分`,actionLabel].filter(Boolean).join('，')
      : isV4 && task.completed?`${task.title}，已完成，已获得 ${task.reward} 积分`:'';
    const rewardSlot=usesV5Flow
      ? `<small class="v4-dock-points v5-task-slot" aria-hidden="true"><span class="v5-task-points"><b>+${task.reward}</b>${PLGViews.slgImage(task.completed?'points-muted.svg':'points.svg')}</span>${!inProgress && !task.completed?`<span class="v5-task-action">${actionLabel}</span>`:''}</small>`
      : isV4 && task.reward?`<small class="v4-dock-points">+${task.reward} 积分</small>`:status?`<small>${status}</small>`:task.reward?`<small class="v3-reward-tag">+${task.reward} 积分</small>`:'';
    return `<button class="v3-dock-task${isV4 && task.completed?' is-complete':''}" data-action="${action}" data-task="${task.id}" ${usesV5Flow?'data-newbie="true"':''} ${task.run?`data-run="${task.run.id}"`:''}${a11yLabel?` aria-label="${escapeHTML(a11yLabel)}"`:''} ${guidePage && expired && !task.completed?'disabled':''}>
      <i class="v3-task-check ${task.completed?'is-done':''}" aria-hidden="true">${task.completed?(slgChecklist?PLGViews.slgImage('task-check.svg'):icon('check')):task.status==='running'?(slgChecklist?PLGViews.slgImage('running.svg'):'<span class="v3-thread-spinner"></span>'):''}</i>
      <span>${escapeHTML(label)}</span>
      ${rewardSlot}
      ${isV4 && !slgChecklist && inProgress && !task.completed?`<small class="v4-dock-task-status">${status}</small>`:''}
    </button>`;
  }).join('');
  // Preserve the animation's position when a task tick refreshes the dock.
  const rewardMotion=usesV5Flow && dockReward?` style="animation-duration:${DOCK_REWARD_DURATION}ms;animation-delay:-${Math.max(0,Date.now()-dockReward.shownAt)}ms"`:'';
  const notice=dockReward?`<div class="v4-dock-reward" role="status"${rewardMotion}>
    <i class="v4-reward-confetti" aria-hidden="true"></i>
    <span class="v4-reward-check">${icon('check')}</span>
    <strong>${escapeHTML(dockReward.title)}</strong>
    <b>+${dockReward.amount} 积分 ${icon('coin')}</b>
  </div>`:'';
  const badge=isV4?progress.complete?`<span class="v4-dock-complete">${icon('check')}</span>`:'':icon('gift');
  const toggle=isV4?`data-action="v4-dock-toggle" aria-controls="v3-dock-panel" aria-expanded="${dockExpanded}"`:'data-action="v3-camp-open" aria-haspopup="dialog"';
  const deadline=usesV5Flow ? new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'long',day:'numeric'}).format(PLGV3Model.newbieDeadline(state.growth)) : '';
  const deadlineText=`${deadline}前发送任务即可获得`;
  if (dialog || guidePage) return `<section class="daily-newbie-card slg-dock">
    ${PLGViews.slgImage('dock-glow.svg')}
    <header><div class="slg-dock-heading"><h2 id="daily-newbie-title">发送任务获得 <em>${totalReward}</em> 积分</h2><small>${guidePage && expired?'活动已结束':deadlineText}</small></div><span class="slg-dock-progress">${progress.done}/${progress.total}</span>${dialog?`<button type="button" data-action="close-modal" aria-label="关闭新手任务">${icon('close')}</button>`:''}</header>
    <div class="v3-dock-list">${rows}</div>
  </section>`;
  if (slgDesign) return `<section class="v3-newbie-dock slg-dock ${dockExpanded?'is-expanded':''}" aria-label="${CHECKLIST_LABEL}">
    ${PLGViews.slgImage('dock-glow.svg')}
    <button class="v3-camp-toggle" ${toggle}>
      <span class="slg-dock-heading"><strong>发送任务获得 <em>${totalReward}</em> 积分</strong>${topDock?'':`<small>${deadlineText}</small>`}</span>
      <span class="slg-dock-progress" id="v3-dock-progress">${progress.done}/${progress.total}${PLGViews.slgImage('dock-chevron.svg')}</span>
    </button>
    <div class="v3-dock-panel" id="v3-dock-panel" aria-hidden="${!dockExpanded}" ${dockExpanded?'':'inert'}>
      <div class="v3-dock-list">${topDock?`<p class="v6-dock-deadline">${deadlineText}</p>`:''}${rows}</div>
    </div>
  </section>`;
  const heading=isV4?'':`<div class="v3-dock-heading"><b>新手任务清单</b><span>${progress.done}/${progress.total}</span></div>`;
  return `${notice}<section class="v3-newbie-dock ${dockExpanded?'is-expanded':''}" aria-label="${CHECKLIST_LABEL}"><button class="v3-camp-toggle" ${toggle} aria-describedby="v3-dock-progress">${badge}<span class="v4-checklist-label">${CHECKLIST_LABEL}</span>${rewardPreview}<em id="v3-dock-progress">${progress.done}/${progress.total}</em>${icon('down')}</button><div class="v3-dock-panel" id="v3-dock-panel" aria-hidden="${!dockExpanded}" ${dockExpanded?'':'inert'}><div class="v3-dock-list">${heading}${rows}</div></div></section>`;
}
function dailyReminder() {
  if (!returningDemo) return '';
  const {reward,run}=PLGV3Model.dailyOpportunity(state.growth,now());
  const status=run?.status==='complete'?'已完成':run?.status==='running'?'执行中':`+${reward} 积分`;
  return `<button class="v4-daily-reminder" data-action="v4-today-open" aria-label="今日推荐，全网商机开发，${status}，配置商机订阅" aria-haspopup="dialog">
    <span class="v4-daily-icon">${icon('search')}</span>
    <span class="v4-daily-copy"><small>今日推荐</small><strong>全网商机开发</strong></span>
    <span class="v3-reward-tag">${status}</span>
  </button>`;
}
function openRecommendation(id=state.selectedSubscription) {
  if (!returningDemo) return;
  const subscriptions=state.growth.opportunitySubscriptions;
  if (!subscriptions.length) subscriptions.push(PLGV4Recommendation.defaultSubscription(state));
  const draft=subscriptions.find(item=>item.id===id) || subscriptions[0];
  openModal('opportunity-subscription',{draft});
}
function saveRecommendation(values, search) {
  if (!returningDemo || modal?.type!=='opportunity-subscription') return;
  const draft=modal.draft;
  return withGrowthLock(()=>{
    if (modal?.draft!==draft) return;
    const existing=state.growth.opportunitySubscriptions.find(item=>item.id===draft.id);
    const record=PLGV4Recommendation.readForm(values,existing,state,now());
    if (record.scope==='custom' && !record.demand) {
      const error=document.querySelector('#v4-rec-error');
      error.hidden=false;
      error.textContent='请填写需要查找的产品或采购主题。';
      document.querySelector('#v4-recommendation-form textarea')?.focus();
      return;
    }
    state.growth.opportunitySubscriptions=PLGV4Recommendation.merge(state.growth.opportunitySubscriptions,[record]);
    state.selectedSubscription=record.id;
    const context=PLGV4Recommendation.searchContext(record,state);
    const prompt=PLGV4Recommendation.searchPrompt(context);
    const plan=PLGV4Recommendation.scheduleFor(state,record);
    if (record.scheduled || plan) {
      PLGV3Model.saveSchedule(state.growth,{...plan,taskId:'opportunity',subscriptionId:record.id,
        name:record.name,prompt,enabled:record.scheduled,time:record.time,frequency:record.frequency},now());
    }
    persist();
    if (search) {
      const outcome=startTasks(['opportunity'],{prompt,subscription:context});
      if (!outcome?.runs.length && modal?.type==='opportunity-subscription') closeModal();
    } else {
      closeModal();
      toast('商机订阅已保存。');
    }
  },'recommendation');
}
function scheduleDailyReminder() {
  if ((!returningDemo && !usesV5Flow) || dailyReminderTimer !== null) return;
  const current=now();
  const today=PLGV3Model.dayKey(current);
  const nextMidnight=Date.parse(`${today}T00:00:00+08:00`)+86400000;
  dailyReminderTimer=setTimeout(()=>{
    dailyReminderTimer=null;
    if (state.stage==='today' || dailySeries && state.stage==='home' && !modal && !['task-prompt','daily-config-notes'].includes(document.activeElement?.id)) render();
    else {
      renderSidebar();
      refreshDailyRewardUI();
    }
    scheduleDailyReminder();
  },Math.max(1,nextMidnight-current.getTime()));
}
function refreshDailyRewardUI() {
  if (!dailyTaskRewards) return;
  const balance=document.querySelector('.workspace-topbar .balance span');
  if (balance) balance.textContent=state.credits;
  const badge=document.querySelector('.daily-reward-badge');
  if (badge) badge.outerHTML=PLGViews.dailyRewardBadge(PLGV3Model.dailyRecommendation(state.growth,now()));
}
function setDockExpanded(expanded) {
  dockExpanded=expanded;
  const dock=document.querySelector('.v3-newbie-dock');
  dock?.classList.toggle('is-expanded',expanded);
  if (isV4) dock?.querySelector('.v3-camp-toggle')?.setAttribute?.('aria-expanded',String(expanded));
  const panel=dock?.querySelector('.v3-dock-panel');
  if (panel) {
    panel.inert=!expanded;
    panel.setAttribute?.('aria-hidden',String(!expanded));
  }
}
function sidebar() {
  const continued=new Set(state.growth.runs.map(run=>run.parentRunId).filter(Boolean));
  const groups=Object.entries(experts).filter(([id])=>id==='intl' || state.growth.runs.some(run=>run.expert===id));
  const threads=groups.map(([id,expert])=>{
    const running=PLGV3Model.runningCount(state.growth,id);
    const records=state.growth.runs.filter(run=>run.expert===id && run.taskId!=='decoration' && !continued.has(run.id) && (dailyTaskRewards || returningDemo || !run.dailyDate) && (!slgDesign || !run.autoBackground)).reverse()
      .sort((a,b)=>Number(b.status==='waiting')-Number(a.status==='waiting')).slice(0,10)
      .map(run=>{
        const task=PLGV3Model.getTask(run.taskId) || run.task;
        const subscription=run.opportunitySubscription;
        const recommendation=dailyTaskRewards && run.dailyRequest?.id && run.dailyRequest.title;
        if (recommendation) return {...run,task:{...task,title:recommendation,shortTitle:recommendation}};
        return {...run,task:subscription?{...task,title:`RFQ 商机与买家背调 · ${subscription.name}`,shortTitle:subscription.name}:run.dailyDate?{...task,title:'今日推荐 · 全网商机开发',shortTitle:'今日推荐 · 全网商机开发'}:task};
      });
    if (slgDesign && !records.length) return '';
    return `<div class="v3-thread-group"><button class="nav b31-thread-group ${id==='intl' && state.stage==='home'?'is-selected':''}" data-action="${id==='intl'?'home':'v3-camp-open'}" data-day="7"><img class="sidebar-agent" src="assets/${expert.avatar}" alt=""><b>${expert.name}</b>${running?`<span class="v3-running-count" aria-label="${running} 个任务运行中">${running}</span>`:''}</button><div class="v3-thread-list">${records.map(run=>`<button class="history v3-thread ${state.stage==='chat' && state.selectedRun===run.id?'selected':''}" data-action="v3-open-run" data-run="${run.id}" aria-label="${escapeHTML(run.task.title)}${run.status==='waiting'?'，等待你的回复':run.status==='running'?'，执行中':run.unread?'，新成果未读':''}">${run.status==='running'?'<span class="v3-thread-spinner" aria-hidden="true"></span>':'<span class="v3-thread-placeholder"></span>'}<span>${escapeHTML(run.task.shortTitle || run.task.title)}</span>${run.status==='waiting'?'<i class="v3-waiting-dot" aria-label="等待你的回复"></i>':run.unread?'<i class="v3-unread-dot" aria-label="新成果"></i>':`<time>${run.status==='running'?'刚刚':run.status==='cancelled'?'已暂停':'刚刚'}</time>`}</button>`).join('')}</div></div>`;
  }).join('');
  if (slgDesign) return slgSidebar(threads);
  return `<aside class="workspace-sidebar ${state.sidebar?'':'is-collapsed'}" aria-label="主导航"><div class="b31-window-tools"><div class="window-dots"><i></i><i></i><i></i></div><button data-action="sidebar" aria-label="收起侧边栏">${icon('panel')}</button><button data-action="search-conversations" aria-label="搜索会话">${icon('search')}</button><span class="spacer"></span><button data-action="support" aria-label="联系客服">${icon('support')}</button></div><img class="sidebar-wordmark" src="assets/wordmark.png" alt="Accio Work"><div class="side-scroll"><nav class="b31-side-nav"><button class="nav ${state.stage==='home'?'active':''}" data-action="home">${icon('edit')}新任务</button><button class="nav v3-tools-toggle" data-action="v3-tools-toggle" aria-expanded="${state.toolsOpen}">${icon('grid')}更多<small>专家、定时任务、知识库</small></button>${state.toolsOpen?`<div class="v3-tools-menu"><button class="nav" data-action="experts">${icon('user')}专家</button><button class="nav" data-action="plugins">${icon('plugin')}插件</button><button class="nav" data-action="schedules">${icon('clock')}定时任务</button><button class="nav" data-action="strategy-knowledge">${icon('folder')}知识库</button></div>`:''}</nav><div class="b31-side-tabs"><div role="tablist" aria-label="会话分类"><button role="tab" aria-selected="${state.sidebarGroup==='experts'}" data-action="sidebar-group" data-group="experts">专家</button><button role="tab" aria-selected="${state.sidebarGroup==='teams'}" data-action="sidebar-group" data-group="teams">专家团</button></div></div>${state.sidebarGroup==='teams'?'<p class="b31-side-empty">暂无专家团</p>':threads}</div><div class="b31-sidebar-bottom"><div id="v3-dock-root">${dock()}</div><div class="profile"><span class="profile-icon">W</span><div><strong>国际站商家</strong><small>个人空间</small></div><button class="b31-upgrade" data-action="credits">积分</button></div></div></aside>`;
}
function slgSidebar(threads) {
  const art=PLGViews.slgImage;
  const nav=(action,asset,label)=>`<button class="nav" data-action="${action}"${action==='schedules' && state.stage==='schedules'?' aria-current="page"':''}>${art(asset)}${label}</button>`;
  const tabs=['experts','teams'].map((group,index)=>`<button role="tab" aria-selected="${state.sidebarGroup===group}" data-action="sidebar-group" data-group="${group}">${index?'专家团':'专家'}</button>`).join('');
  return `<aside class="workspace-sidebar slg-sidebar ${state.sidebar?'':'is-collapsed'}" aria-label="主导航">
    <div class="b31-window-tools"><div class="window-dots"><i></i><i></i><i></i></div><button data-action="sidebar" aria-label="收起侧边栏">${art('nav-fold.svg')}</button><button data-action="search-conversations" aria-label="搜索会话">${art('nav-search.svg')}</button><span class="spacer"></span><button data-action="support" aria-label="联系客服">${art('nav-help.svg')}</button></div>
    ${art('wordmark.svg','sidebar-wordmark')}
    <div class="side-scroll"><nav class="b31-side-nav">${nav('home','nav-new.svg','新任务')}<button class="nav" data-action="slg-experts-toggle" aria-expanded="${slgExpertsExpanded}">${art('nav-experts.svg')}专家</button>
      ${slgExpertsExpanded?`<div class="slg-expert-links">${art('nav-branch.svg','slg-expert-branch')}${nav('slg-show-experts','design-avatar.png','设计专家 <small>官方上新</small>')}${nav('slg-show-experts','nav-more.svg','全部专家')}</div>`:''}
      ${nav('plugins','nav-plugins.svg','插件')}${nav('schedules','nav-schedule.svg','定时任务')}${nav('slg-messages','nav-message.svg','消息')}
      <button class="nav" data-action="v3-tools-toggle" aria-expanded="${state.toolsOpen}">${art('nav-grid.svg')}更多<small>消息渠道、知识库、连接手机等</small></button>${state.toolsOpen?`<div class="v3-tools-menu">${nav('strategy-knowledge','project-folder.svg','知识库')}${nav('slg-messages','nav-message.svg','消息渠道')}${nav('slg-mobile','nav-mobile.svg','连接手机')}</div>`:''}</nav>
      <div class="b31-side-tabs"><div role="tablist" aria-label="会话分类">${tabs}</div><button type="button" data-action="slg-filter" aria-label="筛选会话">${art('nav-filter.svg')}</button></div>${state.sidebarGroup==='experts' && threads?threads:'<p class="b31-side-empty">无活跃任务</p>'}</div>
    <div class="b31-sidebar-bottom">${topDock?'':`<div id="v3-dock-root">${dock()}</div>`}<div class="profile"><button class="slg-profile" data-action="credits" aria-label="示例用户，团队空间，查看积分明细">${art('profile.png')}<span><strong>示例用户</strong><small>团队空间</small></span></button><button data-action="slg-mobile" aria-label="连接手机">${art('nav-mobile.svg')}</button></div></div>
  </aside>`;
}
function renderTopDock() {
  const root=document.querySelector('.v6-task-dock');
  if (root) root.innerHTML=dock();
}
function renderSidebar() {
  const node=document.querySelector('.workspace-sidebar');
  if (node) node.outerHTML=sidebar();
  if (topDock) renderTopDock();
  const balance=document.querySelector('.balance span');
  if (balance) balance.textContent=creditBalance();
}
function activeRun() {return state.growth.runs.find(run=>run.id===state.selectedRun);}
function publishReplyOpen() {
  return state.stage==='chat' && activeRun()?.status==='waiting' && document.querySelector('#v3-publish-clarify')?.dataset?.run===state.selectedRun;
}
function workspaceContent() {
  if (state.stage==='starter') {
    const hint=state.bound
      ? topDock?'点击任务即可发送，并打开对应会话。':'选择任务后可在对话框补充信息，再发送给生意助手。'
      : '绑定店铺后即可发送任务，首次发送成功可获得对应积分。';
    return `<section class="slg-guide-starter"><h1>新手经营任务</h1><p>${hint}</p>${dock({guidePage:true})}</section>`;
  }
  if (state.stage==='today') return `<section class="slg-guide-today"><h1>今日推荐</h1><p>围绕店铺主营类目查找采购需求，获取匹配的 RFQ 和买家背调。</p>${dailyReminder()}</section>`;
  if (state.stage==='pool') return PLGV3Pool.render(state);
  if (state.stage==='chat') return PLGV3Flow.conversation(state,activeRun());
  if (state.stage==='knowledge') return PLGKnowledge.render(state);
  if (state.stage==='report') return PLGReportViewer.render(state,PLGKnowledge.get(state,'report')?.content || '');
  if (state.stage==='dashboard') return PLGNative.dashboard({...state,dashboardData:PLGV3Model.dashboardDemo,dashboardExample,dashboardEmpty:!state.completed.dashboard && !dashboardExample});
  if (state.stage==='collection') {
    const running=state.growth.runs.find(run=>run.taskId==='dashboard' && run.status==='running');
    const plan=state.growth.schedules.find(plan=>plan.taskId==='dashboard');
    const configs=plan?{...state.configs,dashboard:{...state.configs.dashboard,time:plan.time,frequency:plan.frequency}}:state.configs;
    return PLGNative.collection({...state,configs,runs:running?{dashboard:running}:{},schedules:{dashboard:Boolean(plan?.enabled)},collectionScheduleAvailable:Boolean(plan)});
  }
  if (state.stage==='schedules') return PLGV3Flow.schedules(state);
  return PLGV3Home.render({...state,dailySeries,dailyV2,dailyV3,dailyV4,dailyTaskRewards,dailyConfig,slgHome:slgDesign,sendingNewbie:newbieSendTimer!==null});
}
function workspace() {
  const home=state.stage==='home';
  const board=['knowledge','report','dashboard','collection','schedules'].includes(state.stage);
  const chat=state.stage==='chat' && activeRun();
  const title=(chat?.dailyRequest?.id && chat.dailyRequest.title) || (chat?.opportunitySubscription?`RFQ 商机与买家背调 · ${chat.opportunitySubscription.name}`:chat?.dailyDate?'今日推荐 · 全网商机开发':PLGV3Model.getTask(chat?.taskId)?.title || '新任务');
  const newbie=dailyTaskRewards && !board && !PLGV3Model.newbieExpired(state.growth,now()) && PLGV3Model.newbieProgress(state.growth);
  const entry=newbie?`<button class="daily-newbie-entry" data-action="daily-newbie-open" aria-haspopup="dialog">${icon('gift')}<span>新手任务</span><small>${newbie.complete?icon('check'):`${newbie.done}/${newbie.total}`}</small></button>`:'';
  const taskDock=topDock?`<div id="v3-dock-root" class="v6-task-dock">${dock()}</div>`:'';
  const balance=topDock || !board && !(slgDesign && home)
    ? `<button class="balance" data-action="credits" aria-label="查看积分明细">${icon('coin')}<span>${state.credits}</span></button>`:'';
  return `<div class="workspace ${state.sidebar?'':'sidebar-hidden'} ${mobileSidebar?'mobile-sidebar-open':''} ${home?'native-home-mode':''} ${board?'native-board-mode':''}">${sidebar()}<main class="workspace-main"><header class="workspace-topbar${topDock?' v6-workspace-topbar':''}"><button class="sidebar-open" data-action="sidebar" aria-label="展开侧边栏">${icon('panel')}</button>${chat?`<strong class="native-chat-title">${escapeHTML(title)}</strong>`:''}<span class="spacer"></span>${chat?`<button class="v3-conversation-files-toggle" data-action="v3-conversation-files" aria-haspopup="dialog" aria-label="产物">${icon('folder')}产物</button>`:''}${entry}${taskDock}${balance}</header><div class="workspace-content">${workspaceContent()}</div></main></div>`;
}
function modalBody() {
  if (modal?.type==='daily-newbie') return dock({dialog:true});
  if (modal?.type==='daily-newbie-reward') return `<div class="daily-newbie-reward"><button type="button" class="daily-reward-close" data-action="close-modal" aria-label="关闭积分提示">${icon('close')}</button>${PLGViews.slgFinished(modal.amount,{title:'任务已发送',action:'daily-newbie-open',label:'继续新手任务'})}</div>`;
  if (modal?.type==='reset') {
    const destination=topDock?'生意助手首页':dailySeries?'每日推荐首页':'功能介绍';
    return `<section class="dialog"><header><h2 id="v3-reset-title">重启演示</h2><button data-action="close-modal" aria-label="关闭弹窗">${icon('close')}</button></header><div class="dialog-content"><p>将清空当前演示进度，并从${destination}重新开始。</p><div class="dialog-actions"><button class="btn secondary" data-action="close-modal">取消</button><button class="btn primary" data-action="v3-confirm-reset">重启并开始演示</button></div></div></section>`;
  }
  if (state.introPhase==='tasks') return PLGV3Flow.taskPanel(state);
  if (['features','bind'].includes(state.introPhase)) return onboardingContent();
  if (modal.type==='conversation-files') {
    return `<section class="dialog v3-files-dialog"><header><h2 id="v3-files-title">会话产物</h2><button data-action="close-modal" aria-label="关闭弹窗">${icon('close')}</button></header><div class="dialog-content">${PLGV3Flow.conversationFiles(state,activeRun())}</div></section>`;
  }
  if (modal.type==='file-preview') {
    const {file,runId,fromFiles}=modal;
    return `<section class="dialog v3-file-preview"><header><div><h2 id="v3-file-preview-title">${escapeHTML(file.name)}</h2><small>${escapeHTML(file.label)}</small></div><button data-action="close-modal" aria-label="关闭预览">${icon('close')}</button></header>
      <div class="v3-file-preview-body v3-lui-result">${file.content}</div>
      <footer>${fromFiles?'<button class="btn secondary" data-action="v3-conversation-files">返回产物</button>':''}<button class="btn primary" data-action="v3-download-result" data-run="${escapeHTML(runId)}" data-file="${escapeHTML(file.name)}">下载文件</button></footer>
    </section>`;
  }
  if (modal.type==='mobile-download') return PLGV3Flow.mobileDownload(state);
  if (modal.type==='opportunity-subscription') return PLGV4Recommendation.render(state,modal.draft);
  if (modal.type==='schedule') return PLGV3Flow.scheduleForm(modal.draft || state.growth.schedules.find(plan=>plan.id===modal.schedule),modal.chooseTask);
  if (modal.type==='credits') {
    if (isV4) {
      const earnedLabel=dailySeries?'每日推荐奖励':returningDemo?'今日推荐':'新手任务奖励';
      const earnedHint=dailySeries?'商机推荐每天首次完成可得 20 积分':returningDemo?'每日完成可得 20 积分':`每项首次${slgDesign?'发送成功':'完成'}可得 ${PLGV3Model.newbieTaskReward} 积分`;
      const record=(label,hint,points)=>`<div class="credit-record">${icon('check')}<span>${label}<small>${hint}</small></span><b>+${points}</b></div>`;
      const total=PLGV3Model.earned(state.growth);
      const dailyPoints=dailyTaskRewards?Object.entries(state.growth.rewardLedger).filter(([key])=>key.startsWith('daily:')).reduce((sum,[,entry])=>sum+entry.amount,0):0;
      const rewards=dailyTaskRewards?record(earnedLabel,'当天首个推荐任务完成后到账',dailyPoints)+record('新手任务奖励','每项首次发送成功可得 20 积分',total-dailyPoints):record(earnedLabel,earnedHint,total);
      return `<section class="dialog"><header><h2>我的积分</h2><button data-action="close-modal" aria-label="关闭弹窗">${icon('close')}</button></header><div class="dialog-content"><div class="credit-total"><span>当前积分</span><strong>${state.credits}</strong></div><div class="credit-record">${icon('gift')}<span>新用户赠送<small>${escapeHTML(state.giftAt)}</small></span><b>+500</b></div>${rewards}</div></section>`;
    }
    const poolCredits=Object.entries(state.growth.rewardLedger).filter(([key])=>key.startsWith('pool:')).reduce((total,[,entry])=>total+entry.amount,0);
    const newbieCredits=PLGV3Model.earned(state.growth)-poolCredits;
    return `<section class="dialog"><header><h2>我的积分</h2><button data-action="close-modal" aria-label="关闭弹窗">${icon('close')}</button></header><div class="dialog-content"><div class="credit-total"><span>当前积分</span><strong>${state.credits}</strong></div><div class="credit-record">${icon('gift')}<span>新用户赠送<small>${escapeHTML(state.giftAt)}</small></span><b>+500</b></div><div class="credit-record">${icon('check')}<span>新手任务奖励<small>首次体验后自动到账</small></span><b>+${newbieCredits}</b></div><div class="credit-record">${icon('check')}<span>任务池体验奖励<small>三选一任务完成后，每次到账20积分</small></span><b>+${poolCredits}</b></div></div></section>`;
  }
  return `<section class="dialog"><header><h2>${escapeHTML(modal.title || '国际站生意助手')}</h2><button data-action="close-modal" aria-label="关闭弹窗">${icon('close')}</button></header><div class="dialog-content"><p>${escapeHTML(modal.text || '结合店铺信息开展经营任务。')}</p><div class="dialog-actions"><button class="btn primary" data-action="close-modal">知道了</button></div></div></section>`;
}
function guideOnboarding() {
  return slgDesign && !modal && !scopeOpen && ['features','bind'].includes(state.introPhase);
}
function onboardingContent() {
  return state.introPhase==='features'
    ? PLGV3Flow.features({...state,slgDesign})
    : PLGOnboarding.render(state.onboardingScreen,state);
}
function renderModal({focus=true}={}) {
  state.now=now().toISOString();
  const open=Boolean(modal || !scopeOpen && state.introPhase);
  const guided=guideOnboarding();
  const external=!modal && state.introPhase==='bind' && state.onboardingScreen==='authorization';
  const root=document.querySelector('#modal-root');
  document.querySelector('#app').inert=open && !external;
  document.querySelector('#flow-guide').inert=open && !external && !guided;
  document.body.classList.toggle('modal-open',open && !external);
  const isSchedule=modal?.type==='schedule';
  const modalTitles={schedule:'v3-schedule-title','mobile-download':'v3-mobile-download-title','opportunity-subscription':'v4-recommendation-title',reset:'v3-reset-title','conversation-files':'v3-files-title','file-preview':'v3-file-preview-title','daily-newbie':'daily-newbie-title'};
  const titleId=modalTitles[modal?.type] || (state.introPhase==='tasks'?'v3-picker-title':'');
  root.innerHTML=open && !external?`<div class="modal-backdrop onboarding-backdrop${guided?' slg-onboarding-backdrop':''}${isSchedule?' v3-schedule-backdrop':''}" role="presentation"><div role="dialog" aria-modal="${!guided}" ${titleId?`aria-labelledby="${titleId}"`:`aria-label="${state.introPhase?'新手体验':'任务与奖励'}"`}>${modalBody()}</div></div>`:'';
  if (focus) root.querySelector(isSchedule?'input[name="name"]':'button, input, a')?.focus();
}
function resumeOnboarding() {
  if (onboardingTimer || state.introPhase!=='bind') return;
  if (state.onboardingScreen==='waiting') onboardingTimer=setTimeout(()=>{onboardingTimer=null; state.onboardingScreen='authorization'; persist(); render();},1100);
  if (state.onboardingScreen==='parsing') onboardingTimer=setTimeout(()=>{onboardingTimer=null; state.parseProgress+=1; if(state.parseProgress>=3) state.onboardingScreen='store-success'; persist(); render();},800);
}
function render() {
  const current=activeRun();
  if (!scopeOpen && state.stage==='chat' && !modal && !state.introPhase && current?.status==='complete' && current.unread && !(dailyTaskRewards && current.dailyRequest?.id)) {
    PLGV3Model.open(state.growth,current.id);
    persist();
  }
  state.growthNow=now().toISOString();
  state.now=state.growthNow;
  state.credits=creditBalance();
  guide();
  document.body.classList.add('plg-beta60','plg-v3');
  if (isV4) document.body.classList.add('plg-v4');
  if (usesV5Flow) document.body.classList.add('plg-v5');
  if (slgDesign) document.body.classList.add('slg-design');
  if (dailyV3) document.body.classList.add('daily-v3');
  if (dailyV4) document.body.classList.add('daily-v4');
  const view=scopeOpen?'scope':`${state.introPhase || state.stage}:${state.selectedRun}`;
  const scroller=document.querySelector('.workspace-content');
  const previousScroll=view===renderedView?scroller?.scrollTop || 0:0;
  const previousThread=document.querySelector('.tf-thread');
  const threadScroll=view===renderedView?previousThread?.scrollTop || 0:0;
  const followThread=view!==renderedView || previousThread && previousThread.scrollHeight-previousThread.clientHeight-threadScroll<80;
  const external=state.introPhase==='bind' && state.onboardingScreen==='authorization';
  const app=document.querySelector('#app');
  if (isMerchant && scopeOpen) {
    if (renderedView!=='scope') app.innerHTML=PLGSLGScope.render(scopeRegion);
  } else app.innerHTML=isMerchant?(external?PLGOnboarding.render('authorization',state):workspace()):`<main class="source-missing"><img src="assets/wordmark.png" alt="Accio Work"><h1>国际站商家体验</h1><p>从国际站入口体验生意助手。</p><a class="btn primary" href="${VERSION_PATH}?src=alibaba">进入国际站商家体验</a></main>`;
  const content=document.querySelector('.workspace-content');
  if (content) content.scrollTop=previousScroll;
  const thread=document.querySelector('.tf-thread');
  if(thread) thread.scrollTop=followThread?thread.scrollHeight:threadScroll;
  renderedView=view;
  renderModal(); resumeOnboarding(); ensureRunTimer(); scheduleDailyReminder();
}

function openReport() {
  if (!state.strategyPackage?.reportReady) {toast('体验「策略包生成」后，可以查看本店诊断报告。'); return;}
  state.reportReturnStage=state.stage;
  state.reportView='preview'; state.reportZoom=100; state.knowledgePreview=null;
  navigate('report');
}
function reportKnowledge() {state.libraryFolder=state.strategyPackage?'strategy':''; state.libraryTab='personal'; state.librarySearch=''; state.knowledgePreview=null; navigate('knowledge');}
function inferTask(prompt) {
  if (state.stage==='chat' && activeRun()) return activeRun().taskId;
  if (/搬品|发品|发布(?:一款|新品|商品|产品)|发(?:一个|一条)商品/.test(prompt)) return 'publish';
  if (/示例商品优化|商品诊断|标题|属性|商详/.test(prompt)) return 'title';
  if (/装修|旺铺/.test(prompt)) return 'decoration';
  if (/草稿/.test(prompt)) return 'publish';
  if (!isV4 && /策略包|经营策略/.test(prompt)) return 'strategy';
  if (/选品|新品/.test(prompt)) return 'selection';
  if (/背调|了解买家/.test(prompt)) return 'buyer-research';
  if (/社媒|帖子/.test(prompt)) return 'social';
  if (/潜客|跟进|询盘|复盘/.test(prompt)) return 'followup';
  if (/商机|开发|客户/.test(prompt)) return 'opportunity';
  if (/看板|数据|采集|经营|访客/.test(prompt)) return 'dashboard';
  return null;
}

function fillHomePrompt(prompt,taskId='',dailyId='') {
  if (newbieSendTimer!==null) return;
  if (dailyV3) dailyConfig=null;
  state.draft=prompt;
  state.draftTaskId=taskId;
  state.draftDailyId=dailyId;
  state.draftDailyFiles=[];
  state.draftFromNewbie=false;
  if (updateSlgComposer({focus:true})) {persist();return;}
  persist(); render();
  const scroller=dailyId && document.querySelector('.workspace-content');
  if (scroller) scroller.scrollTop=0;
  focusHomePrompt(dailyV4 && PLGV3Home.dailyTask(dailyId),{preventScroll:Boolean(scroller)});
}

function updateSlgComposer({focus=false}={}) {
  if (!slgDesign || state.stage!=='home' || modal || state.introPhase || document.querySelector('#app').inert) return false;
  const input=document.querySelector('#task-prompt');
  const send=document.querySelector('.slg-home .send');
  if (!input || !send) return false;
  const sending=newbieSendTimer!==null;
  input.value=state.draft;
  input.readOnly=sending;
  send.disabled=sending || !state.draft.trim();
  if (sending || send.ariaBusy==='true') {
    send.ariaBusy=sending?'true':null;
    send.ariaLabel=sending?'正在发送任务':'发送任务';
    send.innerHTML=sending?'<span class="v3-thread-spinner" aria-hidden="true"></span>':PLGViews.slgImage('send.svg');
  }
  if (focus) {
    if (mobileSidebar) {
      mobileSidebar=false;
      document.querySelector('.workspace')?.classList.remove('mobile-sidebar-open');
    }
    input.focus({preventScroll:true});
    input.setSelectionRange(input.value.length,input.value.length);
  }
  return true;
}

function focusHomePrompt(task,{preventScroll=false}={}) {
  const input=document.querySelector('#task-prompt');
  input?.focus({preventScroll});
  if (!task?.placeholder || !input) return;
  const start=input.value.indexOf(task.placeholder);
  if (start>=0) input.setSelectionRange(start,start+task.placeholder.length);
}

function sendDailyConfig(notes) {
  const config=dailyConfig;
  const task=PLGV3Home.dailyTask(config.id);
  const files=[...config.files];
  const notesLabel=dailyV3?'商家补充（与默认要求冲突时以此为准）':'商家补充';
  const prompt=[task.prompt,notes && `${notesLabel}：${notes}`,files.length && `参考附件：${files.map(file=>file.name).join('、')}`].filter(Boolean).join('\n');
  const send=()=>{
    if (dailyConfig!==config) return;
    const outcome=startTasks([task.taskId],{
      prompt,
      quickOpportunity:task.id==='opportunity',
      dailyRequest:{title:task.title,notes,files,...(dailyV3?{id:task.id}:{})}
    });
    if (outcome?.runs.length) dailyConfig=null;
    return outcome;
  };
  return dailyV3 ? withGrowthLock(send,'daily-task') : send();
}

document.addEventListener('click',event=>{
  const target=event.target.closest('[data-action]');
  if (!target) return;
  const action=target.dataset.action;
  switch (action) {
    case 'slg-guide-view': {
      const view=target.dataset.view;
      const enter=()=>{
        setSlgGuideView(view);
        if (!scopeOpen) persist();
        render();
        if (scopeOpen) document.querySelector('#slg-scope-title')?.focus({preventScroll:true});
        else if (!guideOnboarding()) document.querySelector(`#flow-guide [data-view="${view}"]`)?.focus({preventScroll:true});
      };
      if (view==='pool') return withGrowthLock(enter);
      enter();
      break;
    }
    case 'slg-scope-close':
      closeScope(); render();
      if (!guideOnboarding()) document.querySelector('#flow-guide .slg-guide-scope')?.focus({preventScroll:true});
      break;
    case 'slg-scope-region':
      if (scopeOpen && PLGSLGScope.select(target.dataset.region)) scopeRegion=target.dataset.region;
      break;
    case 'home': navigate('home'); break;
    case 'toggle-guide': state.guide=!state.guide; persist(); guide(); break;
    case 'sidebar': if(matchMedia('(max-width:760px)').matches) mobileSidebar=!mobileSidebar; else state.sidebar=!state.sidebar; persist(); render(); break;
    case 'v3-tools-toggle': state.toolsOpen=!state.toolsOpen; persist(); renderSidebar(); break;
    case 'sidebar-group': state.sidebarGroup=target.dataset.group; persist(); render(); break;
    case 'expert-deck': state.homeDeckExpanded=!state.homeDeckExpanded; persist(); if(!PLGV3Home.toggleDeck(state)) render(); break;
    case 'home-category': state.homeCategory=target.dataset.category; persist(); render(); break;
    case 'v3-feature-select':
      state.featureIndex=Number(target.dataset.index); persist();
      if (guideOnboarding()) {
        renderModal({focus:false});
        document.querySelector('.slg-intro-tabs [aria-selected="true"]')?.focus({preventScroll:true});
      } else renderModal();
      break;
    case 'v3-feature-next': state.featureIndex=(state.featureIndex+1)%PLGV3Model.featureTaskIds.length; persist(); renderModal(); break;
    case 'v3-feature-back': state.featureIndex=(state.featureIndex+PLGV3Model.featureTaskIds.length-1)%PLGV3Model.featureTaskIds.length; persist(); renderModal(); break;
    case 'v3-features-open': state.introPhase='features'; modal=null; persist(); render(); break;
    case 'v3-tasks-open':
    case 'v3-camp-open': openCamp(); break;
    case 'v4-dock-toggle': if(isV4 && !returningDemo) setDockExpanded(!dockExpanded); break;
    case 'slg-reward-continue':
      if (!slgDesign || !dockReward) break;
      dockReward=null;
      dockExpanded=true;
      if (topDock) renderTopDock();
      else if (state.stage==='home') renderSidebar();
      else {
        state.stage='home';
        persist(); render();
      }
      document.querySelector(topDock?'.v6-task-dock [data-action="v6-send-newbie"]':'.slg-dock [data-action="v3-task-draft"]')?.focus({preventScroll:true});
      break;
    case 'slg-finished-dismiss': state.newbieCompletionSeen=true; persist(); renderSidebar(); break;
    case 'daily-newbie-open':
      if (dailyTaskRewards && !PLGV3Model.newbieExpired(state.growth,now())) openModal('daily-newbie');
      break;
    case 'slg-experts-toggle': slgExpertsExpanded=!slgExpertsExpanded; renderSidebar(); break;
    case 'slg-show-experts': state.homeDeckExpanded=true; navigate('home'); break;
    case 'slg-messages': openModal('info',{title:'消息',text:'暂无消息。'}); break;
    case 'slg-mobile': openModal('info',{title:'连接手机',text:'请在 Accio Work 客户端连接手机。'}); break;
    case 'slg-filter': openModal('info',{title:'筛选会话',text:'可按专家或专家团查看活跃任务。'}); break;
    case 'v4-today-open': openRecommendation(); break;
    case 'v4-subscription-new':
      if (modal?.type==='opportunity-subscription') {
        modal.draft=PLGV4Recommendation.normalize();
        renderModal({focus:false});
        document.querySelector('#v4-recommendation-form input[name="name"]')?.focus();
      }
      break;
    case 'v3-pool-open': return withGrowthLock(()=>{
      PLGV3Model.ensurePool(state.growth,{now:now()});
      state.poolLibraryOpen=false;
      navigate('pool');
    });
    case 'v3-pool-select': return choosePoolTask(target.dataset.task,target.dataset.round);
    case 'v3-pool-use': return choosePoolTask(target.dataset.task,target.dataset.round,true);
    case 'v3-pool-refresh':
    case 'v3-pool-next': return withGrowthLock(()=>{
      const round=PLGV3Model.refreshPool(state.growth,{roundId:target.dataset.round,now:now()});
      if (!round) toast('当前推荐任务正在执行，完成后可以继续挑选。');
      else state.poolLibraryOpen=false;
      persist(); render();
      return round;
    });
    case 'v3-pool-library': state.poolLibraryOpen=true; persist(); render(); break;
    case 'v3-pool-library-close': state.poolLibraryOpen=false; persist(); render(); break;
    case 'v3-pool-start': return withGrowthLock(()=>startTasks([target.dataset.task],{poolRoundId:target.dataset.round}));
    case 'v3-bind':
    case 'bind':
    case 'authorize': showBinding(); break;
    case 'v3-intro-dismiss':
    case 'onboarding-skip': closeModal(); break;
    case 'onboarding-consent': state.onboardingScreen='waiting'; persist(); render(); break;
    case 'onboarding-authorize': state.onboardingScreen='authorization'; persist(); render(); break;
    case 'auth-complete': state.useSample=false; state.storeUrl='https://sample-shop.example'; finishBinding(); toast('店铺已关联，可以给生意助手派活了。'); break;
    case 'auth-failed': state.onboardingScreen='auth-error'; persist(); render(); break;
    case 'onboarding-retry': state.onboardingScreen='consent'; persist(); render(); break;
    case 'onboarding-cancel': if(state.poolReturnAfterBind || state.pendingTaskId || state.pendingScheduleTaskId) {closeModal();break;} clearTimeout(onboardingTimer); onboardingTimer=null; state.introPhase=usesV5Flow?'':state.bound?'tasks':'features'; persist(); render(); break;
    case 'onboarding-confirm-store': finishBinding(); break;
    case 'onboarding-platform': state.onboardingScreen='consent'; persist(); render(); break;
    case 'onboarding-auth-help': toast('当前使用示例账号演示店铺关联流程。'); break;
    case 'v6-send-newbie': if (topDock) return selectTask(target.dataset.task,{newbie:true}); break;
    case 'v3-task-draft': return selectTask(target.dataset.task,{newbie:target.dataset.newbie==='true'});
    case 'v3-mobile-download':
      if(isV4) break;
      state.introPhase=''; openModal('mobile-download',{returnToChecklist:true}); break;
    case 'v3-mobile-download-confirm':
      if(modal?.type!=='mobile-download') break;
      try {syncGrowth();} catch { /* Continue in this session. */ }
      PLGV3Model.confirmMobileDownload(state.growth,now());
      closeModal(); break;
    case 'v3-open-run': openRun(target.dataset.run); break;
    case 'v3-task-followup': {
      if(state.stage!=='chat' || !activeRun() || !target.dataset.prompt) break;
      const input=document.querySelector('#v3-chat-prompt');
      state.chatDraft=target.dataset.prompt;
      input.value=state.chatDraft;
      persist();
      input.focus();
      input.setSelectionRange(input.value.length,input.value.length);
      break;
    }
    case 'v3-publish-use-template': {
      const run=activeRun();
      if(run?.status!=='waiting' || run.id!==target.dataset.run) break;
      const template=PLGV3Publishing.getTemplate(target.dataset.template);
      if(!template) break;
      const draft=PLGV3Publishing.draftFor(run.id);
      draft.templateId=draft.templateId===template.id?'':template.id;
      render();
      document.querySelector('#v3-publish-reply')?.focus();
      break;
    }
    case 'v3-conversation-files':
      if(state.stage==='chat' && activeRun()) {
        if(modal?.type==='file-preview') {
          modal={type:'conversation-files'};
          renderModal();
        } else openModal('conversation-files');
      }
      break;
    case 'v3-preview-result': {
      const run=state.growth.runs.find(item=>item.id===target.dataset.run);
      const file=PLGV3Results.preview(run,target.dataset.file);
      if(!file) break;
      const menu=target.closest?.('.v3-output-menu');
      if(modal?.type==='conversation-files') {
        modal={type:'file-preview',file,runId:run.id,fromFiles:true};
        renderModal();
      } else {
        openModal('file-preview',{file,runId:run.id});
        if(menu) {menu.open=false; returnFocus=menu.querySelector('summary');}
      }
      break;
    }
    case 'v3-download-result': {
      downloadResult(target.dataset.run,target.dataset.file);
      const menu=target.closest?.('.v3-output-menu');
      if(menu) {menu.open=false; menu.querySelector('summary')?.focus();}
      break;
    }
    case 'v3-cancel-run': {
      const request=state.growth.runs.find(run=>run.id===target.dataset.run);
      const dailyKey=dailyTaskRewards && request?.dailyRequest?.id && request.rewardKey;
      const cancelled=PLGV3Model.cancel(state.growth,target.dataset.run,now());
      persist(); render(); ensureRunTimer();
      const reward=cancelled && dailyKey && state.growth.rewardLedger[dailyKey];
      if (reward) toast(`每日推荐任务完成，奖励 ${reward.amount} 积分`,{dailyReward:true});
      break;
    }
    case 'select-task': startTasks([target.dataset.task]); break;
    case 'collect-now': startTasks(['dashboard']); break;
    case 'dashboard-open':
    case 'open-dashboard': navigate('dashboard'); break;
    case 'dashboard-range': state.dashboardRange=Number(target.dataset.range)===7?7:30; persist(); render(); break;
    case 'dashboard-tab': state.dashboardTab=target.dataset.tab; persist(); render(); break;
    case 'dashboard-example': dashboardExample=true; navigate('dashboard'); break;
    case 'shop': {
      const plan=state.growth.schedules.find(item=>item.taskId==='dashboard');
      state.collectionEnabled=Boolean(plan?.enabled);
      if(plan) state.configs.dashboard.time=plan.time;
      navigate('collection'); break;
    }
    case 'collection-schedule': {
      const plan=state.growth.schedules.find(plan=>plan.taskId==='dashboard');
      if(plan) openModal('schedule',{schedule:plan.id});
      break;
    }
    case 'v3-schedule-new': openScheduleSetup(target.dataset.task,{runId:target.dataset.run}); break;
    case 'v3-schedule-template':
      if(modal?.type==='schedule') openScheduleSetup(target.dataset.task,{template:true});
      break;
    case 'schedules': navigate('schedules'); break;
    case 'v3-schedule-group': {
      if (state.stage!=='schedules') break;
      const grouping=target.dataset.group==='expert'?'expert':'status';
      if (grouping===state.scheduleGrouping) break;
      state.scheduleGrouping=grouping;
      persist(); render();
      document.querySelector('.schedule-grouping [aria-pressed="true"]')?.focus({preventScroll:true});
      break;
    }
    case 'v3-schedule-edit': {
      const plan=state.growth.schedules.find(item=>item.id===target.dataset.schedule);
      if (returningDemo && plan?.subscriptionId) openRecommendation(plan.subscriptionId);
      else if(plan && PLGV3Model.canSchedule(plan.taskId)) openModal('schedule',{schedule:plan.id});
      break;
    }
    case 'v3-schedule-run': {
      const plan=state.growth.schedules.find(item=>item.id===target.dataset.schedule);
      const outcome=PLGV3Model.startSchedule(state.growth,target.dataset.schedule,{now:now(),shop:state.shop,profile:contextSnapshot()});
      const run=outcome.runs?.[0];
      if (run) {
        const subscription=returningDemo && state.growth.opportunitySubscriptions.find(item=>item.id===plan?.subscriptionId);
        if (subscription) run.opportunitySubscription=PLGV4Recommendation.searchContext(subscription,state);
        openRun(run.id);
      } else toast('同类任务正在运行。');
      break;
    }
    case 'strategy-report': openReport(); break;
    case 'strategy-knowledge':
    case 'report-knowledge':
    case 'more': reportKnowledge(); break;
    case 'report-close': navigate(state.reportReturnStage || 'home'); break;
    case 'report-preview': state.reportView='preview'; persist(); render(); break;
    case 'report-source': state.reportView='source'; persist(); render(); break;
    case 'report-zoom-in': state.reportZoom=Math.min(150,state.reportZoom+10); persist(); render(); break;
    case 'report-zoom-out': state.reportZoom=Math.max(50,state.reportZoom-10); persist(); render(); break;
    case 'report-zoom-reset': state.reportZoom=100; persist(); render(); break;
    case 'report-download': downloadKnowledge('report'); break;
    case 'report-open-window': openReportWindow(); break;
    case 'knowledge-open':
    case 'knowledge-select': openKnowledge(target.dataset.document); break;
    case 'knowledge-edit': openKnowledge(target.dataset.document,true); break;
    case 'knowledge-folder': state.libraryFolder=target.dataset.folder; state.librarySearch=''; state.knowledgePreview=null; persist(); render(); break;
    case 'knowledge-root': state.libraryFolder=''; state.librarySearch=''; state.knowledgePreview=null; persist(); render(); break;
    case 'knowledge-tab': state.libraryTab=target.dataset.tab; state.librarySearch=''; state.knowledgePreview=null; persist(); render(); break;
    case 'knowledge-close': state.knowledgePreview=null; state.knowledgeEditing=false; persist(); render(); break;
    case 'knowledge-cancel-edit': state.knowledgeEditing=false; persist(); render(); break;
    case 'knowledge-download': downloadKnowledge(target.dataset.document); break;
    case 'credits': openModal('credits'); break;
    case 'reset': openModal('reset'); break;
    case 'v3-confirm-reset': restartDemo(); break;
    case 'close-modal': closeModal(); break;
    case 'experts':
    case 'expert-info': openCamp(); break;
    case 'daily-prompt': {
      const task=dailySeries && PLGV3Home.dailyTask(target.dataset.recommendation);
      if (task) fillHomePrompt(task.prompt,task.taskId,task.id);
      break;
    }
    case 'daily-card': {
      const task=dailyV4 && PLGV3Home.dailyTask(target.dataset.recommendation);
      if (!task?.art || newbieSendTimer!==null) break;
      if (state.draftDailyId===task.id) focusHomePrompt(task);
      else fillHomePrompt(PLGV3Home.cardQuery(task),task.taskId,task.id);
      break;
    }
    case 'daily-config-open': {
      const task=(dailyV2 || dailyV3) && PLGV3Home.dailyTask(target.dataset.recommendation);
      if (!task?.title || newbieSendTimer!==null) break;
      const closing=dailyConfig?.id===task.id;
      const previous=dailyV3 && !closing
        ? state.growth.runs.findLast(run=>run.shop===state.shop && run.dailyRequest?.id===task.id)
        : null;
      dailyConfig=closing ? null : {id:task.id,notes:previous?.dailyRequest.notes || '',files:[]};
      render();
      const selector=closing ? `[data-action="daily-config-open"][data-recommendation="${task.id}"]` : '#daily-config-notes';
      document.querySelector(selector)?.focus();
      break;
    }
    case 'daily-config-remove-file': {
      const index=Number(target.dataset.index);
      const files=dailyV4?state.draftDailyFiles:dailyConfig?.files;
      if (!files?.[index]) break;
      files.splice(index,1);
      if (dailyV4) persist();
      render();
      document.querySelector(dailyV4?'#daily-card-files':'#daily-config-files')?.focus({preventScroll:true});
      break;
    }
    case 'home-prompt': fillHomePrompt(target.dataset.prompt || '',target.dataset.task || ''); break;
    case 'composer-reference': reportKnowledge(); break;
    case 'plugins': openModal('info',{title:'国际站生意助手',text:state.bound?`${state.shop} 已关联，生意助手可以结合店铺信息执行经营任务。`:'绑定国际站店铺，解锁看板、商机、客户跟进、商品优化与经营资料。'}); break;
    case 'search-conversations': openCamp(); break;
    case 'composer-access': openModal('info',{title:'完全访问',text:'生意助手结合已授权的店铺与知识库资料开展任务。'}); break;
    case 'composer-model': openModal('info',{title:'自动选择模型',text:'根据任务类型选择适合的模型。'}); break;
    default: openModal('info',{title:'国际站生意助手',text:'可以从新手任务中继续体验店铺经营能力。'});
  }
});
document.addEventListener('pointermove',event=>{
  if (isV4 || event.pointerType==='touch') return;
  const inside=Boolean(event.target.closest?.('#v3-dock-root'));
  if (inside===dockPointerInside) return;
  dockPointerInside=inside;
  setDockExpanded(inside);
});
document.addEventListener('focusin',event=>{
  if (isV4) return;
  if (event.target.closest?.('#v3-dock-root') && !event.relatedTarget?.closest?.('#v3-dock-root')) setDockExpanded(true);
});
document.addEventListener('focusout',event=>{
  if (isV4) return;
  if (event.target.closest?.('#v3-dock-root') && !event.relatedTarget?.closest?.('#v3-dock-root') && !dockPointerInside) setDockExpanded(false);
});
document.addEventListener('change',event=>{
  const input=event.target;
  const cardFiles=dailyV4 && state.draftDailyId && input.id==='daily-card-files';
  const files=cardFiles?state.draftDailyFiles:input.id==='daily-config-files'?dailyConfig?.files:null;
  if (files) {
    const selected=Array.from(input.files || [],({name,size,type})=>({name,size,type})).filter(file=>file.size>0);
    for (const file of selected) {
      if (!files.some(existing=>existing.name===file.name && existing.size===file.size && existing.type===file.type)) files.push(file);
    }
    if (selected.length) {
      if (cardFiles) persist();
      render();
      document.querySelector(cardFiles?'#daily-card-files':'#daily-config-files')?.focus({preventScroll:true});
    }
    return;
  }
  if (Object.hasOwn(input.dataset,'v4SubscriptionSelect') && modal?.type==='opportunity-subscription') {
    const selected=state.growth.opportunitySubscriptions.find(item=>item.id===input.value);
    if (selected) {
      modal.draft=selected;
      renderModal({focus:false});
      document.querySelector('#v4-subscription')?.focus();
    }
    return;
  }
  if (input.id==='v3-publish-files') {
    const draft=PLGV3Publishing.draftFor(state.selectedRun);
    draft.files=PLGV3Model.publishFiles(Array.from(input.files || []));
    const list=document.querySelector('#v3-publish-file-list');
    if (list) list.textContent=draft.files.map(file=>file.name).join('、');
    const feedback=document.querySelector('#v3-publish-feedback');
    if (feedback && draft.files.length!==input.files?.length) feedback.textContent='请添加有内容的商品图片、表格、PDF 或压缩包。';
    else if (feedback) feedback.textContent='';
    return;
  }
  if (input.dataset.v3PoolTask) {
    if (input.checked) return choosePoolTask(input.dataset.v3PoolTask,input.dataset.round);
    return;
  }
  if (Object.hasOwn(input.dataset,'v3ScheduleTask') && modal?.type==='schedule') {
    openScheduleSetup(input.value,{template:true});
    document.querySelector('[data-v3-schedule-task]')?.focus();
  } else if(input.dataset.v3Schedule) {
    PLGV3Model.toggleSchedule(state.growth,input.dataset.v3Schedule,input.checked,now());
    PLGV3Model.setupScheduleReward(state.growth,now());
    persist(); render();
  }
  else if(input.id==='collection-store-choice') {state.collectionSelected=input.checked; persist(); render();}
  else if(input.id==='collection-schedule-toggle') {
    const existing=state.growth.schedules.find(plan=>plan.taskId==='dashboard');
    if(existing) {PLGV3Model.toggleSchedule(state.growth,existing.id,input.checked,now()); state.collectionEnabled=input.checked; persist(); render();}
  }
});
document.addEventListener('input',event=>{
  const input=event.target;
  if (input.id==='daily-config-notes' && dailyConfig) dailyConfig.notes=input.value;
  if(input.id==='v3-publish-reply') PLGV3Publishing.draftFor(state.selectedRun).reply=input.value;
  if(input.id==='task-prompt') {
    state.draft=input.value;
    const hasDraft=Boolean(input.value.trim());
    if(!hasDraft) {
      state.draftTaskId='';state.draftFromNewbie=false;
      if (state.draftDailyId) {
        state.draftDailyId='';
        state.draftDailyFiles=[];
        if (dailyV4) {persist();render();focusHomePrompt();return;}
        document.querySelector('.daily-composer-context')?.remove();
      }
    }
    const send=document.querySelector('.plg-beta60-home [type="submit"]');
    if(send) send.disabled=!hasDraft;
    persist();
  }
  if(input.id==='knowledge-editor') state.knowledgeDraft=input.value;
  if(input.id==='knowledge-search') {state.librarySearch=input.value; persist(); const rows=document.querySelector('#knowledge-rows'); if(rows) rows.innerHTML=PLGKnowledge.rows(state);}
  if(input.id==='v3-chat-prompt') {state.chatDraft=input.value; persist();}
  if(input.id==='collection-search') {
    const matches=state.shop.toLowerCase().includes(input.value.trim().toLowerCase()) || '国际站'.includes(input.value.trim());
    const row=document.querySelector('[data-collection-store]');
    const empty=document.querySelector('.native-search-empty');
    if(row) row.hidden=!matches;
    if(empty) empty.hidden=matches;
  }
});
document.addEventListener('submit',event=>{
  event.preventDefault();
  const form=event.target;
  const values=new FormData(form);
  if (form.dataset.form==='daily-config' && (dailyV2 || dailyV3) && dailyConfig?.id===form.dataset.recommendation) {
    return sendDailyConfig(String(values.get('notes') || '').trim());
  }
  if (form.id==='v4-recommendation-form') return saveRecommendation(values,event.submitter?.value==='search');
  if(form.id==='v3-publish-clarify') {
    const runId=form.dataset.run;
    sendPublishClarification(runId,String(values.get('reply') || '').trim(),PLGV3Publishing.draftFor(runId));
    return;
  }
  if(form.id==='knowledge-edit-form') {saveKnowledge(String(values.get('content') || '')); return;}
  if(form.id==='task-config') {
    startTasks(['dashboard']); return;
  }
  if(form.id==='v3-schedule-form') {
    const taskId=String(values.get('taskId') || '');
    const name=String(values.get('name') || '').trim();
    const prompt=String(values.get('prompt') || '').trim();
    if(!name || !prompt) {toast('请填写任务名称和提示词。'); return;}
    try {syncGrowth();} catch { /* Continue in the current session. */ }
    const displayed=modal?.draft || state.growth.schedules.find(plan=>plan.id===modal?.schedule);
    if(modal?.type!=='schedule' || displayed?.taskId!==taskId) return;
    const existing=state.growth.schedules.find(plan=>displayed.id ? plan.id===displayed.id : plan.taskId===taskId);
    if(displayed.id && !existing || !displayed.id && !PLGV3Model.newScheduleTaskIds.includes(taskId)) return;
    if(!displayed.id && existing) {
      modal.draft=existing;
      renderModal();
      toast('这项定时任务已创建，可以在这里编辑。');
      return;
    }
    const plan=PLGV3Model.saveSchedule(state.growth,{...existing,taskId,name,prompt,time:existing?.time || '09:00',frequency:existing?.frequency || '每天',enabled:displayed.id ? values.get('enabled')==='1' : true,notifyInApp:values.get('notifyInApp')==='1'},now());
    if(!plan) return;
    if(plan.taskId==='dashboard') state.collectionEnabled=plan.enabled;
    PLGV3Model.setupScheduleReward(state.growth,now());
    closeModal();
    toast(plan.enabled?`定时任务已开启，${plan.frequency} ${plan.time} 运行。`:'定时任务已关闭。');
    return;
  }
  if(form.id==='onboarding-link') {state.storeUrl=String(values.get('storeUrl') || '').trim(); state.onboardingScreen='parsing'; state.parseProgress=0; persist(); render(); return;}
  if(form.dataset.form==='prompt' || form.dataset.form==='v3-prompt') {
    const fromHome=form.dataset.form==='prompt';
    if (fromHome && newbieSendTimer!==null) return;
    const prompt=form.querySelector('textarea')?.value.trim();
    if(!prompt) return;
    const run=state.stage==='chat' && activeRun();
    if(run?.taskId==='publish' && run.status==='waiting') {
      sendPublishClarification(run.id,prompt,PLGV3Publishing.draftFor(run.id));
      return;
    }
    const id=fromHome && state.draftTaskId ? state.draftTaskId : inferTask(prompt);
    if(!id) {toast('请告诉我想完成哪一项经营任务。'); return;}
    const parentRunId=state.stage==='chat' && activeRun()?.taskId===id?state.selectedRun:'';
    const quickOpportunity=dailySeries && fromHome && state.draftDailyId==='opportunity';
    const newbie=(slgDesign || dailyTaskRewards) && fromHome && state.draftFromNewbie;
    const send=(dailyRequest=null)=>{
      const outcome=startTasks([id],{prompt,parentRunId,newbie,quickOpportunity,dailyRequest});
      if (fromHome && outcome?.runs.length) {
        state.draft='';state.draftTaskId='';state.draftDailyId='';state.draftDailyFiles=[];state.draftFromNewbie=false;
        persist();
      }
      return outcome;
    };
    const card=dailyV4 && fromHome && PLGV3Home.dailyTask(state.draftDailyId);
    if (card?.art) {
      const files=[...state.draftDailyFiles];
      const error=PLGV3Home.missingMaterials(card,prompt,files);
      if (error) {
        toast(error);
        if (card.placeholder && (prompt.includes(card.placeholder) || card.material==='link')) focusHomePrompt(card);
        else document.querySelector('#daily-card-files')?.focus();
        return;
      }
      const epoch=state.growthEpoch;
      return withGrowthLock(()=>{
        if (state.draftDailyId!==card.id || state.growthEpoch!==epoch) return;
        return send({id:card.id,title:card.title,query:prompt,files,publishing:Boolean(card.material)});
      },'daily-task');
    }
    if (!newbie) return send();

    const epoch=state.growthEpoch;
    const timer=setTimeout(()=>withGrowthLock(()=>{
      if (newbieSendTimer!==timer) return;
      newbieSendTimer=null;
      if (epoch!==state.growthEpoch || !send()?.runs.length) render();
    },'newbie-send'),NEWBIE_SEND_DURATION);
    newbieSendTimer=timer;
    if (!updateSlgComposer()) render();
  }
});
document.addEventListener('keydown',event=>{
  if (scopeOpen && !modal) return;
  const open=Boolean(modal || state.introPhase);
  if(!open) return;
  if(event.key==='Escape') {event.preventDefault(); closeModal();}
  if(event.key==='Tab') {
    const guideControls=guideOnboarding()?'#flow-guide a, #flow-guide button, ':'';
    const nodes=[...document.querySelectorAll(`${guideControls}#modal-root button, #modal-root input:not([type="hidden"]), #modal-root textarea, #modal-root a, #modal-root select, #modal-root summary`)].filter(node=>!node.disabled && node.getClientRects().length);
    if(event.shiftKey && document.activeElement===nodes[0]) {event.preventDefault(); nodes.at(-1)?.focus();}
    else if(!event.shiftKey && document.activeElement===nodes.at(-1)) {event.preventDefault(); nodes[0]?.focus();}
  }
});
window.addEventListener('storage',event=>{
  if(event.key!==STORAGE_KEY || !event.newValue) return;
  try {
    const saved=JSON.parse(event.newValue);
    if(saved.version!==version || saved.source!==canonicalSource || (saved.growthEpoch || 0)<(state.growthEpoch || 0)) return;
    state.emailLaunches={...state.emailLaunches,...saved.emailLaunches};
    if((saved.growthEpoch || 0)>(state.growthEpoch || 0)) {
      state.growth=PLGV3Model.normalize(saved.growth);
      state.growthEpoch=saved.growthEpoch;
      state.completed={};
      state.strategyPackage=saved.strategyPackage || null;
    } else state.growth=PLGV3Model.merge(state.growth,saved.growth);
    if(saved.strategyPackage && (!state.strategyPackage || saved.strategyPackage.revision>state.strategyPackage.revision)) state.strategyPackage=saved.strategyPackage;
    syncDerivedResults();
    if (publishReplyOpen() || modal?.type==='opportunity-subscription') renderSidebar();
    else if(!state.knowledgeEditing) render();
  } catch { /* Ignore incomplete browser notifications. */ }
});
window.addEventListener('message',event=>{
  const frame=document.querySelector('#report-document-frame');
  if(event.source!==frame?.contentWindow || event.data?.type!=='plg-report-action') return;
  if(event.data.action==='select-task' && PLGV3Model.getTask(event.data.task)) startTasks([event.data.task]);
  if(event.data.action==='strategy-knowledge') reportKnowledge();
});
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible' && !publishReplyOpen() && modal?.type!=='opportunity-subscription') render();
});

const navigationType=globalThis.performance?.getEntriesByType?.('navigation')[0]?.type;
if (dailySeries) document.title=`每日推荐 V${dailyVersion} · 国际站生意助手 · Accio for U`;
if (isMerchant && !isV4 && navigationType==='reload') {
  restartDemo();
} else {
  const view=params.get('view');
  if (isMerchant && (slgDesign && ['scope','features','bind','starter','home','dashboard','knowledge','pool'].includes(view) || usesV5Flow && returningDemo && view==='today')) {
    setSlgGuideView(view);
  } else if (isMerchant && isV4 && !returningDemo && ['features','bind','starter'].includes(view)) {
    state.stage='home';
    state.introPhase=view==='starter'?(usesV5Flow?(state.bound?'':'bind'):'tasks'):view;
    if (usesV5Flow && view==='starter' && !state.bound) state.onboardingScreen='consent';
    if (view==='bind') state.onboardingScreen='consent';
  }
  if (isMerchant && params.get('view')==='home') state.stage='home';
  if (isMerchant && (params.get('view')==='pool' || state.stage==='pool')) {
    state.stage='pool';
    state.introPhase='';
    PLGV3Model.ensurePool(state.growth,{now:now()});
  }
  if (state.bound) startBackgroundTasks();
  persist();
  render();
  if (isMerchant && returningDemo && params.get('configure')==='1') {
    openRecommendation();
    params.delete('configure');
    if (typeof history!=='undefined') history.replaceState(null,'',`${VERSION_PATH}?${params}`);
  } else if (!scopeOpen) maybeLaunchEmailTasks();
}
