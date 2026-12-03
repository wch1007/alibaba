# 王城昊的产品工作档案

从作者的个人背景进入 11 个产品项目，浏览场景 Demo、项目节奏、设计决策、真实原型配图和独立阅读稿。

[打开作品网站](https://wch1007.github.io/alibaba/)

## 本地浏览

直接用浏览器打开 `docs/index.html`。项目筛选、资料搜索、Demo 切换和 Markdown 下载均可离线使用。

## 编辑与构建

- `content/cases.json` 和 `content/fieldwork.json` 保存各项目叙述、里程碑与交互分支。
- `content/materials.json` 和 `content/posters.json` 保存文稿摘述、来源与配图信息。
- `content/records.json` 保存三类个人记录的公开导读和私库全文入口。GitHub 登录成功后会返回所选文档。
- `content/figures.json` 按项目关联语雀界面节选、图注和相关文章。`content/demos.json` 记录可独立打开的交互原型及演示数据说明。
- `docs/assets/` 保存作品站实际使用的素材。作者照片和早期产品设计图来自[王城昊个人作品集](https://wch1007.github.io/chenghaowang-web/)。
- 在仓库根目录运行 `python3 build.py` 重新生成页面并检查文档链接、图片和页内锚点。可以单独运行 `python3 check_links.py` 复核链接。GitHub Pages 使用 `main` 分支的 `/docs` 目录。

在[原型演示目录](https://wch1007.github.io/alibaba/demos/)可以操作语雀原型节选。项目页的“查看来源”通往相应的私有素材索引。
