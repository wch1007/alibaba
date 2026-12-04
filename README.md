# 王城昊的产品工作档案

[浏览网站](https://wch1007.github.io/alibaba/) · [按阶段查看项目](https://wch1007.github.io/alibaba/projects/) · [操作产品 Demo](https://wch1007.github.io/alibaba/demos/)

试用期按答辩中的三项工作组织。2026 年 10 月起分为预跑定制包、AI经营看板、主动动态推荐和新手 onboarding 任务。每个项目关联演示、语雀配图、里程碑和具体资料。个人 OKR、绩效材料和试用期汇报从首页进入。

## 维护

- [《我理解的 Accio Work》原稿](content/accio-work.txt)可直接续写。首行为标题，正文按空行分段。运行站点构建后会同步更新文章和文档索引。
- `content/workstreams.json` 管理阶段、项目、背景和里程碑。`content/workstream-materials.json` 关联具体 Demo、图片和阅读材料。
- `content/metrics.json` 保存项目指标、时间范围、原图与来源。试用期按答辩读数展示，FY27 S2 按基线、参照值和目标展示。
- `content/prototypes.json` 和 `docs/apps/` 保存从项目代码迁移的公开演示入口和运行文件。演示使用示例数据。企业代码组的源码提交和来源记录存放在私有工作档案。
- `content/cases.json`、`fieldwork.json`、`materials.json`、`posters.json`、`figures.json`、`demos.json` 和 `records.json` 提供专题资料、原型片段与个人档案导读。
- 在仓库根目录运行 `python3 build.py` 生成站点并校验站内链接，运行 `python3 -m http.server --directory docs` 在本地浏览。
- GitHub Pages 从 `main` 分支的 `/docs` 发布。历史专题页继续使用原有 URL。
