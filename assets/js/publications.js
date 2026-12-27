(() => {
  'use strict';
  const root=document.querySelector('[data-dashboard]'); if(!root)return;
  const $=id=>document.getElementById(id), fmt=v=>Number.isFinite(v)?v.toLocaleString('en-US'):'—';
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
  const themes=[
    {id:'scientific-ai',label:'Scientific AI',color:'#087f79'},
    {id:'biophysics',label:'Computational Biophysics',color:'#326bb7'},
    {id:'polymers',label:'Soft Matter & Materials',color:'#8655b5'},
    {id:'experiments',label:'Experiment & HPC',color:'#bd6531'}];
  const byId=Object.fromEntries(themes.map(t=>[t.id,t]));
  let rules={},data=null,records=[],page=1,filtered=[],selectedThemes=new Set(),titleCounts=new Map();
  const recordCount=p=>p.citations;
  const size=10, params=new URLSearchParams(location.search);
  const list=v=>Array.isArray(v)?v.map(String):typeof v==='string'&&v.trim()?v.split(/[,;|]/).map(x=>x.trim()).filter(Boolean):[];
  const val=v=>v===null||v===undefined||v===''?null:Number.isFinite(Number(v))?Number(v):null;
  const text=v=>typeof v==='string'?v.trim():Array.isArray(v)?v.map(x=>typeof x==='string'?x:x?.name||'').filter(Boolean).join(', '):'';
  const safeURL=url=>{try{const u=new URL(url);return ['http:','https:'].includes(u.protocol)?u.href:null}catch{return null}};
  const normalizeText=v=>String(v??'').normalize('NFKC').toLowerCase();
  const titleKey=v=>normalizeText(v).replace(/[^a-z0-9]+/g,'');
  const groupKey=v=>normalizeText(v).replace(/[^\p{L}\p{N}]+/gu,"");
  const themeIds=xs=>themes.map(t=>t.id).filter(id=>xs.includes(id));
  function classifyThemes(p){
    const supplied=list(p.themes).map(v=>themes.find(t=>[t.id,t.label].some(x=>normalizeText(x)===normalizeText(v).trim()))?.id).filter(Boolean);
    if(supplied.length)return themeIds(supplied);
    const known=rules.title_overrides?.[titleKey(p.title)];
    if(Array.isArray(known)&&known.length)return themeIds(known);
    const corpus=normalizeText([p.title,p.abstract,...list(p.keywords),...list(p.methods)].filter(x=>typeof x==='string').join(' '));
    return themeIds((rules.themes||[]).filter(t=>t.keywords?.some(k=>{try{return new RegExp(k,'i').test(corpus)}catch{return false}})).map(t=>t.id));
  }
  function buildThemeFilters(){
    const out=$('theme-options');out.replaceChildren();
    const all=el('button','theme-choice all-themes','All themes');all.type='button';all.addEventListener('click',()=>{selectedThemes.clear();page=1;render()});out.append(all);
    themes.forEach(t=>{const b=el('button','theme-choice',t.label);b.type='button';b.dataset.theme=t.id;b.style.setProperty('--theme-color',t.color);b.addEventListener('click',()=>toggleTheme(t.id));out.append(b)});
    const unmatched=records.filter(r=>!r.themes.length).length;
    $('theme-filter-note').textContent=unmatched?unmatched+' record(s) awaiting theme review; visible under All themes.':'Papers can belong to multiple themes.';
  }
  function toggleTheme(id,scroll=false){if(selectedThemes.has(id))selectedThemes.delete(id);else selectedThemes.add(id);page=1;render();if(scroll)$('publication-explorer').scrollIntoView({behavior:'smooth',block:'start'})}
  function updateThemeControls(){document.querySelectorAll('.theme-choice,.domain-row[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme?selectedThemes.has(b.dataset.theme):!selectedThemes.size)))}
  function validate(raw){if(Array.isArray(raw))raw={profile:{},publications:raw};if(!raw||typeof raw!=='object'||!Array.isArray(raw.publications))throw Error('Expected an object with a publications array, or a publication array.');if(raw.publications.some(p=>!p||typeof p!=='object'||!text(p.title)))throw Error('Every publication needs a nonempty title.');if(raw.profile!=null&&(typeof raw.profile!=='object'||Array.isArray(raw.profile)))throw Error('profile must be an object.');return raw}
  function normalize(p,i){return {id:i,title:text(p.title),authors:text(p.authors),year:val(p.year),venue:text(p.venue||p.journal),type:text(p.type)||'Unspecified',citations:val(p.citations),themes:classifyThemes(p),keywords:list(p.domains??p.domain??p.topics).concat(list(p.keywords)),methods:list(p.methods),doi:text(p.doi),url:safeURL(p.url||p.link||''),corresponding:p.corresponding_author===true}}
  function say(message,error=false){const n=$('data-message');n.hidden=!message;n.className='data-message'+(error?' error':'');n.textContent=message}
  function options(id,values,label){let s=$(id);s.replaceChildren(new Option(label,''),...values.map(v=>new Option(String(v),String(v))))}
  function tally(items,key){const m=new Map;items.forEach(p=>{const vals=key(p);for(const k of vals)m.set(k,(m.get(k)||0)+1)});return [...m.entries()]}
  function mergeSelectedAdvances(){
    const out=$('selected-advances-grid');if(!out)return;
    out.querySelectorAll('[data-auto-highlight]').forEach(card=>card.remove());
    const existing=[...out.querySelectorAll('.featured-pub')];
    const byTitle=new Map(existing.map(card=>[titleKey(card.querySelector('h3')?.textContent),card]));
    const ranked=records.filter(p=>['article','conference-paper','conference paper','review'].includes(p.type.toLowerCase())&&Number.isFinite(p.citations)&&p.citations>0).sort((a,b)=>b.citations-a.citations||(b.year??0)-(a.year??0)||a.title.localeCompare(b.title));
    const selected=[],seen=new Set();
    const themeImages={'scientific-ai':'project-ai.webp',biophysics:'project-idp.webp',polymers:'science-polymers.webp',experiments:'project-hpc.webp'};
    for(const p of ranked){
      const k=titleKey(p.title);if(seen.has(k))continue;seen.add(k);
      let card=byTitle.get(k);
      if(!card){
        card=el('a','featured-pub');card.dataset.autoHighlight='true';
        card.href='/publications/?q='+encodeURIComponent(p.title)+'#publication-explorer';
        const img=el('img');img.alt='Conceptual illustration';img.loading='lazy';
        const name=/ensemble docking/i.test(p.title)?'project-ai.webp':/Gaucher disease|protein folding/i.test(p.title)?'project-idp.webp':themeImages[p.themes[0]]||'publications-living-science.webp';
        img.src='/assets/img/'+name;
        const body=el('div'),label=[byId[p.themes[0]]?.label,p.year].filter(Boolean).join(' · ');
        body.append(el('small','',label),el('h3','',p.title),el('p','',p.venue||p.type));card.append(img,body);
      }
      selected.push(card);if(selected.length===6)break;
    }
    const priority=existing.filter(card=>card.hasAttribute('data-priority-highlight'));
    out.replaceChildren(...priority,...selected.filter(card=>!priority.includes(card)),...existing.filter(card=>!priority.includes(card)&&!selected.includes(card)));
  }
  function setDataset(raw){data=validate(raw);records=data.publications.map(normalize);titleCounts=new Map(tally(records,p=>[groupKey(p.title)]));page=1;$('metric-count').textContent=fmt(records.length);$('metric-title-detail').textContent=fmt(titleCounts.size)+' distinct normalized titles';const p=data.profile||{};$('metric-citations').textContent=fmt(val(p.citations));$('metric-h').textContent=fmt(val(p.h_index));$('metric-i10').textContent=fmt(val(p.i10_index));
    mergeSelectedAdvances();buildThemeFilters();options('year',[...new Set(records.map(r=>r.year).filter(Number.isFinite))].sort((a,b)=>b-a),'All years');options('type',[...new Set(records.map(r=>r.type))].sort(),'All types');
    $('search').value=params.get('q')||'';selectedThemes=new Set((params.get('theme')||'').split(',').filter(id=>byId[id]));$('year').value='';$('type').value='';$('sort').value='recent';renderCharts();render();
  }
  function renderCharts(){const types=$('publication-type-chart');if(types){types.replaceChildren();const buckets=tally(records,p=>[p.type]).sort((a,b)=>b[1]-a[1]);const max=Math.max(1,...buckets.map(x=>x[1]));buckets.forEach(([type,n])=>{const b=el('button','domain-row');b.type='button';b.setAttribute('aria-label',type+': '+n+' records; filter list');const track=el('span','bar-track'),fill=el('span','bar-fill');fill.style.width=(100*n/max)+'%';fill.style.background='#397cb9';track.append(fill);b.append(el('span','domain-name',type),track,el('strong','domain-n',String(n)));b.addEventListener('click',()=>{$('type').value=$('type').value===type?'':type;page=1;render();$('publication-explorer').scrollIntoView({block:'start'})});types.append(b)})}const dc=$('domain-chart'),yc=$('year-chart');dc.replaceChildren();yc.replaceChildren();const counts=themes.map(t=>[t,records.filter(r=>r.themes.includes(t.id)).length]);const max=Math.max(1,...counts.map(x=>x[1]));counts.forEach(([theme,n])=>{const b=el('button','domain-row');b.type='button';b.dataset.theme=theme.id;b.title='Toggle '+theme.label;const label=el('span','domain-name',theme.label);const track=el('span','bar-track');const f=el('span','bar-fill');f.style.width=(100*n/max)+'%';f.style.background=theme.color;track.append(f);b.append(label,track,el('strong','domain-n',String(n)));b.addEventListener('click',()=>toggleTheme(theme.id,true));dc.append(b)});
    const trendTheme=$('trend-theme')?.value||'';const yrs=tally(records.filter(r=>!trendTheme||r.themes.includes(trendTheme)),r=>r.year===null?[]:[r.year]).sort((a,b)=>a[0]-b[0]),maxY=Math.max(1,...yrs.map(x=>x[1]));if(!yrs.length)yc.append(el('p','', 'No publication years supplied.'));yrs.forEach(([yr,n])=>{const wrap=el('button','year-bar');wrap.type='button';wrap.title=yr+': '+n+' records';wrap.setAttribute('aria-label',yr+': '+n+' records; select to filter');const count=el('span','year-n',String(n)),bar=el('span','year-fill');bar.style.height=Math.max(3,180*n/maxY)+'px';wrap.append(count,bar,el('span','year-text',String(yr).slice(-2)));wrap.addEventListener('click',()=>{$('year').value=$('year').value===String(yr)?'':String(yr);if(trendTheme)selectedThemes=new Set([trendTheme]);page=1;render();$('publication-explorer').scrollIntoView({behavior:'smooth',block:'start'})});yc.append(wrap)});$('year-labels').textContent=yrs.length?yrs[0][0]+'–'+yrs[yrs.length-1][0]+'  ·  Select a column to filter':'';

  }
  function render(){updateThemeControls();const q=$('search').value.trim().toLowerCase(),y=$('year').value,t=$('type').value,s=$('sort').value;filtered=records.filter(p=>(!q||[p.title,p.authors,p.venue,p.type,...p.themes.map(t=>byId[t].label),...p.keywords,...p.methods,p.year].join(' ').toLowerCase().includes(q))&&(!selectedThemes.size||p.themes.some(t=>selectedThemes.has(t)))&&(!y||String(p.year)===y)&&(!t||p.type===t));filtered.sort((a,b)=>s==='cited'?(recordCount(b)??-1)-(recordCount(a)??-1)||(b.year??0)-(a.year??0):s==='title'?a.title.localeCompare(b.title):s==='oldest'?(a.year??9999)-(b.year??9999):(b.year??0)-(a.year??0));const matchingCount=filtered.length;if($('group-titles').checked){const seen=new Set();filtered=filtered.filter(p=>{const k=groupKey(p.title);if(seen.has(k))return false;seen.add(k);return true})}const pages=Math.max(1,Math.ceil(filtered.length/size));page=Math.min(page,pages);$('result-count').textContent=$('group-titles').checked?filtered.length+' matching titles · '+matchingCount+' matching records':filtered.length+' of '+records.length+' publication records';$('page-info').textContent='Page '+page+' of '+pages;$('prev-page').disabled=page===1;$('next-page').disabled=page===pages;const out=$('publication-list');out.replaceChildren();if(!filtered.length){out.append(el('div','empty-state','No publications match these filters. Try clearing them.'));return}
    filtered.slice((page-1)*size,page*size).forEach(p=>{const row=el('article','publication-row'),col=el('div','pub-content');const meta=el('div','pub-meta');meta.append(el('span','pub-year',p.year??'Year unknown'),el('span','pub-type',p.type));if(titleCounts.get(groupKey(p.title))>1)meta.append(el('span','pub-type version-label',titleCounts.get(groupKey(p.title))+' matching-title records'));if(p.corresponding)meta.append(el('span','pub-type','Corresponding author'));col.append(meta);const title=el('h3','',p.title);col.append(title);if(p.authors)col.append(el('p','pub-authors',p.authors));if(p.venue)col.append(el('p','pub-venue',p.venue));const tags=el('div','tags');p.themes.forEach(id=>{const t=byId[id],b=el('button','tag theme-tag',t.label);b.type='button';b.style.setProperty('--theme-color',t.color);b.addEventListener('click',()=>toggleTheme(id,true));tags.append(b)});p.methods.forEach(m=>tags.append(el('span','tag method-tag',m)));col.append(tags);const aside=el('div','pub-side');aside.append(el('strong','citation-num',fmt(recordCount(p))),el('small','','Citations'));const link=el('a','record-link',p.url||p.doi?'View record':'Find on Scholar');let href=p.url;if(!href&&p.doi){href=safeURL(p.doi)||(/^10\.\d{4,9}\//.test(p.doi)?'https://doi.org/'+p.doi:null)}link.href=href||'https://scholar.google.com/scholar?q='+encodeURIComponent(p.title);link.target='_blank';link.rel='noopener noreferrer';aside.append(link);row.append(col,aside);out.append(row)});
  }
  async function load(){try{const [a,b]=await Promise.all([fetch(root.dataset.json,{cache:'no-cache'}),fetch(root.dataset.rules,{cache:'no-cache'}).catch(()=>null)]);if(!a.ok)throw Error('The publication file could not be loaded.');if(b?.ok)rules=await b.json();setDataset(await a.json());say('')}catch(e){say(e.message,true);$('result-count').textContent='Data unavailable'}}
  $('trend-theme')?.addEventListener('change',renderCharts);['search','year','type','sort','group-titles'].forEach(id=>$(id).addEventListener(id==='search'?'input':'change',()=>{page=1;render()}));$('clear-filters').addEventListener('click',()=>{['search','year','type'].forEach(id=>$(id).value='');selectedThemes.clear();$('group-titles').checked=false;$('sort').value='recent';page=1;render()});$('prev-page').addEventListener('click',()=>{page--;render();$('publication-explorer').scrollIntoView({behavior:'smooth'})});$('next-page').addEventListener('click',()=>{page++;render();$('publication-explorer').scrollIntoView({behavior:'smooth'})});load();
})();
