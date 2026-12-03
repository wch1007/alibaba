(function () {
  'use strict';

  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  }[character]));
  const paths = {
    folder:'M3 6h7l2 3h9v12H3z',
    file:'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6',
    search:'m21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
    check:'m5 12 4 4L19 6',
    right:'m9 5 7 7-7 7',
    close:'m6 6 12 12M6 18 18 6',
    edit:'m16 3 5 5M4 20l4-1L21 6l-4-4L4 15v5',
    download:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',
    image:'M3 3h18v18H3zM3 17l5-5 4 4 4-7 5 8M9 8h.01',
    cube:'m12 3 9 5v9l-9 5-9-5V8zM3 8l9 5 9-5M12 13v9',
    clock:'M12 7v6l3 2M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0'
  };
  const icon = name => `<svg class="pk-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.file}"/></svg>`;
  const currentTitles = {profile:'商家经营档案',strategy:'经营策略与执行约定',report:'店铺全面诊断报告'};
  const taskNames = {dashboard:'店铺数据采集与看板',opportunity:'定时全网商机开发',followup:'潜客开发与跟进复盘'};
  const publishingTemplates = ['休闲连衣裙','轻定制连衣裙','度假系列连衣裙'].map((productName, index) => {
    const id = index + 1;
    return {
      id:String(id),
      name:`发品模板-${id}.xlsx`,
      url:`assets/template-${id}.xlsx`,
      productName,
      category:'Apparel / Dresses',
      title:'Women Casual Summer Dress'
    };
  });

  function archive() {
    return typeof AFU === 'object' ? AFU : {docs:{},folder:'Accio-for-U',generated:''};
  }

  function folders(state) {
    const custom = {id:'custom',name:archive().folder,label:'定制包资料',updatedAt:archive().generated};
    if (state.version >= 4) return [custom];
    return [custom,{id:'strategy',name:`${state.shop || '国际站店铺'}_国际站生意助手`,label:'国际站生意助手',updatedAt:state.strategyPackage?.updatedAt || ''}];
  }

  function documents(state = {}) {
    const original = Object.entries(archive().docs).map(([id,document]) => {
      const saved = state.knowledgeOverrides?.[`legacy-${id}`];
      return {
        id:`legacy-${id}`,name:document.name,title:document.title,content:document.text,
        folder:'custom',format:'MD',version:1,updatedAt:archive().generated,
        source:'定制包资料',...saved
      };
    });
    const current = (state.strategyPackage?.documents || []).map(document => ({
      id:document.id,name:document.name,title:currentTitles[document.id] || document.name,
      content:document.content,folder:'strategy',format:document.format || 'MD',version:document.revision || 1,
      updatedAt:document.updatedAt,source:document.source || '国际站生意助手'
    }));
    return [...original,...current];
  }

  function get(state,id) {
    return documents(state).find(document => document.id === id);
  }

  function markdown(content) {
    let listOpen = false;
    const inline = value => escape(value).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
    const body = String(content || '').split('\n').map(line => {
      if (line.startsWith('- ')) {
        const opening = listOpen ? '' : '<ul>';
        listOpen = true;
        return `${opening}<li>${inline(line.slice(2))}</li>`;
      }
      const closing = listOpen ? '</ul>' : '';
      listOpen = false;
      if (line.startsWith('# ')) return `${closing}<h1>${inline(line.slice(2))}</h1>`;
      if (line.startsWith('## ')) return `${closing}<h2>${inline(line.slice(3))}</h2>`;
      if (line.startsWith('### ')) return `${closing}<h3>${inline(line.slice(4))}</h3>`;
      if (line.startsWith('> ')) return `${closing}<blockquote>${inline(line.slice(2))}</blockquote>`;
      return closing + (line ? `<p>${inline(line)}</p>` : '');
    }).join('');
    return body + (listOpen ? '</ul>' : '');
  }

  function consumption(state) {
    const used = state.strategyPackage?.consumedBy || {};
    const tasks = Object.keys(taskNames).filter(id => Array.isArray(used) ? used.includes(id) : used[id]);
    return `<section class="pk-consumption" aria-label="策略包使用记录"><h3>策略包使用记录</h3>${tasks.length ? `<ul>${tasks.map(id => `<li>${icon('check')}<span>${taskNames[id]}</span><small>已读取策略包</small></li>`).join('')}</ul>` : '<p>任务执行时会自动读取相关资料，并在这里保留使用记录。</p>'}</section>`;
  }

  function fileRows(state,items,globalSearch) {
    const folderNames = Object.fromEntries(folders(state).map(folder => [folder.id,folder.label]));
    return items.map(document => `<tr ${state.knowledgePreview === document.id ? 'class="is-selected"' : ''}><td><button class="pk-file-name" data-action="knowledge-open" data-document="${escape(document.id)}"><span class="pk-file-symbol ${document.format==='HTML'?'is-html':''}">${document.format==='HTML'?'HTML':icon('file')}</span><span>${escape(document.name)}${globalSearch ? `<small>${escape(folderNames[document.folder])}</small>` : ''}</span></button></td><td><span class="pk-status">可引用</span></td><td>v${escape(document.version)}</td><td>${escape(document.updatedAt || '已归档')}</td><td>${document.id === 'report' ? '' : `<button class="pk-icon-button" data-action="knowledge-edit" data-document="${escape(document.id)}" aria-label="编辑 ${escape(document.name)}">${icon('edit')}</button>`}</td></tr>`).join('') || '<tr><td class="pk-empty" colspan="5">没有找到匹配的资料</td></tr>';
  }

  function rows(state) {
    const query = (state.librarySearch || '').trim().toLocaleLowerCase();
    const all = documents(state);
    if (query || state.libraryFolder) {
      const found = all.filter(document => (!state.libraryFolder || document.folder === state.libraryFolder) && document.name.toLocaleLowerCase().includes(query));
      return fileRows(state,found,Boolean(query && !state.libraryFolder));
    }
    return folders(state).map(folder => `<tr><td><button class="pk-file-name pk-folder-name" data-action="knowledge-folder" data-folder="${folder.id}">${icon('folder')}<span>${escape(folder.name)}<small>${folder.label}</small></span></button></td><td>${all.filter(document => document.folder === folder.id).length} 份资料</td><td>文件夹</td><td>${escape(folder.updatedAt || '待准备')}</td><td></td></tr>`).join('');
  }

  function materials(state) {
    const query = (state.librarySearch || '').trim();
    const items = [
      {id:'asset-design',title:'品牌设计包',description:'品牌指南 · 参考图 · 套图模板',symbol:'image'},
      {id:'asset-publishing',title:'发品模板',description:'3 份 Excel · 每个商品一份',symbol:'cube'}
    ].filter(item => !query || `${item.title}${item.description}`.includes(query));
    return `<div class="pk-material-heading"><h2>本店的品牌与商品素材</h2><p>与本店资料一起领取，作为任务附件使用。</p></div><div class="pk-material-grid">${items.map(item => `<button data-action="knowledge-open" data-document="${item.id}">${icon(item.symbol)}<b>${item.title}</b><span>${item.description}</span><small>定制包资料</small>${icon('right')}</button>`).join('') || '<p class="pk-empty">没有找到匹配的素材</p>'}</div>`;
  }

  function materialView(state,id) {
    if (id === 'asset-design') {
      return `<article class="pk-markdown"><h1>品牌设计包</h1><p>${escape(archive().shop || state.shop)}</p><h2>品牌视觉指南</h2><p>以自然、简洁的版式突出服装材质和细节。统一色彩、字体与留白，让买家快速确认款式。</p><div class="pk-palette"><i></i><i></i><i></i><i></i></div><h2>参考图与套图模板</h2><div class="pk-material-images">${[1,2,3].map(index => `<a href="assets/look-${index}.svg" download="品牌参考图-${index}.svg"><img src="assets/look-${index}.svg" alt="品牌参考图 ${index}"><span>${icon('download')}参考图 ${index}</span></a>`).join('')}</div></article>`;
    }
    return `<article class="pk-markdown"><h1>发品模板</h1><p>围绕本店代表商品整理的发品素材。下载后核对规格、价格与交期。</p><div class="pk-template-files">${publishingTemplates.map(template => `<a href="${template.url}" download="${template.name}">${icon('file')}<span>发品模板 ${template.id}.xlsx<small>Excel · 示例商品资料</small></span>${icon('download')}</a>`).join('')}</div></article>`;
  }

  function preview(state) {
    const id = state.knowledgePreview;
    const asset = ['asset-design','asset-publishing'].includes(id);
    const document = get(state,id);
    if (document?.format==='HTML') return '';
    if (!document && !asset) return '';
    const editable = document && id !== 'report';
    const editing = Boolean(editable && state.knowledgeEditing);
    const name = asset ? (id === 'asset-design' ? '品牌设计包' : '发品模板') : document.name;
    const editButton = editable ? `<button class="pk-icon-button" data-action="knowledge-edit" data-document="${escape(id)}" aria-label="编辑资料" aria-pressed="${editing}">${icon('edit')}</button>` : '';
    const tools = document
      ? `${editButton}<button class="pk-icon-button" data-action="knowledge-download" data-document="${escape(id)}" aria-label="下载资料">${icon('download')}</button>`
      : `${icon('folder')}<span>素材与附件</span>`;
    let body;
    if (asset) {
      body = materialView(state,id);
    } else if (editing) {
      body = `<form id="knowledge-edit-form">
        <p class="pk-edit-notice">保存后生成新版本，可在后续任务中引用。</p>
        <textarea id="knowledge-editor" name="content" aria-label="编辑文档内容" spellcheck="false" required>${escape(state.knowledgeDraft ?? document.content)}</textarea>
      </form>`;
    } else {
      body = `<article class="pk-markdown ps-stored-document">${markdown(document.content)}</article>
        <details class="pk-version-history"><summary>${icon('clock')}版本与修改来源</summary><p>v${escape(document.version)} · ${escape(document.updatedAt || '已归档')}<br>${escape(document.source)}</p></details>
        ${document.folder === 'strategy' ? consumption(state) : ''}`;
    }
    return `<aside class="pk-preview" aria-label="资料预览">
      <header class="pk-document-toolbar"><div>${tools}</div><button class="pk-icon-button" data-action="knowledge-close" aria-label="关闭资料预览">${icon('close')}</button></header>
      <div class="pk-document-meta"><span>${escape(name)}</span><small>${asset ? '定制包资料' : `v${escape(document.version)} · ${editing ? '编辑中' : '当前有效'}`}</small></div>
      <div class="pk-document-scroll">${body}</div>
      ${editing ? '<footer class="pk-editor-footer"><button class="btn" data-action="knowledge-cancel-edit">取消修改</button><button class="btn primary" type="submit" form="knowledge-edit-form">保存并生效</button></footer>' : ''}
    </aside>`;
  }

  function render(state = {}) {
    const folder = folders(state).find(item => item.id === state.libraryFolder);
    const personal = state.libraryTab !== 'materials';
    const all = documents(state);
    const content = personal ? `<nav class="pk-path" aria-label="知识库路径"><button data-action="knowledge-root">个人知识库</button>${folder ? `${icon('right')}<span>${escape(folder.name)}</span>` : ''}</nav><div class="pk-library-info">${icon('check')}已存好并解析 · 供国际站生意助手引用<span>${folder ? folder.label : 'Accio for U'}</span></div><div class="pk-table-scroll"><table class="pk-table"><thead><tr><th>名称</th><th>解析状态</th><th>版本</th><th>更新时间</th><th></th></tr></thead><tbody id="knowledge-rows">${rows(state)}</tbody></table></div><p class="pk-library-foot">${folder ? `共 ${all.filter(document => document.folder === folder.id).length} 份资料` : `${folders(state).length} 个资料文件夹 · 共 ${all.length} 份资料`} · 品牌设计包与 Excel 可在「素材与附件」查看</p>` : materials(state);
    return `<div class="pk-layout ${state.knowledgePreview ? 'has-preview' : ''}"><section class="pk-page" aria-labelledby="knowledge-title"><header class="pk-section-title"><div><h1 id="knowledge-title">知识库</h1><p>让每一次对话，都了解你的生意</p></div><label class="pk-search">${icon('search')}<input id="knowledge-search" aria-label="搜索知识库文件" placeholder="搜索文件" value="${escape(state.librarySearch || '')}"></label></header><nav class="pk-tabs" aria-label="知识库分类"><button data-action="knowledge-tab" data-tab="personal" class="${personal ? 'active' : ''}" aria-current="${personal ? 'page' : 'false'}">个人知识库</button><button data-action="knowledge-tab" data-tab="materials" class="${personal ? '' : 'active'}" aria-current="${personal ? 'false' : 'page'}">素材与附件</button></nav>${content}</section>${preview(state)}</div>`;
  }

  window.PLGKnowledge = {render,rows,documents,get,preview,publishingTemplates};
})();
