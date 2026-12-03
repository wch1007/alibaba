/* The material clarification shown inside an intelligent-publishing conversation. */
(() => {
  'use strict';

  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  }[character]));
  const templates = window.PLGKnowledge.publishingTemplates;
  const drafts = new Map();

  function draftFor(runId) {
    if (!drafts.has(runId)) drafts.set(runId, {});
    return drafts.get(runId);
  }

  function getTemplate(id) {
    return templates.find(item => item.id === String(id)) || null;
  }

  function render(run) {
    const draft = draftFor(run.id);
    const hasMaterials = window.PLGV3Model.hasPublishMaterials(run.prompt);
    return `<form class="v3-publish-clarify" id="v3-publish-clarify" data-run="${escape(run.id)}" aria-labelledby="v3-publish-clarify-title">
      <header><h3 id="v3-publish-clarify-title">请回复以继续</h3></header>
      <div class="v3-publish-clarify-body">
        <p>${hasMaterials ? '我已收到你提供的商品资料。请确认沿用现有素材，或补充其他资料后，我再整理草稿。' : '你想发布哪款商品？请先发来商品素材，我会根据这些资料整理草稿。'}</p>
        <ol>
          <li><strong>商品素材</strong><span>粘贴商品链接，或添加商品图片、Excel / CSV、PDF、素材压缩包。</span></li>
          <li><strong>商品信息</strong><span>如有，请一并补充商品名称、类目、规格、价格、MOQ 和交期。</span></li>
        </ol>
        <label class="v3-publish-reply-label" for="v3-publish-reply">回复内容</label>
        <textarea id="v3-publish-reply" name="reply" rows="4" placeholder="粘贴商品链接，或填写商品名称和规格…">${escape(draft.reply || '')}</textarea>
        <div class="v3-publish-upload">
          <label for="v3-publish-files">添加素材附件</label>
          <input id="v3-publish-files" name="materials" type="file" multiple accept="image/*,.xlsx,.xls,.csv,.zip,.pdf" aria-describedby="v3-publish-file-list">
          <span id="v3-publish-file-list" aria-live="polite">${escape((draft.files || []).map(file => file.name).join('、'))}</span>
        </div>
        <details class="v3-publish-templates" ${draft.templateId ? 'open' : ''}>
          <summary>使用知识库里的发品模板</summary>
          <div>${templates.map(template => {
            const selected = draft.templateId === template.id;
            return `<section class="v3-publish-template"><div><strong>${escape(template.productName)}</strong><a href="${template.url}" download="${template.name}">下载发品模板 ${template.id}</a></div><button type="button" data-action="v3-publish-use-template" data-run="${escape(run.id)}" data-template="${template.id}" aria-pressed="${selected}">${selected ? '已选 · 移除' : '使用这份模板'}</button></section>`;
          }).join('')}</div>
        </details>
        <p class="v3-publish-feedback" id="v3-publish-feedback" role="status"></p>
      </div>
      <footer><button type="submit">${hasMaterials ? '确认素材并继续' : '发送'}</button></footer>
    </form>`;
  }

  window.PLGV3Publishing = {render, getTemplate, draftFor, clearDraft:runId=>drafts.delete(runId), resetDrafts:()=>drafts.clear()};
})();
