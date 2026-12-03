/* Three-task recommendations and the complete task library. */
(() => {
  'use strict';

  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  }[character]));
  const avatars = {
    intl:'intl-avatar.png', design:'designer-avatar.png',
    opportunity:'development-avatar.png', negotiation:'negotiation-avatar.png'
  };
  const paths = {
    refresh:'M20 8a8 8 0 1 0 0 8M20 3v5h-5',
    arrow:'M5 12h14m-6-6 6 6-6 6',
    back:'M19 12H5m6-6-6 6 6 6',
    close:'m6 6 12 12M6 18 18 6',
    gift:'M3 8h18v5H3zM5 13v8h14v-8M12 8v13M12 8C2 8 6-2 12 8c6-10 10 0 0 0',
    check:'m5 12 4 4L19 6'
  };
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.arrow}"/></svg>`;
  const previews = {
    'social-plan':{title:'一周内容，提前安排',rows:[['周一','产品卖点与使用场景'],['周三','采购常见问题解答'],['周五','工厂实力与合作邀请']]},
    'buyer-development':{title:'把潜在买家变成开发清单',rows:[['需求','识别采购产品与规模'],['匹配','判断本店供货切入点'],['建联','准备有针对性的首封信']]},
    'customer-research':{title:'联系前，先了解买家',rows:[['公司','主营业务与公开资料'],['匹配','采购方向与供货能力'],['核实','联系前的待确认信息']]},
    'ad-spend-monitor':{title:'推广花费，看得清楚',rows:[['消耗','对齐账户与统计周期'],['变化','关注花费突增与低效项'],['建议','整理待核实的调整动作']]},
    'industry-sourcing':{title:'找到适合本店的征品机会',rows:[['方向','匹配行业征品与主营商品'],['准入','核对供货与资质要求'],['报名','准备商品与报名资料']]},
    'market-panorama':{title:'先看市场，再定方向',rows:[['需求','市场规模与采购趋势'],['客群','目标国家与买家类型'],['机会','本店可以切入的方向']]},
    'reception-weekly':{title:'这一周的接待，有据可看',rows:[['接待','汇总询盘与回复情况'],['复盘','整理沟通断点与问题'],['跟进','列出下周优先动作']]},
    'store-decoration':{title:'把店铺的优势讲明白',rows:[['首屏','主营产品与供货说明'],['分组','主推商品与采购场景'],['展示','工厂实力与询盘入口']]},
    'blue-ocean':{title:'找机会，也看进入门槛',rows:[['需求','寻找尚未充分满足的需求'],['竞争','核实供给与竞争信号'],['验证','制定小批量试水步骤']]},
    'competitor-analysis':{title:'看看同行，找到提升空间',rows:[['商品','主推产品与卖点表达'],['店铺','展示结构与供货信息'],['差距','本店可验证的改进点']]},
    opportunity:{title:'找到值得继续开发的需求',rows:[['美国','发动机配件批量采购'],['德国','售后维修供应商招募'],['加拿大','车队常用配件补货']]},
    followup:{title:'值得优先跟进的客户',rows:[['A','已报价，待确认适配信息'],['M','样品满意，待明确采购量'],['S','补充交期，推进下一轮']]},
    title:{title:'商品优化托管建议',rows:[['标题','明确品类与适配场景'],['属性','补齐型号和关键参数'],['商详','让买家更快理解卖点']]},
    publish:{title:'发来素材，AI帮你上新',rows:[['素材','链接、图片或 Excel'],['信息','对话补齐价格和 MOQ'],['结果','查看可检查的商品草稿']]},
    strategy:{title:'沉淀本店的经营资料',rows:[['画像','主营产品与供货能力'],['策略','选品、获客与接待方向'],['诊断','店铺机会与行动建议']]}
  };

  function expert(task) {
    return `<span class="v3-pool-expert"><img src="assets/${avatars[task.expert] || avatars.intl}" alt=""><span>${escape(task.expertName)}</span></span>`;
  }

  function preview(task) {
    if (task.id === 'product-image') {
      return `<div class="v3-pool-preview v3-pool-image-preview" aria-label="商品图优化示意"><strong>一张商品图，讲清更多卖点</strong><div><figure><img src="assets/poster-tee-white.jpg" alt="商品原图示意"><figcaption>商品原图</figcaption></figure><span aria-hidden="true">${icon('arrow')}</span><figure><span class="v3-pool-design-caption">突出商品，讲清卖点</span><img src="assets/poster-tee-white.jpg" alt="优化后的商品展示示意"><figcaption>优化方向预览</figcaption></figure></div></div>`;
    }
    if (task.id === 'dashboard') {
      const {summary,visitors} = PLGV3Model.dashboardDemo();
      const peak = Math.max(...visitors);
      return `<div class="v3-pool-preview"><strong>店铺经营概览</strong><div class="v3-pool-metrics">${summary.slice(1).map(metric=>`<span>${metric.label}<b>${metric.value}</b></span>`).join('')}</div><div class="v3-pool-bars" aria-hidden="true">${visitors.map(count=>`<i style="height:${count / peak * 100}%"></i>`).join('')}</div></div>`;
    }
    const content = previews[task.id] || {title:'可继续使用的任务成果',rows:[['分析','结合本店情况梳理'],['建议','找到可执行的下一步'],['成果','保存到对应会话']]};
    return `<div class="v3-pool-preview"><strong>${content.title}</strong><div class="v3-pool-preview-rows">${content.rows.map(([label,description])=>`<div><i>${label}</i><span>${description}</span></div>`).join('')}</div></div>`;
  }

  function recommendationCard(task, round, locked) {
    const selected = round.selectedTaskId === task.id;
    return `<label class="v3-pool-card ${selected?'is-selected':''} ${locked?'is-locked':''}" for="v3-pool-choice-${task.id}">
      <div class="v3-pool-card-top">${expert(task)}<input id="v3-pool-choice-${task.id}" type="radio" name="pool-task" value="${task.id}" data-v3-pool-task="${task.id}" data-round="${escape(round.id)}" aria-label="${escape(task.title)}" ${selected?'checked':''} ${locked?'disabled':''}></div>
      <h2>${escape(task.title)}</h2><p>${escape(task.description)}</p>
      ${preview(task)}
      ${PLGV3Model.version!==4?`<span class="v3-pool-card-reward">${icon('gift')}完成即送 20 积分</span>`:''}
    </label>`;
  }

  function library(state, round) {
    const tasks = PLGV3Model.poolTaskIds.map(id=>PLGV3Model.getTask(id)).filter(Boolean);
    const locked = round.status !== 'choosing';
    return `<section class="v3-pool-surface v3-pool-library" aria-label="完整任务池">
      <header class="v3-pool-header"><div><span class="v3-pool-eyebrow">任务池推荐模式</span><h1>想做哪件事，来这里选</h1><p>共 ${tasks.length} 项能力，选中后回到推荐卡片继续体验。</p></div><button class="v3-pool-text-button" data-action="v3-pool-library-close">${icon('back')}返回推荐</button></header>
      <div class="v3-pool-library-grid">${tasks.map(task=>`<button class="v3-pool-library-task ${task.id===round.selectedTaskId?'is-selected':''}" data-action="v3-pool-use" data-task="${task.id}" data-round="${escape(round.id)}" aria-label="选择${escape(task.title)}" ${locked?'disabled':''}>${expert(task)}<h2>${escape(task.title)}</h2><p>${escape(task.description)}</p><span>选择这项任务 ${icon('arrow')}</span></button>`).join('')}</div>
    </section>`;
  }

  function progress(round, run, task) {
    if (round.status === 'waiting') {
      return `<div class="v3-pool-progress" role="status"><span class="v3-waiting-dot" aria-hidden="true"></span><div><strong>等待你的回复</strong><p>补充${escape(task?.title || '所选任务')}所需资料后，生意助手会继续处理。</p></div><button class="v3-pool-text-button" data-action="v3-open-run" data-run="${escape(run?.id || round.runId)}">查看会话 ${icon('arrow')}</button></div>`;
    }
    if (round.status === 'running') {
      return `<div class="v3-pool-progress" role="status"><span class="v3-thread-spinner" aria-hidden="true"></span><div><strong>正在执行${escape(task?.title || '所选任务')}</strong>${PLGV3Model.version!==4?'<p>完成后，20 积分会自动送达。</p>':''}</div><button class="v3-pool-text-button" data-action="v3-open-run" data-run="${escape(run?.id || round.runId)}">查看会话 ${icon('arrow')}</button></div>`;
    }
    if (round.status === 'complete') {
      return `<div class="v3-pool-progress is-complete" role="status"><span class="v3-pool-complete-icon">${icon('check')}</span><div><strong>这件事已帮你办好${run?.rewardGranted?'，20 积分已到账':''}</strong><p>成果已保存在${escape(task?.expertName || '生意助手')}的会话中。</p></div><button class="v3-pool-text-button" data-action="v3-open-run" data-run="${escape(run?.id || round.runId)}">查看成果 ${icon('arrow')}</button></div>`;
    }
    if (round.status === 'cancelled') {
      return `<div class="v3-pool-progress"><div><strong>本次任务已暂停</strong><p>可以重新选择一项，让 AI 继续帮你做生意。</p></div></div>`;
    }
    return '';
  }

  function render(state) {
    const round = PLGV3Model.getPoolRound(state.growth);
    if (!round) return `<div class="v3-pool-page"><section class="v3-pool-surface"><header class="v3-pool-header"><div><span class="v3-pool-eyebrow">任务池推荐模式</span><h1>让 AI 帮你做一件生意上的事</h1><p>${PLGV3Model.version!==4?'选一项任务，完成即送 20 积分。':'选一项任务开始体验。'}</p></div></header><button class="v3-pool-primary" data-action="v3-pool-open">获取任务推荐 ${icon('arrow')}</button></section></div>`;
    if (state.poolLibraryOpen) return `<div class="v3-pool-page">${library(state,round)}</div>`;
    const tasks = round.offeredIds.map(id=>PLGV3Model.getTask(id)).filter(Boolean);
    const selected = PLGV3Model.getTask(round.selectedTaskId);
    const run = state.growth.runs.find(item=>item.id===round.runId);
    const locked = round.status !== 'choosing';
    const choose = round.status === 'choosing';
    return `<div class="v3-pool-page"><section class="v3-pool-surface" aria-label="三选一任务推荐">
      <header class="v3-pool-header"><div><span class="v3-pool-eyebrow">任务池推荐模式</span><h1>今天，想让 AI 帮你做哪件事？</h1><p>${PLGV3Model.version!==4?'选一项交给生意助手，完成即送 <strong>20 积分</strong>。':'选一项交给生意助手。'}</p></div><button class="v3-pool-close" data-action="home" aria-label="返回首页">${icon('close')}</button></header>
      <fieldset class="v3-pool-recommendations"><legend class="v3-pool-sr-only">从以下三项任务中选择一项</legend>${tasks.map(task=>recommendationCard(task,round,locked)).join('')}</fieldset>
      ${progress(round,run,selected)}
      <footer class="v3-pool-footer"><div class="v3-pool-footer-copy"><span>${choose ? selected?`已选择「${escape(selected.title)}」`:'每次选一项，AI 帮你开始做':'想继续试试其他能力？'}</span>${state.bound?`<small><img src="assets/alibaba.svg" alt="">${escape(state.shop)} · 已关联</small>`:'<small>绑定店铺后，结合本店情况开展任务</small>'}</div><div class="v3-pool-actions">
        ${choose?`<button class="v3-pool-text-button" data-action="v3-pool-refresh" data-round="${escape(round.id)}">${icon('refresh')}换一批</button><button class="v3-pool-text-button" data-action="v3-pool-library">浏览任务池</button><button class="v3-pool-primary" data-action="v3-pool-start" data-round="${escape(round.id)}" data-task="${escape(round.selectedTaskId || '')}" ${selected?'':'disabled'}>${state.bound?(PLGV3Model.version!==4?'执行任务，领20积分':'执行任务'):'绑定店铺并体验'} ${icon('arrow')}</button>`:['running','waiting'].includes(round.status)?'':`<button class="v3-pool-primary" data-action="v3-pool-next" data-round="${escape(round.id)}">再选一个任务 ${icon('arrow')}</button>`}
      </div></footer>
    </section></div>`;
  }

  window.PLGV3Pool = { render };
})();
