"use strict";
const NS = "http://www.w3.org/2000/svg";
const tooltip = document.getElementById("chartTooltip");
function finite(v) {
  return v !== null && v !== "" && Number.isFinite(Number(v));
}
function svg(name, attrs, text) {
  var el = document.createElementNS(NS, name);
  Object.keys(attrs || {}).forEach(function (k) {
    el.setAttribute(k, String(attrs[k]));
  });
  if (text !== undefined) el.textContent = text;
  return el;
}
function smooth(values, radius) {
  return values.map(function (v, i) {
    if (!finite(v)) return null;
    var start = i,
      end = i;
    while (start > 0 && finite(values[start - 1]) && i - start < radius)
      start--;
    while (
      end < values.length - 1 &&
      finite(values[end + 1]) &&
      end - i < radius
    )
      end++;
    var items = values
      .slice(start, end + 1)
      .filter(finite)
      .map(Number);
    return (
      items.reduce(function (a, b) {
        return a + b;
      }, 0) / items.length
    );
  });
}
function niceStep(raw) {
  if (!finite(raw) || raw <= 0) return 1;
  var power = Math.pow(10, Math.floor(Math.log10(raw)));
  var fraction = raw / power;
  var nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return nice * power;
}
function domain(values, startAtZero) {
  var nums = values.filter(finite).map(Number);
  if (!nums.length) return [0, 1, 1];
  var lo = Math.min.apply(null, nums),
    hi = Math.max.apply(null, nums);
  if (startAtZero) lo = 0;
  if (lo === hi) {
    lo = startAtZero ? 0 : Math.max(0, lo - 1);
    hi += 1;
  }
  var step = niceStep((hi - lo) / 8);
  var min = startAtZero ? 0 : Math.max(0, Math.floor(lo / step) * step);
  var max = Math.ceil(hi / step) * step;
  if (max <= min) max = min + step;
  return [min, max, step];
}
function tickIndexes(length, maxTicks) {
  if (length <= 1) return [0];
  var count = Math.min(maxTicks, length);
  var out = [];
  for (var i = 0; i < count; i++)
    out.push(Math.round((i * (length - 1)) / (count - 1)));
  return Array.from(new Set(out));
}
function versionMilestoneIndexes(rows) {
  if (!rows.length) return [];
  var indexes = [0],
    previousGroup = null;
  rows.forEach(function (row, index) {
    var match = String(row.label || "").match(/^(\d+)\.(\d+)/),
      group = match ? match[1] + "." + match[2] : null;
    if (index > 0 && group && previousGroup && group !== previousGroup)
      indexes.push(index);
    if (group) previousGroup = group;
  });
  if (rows.length > 1) indexes.push(rows.length - 1);
  return Array.from(new Set(indexes)).sort(function (a, b) {
    return a - b;
  });
}
function showTooltip(event, row, series, value, actual, unit, digits, options) {
  tooltip.classList.remove("taxonomy-tooltip");
  tooltip.replaceChildren();
  var title = document.createElement("strong");
  title.textContent = row.label;
  tooltip.appendChild(title);
  var metric = document.createElement("span");
  metric.textContent =
    series.name +
    (options.mode === "fit" ? "趋势值" : "") +
    "：" +
    Number(value).toFixed(digits) +
    unit;
  tooltip.appendChild(metric);
  if (series.detailKey && finite(row[series.detailKey])) {
    var count = document.createElement("span");
    count.textContent =
      (options.detailLabel || "问题会话") +
      "：" +
      Number(row[series.detailKey]).toLocaleString();
    tooltip.appendChild(count);
  }
  if (options.denominatorKey && finite(row[options.denominatorKey])) {
    var denominator = document.createElement("span");
    denominator.textContent =
      (options.denominatorLabel || "分母") +
      "：" +
      Number(row[options.denominatorKey]).toLocaleString();
    tooltip.appendChild(denominator);
  }
  if (options.metaFormatter) {
    var metaText = options.metaFormatter(row);
    if (metaText) {
      var meta = document.createElement("span");
      meta.textContent = metaText;
      tooltip.appendChild(meta);
    }
  }
  if (options.mode === "fit" && finite(actual)) {
    var raw = document.createElement("span");
    raw.textContent = "实际值：" + Number(actual).toFixed(digits) + unit;
    tooltip.appendChild(raw);
  }
  tooltip.style.display = "block";
  moveTooltip(event);
}
function moveTooltip(event) {
  var left = Math.min(window.innerWidth - 210, event.clientX + 14);
  var top = Math.max(8, event.clientY - 68);
  tooltip.style.left = left + "px";
  tooltip.style.top = top + "px";
}
function hideTooltip() {
  tooltip.style.display = "none";
  tooltip.classList.remove("taxonomy-tooltip");
}
function makeLegend(target, series) {
  var legend = document.createElement("div");
  legend.className = "chart-legend";
  series.forEach(function (s) {
    var item = document.createElement("span");
    item.className = "legend-item";
    var swatch = document.createElement("span");
    swatch.className = "legend-line";
    swatch.style.background = s.color;
    item.appendChild(swatch);
    item.appendChild(document.createTextNode(s.name));
    legend.appendChild(item);
  });
  target.appendChild(legend);
}
function renderChart(targetId, scrollId, rows, series, options) {
  var target = document.getElementById(targetId),
    scroller = document.getElementById(scrollId);
  target.replaceChildren();
  if (!rows.length) {
    var empty = document.createElement("div");
    empty.className = "empty-chart";
    empty.textContent = "当前范围没有数据";
    target.appendChild(empty);
    return;
  }
  makeLegend(target, series);
  var width = Math.max(230, scroller.clientWidth - 2),
    height = 370,
    left = width < 560 ? 54 : 66,
    right = 24,
    top = 58,
    bottom = 55,
    plotW = width - left - right,
    plotH = height - top - bottom;
  target.style.width = "100%";
  var chart = svg("svg", {
    viewBox: "0 0 " + width + " " + height,
    width: width,
    height: height,
    class: "chart-svg",
    role: "img",
    "aria-label": options.ariaLabel,
  });
  target.appendChild(chart);
  var shownBySeries = series.map(function (s) {
    var raw = rows.map(function (r) {
      return r[s.key];
    });
    return options.mode === "fit" ? smooth(raw, options.smoothRadius) : raw;
  });
  var domainValues = [];
  shownBySeries.forEach(function (values) {
    values.forEach(function (v) {
      if (finite(v)) domainValues.push(Number(v));
    });
  });
  var d = domain(domainValues, options.startAtZero),
    min = d[0],
    max = d[1],
    step = d[2],
    span = max - min;
  var x = function (i) {
    return (
      left + (rows.length < 2 ? plotW / 2 : (i * plotW) / (rows.length - 1))
    );
  };
  var y = function (v) {
    return top + ((max - Number(v)) / span) * plotH;
  };
  for (var tick = min; tick <= max + step / 2; tick += step) {
    var yy = y(tick);
    chart.appendChild(
      svg("line", {
        x1: left,
        x2: width - right,
        y1: yy,
        y2: yy,
        class: "chart-grid",
      }),
    );
    chart.appendChild(
      svg(
        "text",
        { x: left - 9, y: yy + 4, "text-anchor": "end", class: "chart-axis" },
        Number(tick.toFixed(6)).toString() + options.unit,
      ),
    );
  }
  chart.appendChild(
    svg("rect", {
      x: left,
      y: top,
      width: plotW,
      height: plotH,
      class: "chart-frame",
    }),
  );
  var maxXTicks = Math.max(4, Math.min(10, Math.floor(plotW / 105)));
  var xTickIndexes =
    options.xTicks === "versionMilestones"
      ? versionMilestoneIndexes(rows)
      : tickIndexes(rows.length, maxXTicks);
  xTickIndexes.forEach(function (i) {
    var anchor = i === 0 ? "start" : i === rows.length - 1 ? "end" : "middle";
    chart.appendChild(
      svg(
        "text",
        {
          x: x(i),
          y: height - 17,
          "text-anchor": anchor,
          class: "chart-axis",
          "data-x-label": rows[i].label,
        },
        rows[i].label,
      ),
    );
  });
  chart.appendChild(
    svg(
      "text",
      {
        x: 16,
        y: top + plotH / 2,
        transform: "rotate(-90 16 " + (top + plotH / 2) + ")",
        "text-anchor": "middle",
        class: "chart-axis-title",
      },
      options.yTitle,
    ),
  );
  var placedValueLabels = [];
  series.forEach(function (s, seriesIndex) {
    var values = shownBySeries[seriesIndex],
      chunks = [],
      chunk = [];
    values.forEach(function (v, i) {
      if (finite(v)) chunk.push({ x: x(i), y: y(v), i: i, v: Number(v) });
      else if (chunk.length) {
        chunks.push(chunk);
        chunk = [];
      }
    });
    if (chunk.length) chunks.push(chunk);
    chunks.forEach(function (points) {
      if (points.length > 1) {
        var path = points
          .map(function (p, i) {
            return (i ? "L" : "M") + p.x + " " + p.y;
          })
          .join(" ");
        chart.appendChild(
          svg("path", { d: path, stroke: s.color, class: "chart-line" }),
        );
      }
    });
    values.forEach(function (v, i) {
      if (!finite(v)) return;
      var cx = x(i),
        cy = y(v);
      chart.appendChild(
        svg("circle", {
          cx: cx,
          cy: cy,
          r: 4.5,
          fill: s.color,
          class: "chart-point",
        }),
      );
      var hitAttrs = { cx: cx, cy: cy, r: 13, class: "chart-point-hit" };
      var hit = svg("circle", hitAttrs);
      hit.addEventListener("pointerenter", function (e) {
        showTooltip(
          e,
          rows[i],
          s,
          v,
          rows[i][s.key],
          options.unit,
          options.digits == null
            ? options.unit === "%"
              ? 1
              : 2
            : options.digits,
          options,
        );
      });
      hit.addEventListener("pointermove", moveTooltip);
      hit.addEventListener("pointerleave", hideTooltip);
      chart.appendChild(hit);
    });
    var validIndexes = values
      .map(function (v, i) {
        return finite(v) ? i : null;
      })
      .filter(function (i) {
        return i !== null;
      });
    if (validIndexes.length) {
      var first = validIndexes[0],
        last = validIndexes[validIndexes.length - 1],
        minIndex = validIndexes.reduce(function (best, i) {
          return Number(values[i]) < Number(values[best]) ? i : best;
        }, validIndexes[0]),
        maxIndex = validIndexes.reduce(function (best, i) {
          return Number(values[i]) > Number(values[best]) ? i : best;
        }, validIndexes[0]),
        digits =
          options.digits == null
            ? options.unit === "%"
              ? 1
              : 2
            : options.digits,
        prefix = series.length > 1 ? (s.shortName || s.name) + " " : "",
        endpointY = 16 + seriesIndex * 15;
      chart.appendChild(
        svg(
          "text",
          {
            x: left,
            y: endpointY,
            "text-anchor": "start",
            fill: s.color,
            class: "chart-endpoint-label",
          },
          prefix + Number(values[first]).toFixed(digits) + options.unit,
        ),
      );
      if (last !== first)
        chart.appendChild(
          svg(
            "text",
            {
              x: width - right,
              y: endpointY,
              "text-anchor": "end",
              fill: s.color,
              class: "chart-endpoint-label",
            },
            prefix + Number(values[last]).toFixed(digits) + options.unit,
          ),
        );
      var extrema = [];
      if (options.mode !== "fit" && maxIndex !== first && maxIndex !== last)
        extrema.push({ index: maxIndex, label: "最高", direction: -1 });
      if (
        options.mode !== "fit" &&
        minIndex !== first &&
        minIndex !== last &&
        minIndex !== maxIndex
      )
        extrema.push({ index: minIndex, label: "最低", direction: 1 });
      extrema.forEach(function (item) {
        var labelY = Math.max(
            top + 10,
            Math.min(
              height - bottom - 4,
              y(values[item.index]) + item.direction * (14 + seriesIndex * 8),
            ),
          ),
          labelX = x(item.index);
        for (
          var attempt = 0;
          attempt < 8 &&
          placedValueLabels.some(function (point) {
            return (
              Math.abs(point.x - labelX) < 86 && Math.abs(point.y - labelY) < 14
            );
          });
          attempt++
        )
          labelY = Math.max(
            top + 10,
            Math.min(height - bottom - 4, labelY + item.direction * 14),
          );
        placedValueLabels.push({ x: labelX, y: labelY });
        chart.appendChild(
          svg(
            "text",
            {
              x: labelX,
              y: labelY,
              "text-anchor": "middle",
              fill: s.color,
              class: "chart-value-label",
            },
            item.label +
              " · " +
              prefix +
              Number(values[item.index]).toFixed(digits) +
              options.unit,
          ),
        );
      });
    }
  });
}
