(() => {
  const body = '<article><h1>店铺诊断报告 · 公开样例</h1><p>示例店铺本期访客 120 人，收到 8 条询盘。</p><h2>下一步</h2><p>按来源比较询盘占比，检查重点商品的信息完整度。</p></article>';
  window.PLGDiagnosis = {sources: [], render: () => body, plainText: () => '店铺诊断报告 · 公开样例：120 位访客，8 条询盘。', htmlDocument: () => '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>店铺诊断报告 · 公开样例</title>'+body+'</html>'};
})();