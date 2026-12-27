(()=>{const btn=document.querySelector('.menu-toggle'),nav=document.querySelector('.main-nav');if(btn&&nav)btn.addEventListener('click',()=>{const open=btn.getAttribute('aria-expanded')==='true';btn.setAttribute('aria-expanded',String(!open));nav.classList.toggle('is-open',!open)});const pathname=location.pathname.replace(/\.html$/,'/').replace(/\/$/,'')||'/';document.querySelectorAll('.main-nav a').forEach(a=>{const p=a.getAttribute('href').replace(/\/$/,'')||'/';if(p===pathname){a.setAttribute('aria-current','page');a.closest('details')?.classList.add('active')}});const groups=[...document.querySelectorAll('.nav-group')];groups.forEach(g=>g.addEventListener('toggle',()=>{if(g.open)groups.filter(x=>x!==g).forEach(x=>x.open=false)}));document.addEventListener('click',e=>{groups.forEach(g=>{if(!g.contains(e.target))g.open=false})});document.addEventListener('keydown',e=>{if(e.key==='Escape')groups.forEach(g=>g.open=false)});})();
;(()=>{function reveal(){if(!location.hash)return;let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}const node=document.getElementById(id);if(node?.matches('details.research-theme')){node.open=true;requestAnimationFrame(()=>node.scrollIntoView({block:'start',behavior:'auto'}))}}window.addEventListener('hashchange',reveal);reveal()})();

;(()=>{document.querySelectorAll('[data-approach-widget]').forEach(widget=>{
  const tablist=widget.querySelector('.approach-steps'),tabs=[...widget.querySelectorAll('.approach-step')],panels=[...widget.querySelectorAll('.approach-panel')];
  if(!tabs.length||tabs.length!==panels.length)return;
  tablist.setAttribute('role','tablist');
  tabs.forEach((tab,i)=>{tab.setAttribute('role','tab');panels[i].setAttribute('role','tabpanel');panels[i].setAttribute('tabindex','0')});
  function select(index,focus=false){tabs.forEach((tab,i)=>{const active=i===index;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;panels[i].hidden=!active;widget.querySelectorAll('.approach-progress span')[i]?.classList.toggle('active',active)});if(focus)tabs[index].focus()}
  tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>select(i));tab.addEventListener('keydown',event=>{let index;if(event.key==='ArrowRight'||event.key==='ArrowDown')index=(i+1)%tabs.length;else if(event.key==='ArrowLeft'||event.key==='ArrowUp')index=(i-1+tabs.length)%tabs.length;else if(event.key==='Home')index=0;else if(event.key==='End')index=tabs.length-1;else return;event.preventDefault();select(index,true)})});
  select(0);
})})();

;(()=>{const widget=document.querySelector('[data-funding-timeline]');if(!widget)return;
const table=widget.closest('article')?.querySelector('table'),grid=widget.querySelector('.timeline-grid'),controls=widget.querySelector('.timeline-controls'),count=widget.querySelector('.timeline-count'),detail=widget.querySelector('.timeline-detail'),empty=widget.querySelector('.timeline-empty');if(!table||!grid)return;
const abbreviations=[
[/Intelligent Design Assistant/i,'IDeA'],[/Source Inversion/i,'Genesis · Source Inversion'],[/battery-grade graphite/i,'Graphite LDRD'],[/critical materials discovery/i,'CCP3.0'],[/NODES/i,'NODES'],[/Targeted Radionuclide Therapy/i,'Targeted radionuclide therapy'],[/Lipidomic Asymmetry/i,'Lipid asymmetry & permeability'],[/Elastic properties of complex lipidomes/i,'Complex lipidomes'],[/LUCID/i,'LUCID'],[/AISD/i,'AISD'],[/Scalable Transformer/i,'Transformer drug discovery'],[/Precision Dosimetry/i,'Precision dosimetry'],[/4D STEM/i,'Automated microscopy'],[/electrochromic/i,'Electrochromic devices'],[/Novel Therapeutics Against COVID/i,'COVID-19 therapeutics'],[/RadBio-AI/i,'RadBio-AI'],[/Computing Solutions for Cancer/i,'Computing solutions for cancer'],[/National Virtual Biotechnology/i,'NVBL'],[/human coronavirus/i,'Coronavirus molecular targets'],[/privacy-enabled/i,'Privacy-enabled platform'],[/CRISPR/i,'CRISPR microbiome engineering'],[/atomistic insights/i,'Biomolecular structure & dynamics'],[/Doctoral thesis/i,'Doctoral research training']];
const palette=['#087f79','#3369b8','#8252b5','#b95620','#137e9a','#ba386b','#3e8046','#5b60bd','#9f6a18'];
const rows=[...table.querySelectorAll('tbody tr')].map((tr,i)=>{const cells=[...tr.cells].map(c=>c.textContent.trim());const m=cells[3]?.match(/^FY\s*(\d{2,4})(?:\s*[–—-]\s*(?:FY\s*)?(\d{2,4}))?$/i);if(!m)return null;const year=x=>Number(x)<100?2000+Number(x):Number(x),start=year(m[1]),end=m[2]?year(m[2]):start;if(end<start)return null;const name=cells[1].replace(/^Project:\s*/i,'');return {tr,id:String(i),source:cells[0],kind:/node-hours/i.test(cells[4])?'compute':'funding',name,role:cells[2],start,end,range:cells[3],label:abbreviations.find(([rx])=>rx.test(name))?.[1]||(name==='Travel'?cells[0]+' · Travel':name),color:palette[i%palette.length]}}).filter(Boolean);
if(!rows.length)return;const first=Math.min(...rows.map(r=>r.start)),last=Math.max(...rows.map(r=>r.end)),years=Array.from({length:last-first+1},(_,i)=>first+i);
if(years.length>100)return;grid.style.setProperty('--years',years.length);
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const axis=el('div','timeline-axis');axis.append(el('span','timeline-axis-label','Award / allocation · FY'));
years.forEach(y=>{const span=el('span','timeline-year',String(y).slice(-2));span.title='Fiscal year '+y;span.dataset.year=y;axis.append(span)});grid.append(axis);
let selected=null;const show=(r,b)=>{selected=b;grid.querySelectorAll('.timeline-bar').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));detail.replaceChildren(el('strong',null,r.name),el('span',null,r.source+' · '+r.role+' · '+r.range));};
rows.forEach(r=>{const line=el('div','timeline-entry');line.dataset.start=r.start;line.dataset.end=r.end;line.dataset.project=r.id;line.append(el('div','timeline-name',r.label),el('div','timeline-track'));const bar=el('button','timeline-bar',r.end>r.start?r.range:'');bar.type='button';bar.style.gridColumn=(r.start-first+2)+' / span '+(r.end-r.start+1);bar.style.setProperty('--bar',r.color);bar.title=r.name+' · '+r.range;bar.setAttribute('aria-label',r.name+', '+r.range+', '+r.role);bar.setAttribute('aria-pressed','false');bar.addEventListener('click',()=>show(r,bar));line.append(bar);grid.append(line);});
const initialDetail=()=>detail.replaceChildren(el('strong',null,'Select a project'),el('span',null,'Choose a colored bar to explore its fiscal-year coverage and role.'));
const filters={};
function buildFilter(key,items,allLabel){
 const root=widget.querySelector('#'+key+'-filter'),options=root.querySelector('[data-options]'),summary=root.querySelector('[data-filter-summary]');
 const inputs=items.map(item=>{const label=el('label','funding-option'),input=el('input');input.type='checkbox';input.value=item.id;input.checked=true;label.append(input,el('span',null,item.label));label.title=item.title||item.label;options.append(label);input.addEventListener('change',apply);return input});
 const setAll=checked=>{inputs.forEach(x=>x.checked=checked);apply()};
 root.querySelector('[data-select=all]').addEventListener('click',()=>setAll(true));root.querySelector('[data-select=none]').addEventListener('click',()=>setAll(false));
 filters[key]={inputs,summary,allLabel};
}
function apply(){
 if(!filters.year||!filters.project||!filters.source||!filters.role)return;
 const values=key=>new Set(filters[key].inputs.filter(x=>x.checked).map(x=>x.value));
 const ys=values('year'),ps=values('project'),sources=values('source'),roles=values('role'),coverage=widget.querySelector('#funding-coverage').value,kind=widget.querySelector('#funding-kind').value;const now=new Date(),fy=now.getFullYear()+(now.getMonth()>=9?1:0);
 for(const key of ['year','project','source','role']){const f=filters[key],n=f.inputs.filter(x=>x.checked).length;f.summary.textContent=n===f.inputs.length?f.allLabel:n+' selected';}
 let shown=0;rows.forEach((r,i)=>{const active=ps.has(r.id)&&sources.has(r.source)&&roles.has(r.role)&&[...ys].some(y=>Number(y)>=r.start&&Number(y)<=r.end)&&(kind==='all'||r.kind===kind)&&(coverage==='all'||(coverage==='past'&&r.end<fy)||(coverage==='current'&&r.start<=fy&&r.end>=fy)||(coverage==='future'&&r.start>fy));const entry=grid.querySelectorAll('.timeline-entry')[i];entry.hidden=!active;r.tr.hidden=!active;if(active)shown++});
 grid.querySelectorAll('.timeline-year').forEach(y=>y.classList.toggle('year-muted',!ys.has(y.dataset.year)));
 if(selected?.closest('.timeline-entry')?.hidden){selected.setAttribute('aria-pressed','false');selected=null;initialDetail();}
 count.textContent=shown+' of '+rows.length+' entries';empty.hidden=shown!==0;
}
buildFilter('year',years.map(y=>({id:String(y),label:'FY'+String(y).slice(-2)})),'All years');
buildFilter('project',rows.map(r=>({id:r.id,label:r.label,title:r.name})),'All projects');
buildFilter('source',[...new Set(rows.map(r=>r.source))].sort().map(x=>({id:x,label:x})),'All sources');buildFilter('role',[...new Set(rows.map(r=>r.role))].sort().map(x=>({id:x,label:x})),'All roles');widget.querySelectorAll('#funding-coverage,#funding-kind').forEach(e=>e.addEventListener('change',apply));const search=widget.querySelector('#funding-project-search');search.addEventListener('input',()=>{const q=search.value.toLowerCase().trim();widget.querySelectorAll('#project-filter .funding-option').forEach(label=>label.hidden=!((label.textContent+' '+label.title).toLowerCase().includes(q)))});
widget.querySelector('[data-funding-reset]').addEventListener('click',()=>{Object.values(filters).forEach(f=>f.inputs.forEach(i=>i.checked=true));widget.querySelector('#funding-coverage').value='all';widget.querySelector('#funding-kind').value='all';search.value='';search.dispatchEvent(new Event('input'));if(selected){selected.setAttribute('aria-pressed','false');selected=null;initialDetail()}apply()});
controls.hidden=false;apply();
})();


// Status tabs retain direct links to every existing project, including historical cards.
;(()=>{const widget=document.querySelector('[data-project-tabs]');if(!widget)return;const list=widget.querySelector('.project-tablist'),tabs=[...list.querySelectorAll('button')],panels=[...widget.querySelectorAll('.project-tabpanel')];if(tabs.length!==panels.length)return;
 list.hidden=false;list.setAttribute('role','tablist');tabs.forEach((t,i)=>{t.setAttribute('role','tab');panels[i].setAttribute('role','tabpanel')});
 function select(i,focus=false){tabs.forEach((t,j)=>{t.setAttribute('aria-selected',String(i===j));t.tabIndex=i===j?0:-1;panels[j].hidden=i!==j});if(focus)tabs[i].focus()}
 function fromHash(){let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return false}if(!id)return false;const target=document.getElementById(id),index=panels.findIndex(p=>p===target||p.contains(target));if(index<0)return false;select(index);requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));return true}
 tabs.forEach((t,i)=>{t.addEventListener('click',()=>select(i));t.addEventListener('keydown',e=>{let j;if(e.key==='ArrowRight')j=(i+1)%tabs.length;else if(e.key==='ArrowLeft')j=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=tabs.length-1;else return;e.preventDefault();select(j,true)})});if(!fromHash())select(0);window.addEventListener('hashchange',fromHash)
})();
;(()=>{function openTrends(){if(location.hash==='#publication-trends'){const d=document.getElementById('publication-trends');if(d)d.open=true}}window.addEventListener('hashchange',openTrends);openTrends()})();

;(()=>{const table=document.querySelector('.awards-details');if(!table)return;function reveal(){if(location.hash==='#funding-table')table.open=true}window.addEventListener('hashchange',reveal);reveal()})();

;(()=>{
 const toggle=document.querySelector('#theme-toggle');if(!toggle)return;
 function apply(dark){document.documentElement.dataset.theme=dark?'dark':'light';toggle.setAttribute('aria-pressed',String(dark));toggle.setAttribute('aria-label','Switch to '+(dark?'light':'dark')+' mode');toggle.title=toggle.getAttribute('aria-label')}
 let dark=false;try{dark=localStorage.getItem('db-color-mode')==='dark'}catch{}apply(dark);
 toggle.addEventListener('click',()=>{dark=!dark;apply(dark);try{localStorage.setItem('db-color-mode',dark?'dark':'light')}catch{}});
 const open=document.querySelector('#site-search-button');if(!open)return;
 const dialog=document.createElement('dialog');dialog.className='site-search-dialog';dialog.setAttribute('aria-labelledby','site-search-title');
 dialog.innerHTML='<div class="search-dialog-head"><h2 id="site-search-title">Search the research portfolio</h2><button type="button" class="search-close" aria-label="Close search">×</button></div><label for="site-search-field">Search pages, research themes and publication titles</label><input id="site-search-field" type="search" placeholder="e.g. LipidLure, neutron, polymer" autocomplete="off"><p class="search-status" aria-live="polite">Enter a search term.</p><div class="search-results"></div>';
 document.body.append(dialog);const field=dialog.querySelector('input'),status=dialog.querySelector('.search-status'),res=dialog.querySelector('.search-results');
 let index=null,loading=null;const load=()=>loading||(loading=Promise.all([fetch('/data/site_search.json').then(r=>r.ok?r.json():[]).catch(()=>[]),fetch('/data/publications.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}))]).then(([pages,data])=>{const papers=Array.isArray(data)?data:data.publications||[];index=[...pages.map(p=>({...p,type:'Page'})),...papers.filter(p=>p.title).map(p=>({title:p.title,description:[p.year,p.venue||p.journal,p.type].filter(Boolean).join(' · '),keywords:[p.authors,p.keywords,p.themes].flat().join(' '),url:'/publications/?q='+encodeURIComponent(p.title)+'#publication-explorer',type:'Publication'}))];search()}));
 const norm=x=>String(x??'').toLowerCase().normalize('NFKC');
 function search(){res.replaceChildren();const q=norm(field.value).trim();if(!q){status.textContent='Enter a search term.';return}if(!index){status.textContent='Loading search index…';return}const terms=q.split(/\s+/);const hits=index.filter(p=>terms.every(t=>norm([p.title,p.description,p.keywords].join(' ')).includes(t))).sort((a,b)=>Number(norm(b.title).includes(q))-Number(norm(a.title).includes(q))||Number(a.type==='Publication')-Number(b.type==='Publication'));status.textContent=hits.length?hits.length+' matching results'+(hits.length>30?' · showing first 30':''):'No matches. Try a different term.';for(const p of hits.slice(0,30)){const a=document.createElement('a');a.href=p.url;const k=document.createElement('small');k.textContent=p.type;const h=document.createElement('strong');h.textContent=p.title;const d=document.createElement('span');d.textContent=p.description;a.append(k,h,d);res.append(a)}}
 open.addEventListener('click',()=>{dialog.showModal();field.focus();load();search()});dialog.querySelector('.search-close').addEventListener('click',()=>dialog.close());field.addEventListener('input',search);dialog.addEventListener('close',()=>open.focus());
})();
