(function () {
  'use strict';

  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));
  const paths = {
    search: 'm21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
    settings: 'M3 6h8M15 6h6M3 12h3M10 12h11M3 18h11M18 18h3M11 3v6M6 9v6M14 15v6',
    shield: 'M12 2 3 6v6c0 6 9 10 9 10s9-4 9-10V6zM8 12l3 3 5-6',
    down: 'm5 9 7 7 7-7',
    arrow: 'M4 12h16m-6-6 6 6-6 6',
    clock: 'M12 7v6l3 2M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0'
  };
  const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  const number = value => new Intl.NumberFormat('en-US', {maximumFractionDigits: 0}).format(value);
  const money = value => `$ ${new Intl.NumberFormat('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(value)}`;

  function collection(state) {
    const config = state.configs.dashboard;
    const complete = Boolean(state.completed.dashboard);
    const running = state.runs?.dashboard?.status === 'running';
    const active = Boolean(state.schedules.dashboard);
    const selected = state.collectionSelected !== false;
    const enabled = state.collectionEnabled !== false;
    const scheduleAvailable = state.collectionScheduleAvailable !== false;
    const sample = state.useSample && !state.bound;
    const storeName = sample ? '国际站示例店铺' : state.shop;
    const scheduleLabel = enabled ? active ? '开启' : '待保存' : active ? '暂停（待保存）' : '暂停';
    const label = running ? '首次采集中' : complete ? '采集已完成' : '尚未设定采集任务';
    return `<section class="plg-native plg-native-collection b31-window b40-workspace b60-collection-page" aria-labelledby="collection-title">
      <div class="b40-page-scroll"><form id="task-config" class="b60-collection-inner">
        <input type="hidden" name="period" value="${escape(config.period)}">
        <input type="hidden" name="time" value="${escape(config.time)}">
        <input type="hidden" name="collectionMode" value="1">
        <button type="button" class="b60-manager-back" data-action="home">← 返回</button>
        <header class="b60-manager-heading"><div><h1 id="collection-title">${sample ? '示例店铺管理' : '店铺管理'}</h1><p>${sample ? '使用示例数据，体验店铺采集设置与经营看板。' : '统一管理店铺与账号，查看登录状态和采集任务。'}</p></div><span class="native-sample">示例数据</span></header>
        <section class="b60-schedule-banner ${running ? 'is-running' : complete ? 'is-complete' : ''}" aria-live="polite">
          <div><h2>${scheduleAvailable ? '店铺数据定时采集' : '店铺数据采集'} <span>${running ? '◌' : complete ? '✓' : '◷'} ${label}</span></h2>
            <p>${sample ? '使用示例店铺数据演示采集过程，完成后可查看示例经营看板。' : running ? '正在采集所选店铺的经营数据，完成后即可查看看板。' : complete ? '已完成 1 家国际站店铺的采集，可查看经营数据。' : '选择需要采集的国际站店铺，保存设置后开始首次采集。'}</p>
            <small>${scheduleAvailable ? `${escape(config.frequency || '每天')} ${escape(config.time)}（北京时间）起 · ` : ''}采集${escape(config.period)}数据</small>
          </div>
          ${scheduleAvailable ? `<button class="btn" type="button" data-action="collection-schedule" ${running ? 'disabled' : ''}>调整采集任务</button>` : ''}
        </section>
        <nav class="b60-collection-platforms" aria-label="平台筛选"><button type="button" aria-pressed="true">国际站 <span>1</span></button></nav>
        <label class="b60-collection-search">${icon('search')}<input id="collection-search" type="search" placeholder="搜索店铺、账号或平台" aria-label="搜索店铺"></label>
        <div class="b60-store-table" role="region" aria-label="店铺采集设置" tabindex="0">
          <table><thead><tr><th></th><th>店铺名</th>${scheduleAvailable ? '<th>定时采集</th>' : ''}<th>登录状态</th><th>采集状态</th></tr></thead>
            <tbody><tr data-collection-store="whale"><td><input id="collection-store-choice" name="store" type="checkbox" value="whale" ${selected ? 'checked' : ''} required aria-label="选择${escape(storeName)}" ${running ? 'disabled' : ''}></td>
              <td><strong>${escape(storeName)}</strong><small>${sample ? '国际站 · 示例店铺' : '国际站 · 商家账号'}</small></td>
              ${scheduleAvailable ? `<td><label class="b60-store-schedule"><input id="collection-schedule-toggle" name="autoSchedule" type="checkbox" role="switch" value="1" ${enabled ? 'checked' : ''} ${running ? 'disabled' : ''} aria-label="${escape(storeName)}定时采集"><span data-collection-schedule-label>${scheduleLabel} · ${escape(config.time)}</span></label><small>采集${escape(config.period)}数据</small></td>` : ''}
              <td>${sample ? '使用示例数据' : '<span class="b60-login-dot"></span>已连接'}</td>
              <td><span class="b60-store-state ${running ? 'is-running' : complete ? 'is-complete' : ''}">${running ? '采集中' : complete ? '✓ 已完成' : '未设定'}</span></td>
            </tr></tbody>
          </table>
        </div>
        <p class="native-search-empty" hidden>没有匹配的店铺</p>
        <div class="b60-manager-footer"><span role="status">${running ? '首次采集中，请稍候…' : complete ? '店铺设置已保存，可查看看板或重新采集。' : `已选择 ${selected ? 1 : 0} 家店铺`}</span><div>
          ${complete && !running ? '<button class="btn" type="button" data-action="open-dashboard">查看看板</button>' : ''}
          <button class="btn primary" type="submit" ${running || !selected ? 'disabled' : ''}>${running ? '正在采集…' : complete ? '保存并重新采集' : '保存并开始采集'}</button>
        </div></div>
      </form></div>
    </section>`;
  }

  function snapshot(state) {
    const configured = state.completed?.dashboard?.config?.period || state.configs?.dashboard?.period;
    const range = state.dashboardRange;
    const days = range === 7 || range === '7' || range === '近7天' || (!range && configured === '近7天') ? 7 : 30;
    if (state.dashboardData) return state.dashboardData(days);
    return days === 7
      ? {days, start: '2026-11-08', end: '2026-11-14', current: {received: 0, visitors: 30, leads: 1}, previous: null, visitors: [2, 4, 3, 6, 5, 6, 4]}
      : {days, start: '2026-10-16', end: '2026-11-14', current: {received: 0, visitors: 90, leads: 3}, previous: null, visitors: [18, 22, 24, 26]};
  }

  function metricValues(data) {
    const {received, visitors, leads} = data.current;
    return [money(received), number(visitors), number(leads), `${(leads / visitors * 100).toFixed(2)}%`];
  }

  function summary(state = {}) {
    const collected = Boolean(state.completed?.dashboard);
    if (!collected) return {collected, values:['--', '--', '--', '--']};
    const data = snapshot(state);
    return data.summary
      ? {collected, values:data.summary.map(metric => metric.value), deltas:data.summary.map(metric => metric.delta)}
      : {collected, values:metricValues(data)};
  }

  function metrics(data, empty = false) {
    if (data.metrics && !empty) return `<div class="analysis-kpis v3-dashboard-kpis" aria-label="核心指标">${data.metrics.map(metric => `<div class="analysis-kpi v3-metric-tone-${metric.tone}"><div class="analysis-kpi-label">${metric.label}</div><div class="analysis-kpi-value">${metric.value}</div><div class="analysis-kpi-foot"><span>较上期 <b>${metric.delta}</b></span><span>上期 ${metric.previous}</span></div></div>`).join('')}</div>`;
    const values = empty ? ['--', '--', '--', '--'] : metricValues(data);
    const rows = [
      ['信保实收金额', 'primary', '信保实收金额按美元统计。'],
      ['店铺访客', 'info', '当前统计周期内的店铺访客人数。'],
      ['商机买家数', 'teal', '询盘与 TM 咨询买家去重后的买家人数。'],
      ['商机转化率', 'teal', '去重商机买家数 ÷ 店铺访客人数。']
    ];
    return `<div class="analysis-kpis">${rows.map(([label, tone, description], index) => `<div class="analysis-kpi analysis-tone-${tone}"><div class="analysis-kpi-label"><span>${label}</span><span class="analysis-info" title="${description}" aria-label="${description}">ⓘ</span></div><div class="analysis-kpi-value">${values[index]}</div><div class="analysis-kpi-foot"><span>较上周</span><span class="analysis-kpi-delta">--</span></div></div>`).join('')}</div>`;
  }

  function trend(data) {
    const values = data.visitors;
    const peak = data.metrics ? Math.ceil(Math.max(...values) / 20) * 20 : data.days === 7 ? 8 : 30;
    const point = (value, index) => [52 + index * 660 / (values.length - 1), 176 - value / peak * 140];
    const coordinates = values.map(point);
    const line = coordinates.map(([x, y], index) => `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
    return `<section class="panel native-trend"><header class="panel-head"><h2 class="panel-title">店铺访客趋势</h2><span class="native-chart-legend"><i></i>本期</span></header><div class="panel-body"><div class="native-trend-total"><strong>${number(data.current.visitors)}<small> 人</small></strong><span>${data.days === 7 ? '按日' : '按周期分段'} · PST</span></div><svg class="native-trend-chart" viewBox="0 0 760 215" role="img" aria-label="店铺访客趋势，所选范围共${data.current.visitors}位访客">
      ${[0, 1, 2].map(index => `<path d="M52 ${176 - index * 70}H712" class="native-chart-grid"/><text x="40" y="${180 - index * 70}" text-anchor="end">${number(index * peak / 2)}</text>`).join('')}
      <path d="${line} L712 176 L52 176Z" class="native-chart-area"/><path d="${line}" class="native-chart-current"/>
      ${coordinates.map(([x, y], index) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" class="native-chart-point"><title>${data.days === 7 ? `11-${String(index + 8).padStart(2, '0')}` : `时段${index + 1}`}，访客 ${values[index]} 人</title></circle><text x="${x.toFixed(1)}" y="201" text-anchor="middle">${data.days === 7 ? `11-${index + 8}` : `时段 ${index + 1}`}</text>`).join('')}
    </svg></div></section>`;
  }

  function table(headers, rows) {
    return `<div class="analysis-table-wrap"><table class="analysis-table"><thead><tr>${headers.map(label => `<th>${label}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(value => `<td>${value}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  function overview(data) {
    return `${metrics(data)}<div class="native-report-grid">${trend(data)}<section class="panel native-conversion"><header class="panel-head"><h2 class="panel-title">商机承接</h2></header><div class="panel-body"><div class="native-conversion-row"><span>店铺访客</span><strong>${number(data.current.visitors)}<small> 人</small></strong></div><div class="native-funnel-track"><span style="width:100%"></span></div><div class="native-conversion-row"><span>商机买家</span><strong>${number(data.current.leads)}<small> 人</small></strong></div><div class="native-funnel-track"><span style="width:${data.current.leads / data.current.visitors * 100}%"></span></div><p>商机转化率 <b>${(data.current.leads / data.current.visitors * 100).toFixed(2)}%</b></p><small>去重商机买家数 ÷ 店铺访客人数</small></div></section></div>
      <section class="panel"><header class="panel-head"><h2 class="panel-title">重点经营动作</h2><span class="native-panel-hint">国际站生意助手</span></header><div class="native-action-list"><button data-action="select-task" data-task="followup"><span><b>复盘已报价、未继续回复的询盘会话</b><small>结合历史询盘，筛出值得优先跟进的买家。</small></span>${icon('arrow')}</button><button data-action="select-task" data-task="opportunity"><span><b>围绕主营产品持续开发新商机</b><small>按目标市场筛选全网采购需求，建立定时开发计划。</small></span>${icon('arrow')}</button></div></section>`;
  }

  function market(data) {
    const visitors = data.markets?.map(([visitors]) => visitors) || (data.days === 7 ? [12, 8, 6, 4] : [36, 24, 18, 12]);
    const buyers = data.markets?.map(([,buyers]) => buyers) || (data.days === 7 ? [1, 0, 0, 0] : [1, 1, 1, 0]);
    const leadingShare = ((visitors[0] + visitors[1]) / data.current.visitors * 100).toFixed(1);
    return `<section class="panel"><header class="panel-head"><h2 class="panel-title">访客国家与地区</h2><span class="native-panel-hint">${data.days} 天分布</span></header>${table(['国家 / 地区', '店铺访客', '商机买家', '访客占比'], ['美国', '德国', '英国', '其他'].map((name, index) => [name, number(visitors[index]), number(buyers[index]), `${(visitors[index] / data.current.visitors * 100).toFixed(1)}%`]))}</section><section class="panel"><header class="panel-head"><h2 class="panel-title">市场拓展建议</h2></header><div class="panel-body native-market-note"><p>美国和德国贡献了 ${leadingShare}% 的访客。可以结合主营产品，进一步核实这两个市场的采购需求。</p><button class="btn" data-action="select-task" data-task="opportunity">寻找匹配的全网商机 ${icon('arrow')}</button></div></section>`;
  }

  function ads(data) {
    const spend = data.current.adSpend ?? (data.days === 7 ? 260 : 980);
    const clicks = data.days === 7 ? 112 : 420;
    const leads = data.days === 7 ? 8 : 29;
    return `<p class="native-report-footnote native-ad-example"><span class="native-sample">广告示例数据</span> 展示推广计划、花费和点击等指标。</p><div class="analysis-kpis native-ad-kpis">${[['广告花费', `¥${number(spend)}`, '人民币'], ['广告点击量', number(clicks), '次'], ['广告商机买家', number(leads), '人'], ['单个商机成本', `¥${(spend / leads).toFixed(2)}`, '广告花费 ÷ 广告商机买家']].map(([label, value, caption]) => `<div class="analysis-kpi"><div class="analysis-kpi-label">${label}</div><div class="analysis-kpi-value">${value}</div><div class="analysis-kpi-foot">${caption}</div></div>`).join('')}</div><section class="panel"><header class="panel-head"><h2 class="panel-title">推广计划表现</h2><span class="native-panel-hint">花费 CNY</span></header>${table(['推广计划', '状态', '花费（CNY）', '点击量', '商机买家'], [['全站推广 · 重点商品', '投放中', `¥${(spend * .65).toFixed(2)}`, number(Math.round(clicks * .62)), number(Math.round(leads * .62))], ['全站推广 · 新品测试', '投放中', `¥${(spend * .35).toFixed(2)}`, number(clicks - Math.round(clicks * .62)), number(leads - Math.round(leads * .62))]])}</section><p class="native-report-footnote">广告花费按人民币统计，信保实收金额按美元统计。</p>`;
  }

  function dashboard(state) {
    const data = snapshot(state);
    const active = ['overview', 'market', 'ads'].includes(state.dashboardTab) ? state.dashboardTab : 'overview';
    const example = Boolean(state.dashboardExample && !state.dashboardEmpty);
    const empty = Boolean(state.dashboardEmpty) || (!summary(state).collected && !example);
    const collectedAt = state.completed?.dashboard?.finishedAt;
    const storeName = example ? '示例店铺' : state.bound ? state.shop : '尚未关联店铺';
    const content = empty
      ? `${metrics(data, true)}<section class="native-dashboard-empty"><h2>尚未采集店铺数据</h2><p>采集完成后，可查看店铺经营指标和变化趋势。</p><button data-action="collect-now">采集店铺数据 ${icon('arrow')}</button></section>`
      : active === 'market' ? market(data) : active === 'ads' ? ads(data) : overview(data);
    return `<section class="plg-native plg-native-dashboard b31-window b40-workspace b60-workspace" aria-labelledby="native-dashboard-title"><div class="b40-page-scroll"><div class="b40-page-inner">
      <header class="b60-heading"><button class="b60-back" data-action="home" aria-label="返回首页">←</button><h1 id="native-dashboard-title">我的店铺</h1><span class="b60-verified" title="官方看板">${icon('shield')}</span><button class="b60-scope-trigger" data-action="shop"><span class="b60-platform-badge">国际站</span><strong>${escape(storeName)}</strong><small>${state.bound || example ? '1 店铺' : ''}</small>${icon('down')}</button><span class="native-heading-spacer"></span><button class="btn b32-app-manage" data-action="shop">${icon('settings')}管理采集任务</button></header>
      ${empty ? '' : `<div class="b60-meta"><span>统计范围 ${data.start} 至 ${data.end}（PST）</span><span>数据截至 ${data.end} 09:00（PST）</span>${!example && collectedAt ? `<span>采集完成 ${escape(collectedAt)}（北京时间）</span>` : ''}${example || data.metrics ? '<span class="native-sample">示例数据</span>' : ''}</div>`}
      ${example ? '<div class="b60-example-banner"><div><b>示例看板</b><span>开启国际站店铺采集后，即可查看自己的经营数据</span></div><button class="btn" data-action="collect-now">立即体验</button></div>' : ''}
      <div class="analysis-shell"><div class="analysis-toolbar"><nav class="tabs" aria-label="经营看板视图">${[['overview', '经营总览'], ['market', '市场全景'], ['ads', '广告推广']].map(([id, label]) => `<button class="tab ${active === id ? 'is-active' : ''}" data-action="dashboard-tab" data-tab="${id}" aria-pressed="${active === id}">${label}</button>`).join('')}</nav><div class="native-range" role="group" aria-label="数据范围">${[7, 30].map(days => `<button data-action="dashboard-range" data-range="${days}" aria-pressed="${data.days === days}">近${days}天</button>`).join('')}</div></div>
        <div class="native-report-content">${content}</div>
      </div>
    </div></div></section>`;
  }

  window.PLGNative = {collection, dashboard, summary};
})();
