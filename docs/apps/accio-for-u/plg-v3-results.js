(() => {
  const escape = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fileTarget=(id,f)=>'data-run="'+escape(id)+'" data-file="'+escape(f.name)+'"';
  const fileIcon=()=>'<span aria-hidden="true">▤</span>';
  function fileRecords(run) {
    if (!run || run.status !== 'complete') return [];
    const title=window.PLGV3Model.getTask(run.taskId)?.title || '任务';
    return [{name:title+' · 公开样例.md',type:'text/markdown',content:'# '+title+'\n\n此文件由原型中的演示任务生成。\n\n核对目标与统计范围，检查结果，然后记录下一步行动。'}];
  }
  function conversationFiles(turns) {
    const byName = new Map();
    for (const run of turns.filter(turn => turn.status === 'complete')) {
      for (const file of fileRecords(run)) byName.set(file.name,{run,file});
    }
    return byName.size ? `<ul class="v3-conversation-file-list">${[...byName.values()].map(({run,file}) => `
      <li><button type="button" data-action="v3-preview-result" ${fileTarget(run.id,file)} title="${escape(file.name)}">${fileIcon(file)}<span>${escape(file.name)}</span></button></li>`).join('')}</ul>`
      : '<p class="v3-conversation-no-files">本会话暂无产物。</p>';
  }

  function preview(run, name) {
    if (run?.status !== 'complete') return null;
    const file = fileRecords(run).find(item => item.name === name);
    if (!file) return null;
    const content = file.rows
      ? table(file.rows[0],file.rows.slice(1),file.name)
      : file.type?.startsWith('text/html')
        ? `<iframe sandbox title="${escape(file.name)}" tabindex="-1" srcdoc="${escape(file.content)}"></iframe>`
        : `<pre>${escape(file.content)}</pre>`;
    return {...file,content};
  }


  function render(run) {
    return '<section class="v3-flow-card"><h3>任务结果 · 公开样例</h3><p>示例任务已完成，可打开或下载本次会话中的示例文档。</p>'+conversationFiles([run])+'</section>';
  }
  window.PLGV3Results={render,files:fileRecords,conversationFiles,preview};
})();