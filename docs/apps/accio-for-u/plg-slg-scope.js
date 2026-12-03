(() => {
  const regions = {
    all: {
      label:'全部下载用户',
      title:'全部下载 AW 客户端的用户',
      detail:'这是项目判断的总范围。通过客户端、Web、App 或 MA 注册的账号，下载 AW 客户端后都按同一规则判断。'
    },
    international: {
      label:'国际站 SRC',
      title:'国际站 SRC 命中',
      detail:'系统先判断所有 SRC。命中国际站 SRC 即识别为国际站商家，跳过用户画像。该账号首次登录 AW 客户端时进入专属引导。'
    },
    other: {
      label:'其他 SRC',
      title:'仅其他 SRC 命中',
      detail:'已有 SRC 命中，因此跳过用户画像。仅命中其他 SRC 的账号本次不触发国际站商家专属引导。'
    },
    profile: {
      label:'用户画像',
      title:'所有 SRC 未命中，用户画像命中',
      detail:'只有所有 SRC 都未命中时，才使用用增提供的 AW 店铺画像。画像命中后，账号首次登录 AW 客户端时进入专属引导。'
    },
    first: {
      label:'客户端首登',
      title:'首次登录 AW 客户端',
      detail:'这是专属引导的触发时机。账号在客户端首登时还需符合国际站商家识别条件，命中国际站 SRC，或所有 SRC 未命中且用户画像命中。'
    },
    coverage: {
      label:'项目实际覆盖',
      title:'项目实际覆盖',
      detail:'命中国际站 SRC 的商家，以及所有 SRC 未命中但用户画像命中的商家，会在首次登录 AW 客户端时进入专属引导，获得新手经营任务和赠送积分。'
    }
  };

  function diagram(selected) {
    const src = '<ellipse cx="220" cy="186" rx="149" ry="116"/>';
    const first = '<ellipse cx="360" cy="307" rx="274" ry="116"/>';
    const profile = '<ellipse cx="525" cy="186" rx="120" ry="116"/>';
    const shape = (region,markup) => `<g class="scope-shape shape-${region}" data-action="slg-scope-region" data-region="${region}">${markup}</g>`;
    return `<svg class="scope-visual" viewBox="0 0 720 466" data-selected="${selected}" aria-hidden="true">
      <defs>
        <clipPath id="scope-src-clip">${src}</clipPath>
        <clipPath id="scope-first-clip">${first}</clipPath>
      </defs>
      ${shape('all','<ellipse cx="360" cy="233" rx="354" ry="226"/>')}
      ${shape('first',first)}
      <g clip-path="url(#scope-src-clip)">
        ${shape('other','<rect x="70" y="69" width="108" height="234"/>')}
        ${shape('international','<rect x="178" y="69" width="192" height="234"/>')}
      </g>
      ${shape('profile',profile)}
      <g clip-path="url(#scope-first-clip)">
        ${shape('coverage',`<rect x="178" y="69" width="192" height="234" clip-path="url(#scope-src-clip)"/>${profile}`)}
      </g>
      <g class="scope-outlines">
        ${src}
        <path d="M178 67 V305" clip-path="url(#scope-src-clip)"/>
        ${first}
      </g>
      <g class="scope-labels" text-anchor="middle">
        <text class="scope-label-all" x="360" y="50">全部下载 AW 客户端的用户</text>
        <text class="scope-label-other" x="128" y="163"><tspan x="128">仅其他</tspan><tspan x="128" dy="23">SRC 命中</tspan></text>
        <text class="scope-label-src" x="269" y="181">国际站 SRC 命中</text>
        <text class="scope-label-profile" x="525" y="154"><tspan x="525">用户画像命中</tspan><tspan class="scope-label-condition" x="525" dy="24">所有 SRC 均未命中</tspan></text>
        <text class="scope-label-covered" x="265" y="254">项目覆盖</text>
        <text class="scope-label-covered" x="506" y="254">项目覆盖</text>
        <text class="scope-label-first" x="360" y="365">首次登录 AW 客户端</text>
      </g>
    </svg>`;
  }

  function explanation(selected) {
    const {title,detail}=regions[selected];
    return `<h2>${title}</h2><p>${detail}</p>`;
  }

  function render(selected) {
    return `<main class="slg-scope" aria-labelledby="slg-scope-title">
      <div class="scope-content">
        <header class="scope-header">
          <button class="scope-back" data-action="slg-scope-close"><span aria-hidden="true">←</span> 返回演示</button>
          <h1 id="slg-scope-title" tabindex="-1">AW 国际站商家首登引导覆盖范围</h1>
          <p>先判断所有 SRC，全部未命中时再判断用户画像。点选图中区域查看说明。</p>
        </header>
        <div class="scope-layout">
          <figure class="scope-figure">
            ${diagram(selected)}
            <figcaption aria-label="选择图中区域">${Object.entries(regions).map(([region,{label}])=>`<button type="button" data-action="slg-scope-region" data-region="${region}" aria-pressed="${region===selected}" aria-controls="slg-scope-explanation">${label}</button>`).join('')}</figcaption>
          </figure>
          <aside class="scope-explanation">
            <div id="slg-scope-explanation" role="status" aria-atomic="true">${explanation(selected)}</div>
          </aside>
        </div>
      </div>
    </main>`;
  }

  function select(region) {
    if (!Object.hasOwn(regions,region)) return false;
    document.querySelector('.scope-visual').dataset.selected=region;
    for (const button of document.querySelectorAll('.scope-figure figcaption button')) {
      button.setAttribute('aria-pressed',String(button.dataset.region===region));
    }
    document.querySelector('#slg-scope-explanation').innerHTML=explanation(region);
    return true;
  }

  window.PLGSLGScope = {render, select};
})();
