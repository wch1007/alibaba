(function () {
  'use strict';

  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  }[character]));
  const paths = {
    file:'M5 3h10l4 4v14H5zM14 3v5h5',
    close:'m6 6 12 12M6 18 18 6',
    plus:'M12 5v14M5 12h14',
    minus:'M5 12h14',
    eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    code:'m8 6-6 6 6 6M16 6l6 6-6 6',
    external:'M14 3h7v7M21 3l-11 11M10 3H3v18h18v-7',
    folder:'M3 6h7l2 3h9v12H3z',
    download:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',
    fit:'M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5'
  };
  const icon = name => `<svg class="rf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.file}"/></svg>`;

  function tool(action,label,symbol) {
    return `<button class="rf-icon-button" data-action="${action}" aria-label="${label}" title="${label}">${icon(symbol)}</button>`;
  }

  function render(state = {},html = '') {
    const record=state.strategyPackage?.documents?.find(document=>document.id==='report');
    const filename=(record?.name || '店铺全面诊断报告.html').replace(/\.md$/i,'.html');
    const source=state.reportView==='source';
    const requestedZoom=Number(state.reportZoom) || 100;
    const zoom=Math.min(150,Math.max(50,requestedZoom));
    const scale=zoom/100;
    const canvas=source
      ? `<pre class="rf-source" aria-label="诊断报告 HTML 源码"><code>${escape(html)}</code></pre>`
      : `<div class="rf-page"><iframe id="report-document-frame" class="rf-document-frame" title="店铺全面诊断报告 HTML预览" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-downloads" srcdoc="${escape(html)}" style="width:${100/scale}%;height:${100/scale}%;transform:scale(${scale})"></iframe></div>`;
    return `<section class="rf-viewer" aria-label="HTML 文件查看器">
      <header class="rf-tabbar">
        <button class="rf-home-tab" data-action="home" title="打开新标签页">${icon('file')}<span>新标签页</span></button>
        <div class="rf-file-tab" aria-current="page"><span class="rf-file-tab-name" title="${escape(filename)}">${icon('file')}<span>${escape(filename)}</span></span>${tool('report-close','关闭报告标签页','close')}</div>
        ${tool('home','新建标签页','plus')}
      </header>
      <div class="rf-toolbar">
        <span class="rf-file-type">HTML</span>
        <div class="rf-toolbar-actions">
          <div class="rf-view-modes" role="tablist" aria-label="文件查看模式">
            <button role="tab" aria-selected="${!source}" class="${source?'':'is-selected'}" data-action="report-preview" title="预览报告">${icon('eye')}<span>预览</span></button>
            <button role="tab" aria-selected="${source}" class="${source?'is-selected':''}" data-action="report-source" title="查看 HTML 源码">${icon('code')}<span>源码</span></button>
          </div>
          <span class="rf-toolbar-divider" aria-hidden="true"></span>
          ${tool('report-open-window','在新窗口打开 HTML','external')}
          ${tool('report-knowledge','在知识库中查看','folder')}
          ${tool('report-download','下载 HTML 报告','download')}
        </div>
      </div>
      <div class="rf-canvas ${source?'is-source':''}">${canvas}
        ${source?'':`<nav class="rf-zoom-tools" aria-label="报告缩放">
          ${tool('report-zoom-reset','适合宽度','fit')}
          <span class="rf-zoom-divider" aria-hidden="true"></span>
          <button class="rf-icon-button" data-action="report-zoom-out" aria-label="缩小报告" title="缩小报告" ${zoom<=50?'disabled':''}>${icon('minus')}</button>
          <button class="rf-zoom-value" data-action="report-zoom-reset" aria-label="恢复 100% 缩放" title="恢复 100% 缩放">${zoom}%</button>
          <button class="rf-icon-button" data-action="report-zoom-in" aria-label="放大报告" title="放大报告" ${zoom>=150?'disabled':''}>${icon('plus')}</button>
        </nav>`}
      </div>
    </section>`;
  }

  window.PLGReportViewer={render};
})();
