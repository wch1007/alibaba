/* Version 3 task execution, beginner checklist and historical rewards. Dates use Asia/Shanghai.
   All results are local interaction examples. External changes are represented as drafts. */
(() => {
  'use strict';

  const requestedVersion = typeof document !== 'undefined' ? document.documentElement?.dataset.plgVersion : undefined;
  const version = ['4','5','6'].includes(requestedVersion) ? Number(requestedVersion) : 3;
  const usesV5Flow = version >= 5;
  const mode = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('mode') : null;
  const returning = version >= 4 && mode === 'returning';
  const dailySeries = usesV5Flow && mode === 'daily';
  const dailyVersion = dailySeries ? new URLSearchParams(location.search).get('version') : '';
  const dailyTaskRewards = ['3','4'].includes(dailyVersion);
  const slgOnboarding = usesV5Flow && !returning && !dailySeries;
  const rewardsNewbieOnSend = slgOnboarding || dailyTaskRewards;
  const dailyReward = 20;
  const newbieTaskReward = version === 6 && slgOnboarding ? 100 : 20;
  const newbieTaskIds = usesV5Flow ? ['dashboard','opportunity','title','followup','publish'] : version >= 4 ? ['opportunity','title','followup','publish'] : ['title','opportunity','followup','publish'];
  const clone = value => JSON.parse(JSON.stringify(value));
  const expertNames = {
    intl: '国际站生意助手',
    design: '设计专家',
    opportunity: '商机开发专家',
    negotiation: '谈单专家'
  };
  const v5TaskCopy = {
    dashboard:rewardsNewbieOnSend ? {
      title:'店铺数据首次采集',
      shortTitle:'店铺数据首次采集',
      dockTitle:'店铺数据首次采集',
      dockAction:'去采集',
      description:'首次采集国际站近30天经营数据，建立店铺数据看板。',
      prompt:`请使用最新 示例数据采集任务，采集国际站近30天的店铺经营数据并入库。${slgOnboarding?'每天10点运行。':''}`
    } : {prompt:'请使用最新 示例数据采集任务 自动完成国际站近30天数据采集入库，每天10点运行。'},
    opportunity:{
      dockTitle:'体验全网商机开发',
      dockAction:'去体验',
      description:'按店铺主营类目查找高意向全球买家采购需求及 RFQ 商机。',
      prompt:'检索与您店铺主营类目匹配的最新高意向全球买家采购需求及 RFQ 商机，每天9点运行。'
    },
    title:{
      dockTitle:'发起商品诊断优化',
      dockAction:'去诊断',
      title:'商品诊断优化',
      shortTitle:'商品诊断优化',
      description:'诊断商品标题、关键属性和详情页，给出优化建议。',
      prompt:'使用最新示例商品优化帮我诊断优化商品。'
    },
    followup:{
      dockTitle:'激活重要流失客户',
      dockAction:'去激活',
      description:'复盘历史询盘中的沟通问题和跟进机会，给出跟进计划与话术。',
      prompt:'复盘我的历史询盘，分析沟通问题与跟进机会，重点关注问题会话和沉默客户，筛选值得跟进的买家，给出跟进计划和沟通话术'
    },
    publish:{
      dockTitle:'掌握一键智能发品',
      dockAction:'去发品',
      prompt:'请使用最新 示例商品发布 帮我发布商品，我将提供发品素材。'
    }
  };
  const definitions = [
    {id:'dashboard', title:'店铺数据看板', shortTitle:'店铺数据看板', description:'自动采集国际站近30天经营数据，建立店铺数据看板。', icon:'chart', expert:'intl', reward:20, ticks:4, prompt:'请使用最新 示例数据采集任务 自动完成国际站近30天数据采集入库'},
    {id:'opportunity', title:'全网商机开发', shortTitle:'全网商机开发', description:'结合主营产品与目标市场，寻找值得继续跟进的采购需求。', icon:'search', expert:'intl', reward:20, ticks:6, prompt:'围绕店铺主营产品和目标市场寻找全网采购需求，整理来源、匹配依据和开发建议。'},
    {id:'followup', title:'流失客户激活', shortTitle:'流失客户激活', description:'复盘历史询盘，识别流失与沉默客户，整理针对性的激活方案和跟进话术。', icon:'chat', expert:'intl', reward:20, ticks:5, prompt:'复盘历史询盘会话，筛选高意向未成交及沉默客户，分析流失原因与沟通断点，准备客户激活方案和下一次跟进话术。'},
    {id:'title', title:'商品优化托管', shortTitle:'商品优化托管', description:'持续关注商品表现，诊断标题、关键属性与详情页，整理并推进优化建议。', icon:'edit', expert:'intl', reward:20, ticks:7, prompt:'使用最新示例商品优化帮我托管商品优化，检查商品表现、标题、关键属性与详情页，给出诊断依据和优化建议。应用修改或发布前等待我确认。'},
    {id:'decoration', title:'店铺装修', shortTitle:'店铺装修方案', description:'结合主营业务，准备首页结构与主推商品展示方案。', icon:'grid', expert:'intl', reward:20, ticks:8, prompt:'结合店铺定位和主营产品，准备店铺首页装修方案与模块草稿，供我预览确认。'},
    {id:'publish', title:'一键智能发品', shortTitle:'一键智能发品', description:'提供商品链接、图片 ZIP、Excel 或文字资料，在对话中补充信息并生成发品草稿。', icon:'file', expert:'intl', reward:20, ticks:9, prompt:'请使用最新 示例商品发布 帮我发布商品，我将提供发品素材'},
    {id:'strategy', title:'店铺专属策略包', shortTitle:'店铺专属策略包', description:'获取店铺策略包，整理店铺画像、经营策略与诊断报告，归档到知识库。', icon:'folder', expert:'intl', reward:20, ticks:10, prompt:'运行 accio-for-u skill，获取我的店铺策略包'},
    {id:'daily-insight', title:'看懂今天的生意', shortTitle:'今日经营解读', description:'更新店铺看板，解读一个值得关注的变化并给出下一步。', icon:'chart', expert:'intl', reward:20, ticks:5, prompt:'更新今天的店铺看板，选择一个值得关注的经营指标，说明口径、变化依据和今天可以做的一个动作。'},
    {id:'selection', title:'找出三个机会商品', shortTitle:'机会商品选品', description:'结合店铺供货能力与目标市场，筛选三个值得验证的选品方向。', icon:'grid', expert:'intl', reward:20, ticks:6, prompt:'结合我的主营产品、供货能力与目标市场，筛选三个机会商品方向，说明需求线索、匹配依据和验证步骤。'},
    {id:'buyer-research', title:'了解一位潜在买家', shortTitle:'潜在买家背调', description:'核查买家公开业务资料，明确匹配点和联系前需要确认的信息。', icon:'user', expert:'intl', reward:20, ticks:5, prompt:'对一位示例潜在买家开展公开信息背调，整理企业业务、供货匹配点、待核验信息与首次沟通建议。'},
    {id:'reengage', title:'找回一位沉默买家', shortTitle:'沉默买家再跟进', description:'选择一段停滞询盘，生成有针对性的跟进草稿。', icon:'chat', expert:'intl', reward:20, ticks:5, prompt:'从历史询盘中选择一位报价后未回复的买家，复盘沟通断点，准备一条针对性的跟进草稿，留待我确认发送。'},
    {id:'social', title:'准备一周社媒内容', shortTitle:'一周社媒内容', description:'围绕主推产品准备五条帖子草稿，拓展站外经营场景。', icon:'edit', expert:'intl', reward:20, ticks:6, prompt:'结合店铺主推产品与目标客户，准备五条 LinkedIn 帖子草稿和配图建议，供我核实后自行发布。'},
    {id:'design-expert', title:'设计一张主推商品海报', shortTitle:'主推商品海报', description:'让设计专家把商品卖点转成可预览的海报方案。', icon:'edit', expert:'design', reward:20, ticks:7, prompt:'为我的主推商品设计一张营销海报方案，整理视觉方向、卖点层级、文案与素材清单。'},
    {id:'opportunity-expert', title:'让专家找一批高匹配商机', shortTitle:'专家商机开发', description:'让商机开发专家细化目标客群与开发切入点。', icon:'search', expert:'opportunity', reward:20, ticks:7, prompt:'请商机开发专家结合本店产品和供货能力，细化目标客群，整理高匹配采购信号与首轮开发计划。'},
    {id:'negotiation-expert', title:'为一笔询盘准备谈单方案', shortTitle:'询盘谈单方案', description:'让谈单专家梳理买家顾虑、报价边界与下一轮沟通。', icon:'chat', expert:'negotiation', reward:20, ticks:7, prompt:'请谈单专家复盘一段示例询盘，整理买家关切、待确认条件、报价沟通边界和下一轮回复草稿。'},
    {id:'social-plan',title:'社媒运营计划',shortTitle:'社媒运营计划',description:'结合主推产品和目标买家，准备一周社媒主题、内容排期与发布素材。',icon:'edit',expert:'intl',reward:20,ticks:6,prompt:'结合店铺主营产品和目标市场，制定一周社媒运营计划，整理每日主题、LinkedIn和Facebook帖子草稿、配图要求与跟进动作。',outputs:['五日社媒内容排期','帖子草稿与配图建议','发布前检查清单']},
    {id:'buyer-development',title:'买家开发',shortTitle:'买家开发',description:'筛选与供货能力匹配的潜在买家，准备开发切入点与首轮联系草稿。',icon:'search',expert:'opportunity',reward:20,ticks:6,prompt:'请商机开发专家结合店铺产品、供货能力和目标市场，筛选潜在买家，整理业务匹配点、采购信号、联系渠道与首轮开发信草稿。',outputs:['买家线索与匹配依据','首轮开发信草稿','后续跟进动作']},
    {id:'customer-research',title:'客户背调',shortTitle:'客户背调',description:'梳理买家公开业务资料、采购信号和待核验信息，让开发更有方向。',icon:'user',expert:'intl',reward:20,ticks:6,prompt:'结合一位示例潜在买家的公开资料开展客户背调，区分已知信息与待核验事项，整理企业画像、需求匹配点及下一轮沟通建议。',outputs:['企业与业务画像','采购信号与待核验信息','首次沟通建议']},
    {id:'product-image',title:'商品图优化',shortTitle:'商品图优化',description:'让设计专家检查主图和详情图，梳理卖点层级、版式与清晰度优化方向。',icon:'edit',expert:'design',reward:20,ticks:7,prompt:'请设计专家检查主推商品的主图和详情图，整理主体、背景、信息层级与卖点表达的问题，给出优化方向、素材要求和可继续修改的设计方案。',outputs:['商品图问题清单','主图与详情图优化方向','待补素材与设计要求']},
    {id:'ad-spend-monitor',title:'推广花费监控',shortTitle:'推广花费监控',description:'汇总推广预算与花费变化，找出需要关注的商品和异常时段。',icon:'chart',expert:'intl',reward:20,ticks:6,prompt:'汇总店铺推广预算、花费、点击与询盘表现，统一观察时间范围，找出花费异常与低效商品，给出需要核查的项目和下一步建议。',outputs:['预算与花费观察表','异常商品与时段','推广调整检查清单']},
    {id:'industry-sourcing',title:'行业定向征品',shortTitle:'行业定向征品',description:'匹配行业征品需求与本店商品，整理准入要求、适配方向和报名资料。',icon:'grid',expert:'intl',reward:20,ticks:6,prompt:'围绕国际站行业定向征品机会，结合本店主营商品与供货能力，整理适合关注的征品方向、准入要求、匹配商品和报名资料清单。',outputs:['行业征品匹配方向','商品适配与准入要求','报名资料清单']},
    {id:'market-panorama',title:'市场全景分析',shortTitle:'市场全景分析',description:'从需求、目标市场与买家类型出发，梳理行业机会和优先验证的方向。',icon:'chart',expert:'intl',reward:20,ticks:7,prompt:'结合主营品类和目标市场准备市场全景分析，梳理需求场景、买家类型、产品方向和竞争结构，标记数据来源与待验证事项。',outputs:['目标市场与买家画像','需求与竞争观察','优先验证的经营方向']},
    {id:'reception-weekly',title:'接待服务周报',shortTitle:'接待服务周报',description:'让谈单专家复盘近一周接待表现，找出响应、沟通和跟进中的改进机会。',icon:'chat',expert:'negotiation',reward:20,ticks:6,prompt:'请谈单专家复盘近一周询盘接待与回复记录，整理响应表现、常见问题、沟通断点与待跟进买家，输出接待服务周报和下周行动建议。',outputs:['一周接待表现与沟通断点','待跟进客户与回复建议','下周服务改进清单']},
    {id:'store-decoration',title:'旺铺装修',shortTitle:'旺铺装修',description:'结合店铺定位、主推商品和供货优势，准备旺铺首页模块与展示文案。',icon:'grid',expert:'intl',reward:20,ticks:7,prompt:'结合店铺定位、主推产品和真实供货能力，设计旺铺首页的首屏、产品分组、工厂实力和询盘入口，整理模块文案与素材清单供预览。',outputs:['旺铺首页模块方案','主推商品与供货卖点','页面素材与文案清单']},
    {id:'blue-ocean',title:'蓝海机会发掘',shortTitle:'蓝海机会发掘',description:'交叉观察需求、供给与本店能力，找出值得小步验证的细分机会。',icon:'search',expert:'intl',reward:20,ticks:7,prompt:'结合主营品类、目标市场与供货能力，从需求场景、供给差异和采购信息缺口中发掘潜在蓝海方向，说明信号、匹配依据、风险与验证步骤。',outputs:['细分需求机会矩阵','供给差异与能力匹配','小步验证与风险清单']},
    {id:'competitor-analysis',title:'竞对分析',shortTitle:'竞对分析',description:'对照标杆店铺的商品、表达和采购条件，找到本店可借鉴的改进动作。',icon:'search',expert:'intl',reward:20,ticks:6,prompt:'结合主营品类选取三类示例标杆店铺，对比产品结构、商品表达、MOQ、交付和买家沟通方式，形成竞对分析与本店改进建议。',outputs:['标杆店铺对照表','差异化表达与采购条件','可执行的改进动作']}
  ].filter(task => version === 3 || task.id !== 'strategy').map(task => ({
    ...task,
    ...(usesV5Flow ? v5TaskCopy[task.id] : {}),
    reward:version === 3 ? task.reward : (!returning && newbieTaskIds.includes(task.id) ? newbieTaskReward : 0),
    expertName: expertNames[task.expert],
    steps: ['读取店铺资料与任务要求', '核对信息与业务匹配点', '整理可执行的成果', version === 3 ? '保存成果并完成新手任务' : '保存成果']
  }));
  const byId = Object.fromEntries(definitions.map(task => [task.id, task]));
  const dashboardPeriods = {
    7: {
      start:'2026-11-08', visitors:[43,49,55,61,57,69,78],
      current:{impressions:39860, searchImpressions:2680, searchClicks:186, visitors:412, leads:24, inquiries:10, chats:18, buyers:5, orders:7, received:3480, sales:4860, adSpend:680},
      previous:{impressions:36520, searchImpressions:2420, searchClicks:172, visitors:356, leads:19, inquiries:8, chats:14, buyers:4, orders:6, received:2860, sales:3980, adSpend:612},
      markets:[[165,10],[111,6],[82,5],[54,3]]
    },
    30: {
      start:'2026-10-16', visitors:[368,435,479,590],
      current:{impressions:182640, searchImpressions:12680, searchClicks:892, visitors:1872, leads:116, inquiries:48, chats:82, buyers:23, orders:31, received:18740.5, sales:24960, adSpend:2840},
      previous:{impressions:156480, searchImpressions:11920, searchClicks:804, visitors:1634, leads:91, inquiries:40, chats:64, buyers:19, orders:26, received:15480, sales:21360, adSpend:2600},
      markets:[[748,47],[506,31],[374,23],[244,15]]
    }
  };
  const dashboardMetricLabels = [
    ['impressions','曝光量','info'], ['searchImpressions','搜索曝光','violet'], ['searchClicks','搜索点击','orange'],
    ['visitors','访客数','info'], ['leads','商机买家数','teal'], ['inquiries','询盘人数','info'], ['chats','TM咨询人数','teal'],
    ['leadRate','商机转化率','teal'], ['buyers','支付买家数','info'], ['orders','支付订单数','teal'], ['saleRate','成交转化率','teal'],
    ['received','信保实收金额','primary'], ['sales','成交金额','primary'], ['adSpend','直通车消耗','orange']
  ];
  const dashboardNumber = new Intl.NumberFormat('en-US');
  const dashboardDollars = new Intl.NumberFormat('en-US',{minimumFractionDigits:2, maximumFractionDigits:2});

  function dashboardDemo(days = 30) {
    const range = days === 7 ? 7 : 30;
    const period = clone(dashboardPeriods[range]);
    function raw(data, key) {
      if (key === 'leadRate') return data.leads / data.visitors;
      if (key === 'saleRate') return data.buyers / data.visitors;
      return data[key];
    }
    function format(key, value) {
      if (key.endsWith('Rate')) return `${(value * 100).toFixed(2)}%`;
      if (key === 'received' || key === 'sales') return `$ ${dashboardDollars.format(value)}`;
      if (key === 'adSpend') return `¥ ${dashboardNumber.format(value)}`;
      return dashboardNumber.format(value);
    }
    const metrics = dashboardMetricLabels.map(([key,label,tone]) => {
      const current = raw(period.current,key);
      const previous = raw(period.previous,key);
      const change = (current / previous - 1) * 100;
      return {key,label,tone,value:format(key,current),previous:format(key,previous),delta:`${change > 0 ? '+' : ''}${change.toFixed(1)}%`};
    });
    const summary = ['received','visitors','leads','leadRate'].map(key => metrics.find(metric => metric.key === key));
    return {...period, days:range, end:'2026-11-14', metrics, summary};
  }
  const firstTaskIds = ['dashboard','opportunity','followup','title','publish','strategy'].filter(id => byId[id]);
  const autoTaskIds = slgOnboarding ? [] : ['dashboard','strategy'].filter(id => byId[id]);
  const mobileDownloadTask = {id:'mobile-download',title:'下载 Accio Work 移动版',action:'v3-mobile-download',reward:100};
  const featureTaskIds = ['dashboard','strategy','opportunity','title','followup','publish'].filter(id => byId[id]);
  const schedulableTaskIds = ['dashboard','opportunity','title','followup'];
  const newScheduleTaskIds = ['title','opportunity'];
  const poolTaskIds = ['social-plan','buyer-development','product-image','customer-research','ad-spend-monitor','industry-sourcing','market-panorama','reception-weekly','store-decoration','blue-ocean','competitor-analysis',...firstTaskIds];
  const days = [
    {day:1, title:'让生意助手开始工作', description:'一次体验六项店铺经营能力，完成一项领取一项奖励。', taskIds:firstTaskIds, required:6, reward:120},
    {day:2, title:'看懂今天的生意', description:'从一张经营看板和一个具体建议开始，养成查看经营变化的习惯。', taskIds:['daily-insight'], required:1, reward:20},
    {day:3, title:'发现新的商品机会', description:'结合已有供货能力，选出三个值得验证的机会商品。', taskIds:['selection'], required:1, reward:20},
    {day:4, title:'更了解你的买家', description:'选择一位买家，先了解业务匹配点，再决定如何联系。', taskIds:['buyer-research'], required:1, reward:20},
    {day:5, title:'让历史询盘继续向前', description:'复盘一个沟通断点，准备一条可直接修改的跟进草稿。', taskIds:['reengage'], required:1, reward:20},
    {day:6, title:'把产品带到更多渠道', description:'生成一周社媒内容，用已有产品资料打开新的使用场景。', taskIds:['social'], required:1, reward:20},
    {day:7, title:'认识更多专业帮手', description:'任选一位专家完成任务，即可点亮第七天。每位专家首次体验都可获得奖励。', taskIds:['design-expert','opportunity-expert','negotiation-expert'], required:1, reward:60}
  ];

  const growthOf = value => value?.growth || value;
  const dateObject = value => {
    const parsed = value instanceof Date ? value : new Date(value ?? Date.now());
    return Number.isFinite(parsed.getTime()) ? parsed : new Date();
  };

  function dayKey(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone:'Asia/Shanghai', year:'numeric', month:'2-digit', day:'2-digit'
    }).formatToParts(dateObject(now));
    const part = type => parts.find(item => item.type === type).value;
    return `${part('year')}-${part('month')}-${part('day')}`;
  }

  function createState(now = new Date()) {
    return {
      schema:1,
      startedDate:dayKey(now),
      runs:[],
      rewardLedger:{},
      schedules:[],
      runSequence:0,
      scheduleSequence:0,
      reminderDismissed:{},
      newbie:{emailOptIn:false, emailRewardAt:null, scheduleRewardAt:null, emailUpdatedAt:null, mobileDownloadRewardAt:null},
      opportunitySubscriptions:[],
      pool:{sequence:0,cursor:0,currentId:'',rounds:[]}
    };
  }

  function getTask(id) {
    return byId[id] ? clone(byId[id]) : null;
  }

  function canSchedule(taskId) {
    return schedulableTaskIds.includes(taskId);
  }

  function dayIndex(value, now = new Date()) {
    const growth = growthOf(value);
    const first = Date.parse(`${growth.startedDate}T00:00:00Z`);
    const current = Date.parse(`${dayKey(now)}T00:00:00Z`);
    return Math.min(7, Math.max(1, Math.floor((current - first) / 86400000) + 1));
  }

  function rewardKey(taskId, day) {
    // Keep rewards earned by historical first-day decoration runs when rebuilding saved state.
    if (taskId === 'decoration' && day === 1) return 'day-1:decoration';
    return day > 0 && days[day - 1]?.taskIds.includes(taskId) ? `day-${day}:${taskId}` : null;
  }

  function newbieDeadline(value) {
    const started = Date.parse(`${growthOf(value).startedDate}T00:00:00+08:00`);
    // The registration date is day 1. The cutoff is the start of day 31.
    return new Date(started + 30 * 86400000);
  }

  function newbieExpired(value, now = new Date()) {
    return dateObject(now) >= newbieDeadline(value);
  }

  function isNewbieRun(run) {
    if (usesV5Flow && (!run.newbie || run.autoBackground && run.taskId !== 'dashboard')) return false;
    return newbieTaskIds.includes(run.taskId) && run.day === 0 &&
      !run.dailyDate && (usesV5Flow || !run.autoBackground) && !run.scheduleId && !run.poolRoundId && !run.parentRunId;
  }

  function rebuildRewards(growth) {
    const ledger = {};
    if (version >= 4) {
      const usesDailyReward = returning || dailySeries;
      const recommendationOwners = dailyTaskRewards ? dailyRecommendationOwners(growth.runs) : null;
      for (const run of growth.runs) {
        if (recommendationOwners?.get(run.dailyDate)?.id === run.id) run.rewardKey = dailyRecommendationRewardKey(run.dailyDate);
        else if (dailyTaskRewards || !usesDailyReward) run.rewardKey = isNewbieRun(run) && `newbie:${run.taskId}`;
        else run.rewardKey = isDailyOpportunity(run) && dailyOpportunityRewardKey(run.dailyDate);
        run.rewardKey ||= null;
        run.rewardGranted = 0;
      }
      const claims = growth.runs.filter(run => run.rewardKey)
        .map(run => ({run,at:(rewardsNewbieOnSend && run.newbieSentAt) || (run.status === 'complete' && (run.finishedAt || run.startedAt))}))
        .filter(claim => claim.at)
        .sort((a,b) => Date.parse(a.at) - Date.parse(b.at) || a.run.id.localeCompare(b.run.id,'en',{numeric:true}));
      for (const {run,at} of claims) {
        if (ledger[run.rewardKey]) continue;
        const amount = run.rewardKey.startsWith('daily:') ? dailyReward : byId[run.taskId].reward;
        ledger[run.rewardKey] = {runId:run.id,amount,grantedAt:at};
        run.rewardGranted = amount;
      }
      growth.rewardLedger = ledger;
      return;
    }
    const historicalTasks = new Set(growth.runs
      .filter(run => run.status === 'complete' && !run.poolRoundId && rewardKey(run.taskId, run.day))
      .map(run => run.taskId));
    for (const run of growth.runs) {
      const poolRound = run.poolRoundId && growth.pool?.rounds.find(round=>round.id===run.poolRoundId && round.runId===run.id && round.selectedTaskId===run.taskId && round.offeredIds.includes(run.taskId));
      let key = run.poolRoundId ? poolRound ? `pool:${poolRound.id}` : null : rewardKey(run.taskId, run.day);
      if (!key && !run.poolRoundId && run.day === 0 && !run.autoBackground && !run.scheduleId && newbieTaskIds.includes(run.taskId) && !historicalTasks.has(run.taskId)) key = `newbie:${run.taskId}`;
      run.rewardKey = key;
      run.rewardGranted = 0;
      if (run.status !== 'complete' || !key || ledger[key]) continue;
      const amount = poolRound ? 20 : byId[run.taskId].reward;
      ledger[key] = {runId:run.id, amount, grantedAt:run.finishedAt};
      run.rewardGranted = amount;
    }
    for (const [receipt,key,amount] of [['emailRewardAt','newbie:email',20],['scheduleRewardAt','newbie:schedule',20],['mobileDownloadRewardAt','newbie:mobile-download',mobileDownloadTask.reward]]) {
      if (growth.newbie?.[receipt]) ledger[key] = {runId:null, amount, grantedAt:growth.newbie[receipt]};
    }
    growth.rewardLedger = ledger;
  }

  function normalize(raw, now = new Date()) {
    const source = growthOf(raw);
    if (!source || source.schema !== 1) return createState(now);
    const growth = createState(now);
    if (/^\d{4}-\d{2}-\d{2}$/.test(source.startedDate) && Number.isFinite(Date.parse(source.startedDate))) growth.startedDate = source.startedDate;
    const seenRuns = new Set();
    for (const record of Array.isArray(source.runs) ? source.runs : []) {
      if (!record || typeof record.id !== 'string' || !byId[record.taskId] || seenRuns.has(record.id)) continue;
      if (!['running','waiting','complete','cancelled'].includes(record.status)) continue;
      seenRuns.add(record.id);
      const task = record.task?.id === record.taskId ? clone(record.task) : getTask(record.taskId);
      const totalTicks = byId[record.taskId].ticks;
      const run = {
        ...clone(record),
        task,
        expert:byId[record.taskId].expert,
        day:Math.min(7, Math.max(0, Number(record.day) || 0)),
        totalTicks,
        progress:record.status === 'complete' ? totalTicks : Math.min(totalTicks, Math.max(0, Number(record.progress) || 0)),
        unread:record.status === 'complete' && record.unread !== false,
        rewardGranted:0
      };
      if (run.taskId === 'publish') {
        run.materialsFiles = publishFiles(run.materialsFiles || run.materialFiles);
        delete run.materialFiles;
        if (run.status === 'complete' && !run.materialProvided) run.materialProvided = hasPublishMaterials(run.prompt, run.materialsFiles);
      }
      growth.runs.push(run);
    }
    const seenSchedules = new Set();
    for (const plan of Array.isArray(source.schedules) ? source.schedules : []) {
      if (!plan || typeof plan.id !== 'string' || !byId[plan.taskId] || seenSchedules.has(plan.id)) continue;
      seenSchedules.add(plan.id);
      growth.schedules.push({
        ...clone(plan),
        name:String(plan.name || byId[plan.taskId].shortTitle),
        enabled:canSchedule(plan.taskId) && Boolean(plan.enabled),
        time:/^([01]\d|2[0-3]):[0-5]\d$/.test(plan.time) ? plan.time : '09:00',
        frequency:plan.frequency === '每周一' ? '每周一' : '每天',
        revision:Math.max(1, Number(plan.revision) || 1)
      });
    }
    growth.runSequence = Math.max(Number(source.runSequence) || 0, growth.runs.length);
    growth.scheduleSequence = Math.max(Number(source.scheduleSequence) || 0, growth.schedules.length);
    for (const [date, dismissed] of Object.entries(source.reminderDismissed || {})) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(date) && dismissed) growth.reminderDismissed[date] = true;
    }
    const receiptDate = value => typeof value === 'string' && Number.isFinite(Date.parse(value)) ? new Date(value).toISOString() : null;
    growth.newbie = {
      emailOptIn:Boolean(source.newbie?.emailOptIn),
      emailRewardAt:receiptDate(source.newbie?.emailRewardAt),
      scheduleRewardAt:receiptDate(source.newbie?.scheduleRewardAt),
      emailUpdatedAt:receiptDate(source.newbie?.emailUpdatedAt),
      mobileDownloadRewardAt:receiptDate(source.newbie?.mobileDownloadRewardAt)
    };
    if (version >= 4) growth.opportunitySubscriptions = window.PLGV4Recommendation.merge([],source.opportunitySubscriptions);
    normalizePool(growth,source.pool,now);
    rebuildRewards(growth);
    return growth;
  }

  function normalizePool(growth, source = {}, now = new Date()) {
    const records = [];
    const seen = new Set();
    for (const record of Array.isArray(source?.rounds) ? source.rounds : []) {
      if (!record || typeof record.id !== 'string' || seen.has(record.id)) continue;
      seen.add(record.id);
      const linked = growth.runs.find(run => run.id === record.runId && run.poolRoundId === record.id && run.day === 0);
      const offeredIds = [...new Set(Array.isArray(record.offeredIds) ? record.offeredIds : [])]
        .filter(id => linked ? Boolean(byId[id]) : poolTaskIds.includes(id)).slice(0,3);
      for (const id of poolTaskIds) {
        if (offeredIds.length === 3) break;
        if (!offeredIds.includes(id)) offeredIds.push(id);
      }
      const run = linked && offeredIds.includes(linked.taskId) ? linked : null;
      const createdAt = dateObject(record.createdAt || now).toISOString();
      records.push({
        id:record.id,
        sequence:Math.max(1, Math.floor(Number(record.sequence) || 1)),
        revision:Math.max(1, Math.floor(Number(record.revision) || 1)),
        offeredIds,
        selectedTaskId:run ? run.taskId : offeredIds.includes(record.selectedTaskId) ? record.selectedTaskId : null,
        runId:run?.id || null,
        createdAt,
        updatedAt:dateObject(record.updatedAt || createdAt).toISOString()
      });
    }
    records.sort((a,b) => a.sequence - b.sequence || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
    const current = records.find(record => record.id === source?.currentId) || records.at(-1);
    growth.pool = {
      sequence:Math.max(0, Math.floor(Number(source?.sequence) || 0), ...records.map(record => record.sequence)),
      cursor:Math.max(0, Math.floor(Number(source?.cursor) || 0)) % poolTaskIds.length,
      currentId:current?.id || '',
      rounds:records.filter(record => record.runId || record.id === current?.id)
    };
  }

  function getPoolRound(value) {
    const growth = growthOf(value);
    const record = growth.pool?.rounds.find(round => round.id === growth.pool.currentId);
    if (!record) return null;
    const run = growth.runs.find(item => item.id === record.runId);
    return {...clone(record), status:run?.status || 'choosing', rewardGranted:run?.rewardGranted || 0};
  }

  function createPoolRound(growth, now) {
    if (!growth.pool) growth.pool = {sequence:0, cursor:0, currentId:'', rounds:[]};
    const previous = getPoolRound(growth)?.offeredIds || [];
    const offeredIds = [];
    let cursor = growth.pool.cursor;
    while (offeredIds.length < 3) {
      const id = poolTaskIds[cursor % poolTaskIds.length];
      cursor += 1;
      if (!previous.includes(id) && !offeredIds.includes(id)) offeredIds.push(id);
    }
    const sequence = growth.pool.sequence + 1;
    const createdAt = dateObject(now).toISOString();
    const round = {
      id:`pool-${dateObject(now).getTime()}-${sequence}`,
      sequence,
      revision:1,
      offeredIds,
      selectedTaskId:null,
      runId:null,
      createdAt,
      updatedAt:createdAt
    };
    growth.pool = {
      sequence,
      cursor:cursor % poolTaskIds.length,
      currentId:round.id,
      rounds:[...growth.pool.rounds.filter(record => record.runId), round]
    };
    return getPoolRound(growth);
  }

  function ensurePool(value, {now = new Date()} = {}) {
    const growth = growthOf(value);
    return getPoolRound(growth) || createPoolRound(growth, now);
  }

  function refreshPool(value, {roundId, now = new Date()} = {}) {
    const growth = growthOf(value);
    const current = getPoolRound(growth);
    if (current && (current.id !== roundId || ['running','waiting'].includes(current.status))) return null;
    if (!current && roundId) return null;
    return createPoolRound(growth, now);
  }

  function selectPoolTask(value, taskId, {roundId, fromLibrary = false, now = new Date()} = {}) {
    const growth = growthOf(value);
    const current = getPoolRound(growth);
    if (!current || current.id !== roundId || current.status !== 'choosing' || !poolTaskIds.includes(taskId)) return null;
    if (!fromLibrary && !current.offeredIds.includes(taskId)) return null;
    const round = growth.pool.rounds.find(record => record.id === roundId);
    if (!round.offeredIds.includes(taskId)) round.offeredIds = [taskId, ...round.offeredIds].slice(0,3);
    if (round.selectedTaskId !== taskId) {
      round.selectedTaskId = taskId;
      round.revision += 1;
      round.updatedAt = dateObject(now).toISOString();
    }
    return getPoolRound(growth);
  }

  function startPool(value, options = {}) {
    const growth = growthOf(value);
    const current = getPoolRound(growth);
    let reason = null;
    if (!current || current.id !== options.roundId) reason = 'stale-pool-round';
    else if (current.runId) reason = 'pool-already-started';
    else if (!current.selectedTaskId || current.selectedTaskId !== options.taskId || !current.offeredIds.includes(options.taskId)) reason = 'pool-selection-changed';
    if (reason) return {runs:[], rejected:[{taskId:options.taskId, reason}]};
    const outcome = start(growth, [current.selectedTaskId], {...options, day:0, schedule:false});
    const run = outcome.runs[0];
    if (run) {
      run.poolRoundId = current.id;
      const round = growth.pool.rounds.find(record => record.id === current.id);
      round.runId = run.id;
      round.revision += 1;
      round.updatedAt = run.startedAt;
      rebuildRewards(growth);
    }
    return outcome;
  }

  function earned(value) {
    return Object.values(growthOf(value).rewardLedger).reduce((total, entry) => total + entry.amount, 0);
  }

  function runningCount(value, expert) {
    return growthOf(value).runs.filter(run => run.status === 'running' && (!expert || run.expert === expert)).length;
  }

  function taskStatus(value, taskId, day) {
    const growth = growthOf(value);
    const records = growth.runs.filter(run => run.taskId === taskId && (day === undefined || run.day === day) && !run.dailyDate);
    return statusForRuns(records,Boolean(growth.rewardLedger[rewardKey(taskId, day)] || growth.rewardLedger[`newbie:${taskId}`]));
  }

  function statusForRuns(records, rewarded) {
    const complete = records.find(run => run.status === 'complete');
    const active = records.find(run => ['running','waiting'].includes(run.status));
    const run = active || complete || records.at(-1) || null;
    return {
      status:active ? active.status : complete ? 'complete' : run?.status || 'pending',
      run,
      completed:Boolean(complete),
      rewarded
    };
  }

  function newbieProgress(value) {
    const growth = growthOf(value);
    const tasks = newbieTaskIds.map(taskId => {
      const task = getTask(taskId);
      if (version < 4) return {...task,...taskStatus(growth,taskId)};
      const receipt = growth.rewardLedger[`newbie:${taskId}`];
      const runs = growth.runs.filter(run => run.taskId === taskId && isNewbieRun(run));
      const status = statusForRuns(runs,Boolean(receipt));
      if (rewardsNewbieOnSend && receipt) {
        status.completed = true;
        status.run = runs.find(run => run.id === receipt.runId) || status.run;
      }
      return {...task,...status};
    });
    if (version === 3) {
      const completed = Boolean(growth.newbie?.mobileDownloadRewardAt);
      tasks.push({...mobileDownloadTask,status:completed ? 'complete' : 'pending',completed});
    }
    const done = tasks.filter(task => task.completed).length;
    return {done, total:tasks.length, complete:done === tasks.length, tasks};
  }

  function confirmMobileDownload(value, now = new Date()) {
    const growth = growthOf(value);
    if (growth.newbie.mobileDownloadRewardAt) return false;
    growth.newbie.mobileDownloadRewardAt = dateObject(now).toISOString();
    rebuildRewards(growth);
    return true;
  }

  function setupScheduleReward(value, now = new Date()) {
    if (version >= 4) return false;
    const growth = growthOf(value);
    if (!growth.schedules.some(plan => plan.enabled && canSchedule(plan.taskId))) return false;
    growth.newbie ||= {emailOptIn:false, emailRewardAt:null, scheduleRewardAt:null, emailUpdatedAt:null};
    if (growth.newbie.scheduleRewardAt) return false;
    growth.newbie.scheduleRewardAt = dateObject(now).toISOString();
    rebuildRewards(growth);
    return true;
  }

  function ensureBackground(value, options = {}) {
    const growth = growthOf(value);
    if (usesV5Flow && newbieExpired(growth,options.now)) return {runs:[], rejected:[]};
    const missing = autoTaskIds.filter(taskId => !growth.runs.some(run => run.taskId === taskId && ['running','waiting','complete'].includes(run.status)));
    const outcome = start(growth, missing, {...options, day:0, schedule:false, newbie:usesV5Flow, autoBackground:usesV5Flow});
    for (const run of outcome.runs) run.autoBackground = true;
    return outcome;
  }

  function isDailyOpportunity(run) {
    return run.taskId === 'opportunity' && run.day === 0 && !run.autoBackground && !run.scheduleId && !run.poolRoundId && !run.parentRunId
      && Number.isFinite(Date.parse(run.startedAt)) && run.dailyDate === dayKey(run.startedAt);
  }

  const dailyOpportunityRewardKey = date => `daily:${date}:opportunity`;

  const dailyRecommendationRewardKey = date => `daily:${date}:recommendation`;

  function dailyRecommendationOwners(runs) {
    const owners = new Map();
    const eligible = runs.filter(run => run.dailyRequest?.id && run.dailyDate && run.status !== 'cancelled' &&
      run.day === 0 && !run.parentRunId && !run.scheduleId && !run.poolRoundId &&
      Number.isFinite(Date.parse(run.startedAt)) && run.dailyDate === dayKey(run.startedAt));
    eligible.sort((a,b) => Date.parse(a.startedAt) - Date.parse(b.startedAt) || a.id.localeCompare(b.id,'en',{numeric:true}));
    for (const run of eligible) {
      if (!owners.has(run.dailyDate)) owners.set(run.dailyDate,run);
    }
    return owners;
  }

  function dailyRecommendation(value, now = new Date()) {
    const growth = growthOf(value);
    const date = dayKey(now);
    const receipt = growth.rewardLedger[dailyRecommendationRewardKey(date)];
    return {date,reward:dailyReward,rewarded:Boolean(receipt),run:dailyRecommendationOwners(growth.runs).get(date) || null};
  }

  function dailyOpportunity(value, now = new Date()) {
    const growth = growthOf(value);
    const date = dayKey(now);
    const runs = growth.runs.filter(run => run.dailyDate === date && isDailyOpportunity(run));
    return {date,reward:dailyReward,rewarded:Boolean(growth.rewardLedger[dailyOpportunityRewardKey(date)]),run:runs.find(run => run.status === 'running') || runs.findLast(run => run.status === 'complete') || null};
  }

  function startDailyOpportunity(value, options = {}) {
    const {date,run} = dailyOpportunity(value,options.now);
    if ((version !== 4 && !dailySeries) || run?.status === 'running') return {runs:[],rejected:[{taskId:'opportunity',reason:'daily-already-started'}]};
    const outcome = start(value,['opportunity'],{...options,day:0,schedule:false,
      prompt:options.prompt || '围绕店铺主营产品和目标市场寻找近期的全网采购需求，整理来源、匹配依据和今天可以推进的开发建议。'});
    if (outcome.runs[0]) {
      outcome.runs[0].dailyDate = date;
      if (options.subscription) outcome.runs[0].opportunitySubscription = clone(options.subscription);
    }
    return outcome;
  }

  function publishFiles(files = []) {
    if (!Array.isArray(files)) return [];
    return files.filter(file => typeof file?.name === 'string' && Number(file.size) > 0 && (
      /^image\//i.test(file.type) || /\.(?:jpe?g|png|webp|gif|bmp|tiff?|heic|heif|avif|svg|xlsx?|csv|pdf|zip)$/i.test(file.name) || dailyVersion==='4' && /\.docx?$/i.test(file.name)
    )).map(({name, size, type}) => ({name, size:Number(size), type:String(type || '')}));
  }

  const isPublishConfirmation = prompt => /^(?:请|帮我|请帮我)?确认发布(?!前)/.test(String(prompt).trim());

  function hasPublishMaterials(prompt = '', files = []) {
    if (publishFiles(files).length) return true;
    const text = String(prompt).trim();
    if (/https?:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+(?=[/:?#\s，。；]|$)/i.test(text)) return true;
    return /(?:商品名称|产品名称|商品名|产品名|(?:商品|产品)(?=是|为)|类目|型号|规格|材质|标题|product name)\s*(?:是|为|[:：])\s*(?!待|暂无|未知|见附件|待补充|请输入|[，。；,.;\n])\S/i.test(text);
  }

  function resumePublish(value, runId, {prompt = '', files = [], templateId = '', now = new Date()} = {}) {
    const growth = growthOf(value);
    const run = growth.runs.find(item => item.id === runId && item.taskId === 'publish');
    if (!run || run.status !== 'waiting') return null;
    const selectedTemplate = /^[123]$/.test(String(templateId)) ? String(templateId) : '';
    const materials = publishFiles([...(run.materialsFiles || []), ...files]);
    if (!selectedTemplate && !hasPublishMaterials(prompt, materials) && !hasPublishMaterials(run.prompt)) return null;
    run.clarificationResponse = String(prompt).trim();
    run.clarificationSubmitted = true;
    run.materialsFiles = materials;
    run.publishingTemplateId = selectedTemplate;
    run.materialProvided = true;
    run.status = 'running';
    run.progress = 2;
    run.updatedAt = dateObject(now).toISOString();
    run.revision = (run.revision || 0) + 1;
    return run;
  }

  function dayProgress(value, day) {
    const growth = growthOf(value);
    const definition = days[day - 1];
    if (!definition) return null;
    const tasks = definition.taskIds.map(taskId => ({...getTask(taskId), ...taskStatus(growth, taskId, day)}));
    const done = tasks.filter(task => task.completed).length;
    const rewardEarned = definition.taskIds.reduce((sum, taskId) => sum + (growth.rewardLedger[rewardKey(taskId, day)]?.amount || 0), 0);
    return {day, done, total:tasks.length, required:definition.required, complete:done >= definition.required, rewardEarned, tasks};
  }

  function saveSchedule(value, details, now = new Date()) {
    const growth = growthOf(value);
    const task = byId[details.taskId];
    if (!task || !canSchedule(task.id)) return null;
    const existing = growth.schedules.find(plan => plan.id === details.id);
    if (existing && existing.taskId !== task.id) return null;
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(details.time || '09:00')) return null;
    if (!existing) growth.scheduleSequence += 1;
    const plan = {
      id:existing?.id || `v3-schedule-${growth.scheduleSequence}-${task.id}`,
      taskId:task.id,
      name:String(details.name || task.shortTitle),
      ...(typeof details.prompt === 'string' && details.prompt.trim() ? {prompt:details.prompt.trim()} : {}),
      ...(typeof details.notifyInApp === 'boolean' ? {notifyInApp:details.notifyInApp} : {}),
      ...(details.subscriptionId || existing?.subscriptionId ? {subscriptionId:details.subscriptionId || existing.subscriptionId} : {}),
      enabled:details.enabled === undefined ? true : Boolean(details.enabled),
      time:details.time || existing?.time || '09:00',
      frequency:details.frequency === '每周一' ? '每周一' : '每天',
      revision:(existing?.revision || 0) + 1,
      updatedAt:dateObject(now).toISOString()
    };
    if (existing) growth.schedules[growth.schedules.indexOf(existing)] = plan;
    else growth.schedules.push(plan);
    return plan;
  }

  function toggleSchedule(value, id, enabled, now = new Date()) {
    const growth = growthOf(value);
    const plan = growth.schedules.find(item => item.id === id);
    return plan ? saveSchedule(growth, {...plan, enabled}, now) : null;
  }

  function start(value, ids, options = {}) {
    const growth = growthOf(value);
    const {now = new Date(), shop = '', profile = {}, schedule = false, day = 1} = options;
    const currentDay = dayIndex(growth, now);
    const outcome = {runs:[], rejected:[]};
    const requestedIds = Array.isArray(ids) ? [...new Set(ids)] : [ids];
    for (const taskId of requestedIds) {
      const task = byId[taskId];
      let reason = null;
      if (!task) reason = 'unknown-task';
      else if (!Number.isInteger(day) || day < 0 || day > 7) reason = 'invalid-day';
      else if (day > currentDay) reason = 'day-locked';
      else if (day && !days[day - 1].taskIds.includes(taskId)) reason = 'task-not-in-day';
      else if (usesV5Flow && options.newbie && newbieExpired(growth,now)) reason = 'newbie-expired';
      else if (usesV5Flow && options.newbie && growth.rewardLedger[`newbie:${taskId}`]) reason = 'newbie-complete';
      else if (growth.runs.some(run => run.taskId === taskId && ['running','waiting'].includes(run.status))) reason = 'already-running';
      if (reason) {
        outcome.rejected.push({taskId, reason});
        continue;
      }
      growth.runSequence += 1;
      const startedAt = dateObject(now).toISOString();
      const run = {
        id:`v3-${dateObject(now).getTime()}-${growth.runSequence}-${taskId}`,
        taskId,
        task:getTask(taskId),
        expert:task.expert,
        prompt:String(options.prompt || task.prompt),
        shop:String(shop),
        profile:clone(profile || {}),
        day,
        ...(usesV5Flow ? {newbie:Boolean(options.newbie),autoBackground:Boolean(options.autoBackground)} : {}),
        status:'running',
        progress:0,
        totalTicks:task.ticks,
        unread:false,
        startedAt,
        finishedAt:null,
        result:null,
        rewardKey:rewardKey(taskId, day),
        rewardGranted:0,
        revision:0
      };
      if (taskId === 'publish') {
        const parent = growth.runs.find(item => item.id === options.parentRunId && item.taskId === 'publish' && item.status === 'complete' && item.materialProvided);
        run.materialsFiles = publishFiles([...(parent?.materialsFiles || []), ...(options.materialsFiles || [])]);
        run.materialProvided = Boolean(parent || options.publishCard && hasPublishMaterials(run.prompt,run.materialsFiles));
        if (parent) {
          run.publishingTemplateId = parent.publishingTemplateId || '';
          run.materialContext = [parent.materialContext, parent.prompt, parent.clarificationResponse].filter(Boolean).join('\n');
          run.publishConfirmed = !parent.publishConfirmed && isPublishConfirmation(run.prompt);
        }
      }
      if (schedule && canSchedule(taskId)) {
        const existing = growth.schedules.find(plan => plan.taskId === taskId);
        const plan = existing
          ? saveSchedule(growth, {...existing, enabled:true}, now)
          : saveSchedule(growth, {taskId, time:'09:00', frequency:'每天'}, now);
        run.scheduleId = plan.id;
        run.scheduleSnapshot = clone(plan);
      }
      if (rewardsNewbieOnSend && options.newbie && !options.parentRunId && !run.autoBackground && !run.scheduleId && isNewbieRun(run)) {
        run.newbieSentAt = startedAt;
      }
      growth.runs.push(run);
      outcome.runs.push(run);
    }
    if (outcome.runs.some(run => run.newbieSentAt)) rebuildRewards(growth);
    return outcome;
  }

  function startSchedule(value, scheduleId, options = {}) {
    const growth = growthOf(value);
    const plan = growth.schedules.find(item => item.id === scheduleId);
    if (!plan) return {runs:[], rejected:[{scheduleId, reason:'unknown-schedule'}]};
    if (!canSchedule(plan.taskId)) return {runs:[], rejected:[{scheduleId, reason:'unsupported-schedule'}]};
    const outcome = start(growth, [plan.taskId], {...options, prompt:plan.prompt || options.prompt, day:0, schedule:false});
    for (const run of outcome.runs) {
      run.scheduleId = plan.id;
      run.scheduleSnapshot = clone(plan);
    }
    return outcome;
  }

  function resultFor(run) {
    const products = run.profile.products || '发动机配件';
    const markets = run.profile.markets || '美国、德国';
    const dashboard = ['dashboard','daily-insight'].includes(run.taskId) ? dashboardDemo() : null;
    const [received,visitors,leads,leadRate] = dashboard?.summary.map(metric => metric.value) || [];
    const sections = {
      dashboard:[
        {title:'经营概览', body:'近30天示例数据已整理，可在店铺看板查看。', items:[`信保实收金额 ${received}`,`访客数 ${visitors}，商机买家数 ${leads}`,`商机转化率 ${leadRate}`]},
        {title:'接下来可以做', body:'先检查商机买家的需求与商品适配信息，再结合历史数据判断变化。', items:['查看数据详情。','持续积累同口径数据，避免以单次采集判断趋势。']}
      ],
      opportunity:[
        {title:'优先验证的客群', body:`围绕 ${products}，从 ${markets} 寻找采购切入点。`, items:['售后配件分销商，先准备适配车型与 OE 号。','维修连锁，确认常用件清单和补货频次。','车队维护采购，核实车型覆盖、认证与交期。']},
        {title:'首轮开发动作', body:'选定一类客群，再用真实公开资料验证采购信号。', items:['保留来源与发现时间。','确认联系人与采购范围后，准备联系草稿。']}
      ],
      followup:[
        {title:'优先复盘的沟通断点', body:'先看高意向未成交询盘中的信息缺口。', items:['适配信息不全，补问车型、年份与 OE 号。','报价后未回复，确认数量、价格边界和采购时间。','样品环节停滞，确认规格、收货与反馈时间。']},
        {title:'下一次跟进', body:'先围绕一个未确认问题发起沟通，再推进报价或样品。', items:['回复草稿已保留。','确认买家与真实会话内容后再发送。']}
      ],
      title:[
        {title:'商品诊断摘要', body:'从标题、关键属性与详情页检查商品信息是否清晰完整。', items:['标题：减少重复词，补充商品类型与适配场景。','关键属性：补齐型号、OE 号、规格和材质，核对字段一致性。','详情页：明确适配范围、产品卖点、包装与交付信息。']},
        {title:'优化建议', body:'优先补齐买家判断适配与采购条件所需的信息。', items:['原标题、建议标题与修改依据已整理。','属性与详情页的认证、材质和供货承诺需有资料支持。','本次为诊断与修改建议，待商家确认后应用。']}
      ],
      decoration:[
        {title:'首页结构草稿', body:'先讲清供货能力，再让买家找到产品和联系入口。', items:['首屏，主营产品与一句清晰的供货说明。','产品分组，按配件类型或适配场景展示。','质量与交付，可核实的检测、包装和履约信息。','询盘入口，引导买家提供车型与采购需求。']},
        {title:'待补素材', body:'装修方案已准备，等待预览与确认。', items:['主推商品实拍与工厂照片。','真实认证、交期和供货范围。','保留为装修草稿，供商家决定应用。']}
      ],
      publish:[
        {title:'一键智能发品准备', body:'可从商品链接、图片 ZIP、Excel 或文字资料开始，继续在对话中补充发品信息。', items:['整理已有素材中的商品标题、卖点、规格与属性。','核实图片与商品资料，标记缺失字段。','根据后续提供的素材准备可检查的发品草稿。']},
        {title:'下一步补充素材', body:'在当前对话提供素材，生意助手会继续确认信息并推进发品。', items:['提供商品链接，或上传图片 ZIP、Excel。','也可直接描述商品、规格和卖点。','发布前核对型号、OE 号、价格、库存与图片。']}
      ],
      strategy:[
        {title:'经营资料已整理', body:'资料将为后续经营任务提供店铺背景。', items:['商家经营档案.md','经营策略与执行约定.md','店铺全面诊断报告.html']},
        {title:'使用方式', body:'可在知识库查看与维护，后续派活时自动结合相关内容。', items:['档案记录主营产品、供货能力和目标市场。','策略明确数据、商机和跟进任务的执行约定。','诊断报告归纳可继续执行的经营动作。']}
      ],
      'daily-insight':[
        {title:'今天关注商机承接', body:`本次示例看板有 ${visitors} 位访客、${leads} 位商机买家，转化率为 ${leadRate}。`, items:['先检查优先买家的商品适配和采购需求是否明确。','使用相同统计口径对比本期和上期。']},
        {title:'今天的一步', body:'选择一位商机买家，补齐下一轮沟通需要的产品资料。', items:['准备车型与 OE 号核对表。','在后续数据采集后继续观察承接情况。']}
      ],
      selection:[
        {title:'三个机会商品方向', body:`结合 ${products} 与 ${markets} 的供货场景整理待验证方向。`, items:run.profile.category==='食品包装' ? [
          '带排气阀的咖啡试饮小袋，复用现有阀门规格，核对烘焙商小规格询价并试装 100 克样袋。',
          '可回收单一材质自立袋，面向关注回收要求的买家，先验证现有设备的热封与阻隔表现。',
          '配套补充装咖啡袋，关注复购和补货需求，先测试两种常用容量的样品报价。'
        ] : ['常用维修件，验证稳定补货需求。','适配细分车型的配件，核对型号与竞争供给。','维护组合包，确认配套采购与包装要求。']},
        {title:'验证顺序', body:'先验证需求与供货匹配，再决定上新。', items:['检查真实采购信号与来源。','核算 MOQ、交期和认证要求。','选一个方向准备小批量测试方案。']}
      ],
      'buyer-research':[
        {title:'买家核查摘要', body:'以一位售后配件分销商为示例，整理公开信息核验框架。', items:['核实企业主体、官网域名和经营区域。','检查其主营产品与本店适配情况。','确认采购负责人与真实采购需求。']},
        {title:'首次联系建议', body:'先用一个明确的供货匹配点开启对话。', items:['准备对应车型、型号与 OE 号资料。','询问试单数量、交付窗口与认证要求。','公开资料待真实来源进一步核实。']}
      ],
      reengage:[
        {title:'沉默原因与下一步', body:'示例会话停留在报价后的适配确认环节。', items:['补问车型、年份与 OE 号。','确认采购时间是否变化。','提供可核实的样品与交付安排。']},
        {title:'跟进草稿', body:'Hi, following up on your parts request. Could you confirm the vehicle model and OE reference so we can verify fitment and update the quotation?', items:['核对真实会话后再发送。','本次保留为草稿。']}
      ],
      social:[
        {title:'一周五条内容', body:'围绕产品、供货能力与采购知识安排内容。', items:['周一，如何核对车型与 OE 号。','周二，展示可证实的质量检查流程。','周三，介绍小批量试单的沟通信息。','周四，分享配件采购的四项检查清单。','周五，邀请目标市场买家交流采购需求。']},
        {title:'发布准备', body:'帖子草稿与配图建议已整理，供商家修改使用。', items:['使用真实产品与工厂素材。','核实质量、认证、MOQ 与交期表述。','由商家选择账号与发布时间。']}
      ],
      'design-expert':[
        {title:'海报视觉方案', body:'以清晰的商品主图和适配卖点为核心，设计可用于营销的海报结构。', items:['主视觉，真实商品实拍置中展示。','主标题，明确产品类型与主要采购场景。','卖点区，适配核对、规格确认与供货联系。']},
        {title:'交给设计专家继续完善', body:'准备商品实拍后可继续生成与修改视觉素材。', items:['补充品牌色与使用渠道。','核实产品参数与认证信息。','海报方案供预览确认。']}
      ],
      'opportunity-expert':[
        {title:'高匹配开发方向', body:'从供货能力细化目标买家画像。', items:['配件分销商，关注适配覆盖与补货稳定性。','维修服务网络，关注常用件和交期。','车队采购，关注车型与维护计划。']},
        {title:'专家开发计划', body:'先确认一个目标客群，再逐步验证采购信号。', items:['查验企业官网与联系渠道。','逐条记录匹配依据。','用对应商品资料准备首轮联系草稿。']}
      ],
      'negotiation-expert':[
        {title:'谈单重点', body:'先形成双方都明确的采购条件，再推进价格沟通。', items:['买家顾虑，适配准确性、试单风险与交付时间。','待确认条件，型号、数量、包装与目的地。','报价边界，结合真实成本和履约能力确认。']},
        {title:'下一轮回复草稿', body:'Thank you for sharing your requirements. Could you confirm the target quantity and delivery window? We can then verify fitment and prepare a quotation based on the agreed specifications.', items:['核对真实询盘事实和商业条件。','由商家确认后发送。']}
      ]
    };
    const result = {
      title:`${run.task.shortTitle}已完成`,
      summary:`已结合 ${run.shop || '示例店铺'} 的资料整理本次成果。`,
      sections:clone(sections[run.taskId] || [
        {title:'本次任务成果',body:run.task.description,items:run.task.outputs || ['整理本店适用的经营建议。']},
        {title:'下一步',body:`结合 ${products} 与 ${markets}，核实资料后继续推进。`,items:['示例内容供体验任务流程。','补充真实资料后，可在会话中继续完善。']}
      ]),
      notice:'当前为交互演示，经营数据、买家线索与任务成果均为示例。'
    };
    if (['title','decoration','publish','reengage','social','design-expert','negotiation-expert'].includes(run.taskId) || Array.isArray(run.task.outputs)) {
      result.artifact = {
        name:`${run.task.shortTitle}.md`,
        kind:'draft',
        content:result.sections.map(section => `${section.title}\n${section.body}\n${section.items.join('\n')}`).join('\n\n')
      };
    }
    return result;
  }

  function tick(value, now = new Date()) {
    const growth = growthOf(value);
    const completed = [];
    for (const run of growth.runs) {
      if (run.status !== 'running') continue;
      run.progress += 1;
      if (run.taskId === 'publish' && !run.materialProvided && run.progress >= 2) {
        run.status = 'waiting';
        run.progress = 2;
        run.revision = (run.revision || 0) + 1;
        run.updatedAt = dateObject(now).toISOString();
        continue;
      }
      if (run.progress < run.totalTicks) continue;
      run.status = 'complete';
      run.progress = run.totalTicks;
      run.finishedAt = dateObject(now).toISOString();
      run.unread = true;
      run.result = resultFor(run);
      run.revision = (run.revision || 0) + 1;
      completed.push(run);
    }
    rebuildRewards(growth);
    return completed;
  }

  function open(value, runId) {
    const run = growthOf(value).runs.find(item => item.id === runId);
    if (run?.status === 'complete') run.unread = false;
    return run || null;
  }

  function cancel(value, runId, now = new Date()) {
    const growth = growthOf(value);
    const run = growth.runs.find(item => item.id === runId);
    if (!run || !['running','waiting'].includes(run.status)) return null;
    run.status = 'cancelled';
    run.finishedAt = dateObject(now).toISOString();
    run.unread = false;
    run.revision = (run.revision || 0) + 1;
    rebuildRewards(growth);
    return run;
  }

  function latestPoolRecord(previous, record) {
    if (!previous) return record;
    if (Boolean(previous.runId) !== Boolean(record.runId)) return record.runId ? record : previous;
    if (previous.revision !== record.revision) return record.revision > previous.revision ? record : previous;
    if (previous.updatedAt !== record.updatedAt) return record.updatedAt > previous.updatedAt ? record : previous;
    const previousChoice = previous.runId || previous.selectedTaskId || '';
    const nextChoice = record.runId || record.selectedTaskId || '';
    return nextChoice.localeCompare(previousChoice) >= 0 ? record : previous;
  }

  function merge(current, stored, now = new Date()) {
    const candidate = normalize(current, now);
    const saved = normalize(stored, now);
    const merged = normalize(candidate, now);
    merged.startedDate = saved.startedDate < candidate.startedDate ? saved.startedDate : candidate.startedDate;
    const records = new Map(saved.runs.map(run => [run.id, run]));
    for (const run of candidate.runs) {
      const previous = records.get(run.id);
      if (!previous) {
        records.set(run.id, run);
        continue;
      }
      const previousActive = ['running','waiting'].includes(previous.status);
      const nextActive = ['running','waiting'].includes(run.status);
      const newerRevision = (run.revision || 0) > (previous.revision || 0);
      const sameRevision = (run.revision || 0) === (previous.revision || 0);
      if (previousActive && (!nextActive || newerRevision || sameRevision && run.progress > previous.progress)) {
        records.set(run.id, {...previous, ...run});
      } else if (previous.status === 'complete' && run.status === 'complete') {
        previous.unread = previous.unread && run.unread;
      }
    }
    merged.runs = Array.from(records.values());
    const plans = new Map(saved.schedules.map(plan => [plan.id, plan]));
    for (const plan of candidate.schedules) {
      const previous = plans.get(plan.id);
      if (!previous || plan.revision >= previous.revision) plans.set(plan.id, plan);
    }
    merged.schedules = Array.from(plans.values());
    merged.runSequence = Math.max(candidate.runSequence, saved.runSequence);
    merged.scheduleSequence = Math.max(candidate.scheduleSequence, saved.scheduleSequence);
    merged.reminderDismissed = {...saved.reminderDismissed, ...candidate.reminderDismissed};
    const latestNewbie = (candidate.newbie.emailUpdatedAt || '') >= (saved.newbie.emailUpdatedAt || '') ? candidate.newbie : saved.newbie;
    const firstReceipt = (left,right) => [left,right].filter(Boolean).sort()[0] || null;
    merged.newbie = {
      emailOptIn:latestNewbie.emailOptIn,
      emailUpdatedAt:latestNewbie.emailUpdatedAt,
      emailRewardAt:firstReceipt(candidate.newbie.emailRewardAt,saved.newbie.emailRewardAt),
      scheduleRewardAt:firstReceipt(candidate.newbie.scheduleRewardAt,saved.newbie.scheduleRewardAt),
      mobileDownloadRewardAt:firstReceipt(candidate.newbie.mobileDownloadRewardAt,saved.newbie.mobileDownloadRewardAt)
    };
    if (version >= 4) merged.opportunitySubscriptions=window.PLGV4Recommendation.merge(saved.opportunitySubscriptions,candidate.opportunitySubscriptions);
    const rounds=new Map(saved.pool.rounds.map(round=>[round.id,round]));
    for (const round of candidate.pool.rounds) rounds.set(round.id,latestPoolRecord(rounds.get(round.id),round));
    const currentRound=[
      candidate.pool.rounds.find(round=>round.id===candidate.pool.currentId),
      saved.pool.rounds.find(round=>round.id===saved.pool.currentId)
    ].filter(Boolean).sort((a,b)=>b.sequence-a.sequence || b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id))[0];
    const currentPool=currentRound?.id===candidate.pool.currentId?candidate.pool:saved.pool;
    merged.pool={
      sequence:Math.max(candidate.pool.sequence,saved.pool.sequence),cursor:currentPool.cursor,
      currentId:currentRound?.id || '',rounds:Array.from(rounds.values())
    };
    return normalize(merged, now);
  }

  window.PLGV3Model = {
    version,
    tasks:clone(definitions),
    firstTaskIds:[...firstTaskIds],
    autoTaskIds:[...autoTaskIds],
    newbieTaskIds:[...newbieTaskIds],
    newbieTaskReward,
    featureTaskIds:[...featureTaskIds],
    schedulableTaskIds:[...schedulableTaskIds],
    newScheduleTaskIds:[...newScheduleTaskIds],
    poolTaskIds:[...poolTaskIds],
    days:clone(days),
    expertNames:{...expertNames},
    dashboardDemo,
    createState,
    normalize,
    merge,
    getTask,
    canSchedule,
    dayKey,
    dayIndex,
    taskStatus,
    newbieProgress,
    newbieDeadline,
    newbieExpired,
    confirmMobileDownload,
    setupScheduleReward,
    ensureBackground,
    dailyOpportunity,
    dailyRecommendation,
    startDailyOpportunity,
    publishFiles,
    hasPublishMaterials,
    resumePublish,
    dayProgress,
    runningCount,
    earned,
    getPoolRound,
    ensurePool,
    refreshPool,
    selectPoolTask,
    startPool,
    start,
    tick,
    open,
    cancel,
    saveSchedule,
    toggleSchedule,
    startSchedule
  };
})();
