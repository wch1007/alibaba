/* Version 3 first-use guide, beginner checklist and task views. */
(() => {
  'use strict';

  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  }[character]));
  const paths = {
    chart:'M4 3v17h17M8 15l4-5 4 2 5-7',
    search:'m21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
    chat:'M3 3h18v14H9l-6 4z',
    edit:'m16 3 5 5M4 20l4-1L21 6l-4-4L4 15v5',
    grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    file:'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6',
    folder:'M3 6h7l2 3h9v12H3z',
    check:'m5 12 4 4L19 6', close:'m6 6 12 12M6 18 18 6',
    arrow:'M5 12h14m-6-6 6 6-6 6', back:'M19 12H5m6-6-6 6 6 6',
    gift:'M3 8h18v5H3zM5 13v8h14v-8M12 8v13M12 8C2 8 6-2 12 8c6-10 10 0 0 0',
    clock:'M12 7v6l3 2M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0',
    play:'m8 4 12 8-12 8V4', plus:'M12 5v14M5 12h14',
    shield:'M12 2 3 6v6c0 6 9 10 9 10s9-4 9-10V6z',
    mic:'M9 4a3 3 0 0 1 6 0v9a3 3 0 0 1-6 0zM5 10v3a7 7 0 0 0 14 0v-3M12 20v3',
    down:'m5 9 7 7 7-7', lock:'M5 10h14v11H5zM8 10V6a4 4 0 0 1 8 0v4'
  };
  const icon = name => `<svg class="v3-flow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.file}"/></svg>`;
  const model = () => window.PLGV3Model;
  const avatar = expert => ({design:'designer',intl:'intl',opportunity:'development',negotiation:'negotiation'})[expert] || 'intl';
  const close = (action, label = '关闭窗口') => `<button class="v3-flow-close" data-action="${action}" aria-label="${label}">${icon('close')}</button>`;
  const featureCopy = {
    dashboard:{label:'店铺数据看板',ribbon:'获取 <b>多店铺</b> 数据汇总',title:'多店铺的数据，一次看全',description:'流量、商机、成交汇总到一张看板，关联店铺后自动生成。',benefits:['对比店铺表现','查看指标趋势','查看数据详情']},
    opportunity:{label:'全网商机开发',ribbon:'<b>10+渠道</b> <strong>百余商机</strong> <b>10分钟</b>内获取',title:'你负责接单，我负责找人',description:'从国际站 RFQ 到海外社媒、B2B 平台与招标网站，一次找齐值得开发的采购线索。',benefits:['覆盖10+获客渠道','需求来源可追溯','每天发现新商机']},
    followup:{label:'流失客户激活',ribbon:'<b>10分钟</b> 梳理你看不过来的历史询盘',title:'沉默的老客户，也有新生意',description:'AI 帮你回看历史会话，找到值得再次联系的买家，准备有针对性的激活话术和跟进计划。',benefits:['批量梳理历史询盘','发现值得激活的客户','准备针对性话术']},
    title:{label:'商品优化托管',ribbon:'掌握国际站 <b>流量密码</b>',title:'把商品优化，交给生意助手',description:'持续诊断商品流量与竞争力，结合标题、属性和商详整理优化方案，确认后继续执行。',benefits:['发现曝光与转化卡点','标题属性与商详优化','持续跟进商品表现']},
    publish:{label:'一键智能发品',ribbon:'<b>省去重复录入</b> 复用发品模板',title:'从商品素材开始，整理发品草稿',description:'按生意助手提示提供商品链接、图片或发品模板，补齐价格、起订量等信息后生成可检查的草稿。',benefits:['支持链接和图片','复用现有发品模板','检查草稿与待补信息']},
    strategy:{label:'店铺专属策略包',ribbon:'<b>一次做好</b> 沉淀复用',title:'越了解你的店，越懂你的生意',description:'生成店铺画像、选品、广告与接待策略，连同全面诊断报告归档知识库，后续任务自动结合本店情况。',benefits:['生成本店专属策略','经营诊断与行动方向','归档知识库，自动复用']}
  };
  const v5FeatureCopy = {
    opportunity:{description:'按店铺主营类目查找高意向全球买家采购需求及 RFQ 商机。'},
    title:{title:'找出商品问题，给出优化建议',description:'检查标题、关键属性和详情页，明确优先修改项。',benefits:['发现曝光与转化卡点','诊断标题、属性和详情页','获取优化建议']},
    followup:{title:'复盘询盘，找出值得跟进的买家',description:'分析沟通问题与跟进机会，关注问题会话和沉默客户，整理跟进计划和话术。',benefits:['定位沟通问题','筛选值得跟进的买家','获取跟进计划与话术']}
  };

  function metricPreview() {
    const {metrics} = model().dashboardDemo();
    return `<div class="v3-poster-output v3-dashboard-preview"><header>${icon('chart')}多店铺经营概览<small>近 30 天 · 示例数据</small></header><dl class="v3-preview-metrics">${metrics.map(metric => `<div class="v3-metric-tone-${metric.tone}"><dt>${metric.label}</dt><dd>${metric.value}</dd><dd class="v3-preview-compare">较上期 ${metric.delta}</dd></div>`).join('')}</dl></div>`;
  }

  function preview(id) {
    if (id === 'dashboard') return metricPreview();
    if (id === 'opportunity') {
      const channels = [
        ['Alibaba.com',13,33], ['Made-in-China',417,33],
        ['Facebook',821,33], ['LinkedIn',1225,33], ['EU TED',13,79],
        ['Reddit',417,79], ['TikTok',821,79], ['抖音',1225,79],
        ['小红书',13,125], ['UNGM',417,125]
      ];
      return `<div class="v3-poster-output v3-opportunity-preview">
        <header>${icon('search')}全网渠道，一次搜齐<small>采购信号 · 示例</small></header>
        <div class="v3-opportunity-channels" role="list" aria-label="商机开发渠道">
          ${channels.map(([name,x,y]) => `<span class="v3-channel-brand" role="listitem"><i aria-hidden="true" style="background-position:-${x}px -${y}px"></i><span>${name}</span></span>`).join('')}
        </div>
        <table><thead><tr><th>采购需求</th><th>目标市场</th><th>开发切入点</th></tr></thead><tbody>
          <tr><td><strong>发动机配件批量补货</strong></td><td>美国</td><td>核对 OE 号与适配车型</td></tr>
          <tr><td><strong>售后维修配件供应商招募</strong></td><td>德国</td><td>准备认证与小批量供货方案</td></tr>
        </tbody></table>
      </div>`;
    }
    if (id === 'followup') return `<div class="v3-poster-output"><header>${icon('chat')}值得优先跟进的买家<small>历史询盘 · 示例</small></header>${[['A','已报价，待确认适配信息','补充车型、年份和 OE 号','优先跟进'],['M','样品满意，采购数量待明确','确认试单规模与交付窗口','继续开发'],['S','沟通停留在交期确认','更新备货情况和下一步时间','准备回复']].map(([letter,title,description,status]) => `<div class="v3-preview-lead"><span class="v3-preview-letter">${letter}</span><div><strong>${title}</strong><p>${description}</p></div><em>${status}</em></div>`).join('')}</div>`;
    if (id === 'title') return `<div class="v3-poster-output"><header>${icon('edit')}原标题与优化建议<small>主推商品 · 示例</small></header><div class="v3-preview-title"><div><span>原标题</span><p>High Quality Auto Parts Engine Parts Wholesale</p></div><div><span>建议标题</span><p>Aftermarket Engine Replacement Part for Automotive Repair — Fitment to Be Confirmed</p></div></div><p class="v3-poster-caption">明确品类与使用场景，适配信息核实后补充</p></div>`;
    if (id === 'decoration') return `<div class="v3-poster-output v3-preview-store"><div class="v3-store-toolbar"><strong>SAMPLE AUTO PARTS</strong><span>产品中心</span><span>工厂实力</span><span>联系我们</span></div><div class="v3-store-hero"><div><span>AUTOMOTIVE SOLUTIONS</span><h4>让每一次采购<br>更清晰、更可靠</h4><small>车型适配 · 品质验证 · 灵活供货</small></div><div class="v3-store-object" aria-hidden="true"></div></div><div class="v3-store-sections"><span>主推商品</span><span>制造实力</span><span>合作流程</span></div><p class="v3-poster-caption">店铺首页装修示意 · 可预览的模块与文案方案</p></div>`;
    const files = id === 'publish'
      ? [['商品草稿 01','标题、卖点与属性已整理','待检查'],['商品草稿 02','适配信息与素材待补充','待补齐'],['商品草稿 03','包装、MOQ 与交期待确认','待确认']]
      : [['商家经营档案.md','店铺定位、主营产品与供货能力','知识库'],['经营策略与执行约定.md','选品、获客与跟进方向','知识库'],['店铺全面诊断报告.html','经营机会与可执行任务建议','知识库']];
    return `<div class="v3-poster-output"><header>${icon(id === 'publish' ? 'file' : 'folder')}${id === 'publish' ? '准备好的商品草稿' : '属于你的店铺资料'}<small>示例产出</small></header><div class="v3-preview-files">${files.map(([name,detail,status]) => `<div class="v3-preview-file">${icon('file')}<div><strong>${name}</strong><small>${detail}</small></div><span>${status}</span></div>`).join('')}</div></div>`;
  }

  const slgIntroCopy = {
    dashboard:['多店铺的数据，一次看全','发送任务后采集店铺流量、商机和成交数据，汇总到一张看板'],
    opportunity:['别被动等询盘，全网主动找买家','从国际站 RFQ 到海外社媒、B2B 平台与招标网站，一次找齐值得开发的采购线索'],
    title:['把商品优化，交给生意助手','结合优爆品分层，持续诊断商品流量与竞争力，结合商品信息整理优化方案'],
    followup:['沉默的老客户，也有新生意','AI 帮你回看历史会话，找到值得再次联系的买家，准备有针对性的激活话术和跟进计划'],
    publish:['从商品素材开始，智能生成商品','按生意助手提示提供商品链接、图片或参考品作为模版，即可快速生成高质量商品']
  };

  function slgIntroArt(taskId) {
    const art=PLGViews.slgImage;
    if (!['title','publish'].includes(taskId)) return `<div class="slg-intro-art slg-intro-example">${preview(taskId)}</div>`;
    const optimizing=taskId==='title';
    const shirtTitle=optimizing?'蓝色衬衫':'高质感免烫蓝色衬衫';
    return `<div class="slg-intro-art ${optimizing?'slg-art-optimize':'slg-art-publish'}">
      ${art('intro-decor-top.svg','slg-art-top')}${art('intro-decor-bottom.svg','slg-art-bottom')}
      ${optimizing?`<div class="slg-optimize-count">本次共为您诊断出 <b>12</b> 个优化点</div>
      <div class="slg-optimize-fields">
        <div class="slg-optimize-crop">${art('intro-optimize-example.png','slg-optimize-example')}</div>
        ${art('intro-optimize-texture.png','slg-optimize-texture')}
        <del aria-label="原标题">蓝色衬衫</del><strong aria-label="建议标题">高质感免烫蓝色衬衫</strong>
        ${art('intro-cursor.svg','slg-optimize-pointer')}
      </div>`:`<div class="slg-publish-materials"><div>${art('intro-placeholder-square1.svg')}${art('intro-placeholder-square2.svg')}${art('intro-placeholder-square3.svg')}${art('intro-placeholder-square2.svg')}</div><div>${art('intro-excel.svg')}${art('intro-picture.svg')}${art('intro-doc.svg')}</div>${art('intro-placeholder-long.svg')}${art('intro-placeholder-short.svg')}<span>https://…</span></div><div class="slg-art-hoodie">${art('intro-hoodie.png')}</div>`}
      <div class="slg-shirt-card"><div class="slg-shirt-photo">${art('intro-shirt.png','slg-shirt-image')}</div><strong>${shirtTitle}</strong><small>SHIRT-BLUE-2026</small><b>¥299.00</b></div>
      ${optimizing?art('intro-scan.svg','slg-art-scan'):`<span class="slg-art-publish-check">${art('intro-publish-check-bg.svg')}${art('intro-publish-check.svg')}</span>`}
    </div>`;
  }

  function slgFeatures(ids,index,reward) {
    const task=model().getTask(ids[index]);
    const [title,description]=slgIntroCopy[task.id];
    const art=PLGViews.slgImage;
    const taskRewardTotal=model().newbieTaskIds.length * model().newbieTaskReward;
    return `<section class="v3-flow-card slg-intro" aria-label="国际站生意助手功能介绍">
      <header class="slg-intro-heading"><h2>恭喜您已获得 <strong>500</strong> 积分！${reward?`绑店后发送任务最高可再得 <strong>${reward}</strong> 积分`:''}</h2><button class="v3-flow-close" data-action="v3-intro-dismiss" aria-label="稍后了解功能">${art('intro-close.svg')}</button></header>
      <div class="slg-intro-content"><nav class="slg-intro-tabs" role="tablist" aria-label="了解各项功能">${art('intro-rail.svg','slg-intro-rail')}${ids.map((id,tabIndex)=>`<button id="v3-feature-tab-${id}" role="tab" aria-selected="${index===tabIndex}" aria-controls="v3-feature-poster" data-action="v3-feature-select" data-index="${tabIndex}">${index===tabIndex?art('intro-selected.svg'):'<i></i>'}${escape(model().getTask(id).title)}</button>`).join('')}</nav>
      <figure class="slg-intro-figure" id="v3-feature-poster" role="tabpanel" aria-labelledby="v3-feature-tab-${task.id}"><figcaption><h3>${title}</h3><p>${description}</p></figcaption>${slgIntroArt(task.id)}</figure></div>
      <footer class="slg-intro-footer">
        <small>500 积分为 Accio Work 新注册用户的统一权益，同一账号跨端仅可领取一次（含国际站商家后台的生意助手）。${taskRewardTotal} 积分为国际站商家专属任务福利。</small>
        <button class="v3-flow-primary" data-action="v3-tasks-open">确认店铺关联并体验</button>
      </footer>
    </section>`;
  }

  function features(state) {
    const ids = model().featureTaskIds || ['dashboard','strategy','opportunity','title','followup','publish'];
    const index = Math.min(ids.length - 1, Math.max(0, Number(state.featureIndex) || 0));
    const task = model().getTask(ids[index]);
    const copy = {...featureCopy[task.id], ...(state.version >= 5 ? v5FeatureCopy[task.id] : {})};
    const reward = state.version >= 5 && !state.bound && !model().newbieExpired(state.growth,state.now)
      ? model().newbieProgress(state.growth).tasks.reduce((sum, item) => sum + (item.completed ? 0 : item.reward), 0)
      : 0;
    if (state.slgDesign) return slgFeatures(ids,index,reward);
    const action = `<button class="v3-flow-primary" data-action="${state.bound ? 'v3-tasks-open' : 'v3-bind'}"${reward ? ' aria-describedby="v5-bind-reward"' : ''}>${state.bound ? '继续体验' : '立即绑店体验'} ${icon('arrow')}</button>`;
    return `<section class="v3-flow-card v3-features" aria-label="国际站生意助手功能介绍">
      <header class="v3-flow-header v3-features-header">
        <h2>你已免费获得<strong>500积分</strong>！<span>生意助手就位只差一步</span></h2>
        ${close('v3-intro-dismiss','稍后了解功能')}
      </header>
      <div class="v3-feature-layout">
        <nav class="v3-feature-tabs" role="tablist" aria-label="了解各项功能">
          ${ids.map((id, tabIndex) => {
            const feature = model().getTask(id);
            return `<button id="v3-feature-tab-${id}" role="tab" aria-selected="${index === tabIndex}" aria-controls="v3-feature-poster" data-action="v3-feature-select" data-index="${tabIndex}">${icon(feature.icon)}${escape(state.version >= 5 ? feature.title : featureCopy[id].label)}</button>`;
          }).join('')}
        </nav>
        <figure class="v3-feature-poster" id="v3-feature-poster" role="tabpanel" aria-labelledby="v3-feature-tab-${task.id}">
          <div class="v3-poster-agent" aria-hidden="true"><img src="assets/intl-avatar.png" alt=""><span>国际站生意助手</span></div>
          <figcaption><span class="v3-poster-ribbon">${copy.ribbon}</span><h3>${copy.title}</h3><p>${copy.description}</p></figcaption>
          <ul>${copy.benefits.map(benefit => `<li>${icon('check')}${benefit}</li>`).join('')}</ul>
          ${preview(task.id)}
        </figure>
      </div>
      <footer class="v3-features-footer">
        <div class="v3-feature-page"><button data-action="v3-feature-back" aria-label="上一个功能" ${index === 0 ? 'disabled' : ''}>${icon('back')}</button><span>${index + 1} / ${ids.length}</span><button data-action="v3-feature-next" aria-label="下一个功能" ${index === ids.length - 1 ? 'disabled' : ''}>${icon('arrow')}</button></div>
        ${reward ? `<div class="v5-feature-bind"><p class="v5-bind-reward" id="v5-bind-reward">${icon('gift')}<span>绑店后完成新手任务，最高再得 <strong>${reward} 积分</strong></span></p>${action}</div>` : action}
      </footer>
    </section>`;
  }

  function checklistTask(task) {
    const inProgress = ['running','waiting'].includes(task.status);
    const action = task.action || (task.completed || inProgress ? 'v3-open-run' : 'v3-task-draft');
    const details = action === 'v3-open-run' ? `data-run="${escape(task.run?.id)}"` : `data-task="${task.id}"`;
    const status = task.completed ? '已完成' : task.status === 'waiting' ? '待回复' : inProgress ? '执行中' : '';
    const reward = status || !task.reward ? '' : `<span class="v3-reward-tag">+${task.reward} 积分</span>`;
    return `<li class="v3-checklist-step ${task.completed ? 'is-complete' : ''}">
      <span class="v3-task-check${task.completed ? ' is-done' : ''}" aria-hidden="true">${task.completed ? icon('check') : task.status === 'running' ? '<span class="v3-thread-spinner"></span>' : ''}</span>
      <button class="v3-checklist-task" data-action="${action}" ${details}>
        <span class="v3-checklist-title"><strong>${escape(task.title)}</strong>${reward}</span>
        ${status ? `<span class="v3-step-status">${status}</span>` : ''}${icon('arrow')}
      </button>
    </li>`;
  }

  function scheduleOption(state, task) {
    const enabled = state.growth.schedules.some(plan => plan.taskId === task.id && plan.enabled);
    const label = enabled ? '已设为定时任务' : '设为定时任务';
    return `<button class="v3-automation-option${enabled ? ' is-enabled' : ''}" data-action="v3-schedule-new" data-task="${task.id}" data-run="${escape(task.run?.id)}" aria-label="${escape(task.title)} · ${label}"><strong>${escape(task.title)}</strong><span>${label}</span>${icon('arrow')}</button>`;
  }

  function automaticTask(state, id) {
    const task = model().getTask(id);
    const status = model().taskStatus(state.growth, id);
    const label = status.completed ? '已完成' : status.status === 'running' ? '正在生成' : state.bound ? '等待生成' : '关联店铺后生成';
    const marker = status.completed ? icon('check') : status.status === 'running' ? '<span class="v3-thread-spinner" aria-hidden="true"></span>' : '';
    const content = `<span class="v3-auto-icon">${icon(task.icon)}</span><strong>${escape(task.title)}</strong><span class="v3-auto-status">${marker}${label}</span>`;
    const action = id === 'dashboard' ? 'dashboard-open' : 'strategy-knowledge';
    return status.completed
      ? `<button class="v3-auto-task is-complete" data-action="${action}">${content}</button>`
      : `<div class="v3-auto-task">${content}</div>`;
  }

  function taskPanel(state) {
    const progress = model().newbieProgress(state.growth);
    const title = model().version === 4 ? '新手任务' : '新手任务奖励';
    return `<section class="v3-flow-card v3-newbie-picker" aria-label="新手任务清单">
      <header class="v3-flow-header v3-picker-header">
        <h2 id="v3-picker-title">${title}</h2>
        ${close('v3-intro-dismiss',`关闭${title}`)}
      </header>
      <div class="v3-picker-body">
        <section class="v3-automatic-section" aria-labelledby="v3-auto-title"><h3 id="v3-auto-title">自动为你准备</h3><div class="v3-automatic-tasks">${model().autoTaskIds.map(id => automaticTask(state,id)).join('')}</div></section>
        <section class="v3-checklist-section" aria-labelledby="v3-checklist-title">
          <div class="v3-newbie-section-heading">
            <h3 id="v3-checklist-title">新手任务清单</h3>
            <div class="v3-newbie-progress" role="progressbar" aria-label="新手任务进度 ${progress.done}/${progress.total}" aria-valuenow="${progress.done}" aria-valuemax="${progress.total}"><span class="v3-progress-segments" aria-hidden="true">${progress.tasks.map((_,index) => `<i class="${index < progress.done ? 'is-filled' : ''}"></i>`).join('')}</span><span>${progress.done}/${progress.total}</span></div>
          </div>
          <ol class="v3-newbie-steps">${progress.tasks.map(checklistTask).join('')}</ol>
        </section>
      </div>
    </section>`;
  }

  function mobileDownload(state) {
    const completed = Boolean(state.growth.newbie.mobileDownloadRewardAt);
    return `<section class="v3-flow-card v3-mobile-download"><header class="v3-flow-header"><h2 id="v3-mobile-download-title">下载 Accio Work 移动版</h2>${close('close-modal')}</header><div class="v3-mobile-download-body"><p>请在手机上打开官方下载入口。</p><div class="v3-mobile-download-links"><a href="https://apps.apple.com/cn/app/id6793429989" target="_blank" rel="noopener noreferrer">iPhone · App Store ${icon('arrow')}</a><a href="https://www.accio-ai.com/work" target="_blank" rel="noopener noreferrer">Android · Accio Work 官网 ${icon('arrow')}</a></div>${completed ? '' : '<p class="v3-mobile-download-note">下载后点击「我已下载」，确认演示进度。</p>'}</div><footer><button type="button" class="v3-flow-secondary" data-action="close-modal">返回任务清单</button>${completed ? '' : '<button type="button" class="v3-flow-primary" data-action="v3-mobile-download-confirm">我已下载</button>'}</footer></section>`;
  }

  function resultView(run) {
    return `${PLGV3Results.render(run)}${run.rewardGranted && !run.newbieSentAt && !run.dailyRequest?.id ? `<p class="v3-reward-inline">${icon('gift')}AI已为你打理这件事，${run.rewardGranted} 积分已送达。</p>` : ''}`;
  }

  function composer(state, expertName) {
    return `<div class="tf-composer-dock"><form class="tf-composer" data-form="v3-prompt"><label class="tf-sr-only" for="v3-chat-prompt">继续给${escape(expertName)}派活</label><textarea id="v3-chat-prompt" name="prompt" rows="2" placeholder="输入问题…（@ 引用文件）">${escape(state.chatDraft || '')}</textarea><div class="tf-composer-tools"><button type="button" data-action="composer-reference" aria-label="添加引用">${icon('plus')}</button><img src="assets/alibaba.svg" alt="国际站生意助手"><button type="button" data-action="composer-access">${icon('shield')}完全访问 ${icon('down')}</button><span></span><button type="button" data-action="composer-model">自动 ${icon('down')}</button><button type="button" data-action="support" aria-label="语音输入说明">${icon('mic')}</button><button type="submit" class="tf-send" aria-label="发送任务">↑</button></div></form><div class="tf-composer-context"><button data-action="composer-reference">${icon('folder')}默认 ${icon('down')}</button><span>已关联</span><button data-action="shop"><img src="assets/alibaba.svg" alt="">${escape(state.shop)}</button></div></div>`;
  }

  function conversationTurn(run) {
    const task = run.task;
    const expertName = task.expertName || model().expertNames[run.expert];
    const running = run.status === 'running';
    const waiting = run.status === 'waiting';
    const stepIndex = Math.min(3, Math.floor((run.progress / Math.max(1, run.totalTicks)) * 4));
    const processed = `${Math.max(1, Math.round(run.progress * 1.5))} 秒`;
    const steps = task.steps || [];
    const response = running
      ? `<p>收到，我会结合 ${escape(run.shop)} 的店铺资料，${escape(task.description)}</p><div class="v3-run-progress">${steps.slice(0, stepIndex + 1).map((step,index) => `<p class="${index < stepIndex ? 'is-done' : ''}">${index < stepIndex ? icon('check') : '<i class="v3-thread-spinner"></i>'}${escape(step)}${index === stepIndex ? '…' : ''}</p>`).join('')}</div><button class="v3-run-plain-action" data-action="v3-cancel-run" data-run="${escape(run.id)}">暂停本次执行</button>`
      : waiting ? window.PLGV3Publishing?.render(run) || '<p>请提供商品链接、图片或已填写的发品模板，我会继续整理商品信息。</p>'
      : run.status === 'complete' ? resultView(run) : '<p>本次执行已暂停，可以继续选择任务体验。</p>';
    const request = run.dailyRequest;
    const subscription = !request && !run.parentRunId && run.opportunitySubscription;
    const tag = subscription?.lightweight ? '国际站商机雷达' : subscription?.scheduled ? '定时订阅' : '商机订阅';
    const time = subscription && new Date(run.startedAt).toLocaleTimeString('zh-CN',{hour12:false,timeZone:'Asia/Shanghai'});
    const assistantHeader = `<header><img src="assets/${avatar(run.expert)}-avatar.png" alt=""><strong>${escape(expertName)}</strong>${subscription?`<span class="v4-rfq-tag">${icon('clock')}${tag}</span><time>${escape(time)}</time>`:''}</header>`;
    const template = window.PLGV3Publishing?.getTemplate(run.publishingTemplateId);
    const materials = [...(run.materialsFiles || []).map(file => file.name), template?.name].filter(Boolean);
    const previousReply = run.clarificationSubmitted
      ? `<article class="tf-assistant-turn">${assistantHeader}<div class="tf-assistant-body"><p>请确认或补充要发布的商品资料。我会根据你提供的素材整理草稿。</p></div></article><article class="tf-user-turn"><div>${escape(run.clarificationResponse || (materials.length ? '已补充商品素材' : '沿用已提供的商品素材'))}${materials.length ? `<small class="v3-publish-attached">${escape(materials.join('、'))}</small>` : ''}</div></article>`
      : '';
    const requestText = request ? request.query || [request.title,request.notes].filter(Boolean).join('\n') : run.prompt;
    const attachments = request?.files?.length ? `<small class="v3-publish-attached">附件 ${escape(request.files.map(file=>file.name).join('、'))}</small>` : '';
    return `<article class="tf-user-turn">${subscription?`<header class="v4-rfq-request"><span>${icon('clock')}${tag}</span><b aria-label="国际站商家">Y</b></header>`:''}<div>${escape(requestText)}${attachments}</div></article>${previousReply}<article class="tf-assistant-turn">${assistantHeader}<div class="tf-assistant-body"><div class="v3-run-meta">${running ? '<i class="v3-thread-spinner"></i>' : waiting ? '<span class="v3-waiting-dot"></span>' : icon('check')}${waiting ? '等待你的回复' : `已处理 ${processed}`}</div>${response}</div></article>`;
  }

  function conversationRuns(state, run) {
    const turns=[];
    const seen=new Set();
    let current=run;
    while(current && !seen.has(current.id)) {
      turns.unshift(current);seen.add(current.id);
      current=state.growth.runs.find(item=>item.id===current.parentRunId);
    }
    return turns;
  }

  function conversationFiles(state, run) {
    return PLGV3Results.conversationFiles(conversationRuns(state,run));
  }

  function conversation(state, run) {
    if (!run) return '';
    const turns=conversationRuns(state,run);
    const expertName=run.task.expertName || model().expertNames[run.expert];
    const schedule = run.status === 'complete' && model().newScheduleTaskIds.includes(run.taskId)
      ? `<div class="v3-conversation-schedule">${scheduleOption(state,{...model().getTask(run.taskId),run})}</div>` : '';
    return `<section class="tf-conversation v3-conversation" data-run-status="${escape(run.status)}" aria-label="${escape(expertName)}任务会话">
      <div class="v3-conversation-main"><div class="tf-thread">${turns.map(conversationTurn).join('')}${schedule}</div>${composer(state,expertName)}</div>
      <aside class="v3-conversation-files" aria-label="会话产物"><h2>产物 ${icon('folder')}</h2>${PLGV3Results.conversationFiles(turns)}</aside>
    </section>`;
  }

  function scheduleCard(state, plan) {
    const task = model().getTask(plan.taskId);
    const running = state.growth.runs.some(run => run.taskId === plan.taskId && run.status === 'running');
    const cadence = plan.time === '09:00' && plan.frequency === '每天' ? '每天上午 9 点' : `${plan.frequency} ${plan.time}`;
    return `<article class="schedule-task-card v3-simple-schedule ${plan.enabled ? '' : 'is-paused'}"><header><h3>${escape(plan.name || task.title)}</h3><label class="schedule-switch"><input type="checkbox" role="switch" data-v3-schedule="${escape(plan.id)}" aria-label="${plan.enabled ? '暂停' : '开启'}${escape(plan.name || task.title)}" ${plan.enabled ? 'checked' : ''}><span aria-hidden="true"></span></label></header><div class="v3-simple-schedule-time">${escape(cadence)}</div><footer><button class="v3-schedule-edit" data-action="v3-schedule-edit" data-schedule="${escape(plan.id)}">查看任务</button><button class="v3-schedule-run" data-action="v3-schedule-run" data-schedule="${escape(plan.id)}" ${running ? 'disabled' : ''}>${running ? '执行中' : '立即运行'}</button></footer></article>`;
  }

  function schedules(state) {
    if (state.version >= 5) {
      const entries = state.growth.schedules.filter(plan => model().canSchedule(plan.taskId)).map(plan => {
        const task = model().getTask(plan.taskId);
        const run = state.growth.runs.find(item => item.scheduleId === plan.id);
        return {
          ...plan,
          name:plan.name || task.title,
          active:plan.enabled,
          expert:task.expertName,
          expertAvatar:`assets/${avatar(task.expert)}-avatar.png`,
          conversationTitle:run ? task.title : '',
          status:run?.status,
          busy:state.growth.runs.some(item => item.taskId === plan.taskId && item.status === 'running')
        };
      });
      return PLGViews.schedulePage(entries, state.scheduleGrouping, {prefix:'v3-',switchAttribute:'data-v3-schedule',history:false,deletePaused:false});
    }
    const groups = [['进行中',true],['已关闭',false]];
    return `<section class="pv-schedules schedule-page"><header class="schedule-page-header"><div class="schedule-title-row"><h1>定时任务</h1><button class="schedule-new-task" data-action="v3-schedule-new">新建任务</button></div><p>每天上午 9 点，为你的生意安排好下一步。</p></header>${groups.map(([title,enabled]) => {
      const plans = state.growth.schedules.filter(plan => model().canSchedule(plan.taskId) && plan.enabled === enabled);
      return `<section class="schedule-task-group"><h2>${title}</h2>${plans.length ? `<div class="schedule-task-grid">${plans.map(plan => scheduleCard(state, plan)).join('')}</div>` : `<p class="schedule-group-empty">${enabled ? '开启一个经营任务，让生意助手每天帮你做。' : '暂无已关闭的任务'}</p>`}</section>`;
    }).join('')}</section>`;
  }

  function scheduleForm(plan, chooseTask) {
    if (!plan || !model().canSchedule(plan.taskId)) return '';
    const task = model().getTask(plan.taskId);
    const enabled = plan.enabled !== false;
    const tasks = model().newScheduleTaskIds.map(id => model().getTask(id));
    const templates = !plan.id ? `<details class="v3-schedule-templates"><summary>使用模板</summary><div>${tasks.map(item => `<button type="button" data-action="v3-schedule-template" data-task="${item.id}">${escape(item.title)}</button>`).join('')}</div></details>` : '';
    const conversation = chooseTask && !plan.id
      ? `<select name="taskId" data-v3-schedule-task aria-label="会话">${tasks.map(item => `<option value="${item.id}" ${item.id === task.id ? 'selected' : ''}>${escape(item.title)}</option>`).join('')}</select>`
      : `<input type="hidden" name="taskId" value="${task.id}"><span class="v3-schedule-field">${escape(task.title)}</span>`;
    const cadence = plan.frequency === '每周一' ? '每周一' : '每天';
    return `<section class="v3-flow-card v3-schedule-form">
      <header class="v3-flow-header"><div><h2 id="v3-schedule-title">${plan.id ? '编辑任务' : '新建任务'}</h2>${templates}</div>${close('close-modal','关闭定时任务设置')}</header>
      <form id="v3-schedule-form">
        <div class="v3-schedule-fields">
          <label>名称<input name="name" value="${escape(plan.name || task.title)}" maxlength="100" required></label>
          <section aria-label="会话"><div class="v3-schedule-section-title"><h3>会话</h3><span>专家</span></div><div class="v3-schedule-conversation"><span class="v3-schedule-field"><img src="assets/${avatar(task.expert)}-avatar.png" alt="">${escape(task.expertName)}</span>${conversation}</div></section>
          <label>提示词<textarea name="prompt" rows="4" required>${escape(plan.prompt || task.prompt)}</textarea></label>
          <section aria-label="调度"><div class="v3-schedule-section-title"><h3>调度</h3><span>重复</span></div><div class="v3-schedule-cadence"><span class="v3-schedule-field"><time>${escape(plan.time || '09:00')}:00</time><small>北京时间</small></span><span class="v3-schedule-days" aria-hidden="true">${[...'一二三四五六日'].map((day,index) => `<span class="${cadence === '每天' || !index ? 'is-selected' : ''}">${day}</span>`).join('')}</span><span class="tf-sr-only">${cadence}执行</span></div></section>
          <details class="v3-schedule-notify" ${plan.notifyInApp ? 'open' : ''}><summary><span>通知（可选）</span><small>＋ 添加</small></summary><label><input type="checkbox" name="notifyInApp" value="1" ${plan.notifyInApp ? 'checked' : ''}>任务完成后在 AW 内提醒我</label></details>
          ${plan.id ? `<label class="v3-schedule-enabled"><span>启用定时任务</span><span class="v3-core-switch"><input type="checkbox" name="enabled" value="1" role="switch" ${enabled ? 'checked' : ''}><i aria-hidden="true"></i></span></label>` : ''}
        </div>
        <footer><button type="button" class="v3-flow-secondary" data-action="close-modal">取消</button><button class="v3-flow-primary" type="submit">${plan.id ? '保存' : '创建'}</button></footer>
      </form>
    </section>`;
  }

  window.PLGV3Flow = {features,taskPanel,mobileDownload,conversation,conversationFiles,schedules,scheduleForm};
})();
