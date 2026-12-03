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
figures = load("figures")
demos = load("demos")
groups = ["经营产品", "产品基础", "调研与实践"]
e = escape


def write(path, data):
    target = OUT / path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(data, encoding="utf-8")


def private_login(path):
    target = "/wch1007/alibaba-work-archive/blob/main/" + quote(path, safe="/")
    return "https://github.com/login?" + urlencode({"return_to": target})


def evidence_link(project, kind, key):
    url=private_login("references/"+project+".md")
    return f' · <a class="evidence-link" data-source-kind="{kind}" data-source-key="{e(key,quote=True)}" href="{url}">查看来源（私有）</a>'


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
    project_links = "".join(nav(p["title"],"projects/"+p["slug"]+".html","folder",project == p["slug"]) for p in cases)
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
<div class="side-heading"><span>项目目录</span><a href="{root}projects/index.html" aria-label="查看项目目录">{len(cases)}</a></div><nav class="project-tree" aria-label="项目目录">{project_links}</nav></aside>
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


def project_card(p, featured):
    slug = p["slug"]
    cover = ""
    if featured:
        source = next((f["file"] for f in project_figures(slug)), None)
        demo = project_demo(slug)
        if not source and demo:
            source = demo["preview"]
        if not source:
            source = next((m["image"] for m in materials if m["project"] == slug and m.get("image")), None)
        if source:
            cover = f'<div class="card-preview"><img src="assets/{e(source)}" alt="" loading="lazy"></div>'
    meta = f'<div class="cardmeta"><span>{e(p["group"])}</span><small>{e(p["period"])}</small></div>'
    return f'<a class="casecard {"featured" if featured else "compact"}" href="projects/{slug}.html" data-item data-group="{e(p["group"])}">{cover}<div class="cardbody">{meta}<h3>{e(p["title"])}</h3><p>{e(p["summary"])}</p></div></a>'


def home():
    quick = ''.join(f'<a href="records/{r["slug"]}.html">{icon("doc")}<strong>{e(r["title"])}</strong></a>' for r in records)
    featured = "".join(project_card(p,True) for p in cases[:3])
    other = "".join(project_card(p,False) for p in cases[3:])
    return f'''{crumb("工作空间","index.html","知识库首页")}
<section class="hero"><div><p class="role">阿里国际 · Accio Work</p><h1>王城昊 <span lang="en">Caelen Wang</span></h1><p class="job">AI 产品经理</p>
<p class="intro">负责商家经营分析、个性化策略和经营工作台产品。毕业于清华大学和华盛顿大学 GIX，曾参与机器人与端侧 AI 产品设计。</p>
<div class="actions"><a class="button" href="#projects">浏览项目档案</a><a class="textlink" href="demos/index.html">原型演示</a><a class="textlink" href="about.html">个人背景</a></div></div>
<figure class="portrait"><img src="assets/accio-speaking-v2.webp" alt="王城昊在阿里国际介绍 Accio Work" fetchpriority="high"><figcaption>Accio Work 产品分享</figcaption></figure></section>
<!-- PRIVATE_STRIP_BEGIN --><section class="sourcebar" aria-label="个人重点档案"><h2>个人工作记录</h2><div>{quick}</div></section><!-- PRIVATE_STRIP_END -->
<section id="projects" class="projects" data-collection><div class="sectiontop"><h2>项目目录 <small>{len(cases)}</small></h2>{filters(groups)}</div>
<div class="featured-grid">{featured}</div><div class="compact-grid">{other}</div></section>
<section class="bottomcall"><div><h2>产品文档</h2><p>查阅项目说明、验收记录和原型设计依据。</p></div><a class="button outline" href="library.html">打开文档索引</a></section>'''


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
    source=evidence_link(f["project"],"figure",f["file"]) if f.get("project") else ""
    return f'<figure class="sourcefigure"><a data-zoom href="{e(image)}"><img src="{e(image)}" loading="lazy" alt="{e(f["title"],quote=True)}"></a><figcaption><strong>{e(f["title"])}</strong><span>{e(f["caption"])}</span><small>{e(f["source"])}{source}</small></figcaption></figure>'


def figure_gallery(items):
    if not items:
        return ""
    buttons, panels = [], []
    for i,f in enumerate(items):
        buttons.append(f'<button type="button" data-figure-choice="{i}" aria-pressed="{str(i==0).lower()}">{e(f["title"])}</button>')
        panels.append(f'<div data-figure-panel="{i}" {"" if i==0 else "hidden"}>{source_figure(f)}</div>')
    controls = '<div class="figure-choices" aria-label="选择原型截图">'+''.join(buttons)+'</div>' if len(items)>1 else ""
    return '<section class="figure-set" id="figures"><h3>原型与界面说明</h3>'+controls+''.join(panels)+'</section>'


def prototype(d):
    if not d:
        return ""
    target = "../"+d["file"]
    return f'''<div class="prototype"><div class="proto-heading"><div><span class="type">交互原型</span><h3>{e(d["title"])}</h3></div><a class="textlink" href="{e(target)}" target="_blank" rel="noopener">独立打开 Demo</a></div>
<p>{e(d["caption"])}</p><iframe loading="lazy" sandbox="allow-scripts" referrerpolicy="no-referrer" src="{e(target)}" title="{e(d["title"],quote=True)}"></iframe>
<small>{e(d["source"])}{evidence_link(d["project"],"demo",d["project"])}</small></div>'''


def demo_directory():
    cards=[]
    for d in demos:
        slug=d["project"]
        cards.append(f'''<article class="demo-card"><a class="demo-cover" href="../{d["file"]}"><img src="../assets/{d["preview"]}" loading="lazy" alt="{e(d["title"],quote=True)}"></a>
<div><span class="type">{e(by_slug[slug]["title"])}</span><h2>{e(d["title"])}</h2><p>{e(d["caption"])}</p><div class="actions">
<a class="button outline" href="../{d["file"]}">打开原型</a><a class="textlink" href="../projects/{slug}.html#demo">项目说明</a></div></div></article>''')
    return crumb("工作空间","../index.html","原型演示")+pagehead("原型演示","从语雀项目文档收录或引用的产品原型中选取交互模块，可独立操作。")+'<div class="demo-library">'+''.join(cards)+'</div>'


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
    entries = [("demo","产品演示")] + ([("figures","原型与界面说明")] if imgs else [])
    entries += [("context","项目背景"),("milestones","项目节奏"),("decisions","设计决策"),("sources","项目资料")]
    files = "".join(reading_link(m,"../") for m in materials if m["project"] == slug)
    files += doc_row("../notes/"+slug+".html","笔记","阅读项目笔记","网页全文")
    login = private_login("项目索引/"+slug+".md")
    original = f'<div class="sourcebox"><strong>项目原件</strong><p>查看语雀正文、完整原型与业务附件，需要私库访问权限。</p><a class="textlink" href="{login}">登录 GitHub 查看项目原件</a></div>'
    return f'''{crumb("项目目录","../projects/index.html",p["group"])}
<div class="casehead"><div class="headmeta"><span>{e(p["group"])}</span><span>{e(p["period"])}</span></div><h1>{e(p["title"])}</h1><p>{e(p["summary"])}</p></div>
<div class="doc-layout"><div class="reading"><section id="demo"><h2>产品演示</h2>{prototype(d)}{figure_gallery(imgs)}{scenario_demo(p)}</section>
<section id="context"><h2>项目背景</h2><p>{e(p["background"])}</p></section>
<section id="milestones"><h2>项目节奏</h2>{timeline(p)}</section><section id="decisions"><h2>设计决策</h2>{decisions(p)}</section>
<section id="sources"><h2>项目资料</h2>{files}<h3>参考文档</h3>{source_list(p)}<!-- PRIVATE_SOURCE_BEGIN -->{original}<!-- PRIVATE_SOURCE_END --><!-- LOCAL_PROJECT --></section></div>{outline(entries)}</div>'''


def note_page(p):
    sections = [("context","项目背景"),("milestones","项目节奏"),("decisions","设计决策"),("sources","参考文档")]
    return f'''{crumb("文档索引","../library.html",p["title"])}{pagehead(p["title"]+" · 项目笔记",p["summary"])}
<div class="doc-layout"><article class="article"><section id="context"><h2>项目背景</h2><p>{e(p["background"])}</p></section>
<section id="milestones"><h2>项目节奏</h2>{timeline(p)}</section><section id="decisions"><h2>设计决策</h2>{decisions(p)}</section><section id="sources"><h2>参考文档</h2>{source_list(p)}</section>
<div class="actions"><a class="button outline" href="../projects/{p["slug"]}.html#demo">查看产品演示</a><a class="textlink" href="{p["slug"]}.md" download>下载 Markdown</a></div></article>{outline(sections)}</div>'''


def record_page(r):
    originals = "".join(f'<a class="materialrow" data-record-original="{key}" href="{private_login("records/"+key+".md")}"><span class="type">原文</span><strong>{e(title)}</strong><small>登录 GitHub 阅读</small></a>' for key,title in r["sources"])
    related = "".join(doc_row("../projects/"+s+".html","项目",by_slug[s]["title"],"项目文档") for s in r["projects"])
    return f'''{crumb("个人工作记录","index.html",r["title"])}{pagehead(r["title"],r["summary"])}
<div class="doc-layout"><article class="article"><section id="overview"><h2>记录说明</h2>{''.join('<p>'+e(t)+'</p>' for t in r["paragraphs"])}</section>
<section id="originals"><h2>语雀原文归档</h2><p class="access-note">使用有私库访问权限的 GitHub 账号登录后，将返回所选文档。</p>{originals}</section>
<section id="related"><h2>相关项目</h2>{related}</section></article>{outline([("overview","记录说明"),("originals","语雀原文归档"),("related","相关项目")])}</div>'''


def library():
    entries = []
    def add(group,search,row):
        entries.append(f'<div data-item data-group="{e(group)}" data-search="{e(search,quote=True)}">{row}</div>')
    for m in materials:
        p=by_slug[m["project"]]
        add(p["group"],p["title"]+" "+m["source"]+" "+" ".join(m["paragraphs"]),reading_link(m,""))
    for p in cases:
        add(p["group"],p["summary"],doc_row("notes/"+p["slug"]+".html","笔记",p["title"]+" · 项目笔记",p["period"]))
    for r in records:
        add("个人记录",r["summary"],doc_row("records/"+r["slug"]+".html","档案",r["title"],"个人工作记录"))
    return f'''{crumb("工作空间","index.html","文档索引")}{pagehead("文档索引","按项目或关键词查找需求说明、设计决策、验收记录和个人工作文档。")}
<section data-collection class="library"><label class="searchlabel">{icon("search")}<input id="library-search" type="search" aria-label="搜索文档" placeholder="搜索标题、项目或正文关键词" data-searchbox></label>
{filters(groups+["个人记录"])}<div class="list-head"><span>类型</span><span>文档名称</span><span>时间 / 分类</span></div><div class="readinglist">{''.join(entries)}</div>
<p data-empty hidden>没有匹配的文档，请调整关键词或筛选条件。</p></section>'''


def article(m):
    p=by_slug[m["project"]]
    image=""
    if m.get("image"):
        image=source_figure({"title":m["title"],"caption":m.get("caption",""),"source":m["source"],"file":m["image"]})
    added = "".join(source_figure(f) for f in project_figures(p["slug"]) if f.get("reading")==m["slug"])
    return f'''{crumb("文档索引","../library.html",p["title"])}<article class="article single"><div class="headmeta"><span>{e(p["title"])}</span><span>{e(m["date"])}</span></div>
{pagehead(m["title"])}{''.join('<p>'+e(t)+'</p>' for t in m["paragraphs"])}{added}{image}<div class="sourcebox"><strong>文档来源</strong><p>{e(m["source"])}</p></div>
<a class="textlink" href="../projects/{p["slug"]}.html#demo">查看项目与产品演示</a></article>'''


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
    assert len(cases)==len(by_slug)
    assert len({m["slug"] for m in materials})==len(materials)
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
    for r in records:
        write("records/"+r["slug"]+".html",shell(r["title"],record_page(r),"../","records",r["summary"]))
    indexes = [
        ("records","个人工作记录","records",[(r["slug"],"档案",r["title"],"导读与原件") for r in records]),
        ("reading","产品文档","materials",[(m["slug"],"图文" if m.get("image") else "文档",m["title"],m["date"]) for m in materials]),
        ("notes","项目笔记","materials",[(p["slug"],"笔记",p["title"],p["period"]) for p in cases]),
        ("projects","项目目录","projects",[(p["slug"],"项目",p["title"],p["period"]) for p in cases]),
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
