(function () {
  'use strict';

  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));

  const tasks = [
    {
      id: 'dashboard',
      title: '采集数据，进入经营看板',
      shortTitle: '店铺数据看板',
      description: '把店铺经营数据整理到一起，看清流量、商机与转化。',
      icon: '▥'
    },
    {
      id: 'opportunity',
      title: '定时开发全网商机',
      shortTitle: '全网商机开发',
      description: '围绕主营产品寻找采购需求，按时送来值得跟进的商机。',
      icon: '◎'
    },
    {
      id: 'followup',
      title: '找回潜客，复盘跟进',
      shortTitle: '潜客开发与跟进复盘',
      description: '从历史询盘会话里筛出潜客，给出下一步跟进建议。',
      icon: '☷'
    }
  ];

  const buyers = [
    {
      id: 'buyer-a',
      name: '买家 A',
      region: '德国',
      priority: '优先跟进',
      product: '发动机维修配件',
      evidence: '询问了 300 件的阶梯价格与交期，最后一轮会话已过去 6 天。',
      gap: '已回复报价，尚未确认样品与目的港。',
      next: '补充样品安排和交期，确认目的港后给出含运费报价。',
      message: '您好，关于您上次咨询的发动机维修配件，我们已经整理好 300 件的阶梯报价及预计交期。请问您是否需要先确认样品？也请告知目的港，我可以一并为您补充运费方案。'
    },
    {
      id: 'buyer-b',
      name: '买家 B',
      region: '美国',
      priority: '可重新激活',
      product: '发动机滤清器',
      evidence: '曾主动发送产品规格，并询问定制包装，14 天内未继续回复。',
      gap: '沟通停留在规格确认，未提供包装打样方案。',
      next: '围绕买家原规格补发包装选项，询问本次采购时间。',
      message: '您好，上次您提到发动机滤清器需要定制包装，我们已准备了两种可选方案。方便的话，可以继续确认您的包装文件与预计采购时间，我会根据您之前提供的规格整理对应方案。'
    },
    {
      id: 'buyer-c',
      name: '买家 C',
      region: '阿联酋',
      priority: '补齐信息',
      product: '发动机密封件',
      evidence: '询问适配型号，但历史回复只给出了通用产品目录。',
      gap: '缺少具体型号与需求量，匹配判断依据不足。',
      next: '先确认发动机型号和尺寸，再发送匹配清单。',
      message: '您好，为了更准确地匹配您咨询的发动机密封件，方便提供发动机型号、所需尺寸和预计数量吗？确认这些信息后，我会为您整理适配清单与具体报价。'
    }
  ];

  function selected(state) {
    return tasks.find(task => task.id === state.selectedTask) || tasks[0];
  }

  function sampleLabel() {
    return '<span class="pv-sample">示例数据</span>';
  }

  function agentLabel() {
    return '<span class="pv-agent-label"><img src="assets/intl-avatar.png" alt="">国际站生意助手</span>';
  }

  function metrics(compact = false) {
    return `<div class="pv-metrics${compact ? ' pv-metrics-compact' : ''}">
      <div><span>信保实收金额</span><strong>US$ 5,000<span>.00</span></strong><small>较上期 <b>↑ 12.6%</b></small></div>
      <div><span>店铺访客</span><strong>1,280<span> 人</span></strong><small>较上期 <b>↑ 8.4%</b></small></div>
      <div><span>商机买家数</span><strong>168<span> 人</span></strong><small>较上期 <b>↑ 6.3%</b></small></div>
      <div><span>商机转化率</span><strong>13.13<span>%</span></strong><small>较上期 <em>↓ 0.26 个百分点</em></small></div>
    </div>`;
  }

  function taskPreview(id) {
    if (id === 'dashboard') return '<div class="pv-preview pv-preview-chart" aria-hidden="true"><div><span>店铺访客</span><b>1,280</b><small>↑ 8.4%</small></div><div class="pv-spark-bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>';
    if (id === 'opportunity') return '<div class="pv-preview pv-preview-opportunity" aria-hidden="true"><span class="pv-orbit">◎</span><div><b>采购需求已匹配</b><small>产品 · 市场 · 采购意向</small><span class="pv-preview-tags">国际站询价 <i>全网采购线索</i></span></div></div>';
    return '<div class="pv-preview pv-preview-followup" aria-hidden="true"><span class="pv-buyer-avatar">A</span><div><b>高意向，待跟进</b><small>询价明确 · 已报价 · 6 天未回复</small><span class="pv-mini-progress"><i></i></span></div></div>';
  }

  const homePaths = {
    arrow: 'M5 19L19 5M5 5h14v14', up: 'M12 21V3M5 10l7-7 7 7',
    down: 'M5 9l7 7 7-7', plus: 'M12 4v16M4 12h16',
    paperclip: 'M8 13l6-7a3 3 0 0 1 5 4l-8 9a5 5 0 0 1-8-6l8-9m4 5-7 8a1.5 1.5 0 0 1-2-2l6-7',
    folder: 'M3 6h7l2 3h9v12H3z', shop: 'M3 9h18l-2-6H5L3 9M4 9v12h16V9M9 21v-7h6v7',
    shield: 'M12 2l9 4v6c0 6-9 10-9 10S3 18 3 12V6zM12 7v6M12 16h.01',
    box: 'M12 2l10 5v10l-10 5L2 17V7zM2 7l10 5 10-5M12 12v10',
    swap: 'M3 7h18M3 7l4-4M21 17H3M21 17l-4 4',
    clock: 'M12 8v5l3 2M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0',
    chevron: 'M9 5l7 7-7 7', mic: 'M9 3h6v11H9zM5 11v2a7 7 0 0 0 14 0v-2M12 20v3',
    spark: 'M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2z',
    chat: 'M4 5h16v12H9l-5 3V5zM8 9h8M8 13h5',
    check: 'm5 12 4 4L19 6',
    chart: 'M3 3v17h18M6 15l4-5 4 3 6-7',
    search: 'M21 21l-6-6M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0z',
    image: 'M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 5M16 8h.01',
    video: 'M3 4h18v16H3zM10 8l6 4-6 4z',
    marketing: 'M3 4h18v16H3zM6 15l3-6 3 6m-5-2h4m3-4h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2z',
    truck: 'M2 5h12v11H2zM14 9h4l4 4v3h-8M8 17a2 2 0 1 1-4 0m16 0a2 2 0 1 1-4 0'
  };
  const homeIcon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${homePaths[name] || homePaths.arrow}"/></svg>`;
  const slgImage = (name, className='') => `<img src="assets/slg-v5/${name}" alt="" class="slg-image ${className}">`;
  function slgFinished(points,{title='已完成全部任务',action='slg-finished-dismiss',label='我知道了'}={}) {
    return `<section class="slg-finished" aria-label="${title}">${slgImage('finished-confetti.png','slg-confetti')}<div role="status">${slgImage('finished-check.svg')}<strong>${title}</strong><b>+${points}${slgImage('finished-points.svg')}</b></div><button type="button" data-action="${action}">${label}</button></section>`;
  }
  const homeQueryGroups = {
    '为你推荐': [],
    '市场洞察': ['为我推荐近48小时发动机配件相关的全网商机，并每天上午10点定时推送。', '根据我的主营类目，找国际站上做得比较好的3家标杆店铺，并分析值得参考的地方。'],
    '店铺分析': ['帮我生成国际站店铺的经营日报，从今天开始每天早上9点准时发给我。重点看流量转化有什么可优化点。', '帮我输出每周经营周报，分析流量来源的波动，对比上周数据，找出转化掉队的环节。'],
    '发品': ['参考商品链接，基于我上传的图片帮我发品到国际站。', '基于我上传的模板中的信息，整理国际站商品发布草稿。'],
    '客户接待': ['总结上周询盘，推荐今日重点跟进的买家，给出跟进建议。', '分析过去7天的接待情况，总结做得好和不好的地方，给出优化建议。'],
    '图片': ['基于我上传的商品图片，帮我生成白底图。', '保持商品细节和外观一致，帮我生成三张商品细节图。'],
    '视频': ['为我的主营商品生成一段15秒的多分镜展示视频。', '根据上传的商品图片，制作一段产品场景展示视频。'],
    '营销': ['帮我分析国际站广告本周的投放情况，并判断有什么可以优化的。', '最近30天的商机来自哪些国家，哪些国家的高价值商机占比更高？'],
    '物流': ['查询最近发往美国的订单，预计送达时间是什么时候？', '根据商品规格和目的国，帮我整理物流方案与费用。'],
    '店铺装修': ['基于我的店铺信息和主营产品，生成对应风格的店铺首页。', '查看最近一次编辑的店铺装修版本。']
  };
  const recommendedQueries = [
    ['dashboard', '帮我采集店铺经营数据，建立数据看板，并每天定时更新。'],
    ['opportunity', '为我推荐近48小时发动机配件相关的全网商机，并每天上午10点定时推送。'],
    ['followup', '复盘我的历史询盘会话，筛出值得继续开发的潜客，并给出跟进建议。']
  ];

  function homeDeck(state) {
    const experts = state.slgHome ? [
      ['intl','国际站生意助手','slg-v5/assistant-avatar.png','#ff8635'],
      ['accio','Accio助手','slg-v5/accio-avatar.png','#c2e193'],
      ['1688','1688生意助手','slg-v5/1688-avatar.png','#f5c58a']
    ] : [
      ['intl', '国际站生意助手', 'intl-avatar.png', '#ff8734'],
      ['buyer', 'Accio 采购专家', 'buyer-avatar.png', '#bfa360'],
      ['designer', '设计专家', 'designer-avatar.png', '#ac77b4']
    ];
    const expanded = Boolean(state.homeDeckExpanded);
    const swap = state.slgHome ? slgImage('deck-switch.svg') : homeIcon('swap');
    const ready = state.slgHome ? `${slgImage('deck-dot.svg')} 已就位` : '● 已就位';
    return `<div class="b31-expert-stage ${expanded ? 'is-expanded' : ''} ${state.completed?.dashboard ? 'has-data' : ''}" aria-label="切换专家">${experts.map(([id, name, image, color], index) => `<article class="b31-expert-card ${index === 0 ? 'is-selected' : ''}" style="--slot:${index};--card-color:${color}" ${!expanded && index ? 'aria-hidden="true"' : ''}><div class="b31-expert-art"><button class="b31-expert-cover" data-action="${index ? 'expert-info' : 'expert-deck'}" data-expert="${id}" aria-label="${index ? '查看' : '选择'}${name}" ${!expanded && index ? 'tabindex="-1"' : ''}><img class="avatar" src="assets/${image}" alt="${name}"></button><button class="b31-expert-detail" data-action="expert-info" data-expert="${id}" aria-label="查看${name}详情" ${!expanded ? 'tabindex="-1"' : ''}>${homeIcon('arrow')}</button></div><button class="b31-expert-select" data-action="${index ? 'expert-info' : 'expert-deck'}" data-expert="${id}" ${!expanded && index ? 'tabindex="-1"' : ''}><strong>${name}</strong><span>${index === 0 ? ready : state.slgHome ? '由它接手' : '查看专家'}</span></button></article>`).join('')}<button class="b31-deck-toggle" data-action="expert-deck" aria-expanded="${expanded}" aria-label="${expanded ? '收起专家' : '切换更多专家'}">${swap}</button><h1>老板，今天从哪里开始做起？</h1><button class="b31-deck-more" data-action="expert-info">更多 ${homeIcon('chevron')}</button></div>`;
  }

  function homeDataCard(state) {
    const summary = window.PLGNative?.summary?.(state) || {collected:false, values:['--', '--', '--', '--']};
    return `<section class="b50-home-card b50-report ${summary.collected ? 'has-data' : 'is-empty'}" aria-label="店铺数据看板"><header><div><h2>店铺数据看板</h2>${summary.collected ? '' : '<button class="b50-data-link" data-action="collect-now">补采今日数据</button>'}</div><button class="b50-data-link" data-action="dashboard-open">查看数据详情</button></header><div class="b50-home-metrics">${['信保实收金额', '访客数', '商机买家数', '商机转化率'].map((label, index) => `<div><span>${label}</span><strong>${escape(summary.values[index])}</strong><span class="b50-compare">${summary.deltas ? '较上期' : '较上周'} <b>${escape(summary.deltas?.[index] ?? '--')}</b></span></div>`).join('')}</div></section>`;
  }

  const homeCategoryIcons = {'每日推荐':'spark','店铺分析':'chart','市场洞察':'search','发品':'box','客户接待':'chat','图片':'image','视频':'video','营销':'marketing','物流':'truck'};
  const homeAssistantBadge = '<span class="daily-row-agent"><img src="assets/alibaba.svg" alt="">国际站生意助手</span>';

  function dailyFileList(files) {
    return `<div class="daily-config-file-list" aria-live="polite">${files.map((file,index)=>`<span class="daily-config-file-chip"><span title="${escape(file.name)}">${escape(file.name)}</span><button type="button" data-action="daily-config-remove-file" data-index="${index}" aria-label="移除 ${escape(file.name)}">×</button></span>`).join('')}</div>`;
  }

  function dailyConfigForm(task,config) {
    return `<form id="daily-task-config" class="daily-task-config" data-form="daily-config" data-recommendation="${escape(task.id)}">
      <label for="daily-config-notes">补充配置 <small>选填</small></label>
      <textarea id="daily-config-notes" name="notes" rows="2" placeholder="${escape(task.configHint || '填写关注重点或其他要求。')}">${escape(config.notes)}</textarea>
      <div class="daily-config-actions">
        <label class="daily-config-file">${homeIcon('plus')}添加附件<input id="daily-config-files" type="file" multiple></label>
        ${dailyFileList(config.files)}
        <button class="daily-config-send" type="submit">发送 ${homeIcon('up')}</button>
      </div>
    </form>`;
  }

  function dailyInlineConfig(task,config) {
    return `<form id="daily-task-config" class="daily-inline-config" data-form="daily-config" data-recommendation="${escape(task.id)}">
      <div class="daily-inline-controls">
        <label class="home-sr-only" for="daily-config-notes">补充要求（选填）</label>
        <textarea id="daily-config-notes" name="notes" rows="1" placeholder="${escape(task.configHint)}">${escape(config.notes)}</textarea>
        <label class="daily-inline-attach" title="添加附件">${homeIcon('plus')}<input id="daily-config-files" type="file" multiple aria-label="添加附件"></label>
        <button type="submit" class="send" aria-label="发送推荐任务" title="发送推荐任务">${homeIcon('up')}</button>
      </div>
      ${config.files.length?dailyFileList(config.files):''}
    </form>`;
  }

  function dailyRows(tasks,state) {
    return tasks.map(task=>{
      if (state.dailyV3) {
        const expanded=state.dailyConfig?.id===task.id;
        return `<button type="button" class="query-row daily-row" data-action="daily-config-open" data-recommendation="${escape(task.id)}" aria-expanded="${expanded}"${expanded?' aria-controls="daily-task-config"':''}>
          <span class="daily-row-text"><span class="daily-row-title">${escape(task.title)}${task.lowCost?'<small class="daily-cost">低消耗</small>':''}</span><small class="daily-row-scope">${escape(task.detail)}</small></span>
          <span class="daily-capability">${escape(task.capability)}</span>${homeIcon(expanded?'down':'arrow')}
        </button>${expanded?dailyInlineConfig(task,state.dailyConfig):''}`;
      }
      const expanded = state.dailyV2 && state.dailyConfig?.id === task.id;
      const action = state.dailyV2 ? 'daily-config-open' : 'daily-prompt';
      return `<button type="button" class="query-row daily-row${expanded?' is-configuring':''}" data-action="${action}" data-recommendation="${escape(task.id)}"${state.dailyV2?` aria-expanded="${Boolean(expanded)}"${expanded?' aria-controls="daily-task-config"':''}`:''}>
        <span class="daily-row-text"><span class="daily-row-title">${escape(task.title)}${task.lowCost?'<small class="daily-cost">低消耗</small>':''}</span><small class="daily-row-scope">${escape(task.detail)}</small></span>
        ${task.reward?`<small class="daily-row-reward${task.rewarded?' is-claimed':''}">${task.rewarded?'已领取':`+${escape(task.reward)} 积分`}</small>`:''}
        ${state.dailyV2 && task.capability ? `<span class="daily-row-capabilities">${homeAssistantBadge}<small>${escape(task.capability)}</small></span>` : homeAssistantBadge}${homeIcon(expanded?'down':'arrow')}
      </button>${expanded?dailyConfigForm(task,state.dailyConfig):''}`;
    }).join('');
  }

  function dailyCardArt(type) {
    const hoodie='<img src="assets/slg-v5/intro-hoodie.png" alt="" loading="lazy">';
    if (type==='files') return `<div class="daily-card-docs">${['intro-excel.svg','intro-picture.svg','intro-doc.svg'].map(asset=>slgImage(asset)).join('')}</div><div class="daily-card-photos">${hoodie}</div>`;
    if (type==='similar' || type==='batch' || type==='selection') return `<div class="daily-card-photos"><img src="assets/slg-v5/intro-shirt.png" alt="" loading="lazy">${hoodie}</div>`;
    if (type==='link') return `<div class="daily-card-visual"><span>1688</span><strong>https://… ${homeIcon('search')}</strong><span>AliExpress</span></div>`;
    if (type==='store') return '<div class="daily-card-visual"><div class="daily-card-bars"><i></i><i></i><i></i><i></i><i></i></div></div>';
    if (type==='buyers') return `<div class="daily-card-visual"><strong>${homeIcon('chat')}</strong><i></i><i></i></div>`;
    return `<div class="daily-card-visual"><strong>RFQ ${homeIcon('search')}</strong><i></i><i></i></div>`;
  }

  function dailyCards(tasks,activeId) {
    return `<div class="daily-cards">${tasks.map(task=>`<button type="button" class="daily-card" data-action="daily-card" data-recommendation="${escape(task.id)}" data-art="${escape(task.art)}" aria-pressed="${activeId===task.id}">
      <strong>${escape(task.title)}</strong>
      <small>${escape(task.detail)}</small>
      <div class="daily-card-illustration" aria-hidden="true">${dailyCardArt(task.art)}</div>
    </button>`).join('')}</div>`;
  }

  function dailyCardUpload(task) {
    const label=task.uploadLabel || '添加附件';
    const picker=`<input id="daily-card-files" type="file" multiple aria-label="${label}"${task.accept?` accept="${task.accept}"`:''}>`;
    return task.uploadLabel
      ? `<label class="daily-card-material" title="${label}">${homeIcon('paperclip')}<span>${label}</span>${picker}</label>`
      : `<label class="icon-btn daily-card-attach" title="${label}">${homeIcon('plus')}${picker}</label>`;
  }

  function dailyRewardBadge({reward,rewarded,run}) {
    const hint=rewarded?'今日奖励已领取':run?'首个任务完成后到账':`今日首个任务完成可得 ${reward} 积分`;
    const mark=rewarded?homeIcon('check'):run?'<i class="v3-thread-spinner" aria-hidden="true"></i>':slgImage('points.svg');
    return `<span class="daily-reward-badge${rewarded?' is-claimed':''}" title="${hint}" aria-label="${hint}">${mark}${rewarded?reward:`+${reward}`}</span>`;
  }

  function categoryRows(category,state) {
    const branded = Boolean(state.dailyRecommendations);
    const recommendations = branded && category==='市场洞察' ? state.marketRecommendations : homeQueryGroups[category].map(prompt=>({prompt}));
    return recommendations.map(({id,marker,prompt})=>`<button type="button" class="query-row${branded?' daily-category-query':''}" ${id ? `data-action="daily-prompt" data-recommendation="${escape(id)}"` : `data-action="home-prompt" data-prompt="${escape(prompt)}"`}>
      <span class="query-text">${marker?`<span aria-hidden="true">${escape(marker)} </span>`:''}${escape(prompt)}</span>${branded?homeAssistantBadge:''}${homeIcon('arrow')}
    </button>`).join('');
  }

  function dailyShortcuts() {
    return `<div class="daily-shortcuts">
      <button type="button" data-action="dashboard-open">${homeIcon('shop')}<span>店铺全景</span>${homeIcon('chevron')}</button>
      <button type="button" data-action="home-category" data-category="客户接待">${homeIcon('chat')}<span>智能接待</span>${homeIcon('chevron')}</button>
    </div>`;
  }

  const slgCategories = [
    ['店铺分析','tab-store.svg'],['市场洞察','tab-market.svg'],['智能发品','tab-publish.svg','发品'],
    ['客户接待','tab-reception.svg'],['创意工坊','tab-creative.svg','图片'],['营销推广','tab-marketing.svg','营销'],['店铺装修','tab-decoration.svg']
  ];
  const slgStorePrompts = [
    ['我的商品DEMO-001询盘量一直很少，帮我诊断下这个商品的问题','title','query-product.png'],
    ['根据这个商品帮我生成场景展示视频来提升商品分','','query-video.png'],
    ['全新升级的国际站生意助手可以帮我做什么'],
    ['我平均回复时长36小时（标准≤24h）已被平台标记影响排名，帮我处理积压买家并生成推荐话术','followup']
  ];

  function slgHome(state) {
    const selected = slgCategories.find(([name])=>name===state.homeCategory) || slgCategories[0];
    const rows = selected[0]==='店铺分析' ? slgStorePrompts : homeQueryGroups[selected[2] || selected[0]].map(prompt=>[prompt]);
    const send = state.sendingNewbie
      ? '<button class="send" type="submit" disabled aria-busy="true" aria-label="正在发送任务"><span class="v3-thread-spinner" aria-hidden="true"></span></button>'
      : `<button class="send" type="submit" aria-label="发送任务" ${state.draft?.trim()?'':'disabled'}>${slgImage('send.svg')}</button>`;
    return `<section class="plg-beta60-home b31-home slg-home">
      ${homeDeck(state)}
      <form class="composer-wrap" data-form="prompt"><div class="compose"><label class="home-sr-only" for="task-prompt">向国际站生意助手提问</label><textarea id="task-prompt" name="prompt" rows="2" ${state.sendingNewbie?'readonly':''} placeholder="给 国际站生意助手 派活，它能胜任大部分日常任务，输入 “/” 唤起快捷选项，输入“@”引用文件">${escape(state.draft || '')}</textarea>
        <div class="compose-tools"><div class="slg-compose-integrations"><button type="button" class="slg-compose-add" data-action="composer-reference" aria-label="添加引用">${slgImage('add.svg')}</button><button class="slg-app-stack" type="button" data-action="plugins" aria-label="查看连接的应用">${slgImage('composer-alibaba.svg')}${slgImage('notion.svg')}${slgImage('gmail.svg')}${slgImage('x.svg')}</button></div><button type="button" class="row access-control" data-action="composer-access">${slgImage('ask.svg')}询问我${slgImage('compose-chevron.svg')}</button><span class="spacer"></span><button type="button" class="row model-control" data-action="composer-model">${slgImage('model.svg')}智能${slgImage('compose-chevron.svg')}</button><button type="button" data-action="support" class="slg-mic" aria-label="语音输入说明">${slgImage('mic.svg')}</button>${send}</div></div>
        <div class="folder"><button type="button" data-action="composer-reference">${slgImage('project-folder.svg')}选择项目目录${slgImage('project-chevron.svg')}</button><span class="spacer"></span><button type="button" class="b31-bound" data-action="${state.bound?'shop':'bind'}">${state.bound?`已关联：${slgImage('linked-alibaba.svg')}<span>公开演示账号</span>${slgImage('project-chevron.svg')}`:'未关联店铺'}</button></div></form>
      <div class="slg-shortcuts"><button data-action="dashboard-open">${slgImage('store.svg')}<span>店铺全景</span>${slgImage('right.svg')}</button><button data-action="home-category" data-category="客户接待">${slgImage('reception.svg')}<span>智能接待</span>${slgImage('right.svg')}</button></div>
      <div class="b31-home-tasks"><div class="home-tabs" role="tablist" aria-label="任务分类">${slgCategories.map(([name,asset])=>`<button role="tab" aria-selected="${name===selected[0]}" class="${name===selected[0]?'active':''}" data-action="home-category" data-category="${name}">${slgImage(asset)}${name}</button>`).join('')}</div><div class="home-content">${rows.map(([prompt,taskId='',thumbnail])=>`<button class="query-row" data-action="home-prompt" data-prompt="${escape(prompt)}"${taskId?` data-task="${taskId}"`:''}>${thumbnail?slgImage(thumbnail,'slg-query-thumbnail'):''}<span class="query-text">${escape(prompt)}</span>${slgImage('query-arrow.svg')}</button>`).join('')}</div></div>
    </section>`;
  }

  function home(state) {
    if (state.slgHome) return slgHome(state);
    const daily = state.dailyRecommendations;
    const standardCategories = Object.keys(homeQueryGroups);
    const dailyCategories = ['每日推荐','店铺分析','市场洞察'];
    const categories = daily ? [...dailyCategories,...standardCategories.filter(name=>name!=='为你推荐' && !dailyCategories.includes(name))] : standardCategories;
    const category = categories.includes(state.homeCategory) ? state.homeCategory : categories[0];
    const draft = state.draftRecommendation;
    const card = state.dailyV4 && draft?.art ? draft : null;
    const skill = draft ? `<div class="daily-composer-context">${card?`<span class="daily-skill">${homeIcon(card.material?'box':'spark')}${escape(card.capability)}</span>`:draft.skill?`<span class="daily-skill">${homeIcon('spark')}${escape(draft.skill)}</span>`:''}<span class="daily-skill">国际站生意助手</span></div>` : '';
    const attachment=card && !card.uploadLabel ? dailyCardUpload(card) : `<button type="button" class="icon-btn" data-action="composer-reference" aria-label="添加引用">${homeIcon('plus')}</button>`;
    const input=`<textarea id="task-prompt" name="prompt" ${state.sendingNewbie?'readonly':''} placeholder="给 国际站生意助手 派活，它能胜任大部分日常任务，输入 “/” 唤起快捷选项，输入 “@” 引用文件">${escape(state.draft || '')}</textarea>`;
    const composeBody=card?`<div class="daily-card-query">${card.uploadLabel?dailyCardUpload(card):''}<div>${skill}${input}${state.draftDailyFiles?.length?dailyFileList(state.draftDailyFiles):''}</div></div>`:`${skill}${input}`;
    const send = state.sendingNewbie
      ? '<button class="send" type="submit" disabled aria-busy="true" aria-label="正在发送任务"><span class="v3-thread-spinner" aria-hidden="true"></span></button>'
      : `<button class="send" type="submit" aria-label="发送任务" ${state.draft?.trim()?'':'disabled'}>${homeIcon('up')}</button>`;
    const cards = state.dailyV4 && (category==='每日推荐' ? daily : category==='发品' ? state.publishingCards : null);
    const rows = cards ? dailyCards(cards,state.draftDailyId)
      : category === '每日推荐' ? dailyRows(daily,state)
      : category === '为你推荐'
      ? recommendedQueries.map(([id, query]) => {
        const taskPrompt = state.recommendedTaskPrompt?.(id);
        const action = taskPrompt ? `data-action="home-prompt" data-prompt="${escape(taskPrompt)}"` : 'data-action="select-task"';
        return `<button class="query-row" ${action} data-task="${id}"><span class="query-text">${escape(taskPrompt ?? query)}</span>${homeIcon('arrow')}</button>`;
      }).join('')
      : categoryRows(category,state);
    return `<section class="plg-beta60-home b31-home">
      ${homeDeck(state)}
      <form class="composer-wrap" data-form="prompt"><div class="compose"><label class="home-sr-only" for="task-prompt">向国际站生意助手提问</label>${composeBody}<div class="compose-tools">${attachment}<button type="button" class="plugin-stack" data-action="plugins" aria-label="国际站生意助手插件"><img class="plugin-icon" src="assets/alibaba.svg" alt=""></button><button type="button" class="row access-control" data-action="composer-access">${homeIcon('shield')} 完全访问 ${homeIcon('down')}</button><span class="spacer"></span><button type="button" class="row model-control" data-action="composer-model">${homeIcon('box')} 自动 ${homeIcon('down')}</button><span class="mic-icon" aria-hidden="true">${homeIcon('mic')}</span>${send}</div></div><div class="folder"><button type="button" data-action="composer-reference">${homeIcon('folder')}选择文件夹 ${homeIcon('down')}</button><span class="spacer"></span><button type="button" class="b31-bound" data-action="${state.bound ? 'shop' : 'bind'}">${state.bound ? `已关联<img src="assets/alibaba.svg" alt=""><span>${escape(state.shop)}</span>${homeIcon('down')}` : '尚未关联国际站店铺'}</button>${state.bound ? '' : '<button type="button" class="home-bind-link" data-action="bind">立即绑定</button>'}</div></form>
      ${!state.loggedIn ? '<div class="plg-merchant-entry"><span>国际站商家专属礼遇 <b>登录即享500积分</b></span><button data-action="install">下载 Accio Work</button><button class="plg-entry-login" data-action="login">登录并开始体验</button></div>' : ''}
      <div class="b31-home-tasks">${daily ? dailyShortcuts() : homeDataCard(state)}<div class="home-tabs" role="tablist" aria-label="任务分类">${categories.map(name => `<button role="tab" aria-selected="${name === category}" class="${name === category ? 'active' : ''}" data-action="home-category" data-category="${name}">${daily && homeCategoryIcons[name] ? homeIcon(homeCategoryIcons[name]) : ''}${state.dailyV4 && name==='发品' ? '智能发品' : daily && name==='图片' ? '图片处理' : name}${state.dailyTaskRewards && name==='每日推荐'?dailyRewardBadge(state.dailyRewardState):''}</button>`).join('')}</div><div class="home-content">${rows}</div></div>
      <p class="home-foot">内容由 AI 生成，请核实回复内容的准确性 · 当前为示例数据演示</p>
    </section>`;
  }

  function setupFields(state) {
    const config = state.configs?.[state.selectedTask] || {};
    if (state.selectedTask === 'dashboard') return `<label>数据范围<select name="period"><option${config.period === '近7天' ? ' selected' : ''}>近7天</option><option${config.period !== '近7天' ? ' selected' : ''}>近30天</option></select><small>汇总店铺流量、商机与交易，保留可追溯的数据来源。</small></label><label>每日采集时间<input name="time" type="time" required value="${escape(config.time || '09:00')}"><small>任务完成后可开启定时更新。</small></label>`;
    if (state.selectedTask === 'opportunity') return `<label>产品关键词<input name="keyword" required maxlength="80" value="${escape(config.keyword || '发动机配件')}" placeholder="填写主营产品，如发动机配件"></label><label>目标市场<input name="markets" required maxlength="80" value="${escape(config.markets || '美国、德国')}" placeholder="填写目标国家或地区"></label><div class="pv-field-row"><label>开发频率<select name="frequency"><option${config.frequency !== '每周一' ? ' selected' : ''}>每天</option><option${config.frequency === '每周一' ? ' selected' : ''}>每周一</option></select></label><label>推送时间<input name="time" type="time" required value="${escape(config.time || '10:00')}"></label></div>`;
    return `<label>历史会话范围<select name="period"><option${config.period === '近30天' ? ' selected' : ''}>近30天</option><option${config.period !== '近30天' ? ' selected' : ''}>近90天</option></select><small>综合询盘内容、已回复信息和后续互动整理跟进建议。</small></label><label>优先关注<select name="focus">${['高意向未成交买家', '已报价未回复买家', '长期未跟进买家'].map(option => `<option${config.focus === option ? ' selected' : ''}>${option}</option>`).join('')}</select></label>`;
  }

  function setup(state) {
    const task = selected(state);
    const outputs = {
      dashboard: ['店铺核心指标与变化趋势', '流量、商机和转化的经营看板', '需要优先关注的经营动作'],
      opportunity: ['匹配主营产品的全网采购需求', '商机来源、匹配依据和开发建议', '按设定时间推送的新商机'],
      followup: ['值得优先跟进的潜客清单', '基于历史会话的跟进断点复盘', '可复制并继续编辑的跟进话术']
    };
    return `<section class="pv-setup"><button class="pv-back" data-action="home">← 返回首页</button><div class="pv-task-intro">${agentLabel()}<h1>${task.title}</h1><p>${task.description}</p></div><div class="pv-setup-grid"><form id="task-config" class="pv-config-form"><h2>确认任务设置</h2><div class="pv-connected-shop"><img src="assets/alibaba.svg" alt="">${escape(state.shop)}<span>已关联</span></div>${setupFields(state)}<p class="pv-timezone">时间均为北京时间</p><button class="pv-primary" type="submit">${task.id === 'dashboard' ? '开始采集并生成看板' : task.id === 'opportunity' ? '开始寻找商机' : '开始分析历史会话'} <span>→</span></button></form><aside class="pv-outputs"><h2>你将获得</h2>${outputs[task.id].map(text => `<p><span>✓</span>${text}</p>`).join('')}<div class="pv-output-preview">${taskPreview(task.id)}</div><small>本次体验使用示例数据演示完整任务流程。</small></aside></div></section>`;
  }

  function resultHeader(state, subtitle) {
    const task = selected(state);
    return `<button class="pv-back" data-action="home">← 返回首页</button><div class="pv-result-heading"><div>${agentLabel()}<h1>${task.shortTitle}</h1><p>${escape(subtitle)}</p></div><div class="pv-result-status"><span>✓ 已完成</span>${sampleLabel()}</div></div>`;
  }

  function scheduleCard(state, taskId) {
    const config = state.completed?.[taskId]?.config || state.configs?.[taskId] || {};
    const details = state.scheduleDetails?.[taskId] || {};
    const active = !!state.schedules?.[taskId];
    const names = { dashboard: '让看板每天更新', opportunity: '让新商机按时送达', followup: '每周复盘潜客跟进' };
    const frequency = details.frequency || config.frequency || (taskId === 'followup' ? '每周一' : '每天');
    const time = details.time || config.time || (taskId === 'opportunity' ? '10:00' : '09:00');
    const when = `${frequency} ${time}`;
    return `<section class="pv-schedule-card"><span class="pv-schedule-symbol">◷</span><div><h3>${escape(details.name || names[taskId])}</h3><p>${escape(when)} · 北京时间${active ? ' · 已开启' : ''}</p><small>${active ? '可在侧边栏「定时任务」中管理。' : '开启后按此设置持续执行，随时可以暂停。'}</small></div><button data-action="schedule-toggle" data-task="${taskId}" class="${active ? 'pv-secondary' : 'pv-primary'}">${active ? '暂停任务' : '开启定时任务'}</button></section>`;
  }

  function nextTasks(current) {
    return `<div class="pv-next-tasks"><h2>接下来，还可以交给生意助手</h2><div>${tasks.filter(task => task.id !== current).map(task => `<button data-action="select-task" data-task="${task.id}"><span>${task.icon}</span><b>${task.title}</b><i>→</i></button>`).join('')}</div></div>`;
  }

  function dashboard(state) {
    const config = state.completed?.dashboard?.config || state.configs?.dashboard || {};
    const period = config.period || '近30天';
    return `<section class="pv-result">${resultHeader(state, `${state.shop} · ${period}经营概览`)}
      <section class="pv-metric-panel"><header><h2>店铺经营概览</h2><span>${escape(period)} · 与前一等长时段对比</span></header>${metrics()}</section>
      <div class="pv-dashboard-grid"><section class="pv-panel pv-chart-panel"><header><h2>访客与商机趋势</h2><span class="pv-chart-legend"><i></i>访客 <i></i>商机买家</span></header><div class="pv-chart" role="img" aria-label="示例趋势图，最近四个时段访客分别为260、290、340和390人，商机买家分别为30、38、47和53人"><div class="pv-chart-y"><span>400</span><span>200</span><span>0</span></div><div class="pv-chart-columns">${[[260, 30], [290, 38], [340, 47], [390, 53]].map(([visitor, inquiry], index) => `<div><div class="pv-bar-group"><i style="--bar-height:${visitor / 4}%" title="访客 ${visitor}人"></i><i style="--bar-height:${inquiry / 4}%" title="商机买家 ${inquiry}人"></i></div><span>时段 ${index + 1}</span></div>`).join('')}</div></div><p class="pv-chart-note">按所选范围等分为四段，商机买家为去重示例人数。</p></section><section class="pv-panel pv-priority-panel"><header><h2>今天值得先做</h2></header><div><span class="pv-priority-dot"></span><p><b>检查询盘后的跟进断点</b><small>访客增长快于商机买家，优先复盘已报价未回复的会话。</small></p></div><div><span class="pv-priority-dot"></span><p><b>继续补充高匹配商机</b><small>围绕主营产品和重点市场，建立持续开发节奏。</small></p></div><button class="pv-inline-link" data-action="select-task" data-task="followup">查看潜客与跟进建议 →</button></section></div>
      <section class="pv-panel pv-sources"><header><h2>本次已汇总的数据</h2><span>示例覆盖范围</span></header><div><span>✓ 店铺流量</span><span>✓ 商机与询盘</span><span>✓ 信保交易</span><span>✓ 经营趋势</span></div><p>指标按各自业务口径汇总，数据来源与所选时间范围会保留在看板中。</p></section>
      ${scheduleCard(state, 'dashboard')}${nextTasks('dashboard')}</section>`;
  }

  function opportunityRows(state) {
    const config = state.completed?.opportunity?.config || state.configs?.opportunity || {};
    const keyword = config.keyword || '发动机配件';
    const markets = config.markets || '美国、德国';
    return [
      { id: 'opportunity-a', source: '国际站 RFQ', title: `${keyword}采购询价`, detail: '需求明确，买家已补充适配要求', region: markets.split(/[、,，]/)[0] || markets, quantity: '300 件', match: '产品相关，采购规格完整', advice: '先确认适配型号与交货时间' },
      { id: 'opportunity-b', source: '全网采购线索', title: `${keyword}供应商征集`, detail: '企业公开采购需求', region: markets.split(/[、,，]/)[1] || markets, quantity: '待确认', match: '类目相关，有持续采购迹象', advice: '先核实采购主体与当前需求' },
      { id: 'opportunity-c', source: '全网采购线索', title: `${keyword}补货需求`, detail: '经销商公开补货信息', region: markets.split(/[、,，]/)[0] || markets, quantity: '待确认', match: '市场匹配，数量有待询证', advice: '介绍主营能力，询问规格和数量' }
    ];
  }

  function opportunities(state) {
    const config = state.completed?.opportunity?.config || state.configs?.opportunity || {};
    const keyword = config.keyword || '发动机配件';
    const markets = config.markets || '美国、德国';
    const rows = opportunityRows(state);
    return `<section class="pv-result">${resultHeader(state, `围绕「${keyword}」· 目标市场 ${markets}`)}<div class="pv-result-summary"><span class="pv-summary-icon">◎</span><div><h2>已整理 3 条可继续判断的商机</h2><p>包含国际站询价与全网采购线索，先看匹配依据，再决定如何触达。</p></div></div><div class="pv-table-wrap"><table class="pv-opportunity-table"><thead><tr><th>商机与来源</th><th>市场 / 数量</th><th>匹配依据</th><th>建议动作</th></tr></thead><tbody>${rows.map(row => `<tr><td><span class="pv-source-tag">${row.source}</span><b>${escape(row.title)}</b><small>${row.detail}</small></td><td>${escape(row.region)}<small>${row.quantity}</small></td><td>${row.match}</td><td>${row.advice}<button data-action="buyer-detail" data-buyer="${row.id}">查看线索详情 ↗</button></td></tr>`).join('')}</tbody></table></div><div class="pv-evidence-note"><b>本次检索范围</b><p>产品 ${escape(keyword)} · 市场 ${escape(markets)} · 国际站 RFQ、公开采购信息与企业线索</p><small>演示线索用于展示结果结构。实际开发时可从原始来源继续核实需求及联系方式。</small></div>${scheduleCard(state, 'opportunity')}${nextTasks('opportunity')}</section>`;
  }

  function followup(state) {
    const config = state.completed?.followup?.config || state.configs?.followup || {};
    return `<section class="pv-result">${resultHeader(state, `${config.period || '近90天'}询盘历史会话 · ${config.focus || '高意向未成交买家'}`)}<div class="pv-followup-summary"><div><span>已复盘会话</span><b>24<small> 条</small></b></div><div><span>建议继续跟进</span><b>3<small> 位买家</small></b></div><div><span>主要跟进断点</span><strong>报价后缺少下一步确认</strong></div></div><section class="pv-panel pv-review"><h2>从历史会话里看到的跟进机会</h2><p>高意向买家的需求已有基础信息，接下来可以围绕样品、规格和采购时间推进。以下建议逐一保留会话依据。</p></section><div class="pv-buyers">${buyers.map((buyer, index) => `<article class="pv-buyer-card"><header><span class="pv-buyer-avatar">${String.fromCharCode(65 + index)}</span><div><h2>${buyer.name}<span>${buyer.region}</span></h2><p>${buyer.product}</p></div><span class="pv-buyer-priority${index ? ' pv-priority-neutral' : ''}">${buyer.priority}</span></header><dl><div><dt>会话依据</dt><dd>${buyer.evidence}</dd></div><div><dt>跟进断点</dt><dd>${buyer.gap}</dd></div><div><dt>下一步</dt><dd>${buyer.next}</dd></div></dl><details><summary>查看建议话术</summary><p class="pv-followup-message">${buyer.message}</p><button class="pv-inline-link" data-action="copy-followup" data-buyer="${buyer.id}">复制跟进话术</button></details><footer><span>来源 ${escape(config.period || '近90天')}历史询盘会话</span><button data-action="buyer-detail" data-buyer="${buyer.id}">查看会话依据 ↗</button></footer></article>`).join('')}</div>${scheduleCard(state, 'followup')}${nextTasks('followup')}</section>`;
  }

  function result(state) {
    if (state.selectedTask === 'opportunity') return opportunities(state);
    if (state.selectedTask === 'followup') return followup(state);
    return dashboard(state);
  }

  function schedules(state) {
    const fallback = tasks.filter(task => state.scheduleDetails?.[task.id] || state.schedules?.[task.id]).map(task => {
      const config = state.completed?.[task.id]?.config || state.configs?.[task.id] || {};
      const details = state.scheduleDetails?.[task.id] || {};
      return {
        id:task.id, taskId:task.id, name:details.name || task.shortTitle, prompt:details.prompt || '',
        frequency:details.frequency || config.frequency || (task.id === 'followup' ? '每周一' : '每天'),
        time:details.time || config.time || (task.id === 'opportunity' ? '10:00' : '09:00'),
        active:Boolean(state.schedules?.[task.id]), expert:'国际站生意助手', status:state.runs?.[task.id]?.status
      };
    });
    return schedulePage(window.PLGSchedules?.entries(state) || fallback, state.scheduleGrouping);
  }

  function schedulePage(entries, grouping = 'status', {prefix='', switchAttribute='data-schedule-id', history=true, deletePaused=true} = {}) {
    const paths = {
      clock:'M12 7v6l3 2M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0',
      play:'m8 4 12 8-12 8V4',
      trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7',
      plus:'M12 5v14M5 12h14',
      chat:'M3 4h18v13H9l-6 4V4'
    };
    const scheduleIcon = name => `<svg class="schedule-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
    const action = name => `${prefix}schedule-${name}`;
    const card = entry => {
      const running = entry.status === 'running';
      const busy = running || entry.busy;
      const inspectLabel = history ? '运行记录' : '查看任务';
      const id = escape(entry.id);
      const name = escape(entry.name);
      return `<article class="schedule-task-card ${entry.active ? 'is-active' : 'is-paused'}" data-schedule-card="${id}">
        <header><h3><button data-action="${action('edit')}" data-schedule="${id}" title="${name}">${name}</button></h3><label class="schedule-switch"><input type="checkbox" role="switch" ${switchAttribute}="${id}" aria-label="启用${name}" ${entry.active ? 'checked' : ''}><span aria-hidden="true"></span></label></header>
        ${!entry.active && entry.prompt ? `<p class="schedule-task-description" title="${escape(entry.prompt)}">${escape(entry.prompt)}</p>` : ''}
        <p class="schedule-task-plan">${scheduleIcon('clock')}<span>运行计划&nbsp; ${escape(entry.frequency)} ${escape(entry.time)}</span></p>
        ${!entry.active && entry.conversationTitle ? `<p class="schedule-task-conversation">${scheduleIcon('chat')}<span>${escape(entry.conversationTitle)}</span></p>` : ''}
        <footer>
          ${running ? '<span class="schedule-running-status" role="status">正在运行</span>' : ''}
          <div>
            <button data-action="${action(history ? 'history' : 'edit')}" data-schedule="${id}" aria-label="${inspectLabel} · ${name}" title="${inspectLabel}">${scheduleIcon('clock')}</button>
            <button data-action="${action('run')}" data-schedule="${id}" aria-label="立即运行 · ${name}" title="${busy ? '任务正在运行' : '立即运行'}" ${busy ? 'disabled' : ''}>${scheduleIcon('play')}</button>
            ${deletePaused && !entry.active ? `<button data-action="${action('delete')}" data-schedule="${id}" aria-label="删除任务 · ${name}" title="删除任务">${scheduleIcon('trash')}</button>` : ''}
          </div>
        </footer>
      </article>`;
    };
    const group = (title, records, avatar) => `<section class="schedule-task-group" aria-label="${escape(title)}"><h2>${avatar ? `<img src="${escape(avatar)}" alt="">` : ''}${escape(title)}</h2>${records.length ? `<div class="schedule-task-grid">${records.map(card).join('')}</div>` : `<p class="schedule-group-empty">${title === '当前' ? '暂无运行中的定时任务' : '暂无已暂停的定时任务'}</p>`}</section>`;
    const byExpert = grouping === 'expert';
    let groups;
    if (byExpert && entries.length) {
      const experts = new Map();
      for (const entry of entries) {
        const expert = entry.expert || '国际站生意助手';
        if (!experts.has(expert)) experts.set(expert, []);
        experts.get(expert).push(entry);
      }
      groups = [...experts].map(([expert,records]) => group(expert,records,records[0].expertAvatar || 'assets/intl-avatar.png')).join('');
    } else {
      groups = group('当前', entries.filter(entry => entry.active));
      if (!byExpert) groups += group('已暂停', entries.filter(entry => !entry.active));
    }
    return `<section class="pv-schedules schedule-page" aria-labelledby="schedule-page-title">
      <header class="schedule-page-header">
        <div class="schedule-title-row">
          <h1 id="schedule-page-title">定时任务</h1>
          <div class="schedule-page-tools">
            <div class="schedule-grouping" role="group" aria-label="任务分组"><button data-action="${action('group')}" data-group="status" aria-pressed="${!byExpert}">按状态</button><button data-action="${action('group')}" data-group="expert" aria-pressed="${byExpert}">按专家</button></div>
            <button class="schedule-new-task" data-action="${action('new')}">${scheduleIcon('plus')}新建任务</button>
          </div>
        </div>
        <p>这里汇总当前账号下手动新建和在聊天中由专家创建的定时任务。</p>
      </header>
      ${groups}
      ${entries.length ? '' : `<button class="schedule-empty-create" data-action="${action('new')}">新建定时任务</button>`}
    </section>`;
  }

  window.PLGViews = { tasks, buyers, opportunityRows, home, setup, result, schedules, schedulePage, slgImage, slgFinished, dailyRewardBadge };
})();
