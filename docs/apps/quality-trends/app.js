"use strict";

const metrics = {
  quality: {
    title: "问题率", unit: "%", digits: 1,
    series: [
      { key: "issue", name: "问题率", shortName: "问题", color: "#2665cd" },
      { key: "poor", name: "严重问题率", shortName: "严重", color: "#b65069" }
    ],
    note: "问题率为存在问题的样本占比，严重问题包含在问题样本中。"
  },
  duration: {
    title: "响应耗时", unit: " 秒", digits: 1,
    series: [
      { key: "p50", name: "耗时 P50", shortName: "P50", color: "#148064" },
      { key: "p90", name: "耗时 P90", shortName: "P90", color: "#a76619" }
    ],
    note: "P50 和 P90 分别表示 50% 和 90% 的样本在对应时长内完成。"
  },
  volume: {
    title: "评估样本量", unit: "", digits: 0,
    series: [{ key: "total", name: "评估样本量", color: "#2665cd" }],
    note: "每个样本计入一次，以样本所属日期或演示版本聚合。"
  }
};

// This fixed seed creates fictitious sessions in the browser with no external input.
function makeSampleDays() {
  let seed = 5619;
  function next() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  return Array.from({ length: 28 }, (_, day) => {
    const samples = [];
    const count = 64 + Math.floor(next() * 47);
    for (let index = 0; index < count; index++) {
      const batch = Math.floor(day / 7);
      const variation = next();
      const version = Math.max(0, batch - (next() < .18 ? 1 : 0));
      const issue = variation < .20 - version * .023 + .018 * Math.sin(day);
      const poor = issue && next() < .24;
      const duration = 9 + (1 - version / 18) * (12 * next() + 36 * next() ** 2);
      samples.push({ version: "1." + version, issue, poor, duration });
    }
    return { label: "04-" + String(day + 1).padStart(2, "0"), samples };
  });
}

function summarize(label, samples) {
  const times = samples.map(item => item.duration).sort((a, b) => a - b);
  const total = times.length;
  return {
    label,
    total,
    issue: 100 * samples.filter(item => item.issue).length / total,
    poor: 100 * samples.filter(item => item.poor).length / total,
    p50: times[Math.ceil(total * .5) - 1],
    p90: times[Math.ceil(total * .9) - 1]
  };
}

const days = makeSampleDays();
const state = { view: "daily", metric: "quality" };
const range = document.getElementById("range");
const smoothToggle = document.getElementById("smooth");

function groupVersions(samples) {
  const groups = new Map();
  for (const sample of samples) {
    if (!groups.has(sample.version)) groups.set(sample.version, []);
    groups.get(sample.version).push(sample);
  }
  return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([name, bucket]) => summarize(name, bucket));
}

function updateTable(rows) {
  document.getElementById("dimension").textContent = state.view === "daily" ? "日期" : "演示版本";
  const body = document.getElementById("rows");
  body.replaceChildren();
  for (const item of rows) {
    const row = body.insertRow();
    const cells = [item.label, item.total, item.issue.toFixed(1) + "%", item.poor.toFixed(1) + "%", item.p50.toFixed(1) + " 秒", item.p90.toFixed(1) + " 秒"];
    for (const value of cells) row.insertCell().textContent = value;
  }
}

function render() {
  hideTooltip();
  const selection = days.slice(-Number(range.value));
  const samples = selection.flatMap(day => day.samples);
  const overall = summarize("", samples);
  document.getElementById("sampleCount").textContent = overall.total.toLocaleString("zh-CN");
  document.getElementById("issueRate").textContent = overall.issue.toFixed(1) + "%";
  document.getElementById("poorRate").textContent = overall.poor.toFixed(1) + "%";
  document.getElementById("duration").textContent = overall.p90.toFixed(1) + " 秒";
  const daily = state.view === "daily";
  const rows = daily ? selection.map(day => summarize(day.label, day.samples)) : groupVersions(samples);
  const metric = metrics[state.metric];
  smoothToggle.disabled = !daily;
  const smoothed = daily && smoothToggle.checked;
  renderChart("chart", "chartScroll", rows, metric.series, {
    startAtZero: true, smoothRadius: 2, mode: smoothed ? "fit" : "actual",
    digits: metric.digits, unit: metric.unit, yTitle: metric.title,
    ariaLabel: (daily ? "每日" : "分版本") + metric.title + "折线图",
    denominatorKey: "total", denominatorLabel: "评估样本"
  });
  document.getElementById("chartNote").textContent = metric.note + (smoothed ? " 曲线展示居中五日均值，首尾按可用天数计算。" : "");
  updateTable(rows);
}

for (const field of ["view", "metric"]) {
  const buttons = Array.from(document.querySelectorAll("[data-" + field + "]"));
  for (const button of buttons) button.addEventListener("click", () => {
    state[field] = button.dataset[field];
    for (const peer of buttons) peer.setAttribute("aria-pressed", String(peer === button));
    render();
  });
}
range.addEventListener("change", render);
smoothToggle.addEventListener("change", render);
let lastWidth = 0;
new ResizeObserver(([entry]) => {
  if (entry.contentRect.width !== lastWidth) {
    lastWidth = entry.contentRect.width;
    render();
  }
}).observe(document.getElementById("chartScroll"));
render();
