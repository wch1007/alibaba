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
