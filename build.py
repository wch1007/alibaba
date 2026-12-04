"""Generate the public project knowledge base and its permanent document URLs."""
import json
import re
from html import escape
from pathlib import Path
from urllib.parse import quote, urlencode

from check_links import check_site


ROOT = Path(__file__).resolve().parent
OUT = ROOT / "docs"


def load(name):
    return json.loads((ROOT / "content" / (name + ".json")).read_text(encoding="utf-8"))


cases = load("cases") + load("fieldwork")
by_slug = {p["slug"]: p for p in cases}
materials = load("materials") + load("posters")
records = load("records")
perspective_title, *perspective_paragraphs = (ROOT / "content" / "accio-work.txt").read_text(encoding="utf-8").strip().split("\n\n")
perspective_path = "records/accio-work.html"
figures = load("figures")
demos = load("demos")
plan = load("workstreams")
streams = {w["slug"]: w for w in plan["projects"]}
phases = plan["phases"]
stream_assets = load("workstream-materials")
metrics = load("metrics")
apps = load("prototypes")
phase_names = {key: phase["title"] for phase in phases for key in phase["projects"]}
e = escape


def write(path, data):
    target = OUT / path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(data, encoding="utf-8")


def private_login(path):
    target = "/wch1007/alibaba-work-archive/blob/main/" + quote(path, safe="/")
    return "https://github.com/login?" + urlencode({"return_to": target})


def source_documents(sources):
    by_path = {}
    for source in sources:
        by_path.setdefault(source["path"], source["title"])
    if not by_path:
        return ""
    links = "".join(f'<li><a data-document="{e(path,quote=True)}" href="{private_login(path)}">{e(title)}</a></li>' for path,title in by_path.items())
    return f'<div class="document-refs"><h3>参考文档（私有）</h3><ul>{links}</ul></div>'


def icon(name):
    return f'<i class="ic ic-{name}" aria-hidden="true"></i>'


def shell(title, body, root="", active="", desc="", project=None):
    def nav(label, target, glyph, selected):
        current = ' aria-current="page"' if selected else ""
        return f'<a href="{root}{target}"{current}>{icon(glyph)}<span>{e(label)}</span></a>'

    pages = [("知识库首页", "index.html", "home", "home"), ("文档索引", "library.html", "files", "materials"),
             ("原型演示", "demos/index.html", "demo", "demos"),
             ("个人工作记录", "records/index.html", "doc", "records"), ("个人背景", "about.html", "person", "about")]
    top_links = "".join(nav(label,target,glyph,active == key) for label,target,glyph,key in pages)
    project_links = "".join('<div class="tree-phase">'+e(phase["title"])+'</div>'+ "".join(
        nav(streams[key].get("nav",streams[key]["title"]),"workstreams/"+key+".html","folder",project == key)
        for key in phase["projects"]) for phase in phases)
    description = e(desc or "王城昊的产品项目、工作文档和原型演示。",quote=True)
    return f'''<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="{description}"><meta name="theme-color" content="#ffffff">
<title>{e(title)} · 望城产品知识库</title><link rel="stylesheet" href="{root}style.css"><script src="{root}site.js" defer></script></head>
<body><a class="skip" href="#main">跳至正文</a>
<header class="appbar"><button class="menu-toggle" type="button" aria-label="打开目录" aria-expanded="false" aria-controls="sidebar">☰</button>
<a class="brand" href="{root}index.html"><span class="brandmark" aria-hidden="true"></span>望城工作空间</a><span class="app-divider"></span><span class="app-name">产品知识库</span>
<a class="global-search" href="{root}library.html#library-search">{icon("search")}<span>搜索文档</span></a><a class="avatar" href="{root}about.html" aria-label="王城昊的个人背景">望</a></header>
<div class="workspace"><aside class="sidebar" id="sidebar" aria-label="知识库目录"><div class="side-caption">工作空间</div><nav aria-label="页面导航">{top_links}<!-- LOCAL_NAV --></nav>
<div class="side-heading"><span>项目目录</span><a href="{root}projects/index.html" aria-label="查看项目目录">{len(streams)}</a></div><nav class="project-tree" aria-label="项目目录">{project_links}</nav></aside>
<div class="canvas"><main class="wrap" id="main">{body}</main><footer class="wrap foot"><span>王城昊 · 产品知识库</span><a href="{root}library.html">文档索引</a></footer></div></div>
<dialog class="image-viewer" aria-label="配图预览"><header><strong>配图预览</strong><button type="button" data-close>关闭</button></header><img alt=""><p></p></dialog></body></html>'''


def crumb(label, target=None, current=None):
    first = f'<a href="{target}">{e(label)}</a>' if target else e(label)
    last = f'<span aria-hidden="true">/</span>{e(current)}' if current else ""
    return f'<div class="breadcrumbs">{first}{last}</div>'


def doc_row(href, kind, title, detail):
    return f'<a class="materialrow" href="{e(href,quote=True)}"><span class="type">{e(kind)}</span><strong>{e(title)}</strong><small>{e(detail)}</small></a>'


def pagehead(title, description=""):
    description = f'<p>{e(description)}</p>' if description else ""
    return f'<div class="pagehead"><h1>{e(title)}</h1>{description}</div>'


def filters(values):
    return '<div class="filters" aria-label="分类筛选">' + ''.join(
        f'<button type="button" data-filter="{e(v)}" aria-pressed="{str(i == 0).lower()}">{e(v)}</button>'
        for i,v in enumerate(["全部"] + values)) + '</div>'


def project_figures(slug):
    return [f for f in figures if f["project"] == slug]


def project_demo(slug):
    return next((d for d in demos if d["project"] == slug), None)


def stream_links(keys, root):
    return "".join(doc_row(root+"workstreams/"+key+".html","项目",streams[key]["title"],phase_names[key]) for key in keys)


def related_streams(topic):
    return [key for key, stream in streams.items() if topic in stream["legacy"]]


def probation_figure(root):
    file=root+"assets/probation-timeline.jpg"
    return f'<figure class="sourcefigure"><a data-zoom href="{file}"><img src="{file}" alt="试用期成长时间线，从 7 月入职到 10 月答辩" loading="lazy"></a><figcaption>2026 年 7 月至 10 月 · 试用期工作时间线</figcaption></figure>'


def product_approach(root):
    items = []
    for item in plan["approach"]:
        url = root + "workstreams/" + item["project"] + ".html"
        items.append(f'<li><h3><span>{e(item["layer"])}</span>{e(item["question"])}</h3><p>{e(item["answer"])}</p><a class="textlink" href="{url}">{e(item["link"])}</a></li>')
    return f'<section class="approach" aria-labelledby="product-thinking"><header class="sectiontop"><h2 id="product-thinking">面向商家的 ToB AI 产品设计</h2><a class="textlink" href="{root}{perspective_path}">{e(perspective_title)}</a></header><ul>'+''.join(items)+'</ul></section>'


def phase_directory(root):
    sections = []
    for phase in phases:
        group = []
        for key in phase["projects"]:
            stream = streams[key]
            image = stream_assets[key]["cover"]
            group.append(f'<a class="stream-card" href="{root}workstreams/{key}.html"><img loading="lazy" alt="" src="{root}assets/{e(image)}"><div><h3>{e(stream["title"])}</h3><p>{e(stream["summary"])}</p></div></a>')
        evidence = ('<details class="phase-evidence"><summary>查看答辩中的时间线</summary>'+probation_figure(root)+'</details>') if phase["id"]=="before-october" else ""
        sections.append(f'<section class="phase-block" id="{phase["id"]}"><header><h2>{e(phase["title"])}</h2><span>{e(phase["period"])}</span></header><div class="stream-grid">{"".join(group)}</div>{evidence}</section>')
    return "".join(sections)


def metric_cards(m):
    cards = []
    for label, value, context in m["highlights"]:
        caption = f'<dd class="metric-caption">{e(context)}</dd>' if context else ""
        cards.append(f'<div><dt>{e(label)}</dt><dd>{e(value)}</dd>{caption}</div>')
    return f'<section class="metric-summary" id="metrics"><header><h2>核心指标</h2><span>{e(m["period"])}</span></header><dl>{"".join(cards)}</dl><a href="#metric-details">查看指标明细与原图 ↓</a></section>'


def metric_table(group):
    headers = "".join(f'<th scope="col">{e(h)}</th>' for h in group["columns"])
    rows = []
    for label, *cells in group["rows"]:
        rows.append(f'<tr><th scope="row">{e(label)}</th>' + "".join(f'<td>{e(cell)}</td>' for cell in cells) + "</tr>")
    return f'<div class="metric-scroll" role="region" aria-label="{e(group["title"],quote=True)}" tabindex="0"><table><caption>{e(group["title"])}</caption><thead><tr>{headers}</tr></thead><tbody>{"".join(rows)}</tbody></table></div>'


def metric_evidence(m):
    groups = [[] for group in m["groups"]]
    for fig in m["figures"]:
        uri = "../assets/" + fig["file"]
        groups[fig["group"]].append(f'<figure class="metric-figure"><a data-zoom href="{uri}"><img loading="lazy" width="{fig["width"]}" height="{fig["height"]}" src="{uri}" alt="{e(fig["alt"],quote=True)}"></a><figcaption><strong>{e(fig["title"])}</strong><span>{e(fig["caption"])}</span><a class="textlink" href="{uri}" target="_blank" rel="noopener">打开原尺寸图片 ↗</a></figcaption></figure>')
    details = "".join("".join(charts)+metric_table(group) for charts, group in zip(groups, m["groups"]))
    notes = "".join(f'<p class="metric-note">{e(note)}</p>' for note in m.get("notes", []))
    return f'<section class="metric-details" id="metric-details"><h2>指标明细与原图</h2>{details}{notes}</section>'


def record_metrics(slug):
    if slug == "okr":
        return '<section class="metric-details" id="targets"><h2>四个项目的共同 OKR</h2>' + metric_table(metrics["shared"]) + '</section>'
    if slug == "probation":
        group = {"title":"10 月答辩 · 三项工作的验证结果","columns":["项目","答辩指标","验证范围"],"rows":[]}
        for key in phases[0]["projects"]:
            m = metrics["projects"][key]
            label, value, _ = m["highlights"][0]
            group["rows"].append([streams[key]["title"], label + " " + value, m.get("probation_period", m["period"])])
        return '<section class="metric-details" id="targets"><h2>答辩结果</h2>' + metric_table(group) + '</section>'
    return ""


def workstream_page(w):
    key = w["slug"]
    asset = stream_assets[key]
    m = metrics["projects"][key]
    record = "probation" if key in phases[0]["projects"] else "okr"
    entries = [("metrics","核心指标"),("context","产品切入点"),("my-work","我的工作"),("decisions","产品取舍"),("metric-details","指标明细与原图"),("demo","产品演示"),("milestones","项目节奏"),("sources","项目资料")]
    links = "".join(f'<a class="button outline" href="../{e(url,quote=True)}">{e(title)} ↗</a>' for title,url in asset["links"])
    gallery_items = [next(f for f in figures if f["file"]==file) for file in asset["figures"]]
    gallery = figure_gallery(gallery_items)
    screen = ""
    if asset.get("screen"):
        screen = f'<figure class="app-shot"><a href="../{e(asset["links"][0][1],quote=True)}"><img src="../assets/{asset["cover"]}" alt="{e(asset["screen"])}"></a><figcaption>{e(asset["screen"])} · 公开演示截图</figcaption></figure>'
    timeline_rows = [(m["when"],m["title"],m["summary"]) for m in w["milestones"]]
    work = "".join(f'<li><strong>{e(item["title"])}</strong><p>{e(item["body"])}</p></li>' for item in w["work"])
    result = f'<p class="work-impact"><strong>综合成效</strong>{e(w["work_result"])}</p>' if w.get("work_result") else ""
    choices = "".join(f'<p>{e(point)}</p>' for point in w["tradeoffs"])
    sources = [{"path":path,"title":label} for label,path in m["sources"]] + w["sources"] + [f["source"] for f in gallery_items]
    references = source_documents(sources)
    record_label = "四个项目的共同 OKR" if record == "okr" else "三个项目的答辩结果"
    files = "".join(reading_link(next(m for m in materials if m["slug"]==slug),"../") for slug in asset["readings"])
    topics = "".join(doc_row("../projects/"+slug+".html","专题",by_slug[slug]["title"],"专题资料") for slug in w["legacy"] if slug!="onboarding")
    raw = private_login("项目主线/"+key+".md")
    return f'''{crumb("项目目录","../projects/index.html",phase_names[key])}<header class="project-lead"><h1>{e(w["title"])}</h1><p>{e(w["summary"])}</p></header>
<div class="doc-layout"><article class="reading">{metric_cards(m)}<div class="decision-brief">
<section id="context"><h2>产品切入点</h2><p>{e(w["background"])}</p></section>
<section id="my-work"><h2>我的工作</h2><div><ol class="work-list">{work}</ol>{result}</div></section>
<section id="decisions"><h2>产品取舍</h2><div>{choices}</div></section></div>
{metric_evidence(m)}<section id="demo"><h2>产品演示</h2><div class="actions">{links}</div>{screen}{gallery}</section>
<section id="milestones"><h2>项目节奏</h2>{timeline({"milestones":timeline_rows})}</section>
<section id="sources"><h2>项目资料</h2>{files}{topics}<a class="textlink" href="../records/{record}.html#targets">{record_label}</a>{references}<div class="sourcebox"><a class="textlink" data-stream-source="{key}" href="{raw}">查看本项目的语雀原文与源码（私有）</a></div></section></article>{outline(entries)}</div>'''


def home():
    quick = ''.join(f'<a href="records/{r["slug"]}.html">{icon("doc")}<strong>{e(r["title"])}</strong></a>' for r in records)
    return f'''{crumb("工作空间","index.html","知识库首页")}
<section class="hero"><div><p class="role">阿里国际 · Accio Work</p><h1>王城昊 <span lang="en">Caelen Wang</span></h1><p class="job">AI 产品经理</p>
<p class="intro">我在阿里国际做商家经营助手，从店铺数据和经营分析 Skill 做到商家每天使用的工作台。毕业于清华大学和华盛顿大学 GIX，曾参与机器人与端侧 AI 产品设计。</p>
<div class="actions"><a class="button" href="#projects">浏览项目档案</a><a class="textlink" href="demos/index.html">原型演示</a><a class="textlink" href="about.html">个人背景</a></div></div>
<figure class="portrait"><img src="assets/accio-speaking-v2.webp" alt="王城昊在阿里国际介绍 Accio Work" fetchpriority="high"><figcaption>Accio Work 产品分享</figcaption></figure></section>
{product_approach("")}
<!-- PRIVATE_STRIP_BEGIN --><section class="sourcebar" aria-label="个人重点档案"><h2>个人工作记录</h2><div>{quick}</div></section><!-- PRIVATE_STRIP_END -->
<section id="projects" class="projects">{phase_directory("")}</section>'''


def scenario_demo(p):
    d = p["demo"]
    buttons, panels = [], []
    for i,(label,title,body,steps) in enumerate(d["choices"]):
        buttons.append(f'<button type="button" class="choice" data-choice="{i}" aria-pressed="{str(i==0).lower()}">{e(label)}</button>')
        editor = f'<label class="editor">推荐问题草稿<textarea rows="2">{e(title)}</textarea></label>' if p["slug"]=="onboarding" else ""
        checklist = "".join("<li>"+e(step)+"</li>" for step in steps)
        panels.append(f'<section class="result" data-result="{i}" {"" if i==0 else "hidden"}><h3>{e(title)}</h3><p>{e(body)}</p><ul class="tokens">{checklist}</ul>{editor}</section>')
    return f'<section class="demobox" aria-label="场景演示"><div class="demo-intro"><h3>{e(d["name"])}</h3><p>{e(d["question"])}</p></div><div class="choices">{"".join(buttons)}</div><div aria-live="polite">{"".join(panels)}</div></section>'


def source_figure(f, root="../"):
    image = root+"assets/"+f["file"]
    return f'<figure class="sourcefigure"><a data-zoom href="{e(image)}"><img src="{e(image)}" loading="lazy" alt="{e(f["title"],quote=True)}"></a><figcaption><strong>{e(f["title"])}</strong><span>{e(f["caption"])}</span></figcaption></figure>'


def figure_gallery(items):
    if not items:
        return ""
    buttons, panels = [], []
    for i,f in enumerate(items):
        buttons.append(f'<button type="button" data-figure-choice="{i}" aria-pressed="{str(i==0).lower()}">{e(f["title"])}</button>')
        panels.append(f'<div data-figure-panel="{i}" {"" if i==0 else "hidden"}>{source_figure(f)}</div>')
    controls = '<div class="figure-choices" aria-label="选择原型截图">'+''.join(buttons)+'</div>' if len(items)>1 else ""
    return '<section class="figure-set" id="figures"><h3>语雀原型配图</h3>'+controls+''.join(panels)+'</section>'


def prototype(d):
    if not d:
        return ""
    target = "../"+d["file"]
    return f'''<div class="prototype"><div class="proto-heading"><div><span class="type">交互原型</span><h3>{e(d["title"])}</h3></div><a class="textlink" href="{e(target)}" target="_blank" rel="noopener">独立打开 Demo</a></div>
<p>{e(d["caption"])}</p><iframe loading="lazy" sandbox="allow-scripts" referrerpolicy="no-referrer" src="{e(target)}" title="{e(d["title"],quote=True)}"></iframe>
</div>'''


def demo_directory():
    cards=[]
    for d in demos:
        slug=d["project"]
        cards.append(f'''<article class="demo-card"><a class="demo-cover" href="../{d["file"]}"><img src="../assets/{d["preview"]}" loading="lazy" alt="{e(d["title"],quote=True)}"></a>
<div><span class="type">{e(by_slug[slug]["title"])}</span><h2>{e(d["title"])}</h2><p>{e(d["caption"])}</p><div class="actions">
<a class="button outline" href="../{d["file"]}">打开原型</a><a class="textlink" href="../projects/{slug}.html#demo">项目说明</a></div></div></article>''')
    full = []
    for app in apps:
        url = "../"+e(app["path"],quote=True)
        full.append(f'<article class="demo-card"><a class="demo-cover" href="{url}"><img src="../assets/{app["image"]}" alt="{e(app["title"])}界面" loading="lazy"></a><div><h2>{e(app["title"])}</h2><p>{e(app["description"])}</p><a class="button outline" href="{url}">打开演示</a></div></article>')
    return (crumb("工作空间","../index.html","原型演示")+pagehead("原型演示","店铺与经营指标使用示例数据。")
            +'<div class="demo-library">'+''.join(full)+f'</div><div class="sourcebox"><a href="{private_login("原型源码/README.md")}" data-code-directory>查看代码组全部 8 个仓库的源码清单（私有）</a></div><h2 class="library-section">语雀文档中的交互片段</h2><div class="demo-library">'+''.join(cards)+'</div>')


def reading_link(m, root):
    kind = "图文" if m.get("image") else "文档"
    return doc_row(root+"reading/"+m["slug"]+".html",kind,m["title"],m["date"])


def outline(entries):
    return '<nav class="outline-nav" aria-label="本文目录"><strong>本文目录</strong>'+''.join(f'<a href="#{key}">{label}</a>' for key,label in entries)+'</nav>'


def timeline(p):
    return '<ol class="timeline">'+''.join(f'<li><span>{e(date)}</span><div><h3>{e(title)}</h3><p>{e(text)}</p></div></li>' for date,title,text in p["milestones"])+'</ol>'


def decisions(p):
    return "".join(f'<h3>{e(t)}</h3><p>{e(s)}</p>' for t,s in p["decisions"])


def source_list(p):
    return '<ul>'+''.join('<li>'+e(r)+'</li>' for r in p["references"])+'</ul>'


def project_page(p):
    slug = p["slug"]
    imgs = project_figures(slug)
    d = project_demo(slug)
    references = source_documents([f["source"] for f in imgs] + ([d["source"]] if d else []))
    entries = [("context","商家场景"),("decisions","设计决策"),("demo","产品演示")]
    entries += ([("figures","原型配图")] if imgs else []) + [("milestones","项目节奏"),("sources","项目资料")]
    files = "".join(reading_link(m,"../") for m in materials if m["project"] == slug)
    files += doc_row("../notes/"+slug+".html","笔记","阅读项目笔记","网页全文")
    login = private_login("项目索引/"+slug+".md")
    original = f'<div class="sourcebox"><a class="textlink" href="{login}">语雀全文与业务附件（私有）</a></div>'
    return f'''{crumb("项目目录","../projects/index.html",p["group"])}
<div class="casehead"><div class="headmeta"><span>{e(p["group"])}</span><span>{e(p["period"])}</span></div><h1>{e(p["title"])}</h1><p>{e(p["summary"])}</p></div>
<div class="doc-layout"><div class="reading"><section id="context"><h2>商家场景</h2><p>{e(p["background"])}</p></section>
<section id="decisions"><h2>设计决策</h2>{decisions(p)}</section><section id="demo"><h2>产品演示</h2>{prototype(d)}{figure_gallery(imgs)}{scenario_demo(p)}</section>
<section id="milestones"><h2>项目节奏</h2>{timeline(p)}</section>
<section id="sources"><h2>项目资料</h2>{files}<h3>项目文档</h3>{source_list(p)}{references}<!-- PRIVATE_SOURCE_BEGIN -->{original}<!-- PRIVATE_SOURCE_END --><!-- LOCAL_PROJECT --></section></div>{outline(entries)}</div>'''


def note_page(p):
    sections = [("context","项目背景"),("milestones","项目节奏"),("decisions","设计决策"),("sources","参考文档")]
    return f'''{crumb("文档索引","../library.html",p["title"])}{pagehead(p["title"]+" · 项目笔记",p["summary"])}
<div class="doc-layout"><article class="article"><section id="context"><h2>项目背景</h2><p>{e(p["background"])}</p></section>
<section id="milestones"><h2>项目节奏</h2>{timeline(p)}</section><section id="decisions"><h2>设计决策</h2>{decisions(p)}</section><section id="sources"><h2>参考文档</h2>{source_list(p)}</section>
<div class="actions"><a class="button outline" href="../projects/{p["slug"]}.html#demo">查看产品演示</a><a class="textlink" href="{p["slug"]}.md" download>下载 Markdown</a></div></article>{outline(sections)}</div>'''


def record_page(r):
    record_heading = {"okr":"目标与产品动作","performance":"绩效衡量维度","probation":"试用期工作重点"}[r["slug"]]
    originals = "".join(f'<a class="materialrow" data-record-original="{key}" href="{private_login("records/"+key+".md")}"><span class="type">原文</span><strong>{e(title)}</strong><small>登录 GitHub 阅读</small></a>' for key,title in r["sources"])
    related = stream_links(phases[0]["projects"] if r["slug"]=="probation" else (
        phases[1]["projects"] if r["slug"]=="okr" else list(streams)), "../")
    target = record_metrics(r["slug"])
    entries = [("overview",record_heading)] + ([("targets","指标对照")] if target else []) + [("related","相关项目"),("originals","语雀原文归档")]
    return f'''{crumb("个人工作记录","index.html",r["title"])}{pagehead(r["title"],r["summary"])}
<div class="doc-layout"><article class="article"><section id="overview"><h2>{e(record_heading)}</h2>{''.join('<p>'+e(t)+'</p>' for t in r["paragraphs"])}</section>
{target}<section id="related"><h2>相关项目</h2>{related}</section>
<section id="originals"><h2>语雀原文归档</h2>{probation_figure("../") if r["slug"]=="probation" else ""}{originals}</section>
</article>{outline(entries)}</div>'''


def library():
    entries = []
    def add(group,search,row):
        entries.append(f'<div data-item data-group="{e(group)}" data-search="{e(search,quote=True)}">{row}</div>')
    for phase in phases:
        for key in phase["projects"]:
            w=streams[key]
            add(phase["title"],w["title"]+" "+w["summary"],doc_row("workstreams/"+key+".html","项目",w["title"],phase["title"]))
    for m in materials:
        keys=[key for key,asset in stream_assets.items() if m["slug"] in asset["readings"]]
        owners=" ".join(streams[key]["title"] for key in keys)
        add("专题资料",owners+" "+m["source"]+" "+" ".join(m["paragraphs"]),reading_link(m,""))
    for p in cases:
        owners=" ".join(streams[key]["title"] for key in related_streams(p["slug"]))
        add("专题资料",owners+" "+p["summary"],doc_row("projects/"+p["slug"]+".html","专题",p["title"],"专题资料"))
    for r in records:
        add("个人记录",r["summary"],doc_row("records/"+r["slug"]+".html","档案",r["title"],"个人工作记录"))
    add("个人记录"," ".join(perspective_paragraphs),doc_row(perspective_path,"随笔",perspective_title,"产品思考"))
    return f'''{crumb("工作空间","index.html","文档索引")}{pagehead("文档索引")}
<section data-collection class="library"><label class="searchlabel">{icon("search")}<input id="library-search" type="search" aria-label="搜索文档" placeholder="搜索标题、项目或正文关键词" data-searchbox></label>
{filters([p["title"] for p in phases]+["专题资料","个人记录"])}<div class="list-head"><span>类型</span><span>文档名称</span><span>时间 / 分类</span></div><div class="readinglist">{''.join(entries)}</div>
<p data-empty hidden>没有匹配的文档，请调整关键词或筛选条件。</p></section>'''


def article(m):
    p=by_slug[m["project"]]
    image=""
    if m.get("image"):
        image=source_figure({"title":m["title"],"caption":m.get("caption",""),"file":m["image"]})
    items = [f for f in project_figures(p["slug"]) if f.get("reading")==m["slug"]]
    added = "".join(source_figure(f) for f in items)
    references = source_documents(m.get("sources", []) + [f["source"] for f in items])
    source_title = "" if m.get("sources") else f'<p class="reading-source">{e(m["source"])}</p>'
    owners=[key for key,asset in stream_assets.items() if m["slug"] in asset["readings"]]
    related=stream_links(owners,"../") if owners else doc_row("../projects/"+p["slug"]+".html","专题",p["title"],"相关演示与资料")
    return f'''{crumb("文档索引","../library.html",p["title"])}<article class="article single"><div class="headmeta"><span>{e(p["title"])}</span><span>{e(m["date"])}</span></div>
{pagehead(m["title"])}{''.join('<p>'+e(t)+'</p>' for t in m["paragraphs"])}{added}{image}{related}{references}{source_title}</article>'''


def about():
    return f'''{crumb("工作空间","index.html","个人背景")}{pagehead("个人背景","王城昊（望城） · Caelen Wang")}
<div class="aboutgrid"><div><h2>产品工作经历</h2><p>2026 年 7 月加入阿里国际 Accio Work，负责面向外贸商家的 AI 产品。工作范围包括店铺经营分析、商家策略、经营看板与 Agent 质量评测。</p>
<p>早期参与桌面机器人的产品定义与交互原型设计，并参与 AI2 Pyroscope 林地机器人和端侧 AI 健康管理项目。</p><h2>教育背景</h2>
<p>清华大学工学本科、数据科学与信息技术硕士，华盛顿大学 GIX 科技创新硕士（MSTI）。</p><a class="textlink" href="index.html#projects">查看产品项目</a></div>
<figure><img src="assets/gix-graduation.webp" alt="王城昊参加华盛顿大学 GIX 毕业典礼"><figcaption>华盛顿大学 GIX 毕业典礼</figcaption></figure></div>
<div class="aboutgallery"><figure><img src="assets/tangwen-product.webp" alt="桌面机器人产品设计图"><figcaption>桌面机器人产品设计</figcaption></figure>
<figure><img src="assets/accio-work-portrait.webp" alt="王城昊在星途计划活动中发言"><figcaption>阿里国际产品分享</figcaption></figure></div>
<div class="actions"><a class="button outline" href="records/index.html">个人工作记录</a><a class="textlink" href="https://wch1007.github.io/chenghaowang-web/">个人作品集</a></div>'''


def validate_content():
    ids = [key for phase in phases for key in phase["projects"]]
    assert len(ids) == len(set(ids)) == len(streams) and set(ids) == set(stream_assets) == set(streams)
    assert set(ids) == set(metrics["projects"])
    for m in metrics["projects"].values():
        assert len(m["highlights"]) == 3 and m["groups"] and m["sources"]
        for group in m["groups"] + [metrics["shared"]]:
            assert group["rows"] and all(len(row) == len(group["columns"]) for row in group["rows"])
        for fig in m["figures"]:
            assert fig["alt"] and fig["caption"] and (OUT/"assets"/fig["file"]).is_file()
            assert 0 <= fig["group"] < len(m["groups"])
    for w in streams.values():
        assert set(w["legacy"]) <= by_slug.keys()
    for w in streams.values():
        assert w["work"] and w["tradeoffs"] and w["sources"]
        assert all(item["title"] and item["body"] for item in w["work"])
        for source in w["sources"]:
            assert re.fullmatch(r"(?:requirements|records)/[a-z0-9-]+\.md",source["path"])
    assert all(item["project"] in streams for item in plan["approach"])
    assert len(cases)==len(by_slug)
    assert len({m["slug"] for m in materials})==len(materials)
    for item in figures+demos:
        assert item["source"]["title"] and re.fullmatch(r"requirements/[a-z0-9-]+\.md",item["source"]["path"])
    for m in materials+figures+demos:
        assert m["project"] in by_slug
    for m in materials:
        assert re.fullmatch(r"[a-z0-9-]+",m["slug"])
        if m.get("image"):
            assert (OUT/"assets"/m["image"]).is_file()
    for f in figures:
        assert (OUT/"assets"/f["file"]).is_file()
        if f.get("reading"):
            assert any(m["slug"]==f["reading"] and m["project"]==f["project"] for m in materials)
    for d in demos:
        assert (OUT/d["file"]).is_file() and (OUT/"assets"/d["preview"]).is_file()


def build():
    validate_content()
    write("index.html",shell("知识库首页",home(),active="home"))
    write("about.html",shell("个人背景",about(),active="about"))
    write("library.html",shell("文档索引",library(),active="materials"))
    write("demos/index.html",shell("原型演示",demo_directory(),"../","demos"))
    write("projects/index.html",shell("项目目录",crumb("工作空间","../index.html","项目目录")+pagehead("项目目录")+product_approach("../")+phase_directory("../"),"../","projects"))
    for key,w in streams.items():
        write("workstreams/"+key+".html",shell(w["title"],workstream_page(w),"../","projects",w["summary"],key))
    for r in records:
        write("records/"+r["slug"]+".html",shell(r["title"],record_page(r),"../","records",r["summary"]))
    paragraphs = "".join("<p>"+e(paragraph)+"</p>" for paragraph in perspective_paragraphs)
    perspective = crumb("个人工作记录","index.html",perspective_title) + '<article class="article single">'+pagehead(perspective_title)+paragraphs+'</article>'
    write(perspective_path,shell(perspective_title,perspective,"../","records",perspective_paragraphs[0]))
    indexes = [
        ("records","个人工作记录","records",[(r["slug"],"档案",r["title"],"导读与原件") for r in records] + [("accio-work","随笔",perspective_title,"产品思考")]),
        ("reading","产品文档","materials",[(m["slug"],"图文" if m.get("image") else "文档",m["title"],m["date"]) for m in materials]),
        ("notes","项目笔记","materials",[(p["slug"],"笔记",p["title"],p["period"]) for p in cases]),

    ]
    for folder,title,active,items in indexes:
        rows="".join(doc_row(slug+".html",kind,name,detail) for slug,kind,name,detail in items)
        write(folder+"/index.html",shell(title,crumb("工作空间","../index.html",title)+pagehead(title)+rows,"../",active))
    for p in cases:
        slug=p["slug"]
        write("projects/"+slug+".html",shell(p["title"],project_page(p),"../","projects",p["summary"],slug))
        write("notes/"+slug+".html",shell(p["title"]+" · 项目笔记",note_page(p),"../","materials",p["summary"]))
        blocks=["# "+p["title"],p["summary"],"## 项目背景",p["background"],"## 项目节奏"]
        blocks += [f'- **{t} · {n}**　{s}' for t,n,s in p["milestones"]]
        blocks += ["## 设计决策"] + [f'### {t}\n\n{s}' for t,s in p["decisions"]]
        blocks += ["## 参考文档"] + ["- "+ref for ref in p["references"]]
        write("notes/"+slug+".md","\n\n".join(blocks)+"\n")
    for m in materials:
        write("reading/"+m["slug"]+".html",shell(m["title"],article(m),"../","materials"))
    check_site(OUT)


if __name__=="__main__":
    build()
