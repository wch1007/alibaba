(() => {
  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));
  const tasks = [
    {id:'dashboard', name:'采集数据，建立店铺看板', description:'把日常经营数据交给生意助手', benefits:['自动采集店铺经营数据', '一张看板掌握流量、商机与交易', '每天更新，及时发现经营变化']},
    {id:'opportunity', name:'定时开发全网商机', description:'每天发现值得跟进的采购需求', benefits:['围绕主营产品寻找全网采购需求', '筛选目标市场中的高匹配商机', '按时推送线索和开发建议']},
    {id:'followup', name:'潜客开发与跟进复盘', description:'让历史询盘带来新的生意机会', benefits:['从历史会话识别高意向潜客', '找出报价与跟进中的关键断点', '生成每位买家的下一步跟进建议']}
  ];
  const close = action => `<button class="po-close" data-action="${action || 'onboarding-cancel'}" aria-label="关闭窗口">×</button>`;
  const onboardingDots = step => `<div class="po-onboarding-dots" aria-hidden="true"><span class="${step === 1 ? 'current' : ''}"></span><span class="${step === 2 ? 'current' : ''}"></span></div>`;
  const spinner = '<span class="po-spinner" aria-hidden="true"></span>';

  function preview(id) {
    if (id === 'dashboard') return `<div class="po-preview po-preview-dashboard" aria-hidden="true"><div class="po-preview-caption">店铺经营概览 <span>近 30 天</span></div><div class="po-preview-metrics"><div>店铺访客<b>1,280</b><small>↑ 8.4%</small></div><div>商机买家<b>168</b><small>↑ 6.3%</small></div><div>信保实收<b>US$ 5,000</b><small>↑ 12.6%</small></div></div><div class="po-preview-chart">${[27,34,30,43,40,52,47,61,56,70,67,83,76,91,85,100].map(height => `<i style="--po-bar:${height}%"></i>`).join('')}</div></div>`;
    if (id === 'opportunity') return `<div class="po-preview po-preview-leads" aria-hidden="true"><div class="po-preview-caption">今日商机 <span>每天 10:00 更新</span></div><div><i>US</i><p>发动机零部件采购需求<small>美国 · 采购询价 · 2 小时前</small></p><b>高匹配</b></div><div><i>DE</i><p>汽车配件供应商招募<small>德国 · 全网线索 · 5 小时前</small></p><b>高匹配</b></div></div>`;
    return `<div class="po-preview po-preview-buyers" aria-hidden="true"><div class="po-preview-caption">值得优先跟进的买家 <span>历史询盘复盘</span></div><div><i>A</i><p>已报价，待确认交期<small>采购意向明确 · 6 天未回复</small></p><span>优先跟进</span></div><div><i>M</i><p>样品满意，待推进订单<small>已有购买意向 · 待确认数量</small></p><span>继续开发</span></div></div>`;
  }

  function platform(state, status = '') {
    const checking = status === 'link-checking';
    const error = status === 'link-error';
    return `<section class="po-card po-platform" aria-labelledby="po-platform-title">
      ${close()}${onboardingDots(2)}
      <h2 id="po-platform-title">关联店铺，让结果更懂你的生意</h2>
      <div class="po-platform-inset">
        <h3>关联国际站店铺</h3>
        <p>结合你的店铺、商品和经营数据，为你提供专属建议。</p>
        <button class="po-platform-tile" data-action="onboarding-platform"><img src="assets/alibaba.svg" alt=""><span><strong>Alibaba.com</strong><small>授权关联阿里巴巴国际站店铺</small></span><span class="po-platform-arrow" aria-hidden="true">→</span></button>
      </div>
      <div class="po-link-alternative"><p>或填写店铺网址，了解你的主营业务</p><form id="onboarding-link" class="${error ? 'po-url-error' : ''}"><label class="po-sr-only" for="po-store-url">店铺网址</label><input id="po-store-url" name="storeUrl" type="url" value="${escape(state.storeUrl || '')}" placeholder="例如 https://your-shop.example" ${checking ? 'readonly' : ''} ${error ? 'aria-invalid="true" aria-describedby="po-url-feedback"' : ''} required>${checking ? `<span class="po-inline-checking">${spinner}校验中</span>` : '<button class="po-pill po-add-link" type="submit">添加店铺</button>'}</form>${error ? `<small id="po-url-feedback" class="po-url-feedback">${escape(state.authError || '暂时无法识别这个网址，请填写完整的店铺首页链接。')}</small>` : '<small>通过网址解析店铺公开信息</small>'}</div>
      <button class="po-skip" data-action="onboarding-skip">暂时跳过，稍后关联</button>
    </section>`;
  }

  function consent() {
    return `<section class="po-card po-consent" aria-labelledby="po-consent-title">${close()}<h2 id="po-consent-title">授权关联国际站店铺</h2><p class="po-consent-intro">为了让国际站生意助手为你采集数据、发现商机和复盘询盘，请确认以下数据授权范围。</p><div class="po-permissions" tabindex="0"><h3>国际站生意助手数据授权说明</h3><p>继续后，将前往 Alibaba.com 确认店铺身份和授权范围。</p><ol><li><strong>店铺及公司信息</strong><p>读取店铺名称、公司资料、主营类目和公开经营信息，用于识别店铺与理解业务。</p></li><li><strong>商品信息</strong><p>读取商品标题、属性、图片、价格区间等信息，用于匹配产品与目标市场。</p></li><li><strong>经营及流量数据</strong><p>读取店铺访客、流量来源、商机转化及相关经营指标，用于采集数据并生成经营看板。</p></li><li><strong>询盘和历史会话</strong><p>读取授权范围内的询盘内容、报价和会话记录，用于识别潜客意向、复盘跟进断点及生成建议。</p></li><li><strong>交易与履约信息</strong><p>读取与经营分析相关的订单状态及交易汇总信息，帮助理解商机到成交的变化。</p></li></ol><p class="po-permission-demo">当前为交互演示，授权结果与店铺数据均使用示例。</p></div><footer class="po-consent-actions"><button class="po-pill po-outline" data-action="onboarding-cancel">取消</button><button class="po-pill po-green" data-action="onboarding-consent">继续 <span>→</span></button></footer></section>`;
  }

  function waiting(state) {
    return `<div class="po-wait-stack">${platform(state)}<div class="po-inner-scrim"><section class="po-wait" aria-label="等待店铺授权">${spinner}<p>授权确认中…</p><button class="po-wait-cancel" data-action="onboarding-cancel">取消</button></section></div></div>`;
  }

  function authorization(state) {
    return `<main class="po-auth-site"><header class="po-auth-top"><span class="po-alibaba-wordmark">Alibaba<span>.com</span></span><span class="po-auth-language">简体中文 <span>⌄</span></span><span class="po-auth-demo">授权流程演示</span></header><section class="po-auth-paper"><div class="po-auth-form"><h1>登录并继续使用<br>Accio Work</h1><label>账号<div class="po-auth-readonly">公开演示账号</div></label><label>密码<div class="po-auth-readonly"><span>公开样例 · 无需输入</span><span class="po-password-eye" aria-hidden="true">◉</span></div></label><button class="po-auth-forgot" data-action="onboarding-auth-help">忘记密码？</button><button class="po-auth-continue" data-action="auth-complete">继续授权演示</button><button class="po-auth-qr" data-action="onboarding-auth-help">扫码登录</button><p class="po-auth-divider"><span>其他登录方式</span></p><div class="po-auth-methods" aria-hidden="true"><span>G</span><span>in</span><span>f</span><span>⌘</span></div><p class="po-auth-register">首次使用 Alibaba.com？ <button data-action="onboarding-auth-help">创建账号</button></p><p class="po-auth-note">你正在体验国际站店铺关联流程。确认后，返回 Accio Work 并继续所选任务。</p><div class="po-auth-scope"><strong>本次将关联的示例店铺</strong><span>${escape(state.shop || '示例服装店')}</span><small>店铺资料、商品信息、经营指标、历史询盘</small></div><button class="po-auth-cancel" data-action="auth-failed">取消授权并返回</button></div></section></main>`;
  }

  function linkStatus(screen, state) {
    const failed = screen === 'link-error' || screen === 'auth-error';
    const title = failed ? screen === 'auth-error' ? '店铺授权尚未完成' : '请检查店铺链接' : '正在确认你的店铺';
    return `<section class="po-card po-status-card" aria-labelledby="po-status-title">${close()}${failed ? '<span class="po-status-error">!</span>' : spinner}<h2 id="po-status-title">${title}</h2><p>${failed ? escape(state.authError || (screen === 'auth-error' ? '授权已取消，请重新确认店铺授权。' : '暂时无法识别这个网址，请填写完整的店铺首页链接。')) : '正在校验网址并读取公开的店铺信息…'}</p>${state.storeUrl ? `<div class="po-status-url">${escape(state.storeUrl)}</div>` : ''}<footer>${failed ? '<button class="po-pill po-black" data-action="onboarding-retry">重新尝试 →</button>' : '<button class="po-text" data-action="onboarding-cancel">取消</button>'}</footer></section>`;
  }

  function parsing(state) {
    const current = Math.min(3, Math.max(0, Number(state.parseProgress) || 0));
    const steps = ['识别店铺与主营类目', '整理商品与业务信息', '准备专属任务建议'];
    return `<section class="po-card po-parsing" aria-labelledby="po-parse-title">${close()}<div class="po-parsing-orbit"><img src="assets/alibaba.svg" alt="Alibaba.com">${spinner}</div><h2 id="po-parse-title">正在了解你的店铺</h2><p>${state.connectionType === 'website' ? '正在整理店铺公开信息和主营业务' : '生意助手正在准备适合你主营业务的任务'}</p><div class="po-store-parsing"><strong>${escape(state.shop || '示例服装店')}</strong><span>${escape(state.storeUrl || 'sample-shop.example')}</span></div><ol class="po-parse-steps">${steps.map((step, index) => `<li class="${index < current ? 'done' : index === current ? 'active' : ''}"><span>${index < current ? '✓' : index === current ? spinner : '○'}</span>${step}</li>`).join('')}</ol><button class="po-text" data-action="onboarding-skip">稍后继续</button></section>`;
  }

  function storeSuccess(state) {
    const website = state.connectionType === 'website';
    return `<section class="po-card po-store-success" aria-labelledby="po-success-title">${close()}<h2 id="po-success-title">${website ? '店铺公开信息已识别' : '国际站店铺已关联'}</h2><p>${website ? '公开信息已导入，可以继续体验推荐任务' : '生意助手已准备就绪，可以继续体验推荐任务'}</p><article class="po-store-summary"><img src="assets/alibaba.svg" alt="Alibaba.com"><div><strong>${escape(state.shop || '示例服装店')}</strong><span>${escape(state.storeUrl || 'sample-shop.example')}</span></div><b>${website ? '待授权' : '已关联'}</b></article><div class="po-parsed-fields"><div><span>主营类目</span><strong>汽车零部件及配件</strong></div><div><span>主要产品</span><strong>发动机配件、燃油系统零件</strong></div><div><span>目标市场</span><strong>美国、德国及欧洲市场</strong></div></div><button class="po-pill po-black" data-action="onboarding-confirm-store">继续体验任务 <span>→</span></button><small class="po-success-credit">500 积分已存入你的账户</small></section>`;
  }

  function taskPanel(state) {
    const selected = Array.isArray(state.selectedTasks) ? state.selectedTasks : tasks.map(task => task.id);
    const selectedCount = tasks.filter(task => selected.includes(task.id)).length;
    const bound = Boolean(state.bound);
    const cadence = {dashboard:'每天定时采集', opportunity:'每天定时开发', followup:'分析历史询盘会话'};
    return `<section class="po-card po-task-guide po-task-panel" aria-labelledby="po-task-guide-title">
      ${close('onboarding-skip')}
      ${onboardingDots(1)}
      <h2 id="po-task-guide-title">你已免费获得<em>500积分</em>！试试给国际站生意助手派活～</h2>
      <div class="po-guide-inset">
        <div class="po-guide-tasks">${tasks.map(task => `<article class="po-guide-task ${selected.includes(task.id) ? 'selected' : ''}">
          <label class="po-guide-task-control" for="po-task-${task.id}"><span class="po-sr-only">${task.name}</span></label>
          <input id="po-task-${task.id}" class="po-guide-check" type="checkbox" name="onboardingTask" value="${task.id}" data-onboarding-task="${task.id}" aria-label="${task.name}" ${selected.includes(task.id) ? 'checked' : ''}>
          <span class="po-guide-agent"><img src="assets/intl-avatar.png" alt="">国际站生意助手</span>
          <strong>${task.name}</strong>
          <span class="po-guide-description">${task.description}</span>
          <span class="po-task-cadence">${cadence[task.id]}</span>
          ${preview(task.id)}
        </article>`).join('')}</div>
      </div>
      <div class="po-panel-selection" role="status">已选择 ${selectedCount} 项任务${bound ? `<span class="po-panel-bound"><img src="assets/alibaba.svg" alt="">${escape(state.shop || '示例服装店')} · 已关联</span>` : ''}</div>
      <footer class="po-welcome-footer">
        <button class="po-text" data-action="onboarding-skip">暂不体验</button>
        <button class="po-pill po-black" data-action="${bound ? 'onboarding-start' : 'onboarding-bind'}" ${selectedCount ? '' : 'disabled'}>${bound ? '立即体验' : '绑定店铺'} <span>→</span></button>
      </footer>
    </section>`;
  }

  function render(screen, state = {}) {
    if (screen === 'welcome') return taskPanel(state);
    if (screen === 'consent') return consent();
    if (screen === 'waiting' || screen === 'wait') return waiting(state);
    if (['authorization','auth-site','external'].includes(screen)) return authorization(state);
    if (screen === 'link-checking' || screen === 'link-error') return platform(state, screen);
    if (screen === 'auth-error') return linkStatus(screen, state);
    if (screen === 'parsing' || screen === 'parse') return parsing(state);
    if (screen === 'store-success') return storeSuccess(state);
    if (screen === 'task-guide') return taskPanel(state);
    return platform(state);
  }

  window.PLGOnboarding = {render, tasks};
})();
