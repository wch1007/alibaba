  function frameUrl(scope) {
    const url = new URL('共享资源/commerce-dashboard/v7-native.html', document.baseURI);
    url.searchParams.set('v',v8?'20261201-session':'20261122-native');
    url.searchParams.set('account',scope === 'intl:all' ? 'platform_alibaba' : scope.startsWith('intl:') ? scope.replace(':','-') : scope === 'all' ? 'platform_all' : scope.endsWith(':all') ? 'platform_'+scope.split(':')[0] : scope);
    if (v8) url.searchParams.set('experience','8');
    url.searchParams.set('view',currentTab);
    return url.href;
  }

  function nativeBoard(scope) {
    return `<iframe class="b40-commerce-frame v7-native-frame" data-b40-commerce-frame="board" data-v7-native src="${esc(frameUrl(scope))}" title="${v8?'店铺数据看板':'国际站店铺经营看板'}" sandbox="allow-scripts"></iframe>`;
  }

  function nativeHeader() {
    const tabs = [['overview','多平台经营看板']];
    
    return `<header class="v7-native-header"><button type="button" class="v7-nav-icon" ${v8?'data-v8-board-back aria-label="返回助手首页"':'data-b32-back-catalog aria-label="返回全部看板"'}>${I('chevron')}</button><h1 id="b31-title" tabindex="-1">店铺数据看板</h1><span class="spacer"></span><small>示例数据</small><button type="button" class="v7-nav-icon" data-v7-refresh aria-label="刷新数据">⟳</button></header>
    <div class="v7-native-navigation"><nav aria-label="看板类型" class="v7-native-tabs">${tabs.map(([id,title])=>`<button type="button" data-v7-tab="${id}" aria-current="${currentTab===id?'page':'false'}">${title}</button>`).join('')}${v8?'':unavailableTabs.map(title=>`<button type="button" disabled title="本次演示范围为多平台经营和推广看板">${title}</button>`).join('')}${v8?'':`<button type="button" disabled title="本次演示范围为多平台经营和推广看板">更多 3 ${I('down')}</button>`}</nav><button type="button" data-b32-back-catalog class="v7-template-management">${B31.icon('sliders')}模板管理</button></div>`;
  }

