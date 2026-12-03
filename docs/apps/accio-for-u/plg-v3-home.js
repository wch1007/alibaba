/* Native beta6 homepage with stable expert-card transitions. */
(() => {
  const opportunityTopic = '带拉链和排气阀的咖啡包装袋';
  const leadRecommendation = {
    id:'opportunity', taskId:'opportunity', skill:'国际站商机雷达', capability:'Treg 商机背调', lowCost:true, art:'rfq',
    configHint:'例如：只看美国市场，优先跟进小批量采购。',
    title:'找今天值得跟进的咖啡包装袋商机', detail:'近 48 小时 · 最多 3 条 RFQ · 快速核查 1 位买家',
    prompt:`帮我查找近48小时「${opportunityTopic}」的采购商机。优先检索国际站和中国制造网，最多列出3条匹配的 RFQ，并用官网或公开网页快速核查最匹配的1位买家。给出来源、匹配依据和一个跟进建议。`,
    cardQuery:[`帮我查找「${opportunityTopic}」的采购商机：`,'检索范围：近 48 小时，优先国际站和中国制造网','筛选要求：最多 3 条 RFQ，用公开资料快速核查最匹配的 1 位买家','交付结果：来源、匹配依据和 1 条跟进建议']
  };
  const selectionRecommendation = {
    id:'product-selection', taskId:'selection', capability:'选品建议', art:'selection',
    configHint:'例如：适合小批量生产，优先看欧洲市场。',
    title:'找 3 个值得小批量试卖的新品', detail:'匹配主营类目与供货能力 · 给出试卖建议',
    prompt:'结合我店铺的主营类目和现有供货能力，参考近30天国际站采购需求，推荐3个值得小批量试卖的商品。逐个说明需求信号、供货匹配点和一个验证动作。',
    cardQuery:['帮我找 3 个值得小批量试卖的商品：','参考范围：近 30 天国际站采购需求','筛选要求：匹配店铺主营类目和现有供货能力','交付结果：每款给出需求信号、供货匹配点和 1 个验证动作']
  };
  const rotatingRecommendations = [
    {id:'store-check',taskId:'daily-insight',capability:'店铺诊断',art:'store',configHint:'例如：重点看点击率或询盘量。',title:'看懂店铺最近的一个变化',detail:'用已有店铺数据 · 看 1 项指标 · 给 1 个动作',prompt:'结合我已有的店铺看板，找出最近一个值得关注的经营指标变化，说明依据，并给出今天可以做的一件事。',
      cardQuery:['结合店铺看板，帮我找出最近值得关注的经营变化：','数据范围：已有店铺经营数据','分析重点：挑出 1 项变化最值得关注的指标','交付结果：变化依据和今天可做的 1 个动作']},
    {id:'buyer-followup',taskId:'followup',capability:'询盘复盘',art:'buyers',configHint:'例如：优先看已报价未回复的买家。',title:'圈出今天最值得跟进的买家',detail:'用已有询盘 · 汇总跟进机会 · 起草下一句',prompt:'复盘我的历史询盘，重点查看最近沟通中的问题和跟进机会，挑出最多3位值得优先跟进的买家，给出跟进顺序与下一句话术。',
      cardQuery:['帮我从历史询盘中筛选优先跟进的买家：','分析范围：最近的询盘和会话','筛选重点：最多 3 位有跟进机会的买家','交付结果：跟进顺序、原因和下一句话术']},
    {id:'reception-check',taskId:'reception-weekly',capability:'接待分析',art:'buyers',configHint:'例如：重点看首响时间和买家追问。',title:'找一个能改善买家接待的动作',detail:'复用最近 7 天接待记录 · 聚焦一个问题',prompt:'根据已有的近7天接待和回复记录，找出一个最值得改善的沟通问题，给出一个具体行动和推荐回复。',
      cardQuery:['帮我分析买家接待的改善机会：','分析范围：近 7 天接待和回复记录','分析重点：找 1 个最值得改善的沟通问题','交付结果：1 个具体行动和推荐回复']}
  ];
  const publishingCards = [
    {id:'publish-files',taskId:'publish',capability:'国际站智能发品',art:'files',title:'图片/文件发品',detail:'图片、表格、文档作为素材',material:'files',uploadLabel:'添加图片或文件',accept:'image/*,.xls,.xlsx,.csv,.pdf,.doc,.docx,.zip',
      prompt:'基于我上传的图片和文件帮我发品到国际站。最小起订量10，价格50美金。'},
    {id:'publish-link',taskId:'publish',capability:'国际站智能发品',art:'link',title:'站外链接发品',detail:'把站外商品快速搬到国际站',material:'link',placeholder:'[1688/淘天/ae等商品链接]',
      prompt:'基于以下链接，帮我搬品到国际站：[1688/淘天/ae等商品链接]'},
    {id:'publish-similar',taskId:'publish',capability:'国际站智能发品',art:'similar',title:'发布类似发品',detail:'参考已有商品发布商品',material:'photo',uploadLabel:'添加商品图片',accept:'image/*',placeholder:'[#商品 ID]/[#商品链接]',
      prompt:'参考[#商品 ID]/[#商品链接]，基于我上传的图片帮我发品到国际站。'},
    {id:'publish-batch',taskId:'publish',capability:'国际站智能发品',art:'batch',title:'批量发品',detail:'一次性发布多个商品',material:'excel',uploadLabel:'添加 Excel',accept:'.xlsx,.xls',
      prompt:'基于我上传的模版Excel中的信息上传商品至国际站'}
  ];
  const marketRecommendations = [
    {id:'market-rfq',taskId:'opportunity',skill:'国际站商机雷达',marker:'🔥',prompt:'为我推荐 [近48小时] [发动机配件] 相关的 RFQ，商机来源不限于国际站，并每天 [10点] 定时推送。'},
    {id:'market-product-monitor',marker:'🆕',prompt:'每周一上午10点监控这个竞品商品【商品链接】，抓取价格、MOQ、曝光和点击指数，输出周度变化对比。'},
    {id:'market-store-monitor',marker:'🆕',prompt:'每周一上午10点监控这个竞品店铺【店铺链接】，跟踪经营指数、买家画像和代表商品，输出周度变化对比。'},
    {id:'market-benchmark',marker:'🆕',prompt:'根据我的主营类目，找出国际站上做得好的3家标杆店铺，分析我可以参考的经营做法。'},
    {id:'market-overview',prompt:'基于我的主营类目，做一份市场全景分析，看看这个赛道值不值得进入。'},
    {id:'market-category',prompt:'我想进入【品类名称】市场，请分析需求、竞争格局和切入机会。'},
    {id:'market-bestsellers',taskId:'selection',prompt:'列出近一个月国际站热卖且匹配我店铺主营类目的商品，分析其热销原因及竞争热度。'}
  ];
  const recommendations = [leadRecommendation,selectionRecommendation,...rotatingRecommendations,...publishingCards,...marketRecommendations];

  function dailyTask(id) {
    return recommendations.find(task => task.id === id);
  }

  function cardQuery(task) {
    if (!task.cardQuery) return task.prompt;
    const [instruction,...requirements]=task.cardQuery;
    return [instruction,...requirements.map(requirement=>`• ${requirement}`)].join('\n');
  }

  function missingMaterials(task,prompt,files) {
    const validLink=/https?:\/\/[^\s/]+\.[^\s/]+/i.test(prompt);
    if (task.material==='link' && !validLink) return '请在 Query 中补充商品链接。';
    if (task.material==='photo') {
      if (prompt.includes('[#商品 ID]') || prompt.includes('[#商品链接]')) return '请在 Query 中补充参考商品 ID 或链接。';
      if (!files.some(file=>file.type.startsWith('image/') || /\.(?:png|jpe?g|webp|gif|heic|avif)$/i.test(file.name))) return '请添加要发品的商品图片。';
    }
    if (task.material==='excel' && !files.some(file=>/\.xlsx?$/i.test(file.name))) return '请添加商品模板 Excel。';
    if (task.material==='files' && !PLGV3Model.publishFiles(files).length) return '请添加发品图片或文件。';
    return '';
  }

  function dailyOpportunityContext(prompt) {
    const topic = prompt.match(/「([^」]{1,140})」/)?.[1] || opportunityTopic;
    return {name:`${topic} · 快速核查`,topic,source:'all',sourceLabel:'国际站 + 中国制造网',companyLabel:'官网及公开网页',marketLabel:'市场不限',depth:'normal',depthLabel:'快速核查',social:false,lightweight:true};
  }

  function dailySuggestions({date,reward,rewarded}, dailyV3) {
    const offset = Math.floor(Date.parse(date) / 86400000) % rotatingRecommendations.length;
    const lead = dailyV3 ? leadRecommendation : {...leadRecommendation,reward,rewarded};
    return [lead,selectionRecommendation,rotatingRecommendations[offset],rotatingRecommendations[(offset+1)%rotatingRecommendations.length]];
  }

  function render(state) {
    const expanded = Boolean(state.homeDeckExpanded);
    const recommendedTaskPrompt = PLGV3Model.version >= 5 ? id => PLGV3Model.getTask(id)?.prompt : undefined;
    const dailyRewardState = state.dailyTaskRewards ? PLGV3Model.dailyRecommendation(state.growth,state.now)
      : state.dailySeries ? PLGV3Model.dailyOpportunity(state.growth,state.now) : null;
    const dailyRecommendations = dailyRewardState ? dailySuggestions(dailyRewardState,state.dailyTaskRewards) : null;
    const draftRecommendation = dailyRecommendations && !state.dailyV2 && !state.dailyV3 && state.draft?.trim() ? dailyTask(state.draftDailyId) : null;
    const markup = PLGViews.home({...state,dashboardData:PLGV3Model.dashboardDemo,recommendedTaskPrompt,dailyRecommendations,publishingCards,marketRecommendations,draftRecommendation,dailyRewardState})
      .replace('class="plg-beta60-home b31-home', `class="plg-beta60-home b31-home v3-home${dailyRecommendations?' daily-home':''}`)
      .replaceAll('<article class="b31-expert-card', '<article data-v3-expert-card class="b31-expert-card')
      .replace(/<button\b[^>]*data-category="店铺装修"[^>]*>[\s\S]*?<\/button>/,'')
      .replaceAll('每天上午10点定时推送','每天上午9点定时推送')
      .replace('class="b31-deck-more"', `class="b31-deck-more" tabindex="${expanded ? '0' : '-1'}"`);
    if (state.dailySeries || state.slgHome) return markup;
    const report = PLGV3Model.version >= 4 ? '' : '<button data-action="strategy-report">店铺诊断报告</button><span aria-hidden="true">·</span>';
    const resources = `<div class="v3-home-resources">${report}<button data-action="strategy-knowledge">知识库</button></div>`;
    return markup.replace('<p class="home-foot">', `${resources}<p class="home-foot">`);
  }

  function toggleDeck(state) {
    const stage = document.querySelector('.v3-home .b31-expert-stage');
    if (!stage || typeof stage.querySelectorAll !== 'function') return false;
    const expanded = Boolean(state.homeDeckExpanded);
    stage.classList.toggle('is-expanded', expanded);
    const toggle = stage.querySelector('.b31-deck-toggle');
    toggle?.setAttribute('aria-expanded', String(expanded));
    toggle?.setAttribute('aria-label', expanded ? '收起专家' : '切换更多专家');
    stage.querySelector('.b31-deck-more')?.setAttribute('tabindex', expanded ? '0' : '-1');
    stage.querySelectorAll('[data-v3-expert-card]').forEach((card, index) => {
      if (index > 0) card.setAttribute('aria-hidden', String(!expanded));
      card.querySelectorAll('button').forEach(button => {
        const detail = button.classList.contains('b31-expert-detail');
        button.setAttribute('tabindex', !expanded && (index > 0 || detail) ? '-1' : '0');
      });
    });
    return true;
  }

  window.PLGV3Home = {render, toggleDeck, dailyTask, dailyOpportunityContext, cardQuery, missingMaterials};
})();
