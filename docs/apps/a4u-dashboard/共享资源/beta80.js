'use strict';

globalThis.DashboardV8 = (() => {
  const enabled = ['8', '8.0', '80'].includes(new URLSearchParams(location.search).get('beta'));
  const drafts = new Map();
  const periods = new Map();
  const removeIcon = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 3v7m4-7v7"/></svg>';
  const dock = () => document.querySelector('.v8-dock');
  const intl = () => B60.isIntl();
  const draftKey = () => B60.currentScope().id + '/' + DashboardV7.tab();
  const dateLabel = period => period.start + ' 至 ' + period.end;
  const refName = ({ context }) => dateLabel(context.period) + ' · ' + (context.selectionLabel || context.title);
  const sendToFrame = message => DashboardV7.frame()?.contentWindow.postMessage(message, '*');
  let state = 'compact', listOpen = false, sentTimer, notice = '';
  const compactIdleMs = 3000;
  let idleTimer, lastAgent;
  let managerCategory = '快速开始';
  const managerPrompts = {
    快速开始: ['【店铺经营】每周经营问题总结', '【店铺经营】昨日成交下滑排查'],
    电商套图: ['根据我提供的商品参考图，生成电商套图制作方案。'],
    商品管理: ['盘点店铺商品，找出曝光高但成交偏低的商品。'],
    店铺分析: ['对比已绑定店铺近7天的经营表现。'],
    市场洞察: ['分析主营类目的市场需求和竞品变化。'],
    接待分析: ['检查近7天的买家接待与回复表现。'],
    评价监控: ['汇总近7天的新评价，提炼需要跟进的问题。'],
  };

  function control(label, face, content) {
    return `<details class="v8-control"><summary aria-label="${esc(label)}" title="${esc(label)}">${face}${I('down','v8-chevron')}</summary>
      <div class="v8-control-popup"><small>${esc(label)}</small>${content}</div></details>`;
  }

  function composerTools(send, board = false) {
    const add = board ? 'data-v8-add-reference' : 'data-action="add-reference"';
    return `<div class="v8-composer-tools" role="group" aria-label="输入工具">
      <div class="v8-add-group"><button type="button" class="v8-add" ${add} aria-label="添加引用" title="添加引用">${I('plus')}</button>
        <img class="v8-plugin-art" src="共享资源/v8-composer-plugins.png" alt="已启用的插件"></div>
      ${control('权限模式',I('shield')+'<span class="v8-tool-label">完全访问</span>','<span>完全访问</span>'+I('check'))}
      <span class="v8-tool-space"></span>
      ${control('模型选择',I('box')+'<span class="v8-tool-label">自动</span>','<span>自动</span>'+I('check'))}
      <button type="button" class="v8-voice" data-v8-voice aria-label="语音输入" title="语音输入">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3"/></svg>
      </button>${send}
    </div>`;
  }

  function composerStatus(boardScope) {
    const threadScope = S.view==='conversation' && S.betaThreads.find(task=>task.id===S.activeBetaThreadId)?.v7?.boardScope;
    const scope = boardScope || (threadScope && B60.scopeEntry(threadScope));
    const domestic = scope ? scope.badge==='1688' : S.selectedExpert==='domestic';
    const name = scope?.name || (domestic?'1688店铺':B60Data.stores.find(store=>store.id===S.store)?.name) || '我的店铺';
    const logo = domestic?'共享资源/ali1688.svg':ASSETS.LOGO_SRC;
    const shop = S.bound ? control('已关联店铺',`<span class="v8-linked-label">已关联：</span><img src="${logo}" alt=""><span class="v8-shop-name">${esc(name)}</span>`,
      `<span>${esc(name)}</span>${I('check')}<button type="button" data-aw-account>账号设置</button>`) : `<button type="button" data-action="binding">关联店铺 ${I('down')}</button>`;
    return `<div class="v8-composer-status">
      ${control('工作目录',I('folder')+'默认','<span>默认</span>'+I('check'))}
      <span class="v8-tool-space"></span>${shop}
      <span class="v8-context-meter" title="演示上下文用量 7%"><i aria-hidden="true"></i>7% 上下文</span>
    </div>`;
  }


  function home() {
    const manager = S.selectedExpert === 'manager';
    const title = manager ? '看数据、做分析、铺商品，多平台经营更轻松' : '老板，今天从哪里开始做起？';
    const categories = manager ? Object.keys(managerPrompts) : Object.keys(QUERY_GROUPS);
    const current = manager ? managerCategory : S.cat;
    const composer = compose('home').replace(/placeholder="[^"]*"/, `placeholder="${manager?'我可以帮你分析店铺经营、监控竞品，或根据参考图制作商品套图。':'给国际站生意助手派活，输入「/」唤起快捷选项，输入「@」引用文件'}"`);
    const entry = manager ? managerSummary() : `<div class="v8-shortcuts"><button data-v8-home-board="intl">${I('shop')}<strong>店铺全景</strong>${I('chevron')}</button><button data-v8-reception>${I('agent')}<strong>智能接待</strong>${I('chevron')}</button></div>`;
    return `${topbar()}<div class="home b31-home v8-home">${B31.deck(title)}
      <div class="composer-wrap">${composer}${composerStatus()}</div>
      ${entry}<div class="home-tabs" role="tablist" aria-label="任务分类">${categories.map(category=>`<button role="tab" aria-selected="${category===current}" class="${category===current?'active':''}" ${manager?'data-v8-manager-category':'data-cat'}="${esc(category)}">${esc(category)}</button>`).join('')}</div>
      <div id="home-content">${manager?managerPrompts[current].map(query=>`<button class="query-row" data-b31-prompt="${esc(query)}"><span class="query-text">${esc(query)}</span><span class="query-badge">电商运营工具箱</span>${I('arrow')}</button>`).join(''):queryList()}</div>
      <div class="home-foot">内容由 AI 生成，请始终核实回复内容的准确性。</div></div>`;
  }

  function managerSummary() {
    // The summary uses the default seven-day window of the offline all-store fixture.
    const fixture = { count:3, buyers:'120', visitors:'1,240', updated:'12/01 09:00' };
    const shops = [
      ['样例服装店 A','USD 100','1.00%',ASSETS.LOGO_SRC],
      ['样例配件店 B','¥240','2.00%','共享资源/ali1688.svg'],
      ['样例服装店 C','USD 50','0.50%',ASSETS.LOGO_SRC],
    ];
    return `<section class="v8-manager-summary" aria-label="店铺数据看板">
      <header><strong>店铺数据看板</strong><small>${S.bound?`当前绑定店铺数 ${fixture.count} · 最近更新 ${fixture.updated}`:'绑定店铺后查看经营数据'}</small><button data-v8-home-board="manager">查看数据详情 ${I('chevron')}</button></header>
      ${S.bound?`<div class="v8-manager-stats"><div><span>支付买家数</span><b>${fixture.buyers}</b><small>较上周 —</small></div><div><span>访客数</span><b>${fixture.visitors}</b><small>较上周 —</small></div><div class="v8-manager-shops">${shops.map(([name,amount,conversion,icon])=>`<div><span><img src="${icon}" alt="">${name}</span><small>成交金额 ${amount}</small><small>成交转化率 ${conversion}</small></div>`).join('')}</div></div>`:''}
    </section>`;
  }

  function getDraft() {
    const key = draftKey();
    if (!drafts.has(key)) drafts.set(key,{ refs:[], query:'', edited:false });
    return drafts.get(key);
  }

  function showDock(root) {
    clearTimeout(idleTimer);
    root.inert = false;
    root.removeAttribute('data-idle');
    if (state==='open') return;
    idleTimer = setTimeout(()=>{
      if (!root.isConnected || state==='open') return;
      if (root.contains(document.activeElement)) DashboardV7.frame()?.focus({preventScroll:true});
      root.inert = true;
      root.setAttribute('data-idle','');
    },compactIdleMs);
  }

  function renderDock({ focusInput = false, focusTo } = {}) {
    const root = dock();
    if (!root) return;
    const draft = getDraft();
    const { refs, query, edited } = draft;
    const agentName = intl() ? '国际站生意助手' : '电商管家';
    const first = refs[0]?.context;
    const preview = (edited || refs.some(ref=>ref.question)) && query.trim() ? query.trim().replace(/\s+/g,' ') :
      first ? (first.selectionLabel || first.title) + ' · ' + dateLabel(first.period) : query.trim();
    const summary = notice || preview || '输入问题…';
    const skills = [...new Set(refs.map(ref=>intl()?ref.route.skillName:'经营看板运行'))];
    const enabledSend = query.trim() || refs.length;
    const send = `<button type="${state==='open'?'submit':'button'}" class="v8-send" ${state==='open'?'':'data-v8-quick-send'} aria-label="发送下钻问题" ${enabledSend?'':'disabled'}>${I('up')}</button>`;
    const changedShape = (state==='open') !== (root.dataset.state==='open');
    root.dataset.state = state;
    showDock(root);
    root.innerHTML = state !== 'open'
      ? `<div class="v8-compact${changedShape?' v8-appear':''}"><button type="button" class="v8-resume" data-v8-expand aria-expanded="false" aria-label="${esc(summary)} · ${agentName}" title="${agentName} · ${esc(summary)}">
          <span aria-hidden="true" class="v8-miniature">${B31.avatar(intl()?'intl':'manager',34)}</span>
          <span class="v8-summary ${!preview&&!notice?'is-placeholder':''}">${esc(summary)}</span>
          ${refs.length>1?`<small class="v8-compact-count">${refs.length} 处引用</small>`:''}</button>${send}</div>`
      : `<div class="v8-dock-open${changedShape?' v8-appear':''}"><form class="v8-form" data-v8-form aria-label="看板下钻提问">
          ${refs.length?`<div class="v8-ref-row"><div class="v8-ref-anchor">
          <button type="button" class="v8-ref-count" data-v8-refs aria-expanded="${listOpen}" aria-controls="v8-reference-list">${I('list')}${refs.length} 处看板引用 ${I('down')}</button>
          ${listOpen?`<section class="v8-ref-list" id="v8-reference-list" aria-label="看板引用"><h2>看板引用</h2><ol>${refs.map((ref,index)=>`<li><button type="button" class="v8-ref-locate" data-v8-locate="${index}" aria-label="定位 ${esc(refName(ref))}"><span class="v8-ref-number">${index+1}</span><span class="v8-ref-preview">${I('chart')}</span><span class="v8-ref-text"><strong>${esc(refName(ref))}</strong><small>${esc(ref.context.scopeLabel)} · ${esc(ref.context.title)}</small></span></button><button type="button" class="v8-ref-delete" data-v8-remove="${index}" aria-label="移除 ${esc(refName(ref))}">${removeIcon}</button></li>`).join('')}</ol></section>`:''}</div><span class="v8-reference-skill">${esc(skills.join(' · '))} · <span>${agentName}</span></span></div>`:''}
          <textarea data-v8-query maxlength="4000" aria-label="看板问题" placeholder="输入问题…（@ 引用文件）">${esc(query)}</textarea>
          ${composerTools(send,true)}
        </form>${composerStatus(B60.currentScope())}</div>`;
    if (focusInput) {
      const field = root.querySelector('[data-v8-query]');
      field.focus({preventScroll:true});
      if (draft.caret) field.setSelectionRange(...draft.caret);
      field.scrollTop = draft.textScroll || 0;
    }
    else if (focusTo) root.querySelector(focusTo)?.focus({preventScroll:true});
  }

  function drawReferences() {
    sendToFrame({type:'b80:marks', refs:getDraft().refs.map((ref,index)=>({key:ref.key,no:index+1}))});
  }

  function surface() {
    clearTimeout(sentTimer);
    notice = '';
    state = 'compact';
    listOpen = false;
    lastAgent = intl();
    queueMicrotask(renderDock);
    return '<section class="v8-dock" aria-label="看板提问" data-state="compact"></section><div class="v8-announcement" role="status"></div>';
  }

  function leave() {
    drafts.clear();
    periods.clear();
    clearTimeout(sentTimer);
    clearTimeout(idleTimer);
    notice = '';
    lastAgent = undefined;
  }

  function context() {
    if (!dock()) return;
    clearTimeout(sentTimer);
    const nextAgent = intl();
    if (lastAgent!==undefined && lastAgent!==nextAgent) document.querySelector('.v8-announcement').textContent = '执行助手已切换至' + (nextAgent?'国际站生意助手':'电商管家');
    lastAgent = nextAgent;
    state = 'stowed';
    listOpen = false;
    notice = '';
    renderDock();
    drawReferences();
  }

  function autoQuery(draft) {
    if (draft.edited) return;
    const { refs } = draft;
    if (!refs.length) {
      draft.query = '';
      return;
    }
    const {route,context} = refs[0];
    if (refs.length===1 && refs[0].question) {
      draft.query = refs[0].question;
      return;
    }
    draft.query = refs.length === 1
      ? (intl()?DashboardV7Routes.queryFor(route,context):`请分析「${context.scopeLabel}」${refName(refs[0])}的经营表现。\n${route.instruction}`)
      : `请结合这 ${refs.length} 处看板引用，说明数据变化、主要影响因素，并给出优先核查的方向。\n${refs.map((ref,i)=>`${i+1}. ${refName(ref)} · ${ref.context.scopeLabel}${ref.question?' · '+ref.question:''}`).join('\n')}\n请注明统计范围及不可比的指标。`;
  }

  function pick(ref, question) {
    if (!dock() || !ref.key) return;
    const draft = getDraft();
    const index = draft.refs.findIndex(item=>item.key===ref.key);
    if (question) {
      ref.question = String(question).slice(0,180);
      if (index<0) draft.refs.push(ref);
      else draft.refs[index].question = ref.question;
      if (draft.edited && !draft.query.split('\n').includes(ref.question)) draft.query = [draft.query.trimEnd(),ref.question].filter(Boolean).join('\n');
    } else if (index < 0) draft.refs.push(ref);
    else draft.refs.splice(index,1);
    listOpen = false;
    autoQuery(draft);
    state = 'open';
    notice = '';
    renderDock();
    drawReferences();
  }

  function fold(focus = false) {
    const field = dock()?.querySelector('[data-v8-query]');
    if (field) {
      const draft = getDraft();
      draft.caret = [field.selectionStart,field.selectionEnd];
      draft.textScroll = field.scrollTop;
    }
    state = 'stowed';
    listOpen = false;
    renderDock({focusTo:focus?'[data-v8-expand]':null});
  }

  function browse() {
    if (state==='open') {
      fold();
      return;
    }
    const root = dock();
    state = 'stowed';
    root.dataset.state = state;
    showDock(root);
  }

  function receive(message) {
    if (!dock()) return;
    if (message.type==='b80:ready') drawReferences();
    if (message.type==='b80:period') periods.set(draftKey(),message.period);
    if (message.type==='b80:exit' && state==='open') fold(true);
    if (message.type==='b80:scroll') browse();
    if (message.type==='b80:locate-missing') toast('这条引用来自之前的筛选条件。恢复当时的范围后即可定位。');
  }

  function submit() {
    const draft = getDraft();
    if (!draft.query.trim() && draft.refs.length) {
      draft.edited = false;
      autoQuery(draft);
    }
    if (!draft.query.trim()) return;
    const first = draft.refs[0];
    const currentScope = B60.currentScope();
    const route = intl() ? first?.route || DashboardV7Routes.routeFor('board') : {skillId:'dashboard-runtime',skillName:'经营看板运行'};
    const context = first?.context || { title:'看板提问', module:'board', scopeId:currentScope.id, scopeLabel:currentScope.name, period:periods.get(draftKey()) || B60.period() };
    const references = draft.refs.map(ref=>({
      id:ref.key, title:refName(ref), scopeLabel:ref.context.scopeLabel, period:dateLabel(ref.context.period),
      skill: intl() ? ref.route.skillName : route.skillName, skillId: intl() ? ref.route.skillId : route.skillId, data:ref.context.data,
    }));
    DashboardV7.submitTask({query:draft.query.trim(),route,context,references,agentId:intl()?'intl':'manager'});
    drafts.delete(draftKey());
    notice = '已发送至' + (intl() ? '国际站生意助手' : '电商管家');
    state = 'stowed';
    listOpen = false;
    renderDock({focusTo:'[data-v8-expand]'});
    drawReferences();
    document.querySelector('.v8-announcement').textContent = notice;
    clearTimeout(sentTimer);
    sentTimer = setTimeout(()=>{
      notice = '';
      const trigger = dock()?.querySelector('[data-v8-expand]');
      if (trigger && !getDraft().refs.length && !getDraft().query) {
        trigger.title = '输入问题…';
        trigger.setAttribute('aria-label','输入问题… · '+(intl()?'国际站生意助手':'电商管家'));
        const summary = trigger.querySelector('.v8-summary');
        summary.textContent = trigger.title;
        summary.classList.add('is-placeholder');
      }
    },2000);
  }

  if (enabled) {
    document.addEventListener('click',event=>{
      const current = event.target.closest('.v8-control');
      document.querySelectorAll('.v8-control[open]').forEach(control=>{
        if (control!==current) control.open = false;
      });
      const target = event.target.closest('button');
      if (target?.hasAttribute('data-v8-voice')) {
        toast('语音输入在 Accio Work 客户端中使用');
        return;
      }
      if (target?.hasAttribute('data-v8-add-reference')) {
        const references = dock()?.querySelector('[data-v8-refs]');
        if (references) {
          listOpen = true;
          renderDock({focusTo:'[data-v8-refs]'});
        } else toast('点击看板中的指标、模块或明细行即可引用。');
        return;
      }
      if (target?.hasAttribute('data-v8-reception')) {
        S.cat = '客户接待';
        render();
        document.querySelector('.v8-home .home-tabs')?.scrollIntoView({block:'nearest'});
        return;
      }
      if (target?.dataset.v8ManagerCategory) {
        managerCategory = target.dataset.v8ManagerCategory;
        render();
        document.querySelector(`[data-v8-manager-category="${CSS.escape(managerCategory)}"]`)?.focus({preventScroll:true});
        return;
      }
      if (target?.dataset.v8HomeBoard) {
        if (target.dataset.v8HomeBoard==='intl') DashboardV7.openIntl();
        else DashboardV7.openManager();
        return;
      }
      if (target?.hasAttribute('data-v8-board-back')) {
        const url = new URL(location.href);
        url.searchParams.delete('entry');
        history.replaceState(history.state,'',url);
        AW.boards.close(false);
        document.querySelector('[data-v8-home-board]')?.focus({preventScroll:true});
        return;
      }
      if (!dock()?.contains(target)) return;
      const draft = getDraft();
      if (target.hasAttribute('data-v8-expand')) {
        state = 'open';
        notice = '';
        renderDock({focusInput:true});
      }
      if (target.hasAttribute('data-v8-quick-send')) submit();
      if (target.hasAttribute('data-v8-refs')) {
        listOpen = !listOpen;
        renderDock({focusTo:'[data-v8-refs]'});
      }
      if (target.hasAttribute('data-v8-locate')) {
        sendToFrame({type:'b80:focus-ref',key:draft.refs[Number(target.dataset.v8Locate)]?.key});
        listOpen = false;
        renderDock({focusTo:'[data-v8-refs]'});
      }
      if (target.hasAttribute('data-v8-remove')) {
        const index = Number(target.dataset.v8Remove);
        draft.refs.splice(index,1);
        listOpen = draft.refs.length>0;
        autoQuery(draft);
        renderDock({focusTo:listOpen?`[data-v8-remove="${Math.min(index,draft.refs.length-1)}"]`:'[data-v8-query]'});
        drawReferences();
      }
    });
    document.addEventListener('wheel',event=>{
      const root = dock();
      if (!root || event.ctrlKey || Math.abs(event.deltaY)<=Math.abs(event.deltaX)) return;
      if (root.contains(event.target)) {
        const list = event.target.closest('.v8-ref-list ol');
        if (list && list.scrollHeight>list.clientHeight) return;
        event.preventDefault();
        const unit = event.deltaMode===1 ? 16 : event.deltaMode===2 ? root.parentElement.clientHeight : 1;
        sendToFrame({type:'b80:wheel',delta:event.deltaY*unit});
      } else if (!event.target.closest('.v7-native-workspace')) return;
      browse();
    },{passive:false});
    document.addEventListener('input',event=>{
      if (!event.target.matches('[data-v8-query]')) return;
      Object.assign(getDraft(),{query:event.target.value,edited:true});
      dock().querySelector('[type="submit"]').disabled = !event.target.value.trim() && !getDraft().refs.length;
    });
    document.addEventListener('submit',event=>{
      if (!event.target.matches('[data-v8-form]')) return;
      event.preventDefault();
      submit();
    });
    document.addEventListener('keydown',event=>{
      const menu = event.target.closest('.v8-control[open]');
      if (event.key==='Escape' && menu) {
        menu.open = false;
        menu.querySelector('summary').focus({preventScroll:true});
        return;
      }
      if (!dock()?.contains(event.target) || state!=='open') return;
      if (event.key==='Escape') {
        if (listOpen) {
          listOpen = false;
          renderDock({focusTo:'[data-v8-refs]'});
        } else fold(true);
      }
      if (event.key==='Enter' && !event.shiftKey && !event.isComposing && event.target.matches('[data-v8-query]')) {
        event.preventDefault();
        submit();
      }
    });
  }

  return {enabled, home, composerTools, composerStatus, surface, pick, context, leave, receive};
})();
