(() => {
  const catalog = JSON.parse(document.getElementById('catalog-data').textContent);
  const records = catalog.records;
  const skills = catalog.skills || [];
  const recordByName = new Map(records.map(record => [record.name, record]));
  const state = {
    view: 'mcp', search: '',
    mcpScope: 'cgs', mcpCapability: 'all', mcpCategory: 'all', mcpService: 'all',
    skillToolkit: 'all', skillCategory: 'all'
  };
  const esc = value => String(value ?? '—').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));

  document.getElementById('total-count').textContent = `${catalog.meta.uniqueMcpCount} 个 MCP`;
  document.getElementById('skill-count').textContent = `${catalog.meta.skillCount} 个 Skill`;
  document.getElementById('service-count').textContent = `${catalog.meta.serviceCount} 个服务`;
  document.getElementById('as-of').textContent = catalog.meta.catalogUpdatedAt || catalog.meta.asOf;

  const scopeSelect = document.getElementById('scope-select');
  const classificationSelect = document.getElementById('classification-select');
  const classificationLabel = document.getElementById('classification-label');
  const categorySelect = document.getElementById('category-select');
  const serviceSelect = document.getElementById('service-select');
  const toolbar = document.querySelector('.toolbar');
  const scopeControl = document.getElementById('scope-control');
  const serviceControl = document.getElementById('service-control');
  const searchLabel = document.getElementById('search-label');
  const categoryLabel = document.getElementById('category-label');
  const contractDetailToggle = document.getElementById('contract-detail-toggle');
  const contractDetailControl = document.getElementById('contract-detail-control');
  const catalogTable = document.getElementById('catalog-table');
  const searchInput = document.getElementById('search');
  const nameExport = document.getElementById('filtered-mcp-names');
  const nameExportCount = document.getElementById('name-export-count');
  const nameExportTitle = document.getElementById('name-export-title');
  const copyNamesButton = document.getElementById('copy-mcp-names');
  const mcpMapWrap = document.getElementById('mcp-map-wrap');
  const skillMapWrap = document.getElementById('skill-map-wrap');
  let copyResetTimer;

  const matchesScope = record => {
    if (state.mcpScope === 'all') return true;
    if (state.mcpScope === 'production') return record.scope === 'production';
    return record.catalogScopes?.includes(state.mcpScope);
  };

  const matchesDimensions = record => (
    matchesScope(record)
    && (state.mcpCapability === 'all' || record.capabilityType === state.mcpCapability)
    && (state.mcpCategory === 'all' || record.category === state.mcpCategory)
    && (state.mcpService === 'all' || record.toolkitService === state.mcpService)
  );

  const recordSearchText = record => [
    record.name, record.title, record.purpose, record.category, record.domainTag,
    record.toolkitService, record.serviceTitle, record.cli, record.cliStatus, record.cliNote,
    record.inputSummary, record.outputSummary, record.timeSummary, record.constraintSummary,
    record.responsibilitySummary, record.toolkit, record.businessDomain, record.excelChineseExplanation,
    record.commercial?.sceneCode, record.commercial?.abilityCode, record.commercial?.billingYidou,
    record.engineeringOwner, record.productOwner, record.capabilityType, record.capabilityTypeNote,
    record.excelToolkit, record.excelBusinessScope, record.detailHtml,
    ...(record.callingSkills || []).flatMap(skill => [skill.name, skill.plugin, skill.usageScenario]),
    JSON.stringify(record.inputFields), JSON.stringify(record.outputFields), JSON.stringify(record.timeFacts)
  ].join(' ').toLowerCase();

  const matchesRecordSearch = record => !state.search || recordSearchText(record).includes(state.search.toLowerCase());

  const syncFilterOptions = () => {
    if (state.view === 'skill') {
      const toolkitOrder = ['CGS', 'GGS', 'Sourcing'];
      const toolkits = [...new Set(skills.map(skill => skill.toolkit))].sort((a, b) => toolkitOrder.indexOf(a) - toolkitOrder.indexOf(b));
      const categories = [...new Set(skills.map(skill => skill.businessDomain))].sort((a, b) => a.localeCompare(b, 'zh-CN'));
      if (!toolkits.includes(state.skillToolkit)) state.skillToolkit = 'all';
      if (!categories.includes(state.skillCategory)) state.skillCategory = 'all';
      classificationLabel.textContent = 'Skill 归属';
      classificationSelect.innerHTML = `<option value="all">全部 Skill 归属</option>${toolkits.map(value => `<option value="${esc(value)}">${esc(value)}</option>`).join('')}`;
      categorySelect.innerHTML = `<option value="all">全部 Skill 业务域</option>${categories.map(value => `<option value="${esc(value)}">${esc(value)}</option>`).join('')}`;
      classificationSelect.value = state.skillToolkit;
      categorySelect.value = state.skillCategory;
      return;
    }
    const scoped = records.filter(matchesScope);
    const capabilityOrder = ['读取', '写入', '待判定'];
    const capabilities = [...new Set(scoped.map(record => record.capabilityType))].sort((a, b) => capabilityOrder.indexOf(a) - capabilityOrder.indexOf(b));
    const categories = [...new Set(scoped.map(record => record.category))].sort((a, b) => a.localeCompare(b, 'zh-CN'));
    const services = [...new Set(scoped.map(record => record.toolkitService))].sort();
    if (!capabilities.includes(state.mcpCapability)) state.mcpCapability = 'all';
    if (!categories.includes(state.mcpCategory)) state.mcpCategory = 'all';
    if (!services.includes(state.mcpService)) state.mcpService = 'all';
    classificationLabel.textContent = '能力类型';
    classificationSelect.innerHTML = `<option value="all">全部能力类型</option>${capabilities.map(value => `<option value="${esc(value)}">${esc(value)}</option>`).join('')}`;
    categorySelect.innerHTML = `<option value="all">全部数据域</option>${categories.map(value => `<option value="${esc(value)}">${esc(value)}</option>`).join('')}`;
    serviceSelect.innerHTML = `<option value="all">全部服务</option>${services.map(value => `<option value="${esc(value)}">${esc(value)}</option>`).join('')}`;
    classificationSelect.value = state.mcpCapability;
    categorySelect.value = state.mcpCategory;
    serviceSelect.value = state.mcpService;
  };

  const contractFields = (fields, fallback, lead = '') => {
    if (!fields?.length) return `<div class="contract-empty">${esc(fallback)}</div>`;
    return `<div class="contract-structure">${lead ? `<div class="contract-lead">${lead}</div>` : ''}${fields.map((field, index) => `
      <div class="contract-field${index >= 4 ? ' contract-field--overflow' : ''}">
        <div><code>${esc(field.path)}</code><span>${esc(field.type)}${field.required ? ` · ${esc(field.required)}` : ''}</span></div>
        ${field.description || field.constraints ? `<small>${esc([field.description, field.constraints].filter(Boolean).join('；'))}</small>` : ''}
      </div>`).join('')}${fields.length > 4 ? '<div class="contract-more" aria-label="还有更多字段">…</div>' : ''}</div>`;
  };

  const timeFacts = record => `<dl class="time-facts">${record.timeFacts.map(fact => `
    <div><dt>${esc(fact.label)}</dt><dd>${esc(fact.value)}</dd></div>`).join('')}</dl>`;

  const capabilityTag = record => `<span class="capability-tag capability-tag--${record.capabilityType === '读取' ? 'read' : record.capabilityType === '写入' ? 'write' : 'pending'}" title="${esc(record.capabilityTypeNote)}">${esc(record.capabilityType)}</span>`;

  const callingSkillTags = record => {
    if (!record.callingSkills?.length) return '<span class="muted">—</span>';
    return `<div class="relation-tags">${record.callingSkills.map(skill => `<button type="button" data-open-skill="${esc(skill.name)}" title="${esc(skill.usageScenario)}">${esc(skill.name)}</button>`).join('')}</div>`;
  };

  const billingText = commercial => {
    if (commercial?.billingYidou === null || commercial?.billingYidou === undefined) {
      return '<span class="muted">待补充</span>';
    }
    const price = commercial.billingYidou === 0 ? '免费（0 i豆/次）' : `${esc(commercial.billingYidou)} i豆/次`;
    return commercial.billingBasis ? `${price}<small>${esc(commercial.billingBasis)}</small>` : price;
  };

  const costText = commercial => {
    const cost = commercial?.cost;
    if (!cost) return '<span class="muted">待补充</span>';
    if (cost.type === 'fixed_success') {
      return `单次固定成本 · ¥${esc(cost.rmb)}/次${cost.model ? `<small>模型：${esc(cost.model)}</small>` : ''}`;
    }
    return `动态成本${cost.description ? `<small>${esc(cost.description)}</small>` : ''}`;
  };

  const mcpRow = (record, index) => {
    const cli = record.cli && record.cli !== '—' ? `<code>${esc(record.cli)}</code>` : '<span class="muted">当前未注册 CLI</span>';
    return `<tr data-tool="${esc(record.name)}" tabindex="0" aria-label="查看 ${esc(record.name)} 详情">
      <td class="row-number">${index + 1}</td>
      <td class="tool-cell"><code>${esc(record.name)}</code><div class="tool-meta">${capabilityTag(record)}</div></td>
      <td class="domain-cell">${esc(record.businessDomain)}</td>
      <td><div class="usage-summary"><strong>${esc(record.combinedUsage.lead)}</strong>${record.combinedUsage.detail ? ` <span>${esc(record.combinedUsage.detail)}</span>` : ''}</div></td>
      <td><div class="service-cell"><code>${esc(record.toolkitService)}</code>${cli}${record.cliRegistry ? `<small class="muted">Accio MCP · ${esc(record.registrationSnapshot.checkedAt)} 注册核验</small>` : ''}</div></td>
      <td>${callingSkillTags(record)}</td>
      <td>${contractFields(record.inputFields, record.inputSummary, record.contractAvailable ? `包装：${esc(record.wrapper)}${record.pagination && !record.pagination.includes('未核验') ? ` · 分页：${esc(record.pagination)}` : ''}` : '')}</td>
      <td>${contractFields(record.outputFields, record.outputSummary)}</td>
      <td>${timeFacts(record)}</td>
      <td class="detail-only"><code>${esc(record.commercial.sceneCode || '待补充')}</code></td>
      <td class="detail-only"><code>${esc(record.commercial.abilityCode || '待补充')}</code></td>
      <td class="detail-only">${billingText(record.commercial)}</td>
      <td class="detail-only">${costText(record.commercial)}</td>
      <td class="owner-cell">${esc(record.engineeringOwner)}</td>
      <td class="owner-cell">${esc(record.productOwner)}</td>
    </tr>`;
  };

  const skillSearchText = skill => [
    skill.name, skill.plugin, skill.skillPath, skill.usageScenario,
    skill.mcpNames.join(' '), skill.toolkit, skill.businessDomain,
    skill.mappedToolkits.join(' '), skill.mappedBusinessDomains.join(' '), skill.services.join(' ')
  ].join(' ').toLowerCase();

  const filteredSkillRows = () => {
    const exactSkill = state.search
      ? skills.find(skill => skill.name.toLowerCase() === state.search.toLowerCase())
      : null;
    return skills.map(skill => {
      if (exactSkill && skill.name !== exactSkill.name) return null;
      if (state.skillToolkit !== 'all' && skill.toolkit !== state.skillToolkit) return null;
      if (state.skillCategory !== 'all' && skill.businessDomain !== state.skillCategory) return null;
      const mappedRecords = skill.mcpNames.map(name => recordByName.get(name)).filter(Boolean);
      if (!state.search) return { skill, visibleRecords: mappedRecords };
      const query = state.search.toLowerCase();
      if (skillSearchText(skill).includes(query)) return { skill, visibleRecords: mappedRecords };
      return mappedRecords.some(matchesRecordSearch) ? { skill, visibleRecords: mappedRecords } : null;
    }).filter(Boolean).sort((left, right) => left.skill.name.localeCompare(right.skill.name, 'zh-CN', { sensitivity: 'base' }));
  };

  const joinedTags = (values, className = '') => `<div class="plain-tags ${className}">${values.map(value => `<span>${esc(value)}</span>`).join('')}</div>`;

  const skillRow = ({ skill, visibleRecords }, index) => {
    return `<tr data-skill="${esc(skill.name)}">
      <td class="row-number">${index + 1}</td>
      <td class="skill-cell"><code>${esc(skill.name)}</code><small>${esc(skill.plugin)}</small></td>
      <td><div class="cell-text skill-purpose-text">${esc(skill.usageScenario)}</div></td>
      <td><div class="relation-tags relation-tags--mcps">${visibleRecords.map(record => `<button type="button" data-open-tool="${esc(record.name)}">${esc(record.name)}</button>`).join('')}</div></td>
      <td class="skill-count-cell">${visibleRecords.length}</td>
      <td>${joinedTags([skill.toolkit], 'toolkit-list')}</td>
      <td>${joinedTags([skill.businessDomain])}</td>
    </tr>`;
  };

  const renderMcpMap = () => {
    const filtered = records.filter(record => matchesDimensions(record) && matchesRecordSearch(record))
      .sort((left, right) => left.name.localeCompare(right.name, 'en', { sensitivity: 'base' }));
    document.getElementById('catalog-rows').innerHTML = filtered.map(mcpRow).join('');
    document.getElementById('mcp-empty').hidden = filtered.length !== 0;
    document.getElementById('result-count').textContent = `显示 ${filtered.length} / ${records.length} MCP`;
    nameExportTitle.textContent = '当前筛选 MCP 名单';
    nameExport.setAttribute('aria-label', '当前筛选 MCP 名单');
    nameExport.value = filtered.map(record => record.name).join('、');
    nameExportCount.textContent = `${filtered.length} 个 MCP`;
    document.getElementById('catalog-subtitle').textContent = '从数据能力定位 MCP，并反查调用它的 Skill；点击任意行查看契约。';
  };

  const renderSkillMap = () => {
    const filtered = filteredSkillRows();
    document.getElementById('skill-rows').innerHTML = filtered.map(skillRow).join('');
    document.getElementById('skill-empty').hidden = filtered.length !== 0;
    document.getElementById('result-count').textContent = `显示 ${filtered.length} / ${skills.length} Skill`;
    nameExportTitle.textContent = '当前筛选 Skill 名单';
    nameExport.setAttribute('aria-label', '当前筛选 Skill 名单');
    nameExport.value = filtered.map(item => item.skill.name).join('、');
    nameExportCount.textContent = `${filtered.length} 个 Skill`;
    document.getElementById('catalog-subtitle').textContent = '按 Skill 自身归属与业务域分类，不继承 MCP 接口范围；查看其直接引用的 MCP 组合。';
  };

  const render = () => {
    const isMcp = state.view === 'mcp';
    mcpMapWrap.hidden = !isMcp;
    skillMapWrap.hidden = isMcp;
    contractDetailControl.hidden = !isMcp;
    scopeControl.hidden = !isMcp;
    serviceControl.hidden = !isMcp;
    toolbar.classList.toggle('is-skill-view', !isMcp);
    searchLabel.textContent = isMcp ? '搜索数据需求、字段、MCP 或 CLI' : '搜索 Skill、使用场景或调用 MCP';
    classificationLabel.textContent = isMcp ? '能力类型' : 'Skill 归属';
    categoryLabel.textContent = isMcp ? '数据域' : '业务域';
    searchInput.placeholder = isMcp ? '例如：询盘趋势、访客国家、商品曝光、T+2' : '例如：店铺经营、智能发品、物流、商品优化';
    document.querySelectorAll('[data-map-view]').forEach(button => {
      const active = button.dataset.mapView === state.view;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    if (isMcp) renderMcpMap(); else renderSkillMap();
    copyNamesButton.disabled = !nameExport.value;
    copyNamesButton.textContent = '复制全部';
  };

  const dialog = document.getElementById('detail-dialog');
  const openDetail = tool => {
    const record = recordByName.get(tool);
    if (!record) return;
    document.getElementById('dialog-category').textContent = `${record.businessDomain} · ${record.toolkit}`;
    document.getElementById('dialog-title').textContent = record.name;
    document.getElementById('detail-summary').innerHTML = [
      ['Toolkit', record.toolkit],
      ['能力类型', record.capabilityType],
      ['数据域', record.businessDomain],
      ['服务', record.toolkitService],
      ['CLI 路径', record.cli === '—' ? record.cliStatus : record.cli],
      ...(record.cliRegistry ? [['注册入口', record.cliRegistry]] : []),
      ...(record.commercial.sceneCode ? [['Scene Code', record.commercial.sceneCode]] : []),
      ...(record.commercial.abilityCode ? [['Ability Code', record.commercial.abilityCode]] : []),
      ...(record.commercial.billingYidou !== null ? [['计费', `${record.commercial.billingYidou === 0 ? '免费（0 i豆/次）' : `${record.commercial.billingYidou} i豆/次`}${record.commercial.billingBasis ? ` · ${record.commercial.billingBasis}` : ''}`]] : []),
      ...(record.commercial.cost?.type === 'fixed_success' ? [['成本', `单次固定成本 · ¥${record.commercial.cost.rmb}/次`]] : []),
      ['工程负责人', record.engineeringOwner],
      ['产品负责人', record.productOwner],
      ['入参包装', record.wrapper],
      ['Skill 调用', record.callingSkills?.map(skill => skill.name).join('、') || '—']
    ].map(([label, value]) => `<div><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join('');
    const warning = record.warnings.length
      ? `<aside class="detail-warning"><strong>研发注意</strong><ul>${record.warnings.map(item => `<li>${esc(item)}</li>`).join('')}</ul></aside>`
      : '';
    document.getElementById('detail-article').innerHTML = warning + record.detailHtml;
    document.getElementById('dialog-source').textContent = `来源：${record.sourceNote}${record.commercial.source ? `；${record.commercial.source}` : ''} · 核验：${record.verificationNote} · 工程负责人：${record.engineeringOwner} · 产品负责人：${record.productOwner}`;
    document.getElementById('detail-page-link').href = record.detailPath;
    const downloadReference = document.getElementById('download-reference');
    downloadReference.hidden = !record.referencePath;
    downloadReference.href = record.referencePath || '#';
    history.replaceState(null, '', `#${encodeURIComponent(record.name)}`);
    dialog.showModal();
    document.getElementById('dialog-close').focus();
  };

  scopeSelect.addEventListener('change', event => {
    state.mcpScope = event.target.value;
    syncFilterOptions();
    render();
  });
  classificationSelect.addEventListener('change', event => {
    if (state.view === 'mcp') state.mcpCapability = event.target.value;
    else state.skillToolkit = event.target.value;
    render();
  });
  categorySelect.addEventListener('change', event => {
    if (state.view === 'mcp') state.mcpCategory = event.target.value;
    else state.skillCategory = event.target.value;
    render();
  });
  serviceSelect.addEventListener('change', event => { state.mcpService = event.target.value; render(); });
  contractDetailToggle.addEventListener('change', event => {
    catalogTable.classList.toggle('show-contract-details', event.target.checked);
  });
  searchInput.addEventListener('input', event => { state.search = event.target.value.trim(); render(); });
  document.querySelectorAll('[data-map-view]').forEach(button => {
    button.addEventListener('click', () => {
      state.view = button.dataset.mapView;
      syncFilterOptions();
      render();
    });
  });
  document.getElementById('reset').addEventListener('click', () => {
    state.search = '';
    if (state.view === 'mcp') {
      Object.assign(state, { mcpScope: 'cgs', mcpCapability: 'all', mcpCategory: 'all', mcpService: 'all' });
    } else {
      Object.assign(state, { skillToolkit: 'all', skillCategory: 'all' });
    }
    searchInput.value = '';
    scopeSelect.value = 'cgs';
    contractDetailToggle.checked = false;
    catalogTable.classList.remove('show-contract-details');
    syncFilterOptions();
    render();
  });
  document.addEventListener('click', event => {
    const skillTrigger = event.target.closest('[data-open-skill]');
    if (skillTrigger) {
      state.view = 'skill';
      state.search = skillTrigger.dataset.openSkill;
      searchInput.value = state.search;
      syncFilterOptions();
      render();
      document.getElementById('catalog-title').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const trigger = event.target.closest('[data-open-tool]');
    if (trigger) { openDetail(trigger.dataset.openTool); return; }
    const tableRow = event.target.closest('tr[data-tool]');
    if (tableRow) openDetail(tableRow.dataset.tool);
  });
  document.addEventListener('keydown', event => {
    const tableRow = event.target.closest?.('tr[data-tool]');
    if (tableRow && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      openDetail(tableRow.dataset.tool);
    }
  });
  document.getElementById('dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));

  const quickStartDialog = document.getElementById('quick-start-dialog');
  const quickStartOpen = document.getElementById('quick-start-open');
  const quickStartClose = document.getElementById('quick-start-close');
  quickStartOpen.addEventListener('click', () => {
    quickStartDialog.showModal();
    quickStartClose.focus();
  });
  quickStartClose.addEventListener('click', () => quickStartDialog.close());
  quickStartDialog.addEventListener('click', event => {
    if (event.target === quickStartDialog) quickStartDialog.close();
  });

  copyNamesButton.addEventListener('click', async () => {
    if (!nameExport.value) return;
    try {
      await navigator.clipboard.writeText(nameExport.value);
    } catch {
      nameExport.focus();
      nameExport.select();
      if (!document.execCommand('copy')) {
        copyNamesButton.textContent = '复制失败';
        return;
      }
    }
    copyNamesButton.textContent = '已复制';
    clearTimeout(copyResetTimer);
    copyResetTimer = setTimeout(() => { copyNamesButton.textContent = '复制全部'; }, 1600);
  });

  syncFilterOptions();
  render();
  const initialTool = decodeURIComponent(location.hash.slice(1));
  if (initialTool && recordByName.has(initialTool)) openDetail(initialTool);
})();
