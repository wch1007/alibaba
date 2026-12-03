document.querySelectorAll("[data-collection]").forEach((collection) => {
  const buttons = Array.from(collection.querySelectorAll("[data-filter]"));
  const items = Array.from(collection.querySelectorAll("[data-item]"));
  const input = collection.querySelector("[data-searchbox]");
  const empty = collection.querySelector("[data-empty]");
  let group = "全部";
  function refresh() {
    let visible = 0;
    const query = (input?.value || "").trim().toLocaleLowerCase();
    for (const item of items) {
      const haystack = (item.textContent + " " + (item.dataset.search || "")).toLocaleLowerCase();
      item.hidden = (group !== "全部" && item.dataset.group !== group) || !haystack.includes(query);
      if (!item.hidden) visible++;
    }
    if (empty) empty.hidden = visible !== 0;
  }
  buttons.forEach((button) => button.addEventListener("click", () => {
    group = button.dataset.filter;
    buttons.forEach((option) => option.setAttribute("aria-pressed", String(option === button)));
    refresh();
  }));
  input?.addEventListener("input", refresh);
});
document.querySelectorAll(".demobox").forEach((demo) => {
  const buttons = demo.querySelectorAll("[data-choice]");
  const panels = demo.querySelectorAll("[data-result]");
  buttons.forEach((button) => button.addEventListener("click", () => {
    buttons.forEach((option) => option.setAttribute("aria-pressed", String(option === button)));
    panels.forEach((panel) => { panel.hidden = panel.dataset.result !== button.dataset.choice; });
  }));
});

const menu = document.querySelector(".menu-toggle");
const sidebar = document.querySelector(".sidebar");
function setMenu(open) {
  sidebar.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "关闭目录" : "打开目录");
}
if (menu && sidebar) {
  menu.addEventListener("click", () => setMenu(!sidebar.classList.contains("open")));
  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target) && !sidebar.contains(event.target)) setMenu(false);
  });
  sidebar.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sidebar.classList.contains("open")) {
      setMenu(false);
      menu.focus();
    }
  });
}

document.querySelectorAll(".figure-set").forEach((set) => {
  const choices = set.querySelectorAll("[data-figure-choice]");
  const panels = set.querySelectorAll("[data-figure-panel]");
  choices.forEach((choice) => choice.addEventListener("click", () => {
    choices.forEach((button) => button.setAttribute("aria-pressed", String(button === choice)));
    panels.forEach((panel) => { panel.hidden = panel.dataset.figurePanel !== choice.dataset.figureChoice; });
  }));
});

const viewer = document.querySelector(".image-viewer");
if (viewer && typeof viewer.showModal === "function") {
  const image = viewer.querySelector("img");
  const label = viewer.querySelector("p");
  document.querySelectorAll("a[data-zoom]").forEach((link) => link.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    image.src = link.href;
    image.alt = link.querySelector("img").alt;
    label.textContent = image.alt;
    viewer.showModal();
  }));
  viewer.querySelector("[data-close]").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) {
      const box = viewer.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) viewer.close();
    }
  });
}

const outlineLinks = Array.from(document.querySelectorAll(".outline-nav a"));
if (outlineLinks.length) {
  const sections = outlineLinks.map(link => document.getElementById(link.hash.slice(1)));
  function syncOutline() {
    let current = 0;
    sections.forEach((section, i) => {
      if (section && section.getBoundingClientRect().top <= 125) current = i;
    });
    outlineLinks.forEach((link, i) => {
      if (i === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  syncOutline();
  window.addEventListener("scroll", syncOutline, {passive: true});
}
if (location.hash === "#library-search") document.getElementById("library-search")?.focus();
