'use strict';

// Small international extensions inside the official Electron renderer.
(()=>{
  const cfg=window.B60_CONFIG;if(!cfg?.intlModel)return;
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const n=v=>v==null?'—':new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(v);
  const pct=v=>v==null?'—':v>0&&v<.01?'＜0.01%':v.toFixed(2)+'%';
  const send=data=>parent.postMessage(data,'*');
  function table(headers,rows){return '<div class="analysis-table-wrap"><table class="analysis-table analysis-detail-table"><thead><tr>'+headers.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';}
  function funnel(panel){
    const first=panel.stages[0][1];
    return '<div class="b60-linear-funnel" aria-label="按首层真实比例绘制的商机漏斗">'+panel.stages.map(([label,value,unit],i)=>{
      const valid=Number.isFinite(value)&&value>=0,rate=valid&&first>0?value/first*100:null;
      const text='<strong>'+n(value)+' <small>'+unit+'</small></strong><span>'+esc(label)+'</span>';
      const shape=!valid?'<div class="b60-funnel-status">数据缺失</div>':value===0?'<div class="b60-funnel-status is-zero"><i></i>'+text+'</div>':rate==null?'<div class="b60-funnel-status">'+text+'<small>首层缺失或为0，比例不可计算</small></div>':'<div class="b60-trapezoid '+(rate<32?'is-narrow':'')+'" style="width:'+rate+'%" data-funnel-width="'+rate+'"><svg viewBox="0 0 100 72" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,0 100,0 95,72 5,72" fill="'+['#3bb489','#68c6a3','#93d6bd','#b5e4d1'][i%4]+'"/></svg><div>'+text+'</div></div>';
      return '<div class="b60-funnel-stage">'+shape+'<p>占首层比例 <b>'+pct(rate)+'</b></p></div>';
    }).join('')+'<p class="analysis-chart-foot">人数与订单数分别统计；比例表示数量规模，不代表同批买家跨阶段转化率。</p></div>';
  }
  function backlog(panel){const b=panel.backlog;return '<div class="analysis-report-stats b60-backlog-stats">'+[['rfq','RFQ 商机',b.rfq,'最近新的商机'],['replies','询盘待回复',b.replies,'等待回复的询盘'],['orders','待处理订单',b.orders.reduce((a,v)=>a+v,0),'当前待处理订单']].map(([id,label,value,caption])=>'<button class="analysis-report-stat" data-b60-todo="'+id+'"><span>'+label+' <span title="当前存量，不随统计周期变化" class="b60-info">ⓘ</span></span><strong>'+n(value)+'</strong><small>'+caption+' →</small></button>').join('')+'</div><div class="b60-order-states">'+b.statuses.map((s,i)=>'<button data-b60-todo="orders" data-order="'+i+'">'+s+' <b>'+n(b.orders[i])+'</b></button>').join('')+'</div>';}
  function sources(panel){const rows=panel.sources;return '<div class="b60-source-tabs">'+[['visitors','访客'],['inquiries','询盘'],['tm','TM咨询'],['conversion','商机转化率']].map(([id,l],i)=>'<button data-b60-source="'+id+'" aria-pressed="'+(i===0)+'">'+l+'</button>').join('')+'</div><div class="b60-source-content" data-b60-source-content></div>';}
  function renderPanel(panel){if(panel.customType==='funnel')return funnel(panel);if(panel.customType==='backlog')return backlog(panel);if(panel.customType==='sources')return sources(panel);return null;}
  function sourceBody(){
    const m=window.COMMERCE_DASHBOARD_DATA,acc=m.accounts.platforms[0].accounts[0].storeAccountId;
    const range=Number(document.querySelector('[data-range].is-active')?.dataset.range||cfg.range);
    // Module-local store selector is independent from the header scope.
    const local=document.querySelector('[data-module-store="topic-traffic"]')?.value||acc;
    const v=m.stores[local]?.views.overview.ranges[String(range)];
    const p=v?.topics.find(t=>t.id==='traffic')?.panels.find(p=>p.customType==='sources');if(!p)return;
    const region=document.querySelector('[data-report-id="traffic"]');if(!region)return;
    const selected=region.querySelector('[data-b60-source][aria-pressed="true"]')?.dataset.b60Source||'visitors';
    const fingerprint=local+':'+range+':'+selected;if(region.dataset.sourceState===fingerprint)return;region.dataset.sourceState=fingerprint;
    const all=cfg.scope==='intl:all'&&!document.querySelector('[data-module-store="topic-traffic"]')?.value;
    const unit=selected==='conversion'?'本店（%）':'本店（人）';
    const rows=p.sources.map(r=>{const value=selected==='conversion'?(r.visitors?(r.inquiries+r.tm-r.overlap)/r.visitors*100:null):r[selected];return [r.name,selected==='conversion'?pct(value):n(value),all?'—':selected==='conversion'?pct(value==null?null:value*1.12):n(Math.round(value*1.35)),all?'—':selected==='conversion'?pct(value==null?null:value*1.65):n(Math.round(value*3.7)),pct(p.total?r.visitors/p.total*100:null)];});
    let offset=0;const colors=['#4cae8c','#8eaac9','#9acbb5','#c7cfd8','#ded9cf'];
    const gradient=p.sources.map((r,i)=>{const start=offset;offset+=p.total?r.visitors/p.total*100:0;return colors[i%5]+' '+start+'% '+offset+'%';}).join(',');
    region.querySelector('[data-b60-source-content]').innerHTML='<div class="b60-source-grid"><div><div class="b60-source-donut" style="background:conic-gradient('+gradient+')"><div><b>'+n(p.total)+'</b><small>店铺访客</small></div></div><div class="b60-donut-legend">'+p.sources.map((r,i)=>'<span><i style="background:'+colors[i%5]+'"></i>'+esc(r.name)+'</span>').join('')+'</div></div>'+table(['渠道',unit,'同行平均','同行优秀','访客占比'],rows)+'</div>';
  }
  function card(id,title,body){return '<section class="analysis-card" data-report-id="'+id+'"><div class="analysis-module-heading"><div class="analysis-card-head"><h3>'+title+'</h3></div></div>'+body+'</section>';}
  function renderMarket(){const m=cfg.market;if(!m)return '';const choices=m.followed.map(c=>'<option value="'+esc(c.id)+'" '+(c.id===m.category?'selected':'')+'>'+esc(c.name)+'</option>').join('');
    const rankTabs=(kind,active)=>'<div class="b60-source-tabs">'+[['popular','人气榜'],['rising','飙升榜'],['info','蓝海榜']].map(([id,l])=>'<button data-b60-market-rank="'+kind+'" data-value="'+id+'" aria-pressed="'+(active===id)+'">'+l+'</button>').join('')+'</div>';
    const headers=['排名','类目','买家规模指数','买家数'+m.compare,'供需比','转化率'];
    const ranked=rows=>table(headers,rows.map((r,i)=>[i+1,r.name,n(r.scale),'+'+r.growth.toFixed(2)+'%',r.supply.toFixed(2),r.conversion.toFixed(2)+'%']));
    return '<div class="b60-market-report"><div class="b60-market-controls"><span>关注类目所属店铺</span><select data-b60-market-owner '+(cfg.scope!=='intl:all'?'disabled':'')+'>'+m.stores.map(s=>'<option value="'+s.id+'" '+(s.id===m.owner?'selected':'')+'>'+esc(s.name)+'</option>').join('')+'</select><button data-b60-market-manage>＋ 添加 / 管理类目</button></div>'+card('market','市场概览',m.followed.map(c=>'<div class="b60-market-category"><h4>'+esc(c.name)+' <small>服装服饰 / '+esc(c.parent)+'</small></h4><div class="analysis-kpi-grid">'+[['买家规模指数',n(c.stats.scale),'info'],['买家数'+m.compare,'+'+c.stats.growth.toFixed(2)+'%','primary'],['供需比',c.stats.supply.toFixed(2),'purple'],['转化率',c.stats.conversion.toFixed(2)+'%','teal']].map(([l,v,t])=>'<article class="analysis-kpi analysis-tone-'+t+'"><div class="analysis-kpi-label">'+l+'</div><div class="analysis-kpi-value">'+v+'</div><div class="analysis-kpi-foot">'+m.range+' · PST</div></article>').join('')+'</div></div>').join(''))+card('segments','行业内排行榜','<div class="b60-ranking-toolbar">'+rankTabs('leaf',m.rank)+'<label>关注三级类目 <select data-b60-market-category>'+choices+'</select></label></div><p class="analysis-chart-foot">'+esc(m.categoryName)+' · 全部 '+m.leaves.length+' 个叶子品类</p><div class="b60-ranking-scroll" tabindex="0" aria-label="完整叶子品排行榜">'+ranked(m.leaves)+'</div>')+card('siblings','同级类目机会榜','<div class="b60-ranking-toolbar">'+rankTabs('sibling',m.siblingRank)+'<span>所属二级类目 '+esc(m.parent)+'</span></div><p class="analysis-chart-foot">其他 '+m.siblings.length+' 个三级类目 · 不含'+esc(m.categoryName)+'</p><div class="b60-ranking-scroll" tabindex="0" aria-label="完整同级类目排行榜">'+ranked(m.siblings)+'</div>')+'</div>';
  }
  function enhance(){sourceBody();const seen=new Set();for(const region of document.querySelectorAll('[data-report-id]')){
    const id=region.dataset.reportId,root=id.split('-')[0],p=cfg.questions[root];
    if(['health-products','staff','staff-products','staff-reply'].includes(id))region.classList.add('b60-five-rows');
    if(id==='leads-attributes'&&!region.querySelector('.b60-keywords')){const node=document.createElement('div');node.className='b60-keywords';node.innerHTML=['mens linen shirts','custom dress shirt','wholesale shirts','camisas de hombre','wrinkle free shirt'].map(w=>'<button data-b60-ask="leads" data-index="1">'+w+' ↗</button>').join('');region.append(node);}
    const first=!seen.has(root);seen.add(root);if(!cfg.v7&&first&&p?.length&&!region.querySelector('.b60-next')){const node=document.createElement('div');node.className='b60-next';node.innerHTML='<span>猜你想问</span>'+p.map((q,i)=>'<button data-b60-ask="'+root+'" data-index="'+i+'">'+esc(q)+' ↗</button>').join('');region.append(node);}
  }}
  document.addEventListener('click',event=>{
    const t=event.target.closest('[data-b60-todo],[data-b60-source],[data-b60-market-manage],[data-b60-market-rank],[data-b60-ask]');if(!t)return;
    if(t.hasAttribute('data-b60-todo'))send({type:'b60:todo',kind:t.dataset.b60Todo,order:t.dataset.order});
    if(t.hasAttribute('data-b60-source')){t.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===t));sourceBody();}
    if(t.hasAttribute('data-b60-market-manage'))send({type:'b60:market-action',action:'manage'});
    if(t.hasAttribute('data-b60-market-rank'))send({type:'b60:market-action',action:t.dataset.b60MarketRank,value:t.dataset.value});
    if(t.hasAttribute('data-b60-ask')){const section=t.closest('[data-report-id]');send({type:'b60:reference',scope:section.closest('.analysis-topic')?.querySelector('[data-module-store]')?.value?.replace('-',':')||cfg.scope,module:t.dataset.b60Ask,index:Number(t.dataset.index),title:section.querySelector('h3')?.textContent,text:section.innerText,ask:true});}
  });
  document.addEventListener('change',event=>{const t=event.target;if(t.matches('[data-b60-market-category]'))send({type:'b60:market-action',action:'category',value:t.value});if(t.matches('[data-b60-market-owner]'))send({type:'b60:market-action',action:'owner',value:t.value});});
  document.addEventListener('DOMContentLoaded',()=>document.body.classList.add('b60-intl-frame'));
  window.B60IntlUI={renderPanel,renderMarket,mountMarket:()=>{},enhance};
})();
