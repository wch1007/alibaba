"""Build the portrait, case studies and reading room as portable static pages."""
import json
import re
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "docs"
def load(name):
    return json.loads((ROOT / "content" / name).read_text())

cases = load("cases.json") + load("fieldwork.json")
by_slug = {p["slug"]: p for p in cases}
materials = load("materials.json") + load("posters.json")
groups = ["经营产品", "产品基础", "调研与实践"]
e = escape
private_repo = "https://github.com/wch1007/alibaba-work-archive/blob/main/"

def write(path, data):
    dest = OUT / path
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(data, encoding="utf-8")

def shell(title, body, root="", active="", desc="王城昊的产品项目、工作笔记与交互演示。"):
    nav = [("projects","项目档案","index.html#projects"),("materials","资料索引","library.html"),("about","关于我","about.html")]
    links = "".join(f'<a class="{"current" if key==active else ""}" href="{root}{dest}">{label}</a>' for key,label,dest in nav)
    return f'''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="{e(desc,quote=True)}"><meta name="theme-color" content="#f6f7f2"><title>{e(title)} · 望城工作档案</title><link rel="stylesheet" href="{root}style.css"><script src="{root}site.js" defer></script></head><body>
<a class="skip" href="#main">跳至正文</a><header class="top"><div class="wrap bar"><a class="brand" href="{root}index.html" aria-label="望城工作档案首页"><i aria-hidden="true">w.</i><span>望城<span class="brandsep"> / </span>工作档案</span></a><nav aria-label="主导航">{links}<!-- LOCAL_NAV --></nav></div></header>
<main class="wrap" id="main">{body}</main><footer class="wrap foot"><span>王城昊 <em>Caelen Wang</em></span><a href="{root}index.html">工作档案首页</a></footer></body></html>'''

def tags(group):
    return f'<span class="tag">{e(group)}</span>'

def graphic(p):
    slug = p["slug"]
    if slug == "dashboard":
        return '<div class="mini chart"><div class="minihead"><b>店铺经营总览</b><span>近 7 天</span></div><div class="chartsplit"><div><small>访问趋势</small><div class="bars">'+''.join(f'<i style="--h:{n}%"></i>' for n in [26,44,37,57,48,78,94])+'</div></div><div class="micro"><b>经营模块</b><span>流量来源</span><span>询盘跟进</span><span>商品表现</span></div></div></div>'
    if slug == "accio-for-u":
        return '<div class="stack"><div></div><div></div><article><small>MERCHANT PROFILE</small><b>商家策略档案</b><hr><span>目标市场</span><span>供货能力</span><span>经营策略</span></article></div>'
    if slug == "store-analysis":
        return '<div class="mini report"><div class="minihead"><b>店铺经营周报</b><span>自然周</span></div><small>经 营 漏 斗</small><div class="funnel"><i></i><i></i><i></i></div></div>'
    if slug == "evaluation":
        return '<div class="mini"><div class="minihead"><b>任务回归记录</b><span>REVIEW</span></div><div class="qa"><p><i>✓</i> 核对统计周期</p><p><i>✓</i> 打开交付文件</p><p><i>↻</i> 检查缺失项</p></div></div>'
    if slug == "onboarding":
        return '<div class="mini"><div class="minihead"><b>从一个问题开始</b><span>首页</span></div><div class="bubble">帮我看看上周的店铺表现</div><div class="inputline">编辑推荐问题<span>｜</span></div></div>'
    choices = p["demo"]["choices"]
    return '<div class="mini detailmini"><div class="minihead"><b>'+e(p["demo"]["name"])+'</b></div>'+''.join('<div class="miniline"><i></i>'+e(c[0])+'</div>' for c in choices)+'</div>'

def cover(p):
    return f'<div class="cover theme-{p["slug"]}" aria-hidden="true"><span class="cover-en">{e(p["english"])}</span>{graphic(p)}</div>'

def card(p):
    slug = p["slug"]
    return f'''<a class="casecard" href="projects/{slug}.html" data-item data-group="{e(p["group"])}">{cover(p)}<div class="cardmeta">{tags(p["group"])}<span>{e(p["period"])}</span></div><h3>{e(p["title"])}</h3><p>{e(p["summary"])}</p></a>'''

def filters(values):
    return '<div class="filters" aria-label="筛选">'+''.join(f'<button type="button" data-filter="{e(s)}" aria-pressed="{str(i==0).lower()}">{e(s)}</button>' for i,s in enumerate(["全部"]+values))+'</div>'

def home():
    return f'''<section class="hero"><div class="herotext"><div class="overline"><span class="rule"></span>个人工作档案 <span class="slash">/</span> 2026</div><h1>王城昊<span lang="en">Caelen Wang</span></h1><p class="role">AI 产品经理 · 阿里国际 Accio Work</p><p class="intro">我在清华大学和华盛顿大学 GIX 学习数据科学与科技创新，做过机器人和端侧 AI 产品。现在，我和外贸商家一起打磨店铺经营分析、商家策略和日常工作台。</p><div class="actions"><a class="button" href="#projects">浏览项目档案</a><a class="textlink" href="about.html">了解我的背景</a></div></div>
<figure class="portrait"><div class="photo"><img src="assets/accio-speaking-v2.webp" fetchpriority="high" alt="王城昊在阿里巴巴分享 Accio Work"><div class="photo-strip"><span>现场记录</span><span>Accio Work</span></div></div><figcaption>阿里国际 · 产品分享现场</figcaption></figure></section>
<section id="projects" class="projects" data-collection><div class="sectiontop"><div><p class="overline">PROJECT ARCHIVE</p><h2>项目档案</h2></div>{filters(groups)}</div><div class="cardgrid">{''.join(card(p) for p in cases)}</div></section>
<section class="bottomcall"><div><p class="overline">READING ROOM</p><h2>项目背后的工作笔记</h2><p>从统计口径、交互取舍到验收样例，按问题查阅。</p></div><a class="button outline" href="library.html">打开资料索引</a></section>'''

def demo(p):
    d = p["demo"]
    buttons = ''.join(f'<button class="choice" type="button" data-choice="{i}" aria-pressed="{str(i==0).lower()}">{e(c[0])}</button>' for i,c in enumerate(d["choices"]))
    panels = []
    for i,(label,title,body,steps) in enumerate(d["choices"]):
        editor = f'<label class="editor">编辑推荐问题<textarea rows="2">{e(title)}</textarea></label>' if p["slug"]=="onboarding" else ""
        panels.append(f'<section class="result" data-result="{i}" {"" if i==0 else "hidden"}><span class="eyebrow">示例结果</span><h3>{e(title)}</h3><p>{e(body)}</p><ul class="tokens">'+''.join(f'<li>{e(s)}</li>' for s in steps)+f'</ul>{editor}</section>')
    return f'''<section class="demobox" id="demo"><div class="demohead"><span class="overline">INTERACTIVE DEMO</span><span>交互示意 · 示例场景</span></div><div class="demogrid"><div class="demopick"><h2>{e(d["name"])}</h2><p>{e(d["question"])}</p><div class="choices">{buttons}</div></div><div aria-live="polite">{''.join(panels)}</div></div></section>'''

def project_page(p):
    def rows(items):
        return ''.join(f'<article class="timelineitem"><span>{e(day)}</span><div><h3>{e(t)}</h3><p>{e(s)}</p></div></article>' for day,t,s in items)
    related = [m for m in materials if m["project"]==p["slug"]]
    photos = [m for m in related if m.get("image")]
    gallery = '<div class="projectgallery">'+''.join(f'<a href="../reading/{m["slug"]}.html"><img src="../assets/{e(m["image"])}" loading="lazy" alt="{e(m["title"])}"><span>{e(m["title"])}</span></a>' for m in photos)+'</div>' if photos else ''
    readings = gallery + ''.join(reading_link(m,"../") for m in related)
    next_p = cases[(cases.index(p)+1)%len(cases)]
    return f'''<div class="breadcrumbs"><a href="../index.html#projects">项目档案</a> / {e(p["group"])}</div>
<div class="casehead"><p class="overline">{e(p["english"]).upper()}</p><h1>{e(p["title"])}</h1><p>{e(p["summary"])}</p><div class="headmeta">{tags(p["group"])}<span>{e(p["period"])}</span></div></div>
{demo(p)}<div class="narrative"><aside><a href="#demo">交互 Demo</a><a href="#context">项目背景</a><a href="#milestones">项目节奏</a><a href="#decisions">设计取舍</a><a href="#sources">项目资料</a></aside><div class="reading"><section id="context"><p class="overline">CONTEXT</p><h2>为什么做这个项目</h2><p>{e(p["background"])}</p></section><section id="milestones"><p class="overline">TIMELINE</p><h2>项目节奏</h2>{rows(p["milestones"])}</section><section id="decisions"><p class="overline">PRODUCT NOTES</p><h2>设计取舍</h2>{''.join(f'<article><h3>{e(t)}</h3><p>{e(s)}</p></article>' for t,s in p["decisions"])}</section>
<section id="sources"><p class="overline">SOURCE MATERIAL</p><h2>项目资料</h2>{readings}<a class="materialrow" href="../notes/{p['slug']}.md" download><span>Markdown</span><strong>下载项目笔记</strong><small>MD</small></a><h3 class="sourcehead">整理依据</h3><ul>{''.join('<li>'+e(r)+'</li>' for r in p["references"])}</ul><!-- LOCAL_PROJECT --></section></div></div><div class="next"><span>继续阅读</span><a href="{next_p["slug"]}.html">{e(next_p["title"])}</a></div>'''

def reading_link(m, root):
    kind = "图文" if m.get("image") else "文稿"
    return f'<a class="materialrow" href="{root}reading/{m["slug"]}.html"><span>{kind}</span><strong>{e(m["title"])}</strong><small>{e(m["date"])}</small></a>'

def library():
    group_list = list(dict.fromkeys(by_slug[m["project"]]["group"] for m in materials))
    items = ''.join(f'<div data-item data-group="{e(by_slug[m["project"]]["group"])}" data-search="{e(by_slug[m["project"]]["title"]+" "+m["source"]+" "+" ".join(m["paragraphs"]),quote=True)}">{reading_link(m,"")}</div>' for m in materials)
    return f'''<div class="pagehead"><p class="overline">READING ROOM</p><h1>资料索引</h1><p>按问题找文稿，沿着来源回到对应项目。</p></div><section data-collection class="library"><label class="searchlabel">搜索资料<input type="search" placeholder="输入项目、文稿或关键词" data-searchbox></label>{filters(group_list)}<div class="readinglist">{items}</div><p data-empty hidden>没有找到匹配的资料，请试试其他关键词。</p></section>'''

def article(m):
    p = by_slug[m["project"]]
    pic = f'<figure class="sourcefigure"><a href="../assets/{e(m["image"])}"><img src="../assets/{e(m["image"])}" alt="{e(m.get("caption",m["title"]))}"></a><figcaption>{e(m.get("caption",m["source"]))} · 点击查看原图</figcaption></figure>' if m.get("image") else ""
    return f'''<div class="breadcrumbs"><a href="../library.html">资料索引</a> / <a href="../projects/{p["slug"]}.html">{e(p["title"])}</a></div><article class="article"><div class="pagehead"><p class="overline">{e(m["date"])}</p><h1>{e(m["title"])}</h1><span class="subject">{e(p["title"])}</span></div>{pic}{''.join('<p>'+e(t)+'</p>' for t in m["paragraphs"])}<div class="sourcebox"><b>整理依据</b><p>{e(m["source"])}。本文为项目文稿摘述。</p></div><a class="textlink" href="../projects/{p["slug"]}.html">回到项目与交互 Demo</a></article>'''

def about():
    return '''<div class="pagehead"><p class="overline">ABOUT THE AUTHOR</p><h1>关于王城昊</h1><p>Caelen Wang · 望城</p></div><div class="aboutgrid"><div class="aboutcopy"><h2>从机器人走到商家工作台</h2><p>我在清华大学完成工学本科和数据科学与信息技术硕士学习，其间也在华盛顿大学 GIX 学习科技创新，获得 MSTI 硕士学位。</p><p>早期做桌面机器人产品定义和交互原型，也参与过 AI2 Pyroscope 林地机器人与端侧 AI 健康管理项目。这些经历让我习惯把问题放回现场，观察人怎么使用产品，再判断什么值得做成下一版。</p><p>2026 年 7 月，我加入阿里国际 Accio Work，做面向外贸商家的 AI 产品。我的项目从店铺经营分析延伸到工具能力、质量评测、个性化商家策略和经营工作台。</p><a class="button" href="index.html#projects">查看产品项目</a></div><figure class="aboutphoto"><img src="assets/gix-graduation.webp" alt="王城昊参加华盛顿大学 GIX 毕业典礼"><figcaption>华盛顿大学 · GIX 毕业典礼</figcaption></figure></div><div class="aboutgallery"><figure><img src="assets/tangwen-product.webp" alt="桌面机器人产品设计图"><figcaption>桌面机器人 · 早期产品设计</figcaption></figure><figure><img src="assets/accio-work-portrait.webp" alt="王城昊在星途计划活动中发言"><figcaption>阿里国际 · 星途计划分享</figcaption></figure></div><p class="credit">个人经历与影像来源于王城昊的职业背景材料和个人作品集。<a href="https://wch1007.github.io/chenghaowang-web/">个人作品集</a></p>'''

def validate_content():
    assert len(by_slug)==len(cases)
    assert len({m["slug"] for m in materials})==len(materials)
    for m in materials:
        assert m["project"] in by_slug and re.fullmatch(r"[a-z0-9-]+",m["slug"])
        if m.get("image"):
            assert (OUT / "assets" / m["image"]).is_file(), m["image"]

if __name__=="__main__":
    validate_content()
    shortcuts = '<!-- PRIVATE_STRIP_BEGIN --><section class="sourcebar" aria-label="个人重点档案"><div><strong>个人工作记录</strong><small>私有语雀归档</small></div><div>'+''.join(f'<a href="{private_repo}重点档案/README.md#{anchor}">{name}</a>' for anchor,name in [("我的-okr","我的 OKR"),("我的绩效","个人绩效"),("试用期汇报","试用期汇报")])+'</div></section><!-- PRIVATE_STRIP_END -->'
    write("index.html",shell("王城昊的产品档案",home().replace('<section id="projects"',shortcuts+'<section id="projects"')))
    personal = '<section class="bottomcall"><div><p class="overline">PERSONAL RECORDS</p><h2>个人目标与阶段回顾</h2><p>个人 OKR、绩效记录和试用期述职来自语雀原文，收录于有访问权限的工作档案。</p></div><a class="button outline" href="https://github.com/wch1007/alibaba-work-archive">访问私有工作档案</a></section>'
    write("about.html",shell("关于王城昊",about()+personal,active="about"))
    write("library.html",shell("资料索引",library(),active="materials"))
    for p in cases:
        local_marker="<!-- LOCAL_PROJECT -->"
        project_sources=f'<p class="privateaccess"><a class="textlink" href="{private_repo}项目索引/{p["slug"]}.md">查看项目原始资料（私有仓库）</a></p>'
        page=project_page(p).replace(local_marker,'<!-- PRIVATE_SOURCE_BEGIN -->'+project_sources+'<!-- PRIVATE_SOURCE_END -->'+local_marker)
        write("projects/"+p["slug"]+".html",shell(p["title"],page,"../","projects",p["summary"]))
        blocks=[f'# {p["title"]}',p["summary"],"## 项目背景",p["background"],"## 项目节奏"]+[f'- **{a} · {b}**　{c}' for a,b,c in p["milestones"]]+["## 设计取舍"]+[f'### {a}\n\n{b}' for a,b in p["decisions"]]+["## 整理依据"]+["- "+r for r in p["references"]]
        write("notes/"+p["slug"]+".md","\n\n".join(blocks)+"\n")
    for m in materials:
        write("reading/"+m["slug"]+".html",shell(m["title"],article(m),"../","materials"))
