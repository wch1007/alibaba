(() => {
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  }[char]));
  const sources = {all:'国际站 + 公开采购平台', alibaba:'仅国际站 RFQ', public:'仅公开采购平台'};
  const companySources = {public:'官网及公开网页', website:'仅企业官网'};
  const depthLabels = {normal:'常规背调', deep:'深度背调'};
  const screeningLabels = {broad:'按类目相关性宽筛', strict:'仅保留明确匹配的线索'};
  const cleanText = (value,max) => typeof value === 'string' ? value.trim().slice(0,max) : '';
  const pick = (value, choices, fallback) => typeof value === 'string' && Object.hasOwn(choices,value) ? value : fallback;

  function normalize(input = {}) {
    return {
      id:cleanText(input.id,100),
      name:cleanText(input.name,50),
      scope:input.scope === 'custom' ? 'custom' : 'store',
      demand:cleanText(input.demand,240),
      markets:cleanText(input.markets,80),
      source:pick(input.source,sources,'all'),
      companySource:pick(input.companySource,companySources,'public'),
      social:input.social !== false,
      depth:pick(input.depth,depthLabels,'normal'),
      scheduled:input.scheduled === true,
      frequency:input.frequency === '每周一' ? '每周一' : '每天',
      time:/^([01]\d|2[0-3]):[0-5]\d$/.test(input.time || '') ? input.time : '09:00',
      screening:pick(input.screening,screeningLabels,'broad'),
      revision:Math.max(0,Number(input.revision) || 0)
    };
  }

  function merge(previous, next) {
    const records = new Map();
    for (const list of [previous,next]) {
      for (const item of Array.isArray(list) ? list : []) {
        if (!item || typeof item !== 'object') continue;
        const record = normalize(item);
        if (record.id && (records.get(record.id)?.revision ?? -1) <= record.revision) records.set(record.id,record);
      }
    }
    return [...records.values()];
  }

  function readForm(values, previous, state, now) {
    const fields = Object.fromEntries(['name','scope','demand','markets','source','companySource','depth','frequency','time','screening'].map(key=>[key,values.get(key)]));
    const next = normalize({...fields,social:values.get('social') === 'on',scheduled:values.get('scheduled') === 'on',
      id:previous?.id || `rfq-${now.getTime()}-${state.growth.opportunitySubscriptions.length+1}`,revision:(previous?.revision || 0)+1});
    next.name ||= next.scope === 'custom' ? `${next.demand.slice(0,24)}商机搜索` : `${state.configs.opportunity.keyword}商机搜索`;
    return next;
  }

  function defaultSubscription(state) {
    return normalize({id:'demo-opportunity',name:`${state.configs.opportunity.keyword}商机搜索`,markets:state.configs.opportunity.markets});
  }

  function searchContext(subscription, state) {
    const topic = subscription.scope === 'custom' ? subscription.demand : state.configs.opportunity.keyword;
    return {...subscription,topic,marketLabel:subscription.markets || '市场不限',
      sourceLabel:sources[subscription.source],companyLabel:companySources[subscription.companySource],
      depthLabel:depthLabels[subscription.depth],screeningLabel:screeningLabels[subscription.screening]};
  }

  function searchPrompt(record) {
    return `按订阅「${record.name}」查找 RFQ 商机并整理买家资料。关注需求：${record.topic}（来自已保存的订阅）。\n目标市场：${record.marketLabel}。商机来源：${record.sourceLabel}${record.social?'，补充公开社媒采购线索':''}。企业资料：${record.companyLabel}。使用${record.depthLabel}，${record.screeningLabel}。`;
  }

  function scheduleFor(state, subscription) {
    return state.growth.schedules.find(plan=>plan.subscriptionId === subscription.id);
  }

  const select = (name,label,values,selected) => `<label class="v4-rec-field"><span>${label}</span><select name="${name}">${Object.entries(values).map(([value,text])=>`<option value="${value}" ${selected===value?'selected':''}>${escape(text)}</option>`).join('')}</select></label>`;
  const radio = (name,value,checked,title,detail) => `<label class="v4-rec-choice"><input type="radio" name="${name}" value="${value}" ${checked?'checked':''}><span><strong>${title}</strong><small>${escape(detail)}</small></span></label>`;

  function render(state, draft) {
    const list=state.growth.opportunitySubscriptions;
    const plan=scheduleFor(state,draft);
    const form={...draft,scheduled:plan?.enabled ?? draft.scheduled,frequency:plan?.frequency || draft.frequency,time:plan?.time || draft.time};
    const keyword=state.configs.opportunity.keyword;
    return `<section class="v3-flow-card v4-rec-dialog">
      <header><div><h2 id="v4-recommendation-title">配置商机订阅</h2><p>编辑所选订阅，或新增独立订阅。</p></div><button class="v3-flow-close" type="button" data-action="close-modal" aria-label="关闭商机订阅">×</button></header>
      <form id="v4-recommendation-form">
        <div class="v4-rec-scroll">
          <div class="v4-rec-store"><strong>当前店铺 · ${escape(state.shop)}</strong><small>主营类目 · 汽车零部件及配件 / ${escape(keyword)}</small></div>
          <div class="v4-rec-field">
            <label for="v4-subscription">选择订阅</label>
            <div class="v4-rec-select-row"><select id="v4-subscription" data-v4-subscription-select>
              ${form.id ? '' : '<option value="" selected>新订阅</option>'}
              ${list.map(item=>`<option value="${escape(item.id)}" ${item.id===form.id?'selected':''}>${escape(item.name)}</option>`).join('')}
            </select><button type="button" class="btn secondary" data-action="v4-subscription-new">新增订阅</button></div>
          </div>
          <label class="v4-rec-field"><span>订阅名称</span><input name="name" maxlength="50" value="${escape(form.name)}" placeholder="留空时按搜索范围命名"></label>
          <fieldset><legend>商机范围</legend><div class="v4-rec-grid">
            ${radio('scope','store',form.scope==='store','按店铺主营类目订阅',`使用「${keyword}」查找商机。`)}
            ${radio('scope','custom',form.scope==='custom','按自定义需求订阅','填写产品或采购主题，可跨类目搜索。')}
          </div></fieldset>
          <div class="v4-rec-grid">
            ${select('source','商机来源',sources,form.source)}
            ${select('companySource','企业资料来源',companySources,form.companySource)}
          </div>
          <label class="v4-rec-check"><input type="checkbox" name="social" ${form.social?'checked':''}>补充公开社媒采购线索</label>
          <fieldset><legend>买家背调范围</legend><div class="v4-rec-grid">
            ${radio('depth','normal',form.depth==='normal','常规背调','整理官网与公开经营资料。')}
            ${radio('depth','deep',form.depth==='deep','深度背调','补充企业动态与公开社媒经营线索。')}
          </div></fieldset>
          <label class="v4-rec-field v4-rec-demand"><span>关注需求</span><textarea name="demand" rows="2" maxlength="240" placeholder="例如：德国市场的轮毂轴承批量采购">${escape(form.demand)}</textarea>
            <span class="v4-rec-error" id="v4-rec-error" role="alert" hidden></span></label>
          <label class="v4-rec-field"><span>目标市场</span><input name="markets" maxlength="80" value="${escape(form.markets)}" placeholder="留空表示市场不限"></label>
          <label class="v4-rec-check"><input type="checkbox" name="scheduled" ${form.scheduled?'checked':''}>开启定时查找（选填）</label>
          <div class="v4-rec-grid v4-rec-schedule">
            ${select('frequency','执行周期',{每天:'每天',每周一:'每周一'},form.frequency)}
            <label class="v4-rec-field"><span>执行时间 · 北京时间</span><input type="time" name="time" value="${escape(form.time)}"></label>
          </div>
          <details><summary>更多设置</summary>${select('screening','筛选口径',screeningLabels,form.screening)}</details>
        </div>
        <footer><button type="button" class="btn secondary" data-action="schedules">管理定时任务</button>
          <button type="submit" class="btn secondary" name="intent" value="save">保存修改</button>
          <button type="submit" class="btn primary" name="intent" value="search">更新并查找</button></footer>
      </form>
    </section>`;
  }

  window.PLGV4Recommendation={merge,normalize,readForm,defaultSubscription,searchContext,searchPrompt,scheduleFor,render};
})();
