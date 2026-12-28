(() => {
  'use strict';
  const PDF = 'BNCCComputaoCompletodiagramado.pdf';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const normalized = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').replace(/\s+/g,' ').trim();
  const text = value => Array.isArray(value) ? value.filter(Boolean).join('\n') : (value ?? '');
  const state = { records: [], sections: [], selected: new Set(), expanded: new Set(), view:'list', limit:24, stage:'', section:'', axis:'', object:'', competency:'', query:'', examplesOnly:false };
  const inputs = {stage:$('#filter-stage'),section:$('#filter-section'),axis:$('#filter-axis'),object:$('#filter-object'),competency:$('#filter-competency')};
  const defaultOptions = {stage:'Todas as etapas',section:'Todos',axis:'Todos',object:'Todos',competency:'Todas'};
  const recordByCode = code => state.records.find(r => r.code === code);
  const source = page => PDF + (page ? '#page=' + encodeURIComponent(page) : '');
  function pageLabel(page) { return Number(page)>4 ? `página ${Number(page)-4} (PDF ${page})` : `página ${page} do PDF`; }
  function linkPage(page, label) { return `<a href="${escape(source(page))}" target="_blank" rel="noopener">${escape(label || pageLabel(page))} ↗</a>`; }
  function pagesOf(record) { return Array.isArray(record.pages) ? record.pages.filter(Boolean) : []; }
  function sourceLinks(record) { const pages=pagesOf(record); return `<div class="record-source"><span>Fonte:</span>${pages.length ? pages.map(page => linkPage(page)).join('') : linkPage(null,'PDF completo')}</div>`; }
  function reflow(value) {
    const lines = text(value).split('\n');
    let result = '';
    for (const raw of lines) {
      const line = raw.trim();
      if (!result) { result = line; continue; }
      if (!line) { result += '\n\n'; continue; }
      if (result.endsWith('\n')) { result += line; continue; }
      const previous = result.split('\n').pop().trim();
      const item = /^(?:\d+[.)]|\([ivxlcdm]+\)|[•●▪–—])\s*/i.test(line);
      const heading = /^(?:Computação plugada|Computação desplugada)\s*:/i.test(line);
      if (previous.endsWith('-')) result += line;
      else if (item || heading || /:\s*$/.test(previous) || (/[.!?;)]\s*$/.test(previous) && /^[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ]/.test(line))) result += '\n' + line;
      else result += ' ' + line;
    }
    return result;
  }
  function field(label, value) { const prose = label === 'Explicação da habilidade' || label === 'Exemplos'; const t=prose ? reflow(value) : text(value); return t ? `<div class="detail-group"><dt>${escape(label)}</dt><dd${prose?' class="detail-prose"':''}>${escape(t)}</dd></div>` : ''; }
  function details(record) {
    return `<div class="record-details"><dl>${field('Eixo',record.axis)}${field('Objeto de conhecimento',record.object_levels?.length ? record.object_levels.join('\n') : record.object)}${field(record.stage==='Ensino Médio'?'Competência específica':'Habilidade',record.competency)}${field(record.stage==='Educação Infantil'?'Objetivo de aprendizagem':'Habilidade',record.title)}${field('Explicação da habilidade',record.explanation)}${field('Exemplos',record.examples)}</dl>${sourceLinks(record)}<div class="record-source"><a href="#registro=${encodeURIComponent(record.code)}">Link para ${escape(record.code)}</a></div></div>`;
  }
  function card(record) {
    const isOpen=state.expanded.has(record.code), selected=state.selected.has(record.code);
    return `<article class="record" id="record-${escape(record.code)}"><div class="record-main"><div class="record-meta"><span class="record-code">${escape(record.code)}</span><span class="record-context">${escape([record.stage,record.section].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' · '))}</span></div><p class="record-title">${escape(text(record.title))}</p></div><div class="record-bottom"><span class="record-axis">${escape(text(record.axis))}</span><div class="record-actions"><button class="plain-button compare-toggle" type="button" data-select="${escape(record.code)}" aria-pressed="${selected}">${selected?'✓ Selecionado':'+ Comparar'}</button><button class="plain-button" type="button" data-expand="${escape(record.code)}" aria-expanded="${isOpen}" aria-label="${isOpen?'Fechar detalhes de':'Ver detalhes de'} ${escape(record.code)}">${isOpen?'Fechar detalhes ↑':'Ver detalhes ↗'}</button>${linkPage(pagesOf(record)[0],'PDF')}</div></div>${isOpen?details(record):''}</article>`;
  }
  function table(records) {
    return `<div class="table-wrap" role="region" aria-label="Tabela de resultados" tabindex="0"><table class="records-table"><thead><tr><th scope="col">Código</th><th scope="col">Etapa / seção</th><th scope="col">Objetivo ou habilidade</th><th scope="col">Ações</th></tr></thead><tbody>${records.map(r=>`<tr><td><strong class="record-code">${escape(r.code)}</strong></td><td>${escape([r.stage,r.section].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' · '))}</td><td>${escape(text(r.title))}</td><td><div class="table-actions"><button type="button" class="plain-button" data-expand="${escape(r.code)}" aria-expanded="${state.expanded.has(r.code)}">${state.expanded.has(r.code)?'Fechar':'Detalhes'}</button><button type="button" class="plain-button" data-select="${escape(r.code)}" aria-pressed="${state.selected.has(r.code)}">${state.selected.has(r.code)?'✓ Selecionado':'+ Comparar'}</button>${linkPage(pagesOf(r)[0],'PDF')}</div></td></tr>${state.expanded.has(r.code)?`<tr><td colspan="4" class="detail-cell">${details(r)}</td></tr>`:''}`).join('')}</tbody></table></div>`;
  }
  function searchable(r) { return state.examplesOnly ? text(r.examples) : [r.code,r.stage,r.section,r.axis,r.object,r.competency,r.title,r.explanation,r.examples].map(text).join(' '); }
  function matches(r) {
    return (!state.stage || r.stage===state.stage) && (!state.section || r.section===state.section) && (!state.axis || text(r.axis)===state.axis) && (!state.object || text(r.object)===state.object) && (!state.competency || (r.stage==='Ensino Médio' && text(r.competency)===state.competency)) && (!state.query || normalized(searchable(r)).includes(normalized(state.query)));
  }
  function values(key) {
    let pool=state.records.filter(r=>(key==='stage'||!state.stage||r.stage===state.stage) && (key!=='competency'||r.stage==='Ensino Médio'));
    if(key!=='section' && state.section) pool=pool.filter(r=>r.section===state.section);
    return [...new Set(pool.map(r=>text(r[key])).filter(Boolean))];
  }
  function fillFilter(key) {
    const el=inputs[key], vals=values(key);
    if(state[key] && !vals.includes(state[key])) state[key]='';
    el.innerHTML=`<option value="">${defaultOptions[key]}</option>`+vals.map(v=>`<option value="${escape(v)}">${escape(v)}</option>`).join('');
    el.value=state[key]; el.disabled=key!=='stage' && vals.length===0;
  }
  function refreshFilters(){ ['stage','section','axis','object','competency'].forEach(fillFilter); }
  function updateCount() { $$('[data-compare-count]').forEach(el=>{el.textContent=state.selected.size}); updateFloatingCompare(); }
  function updateFloatingCompare() {
    const button=$('.floating-compare'), top=$('.nav-compare'), dialog=$('#compare-dialog');
    if(!button||!top||!dialog)return;
    const bounds=top.getBoundingClientRect();
    button.hidden=!state.selected.size || (bounds.bottom>0 && bounds.top<window.innerHeight) || dialog.open;
    $('[data-floating-label]').textContent=state.selected.size===1?'Ver seleção':'Comparar';
  }
  window.addEventListener('scroll',updateFloatingCompare,{passive:true});
  window.addEventListener('resize',updateFloatingCompare);
  let comparisonOpener=null;
  $('#compare-dialog').addEventListener('close',()=>{updateFloatingCompare();const target=comparisonOpener&&!comparisonOpener.hidden?comparisonOpener:$('#query');target?.focus({preventScroll:true});});
  function render() {
    refreshFilters(); updateCount();
    const found=state.records.filter(matches), visible=found.slice(0,state.limit);
    $('#result-count').textContent=`(${found.length})`;
    $$('#active-filters')[0].innerHTML=[state.stage,state.section,state.axis,state.object,state.competency,state.examplesOnly?'Busca nos exemplos':''].filter(Boolean).map(x=>`<span class="filter-chip">${escape(x)}</span>`).join('');
    $$('[data-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.view===state.view)));
    const root=$('#results');
    const matchingSections=state.query && !state.examplesOnly && !state.section && !state.axis && !state.object && !state.competency ? state.sections.filter(s=>(!state.stage||s.stage===state.stage)&&normalized([s.title,s.content].join(' ')).includes(normalized(state.query))) : [];
    const sectionResults=matchingSections.length?`<div class="search-sections"><h4>Seções do documento</h4>${matchingSections.map(s=>`<details><summary>${escape(s.title)}</summary><p>${escape(s.content)}</p><p>${(s.pages||[]).map(p=>linkPage(p)).join(' · ')}</p></details>`).join('')}</div>`:'';
    if(!found.length){root.innerHTML=sectionResults+(matchingSections.length?'':'<div class="status-card"><strong>Nenhum resultado encontrado</strong>Experimente outra palavra ou ajuste os filtros.</div>');return;}
    root.innerHTML=sectionResults+(state.view==='table'?table(visible):visible.map(card).join(''))+(visible.length<found.length?`<button type="button" class="load-more" data-more>Mostrar mais resultados (${found.length-visible.length})</button>`:'');
  }
  function setStage(stage){state.stage=stage;state.section='';state.axis='';state.object='';state.competency='';state.limit=24;render();$('#consulta').scrollIntoView({behavior:'smooth',block:'start'});}
  function setQuery(q){state.query=q.trim();$('#query').value=state.query;$('#hero-query').value=state.query;state.limit=24;render();$('#consulta').scrollIntoView({behavior:'smooth',block:'start'});}
  function renderDocument(){
    const el=$('#document-sections');
    if(!state.sections.length){el.innerHTML=`<a class="doc-link" href="${escape(PDF)}" target="_blank" rel="noopener">Consultar o PDF completo <span>↗</span></a>`;return;}
    const entries=state.sections.map(s=>({type:'text',...s}));
    for(const r of state.records){if(!entries.some(e=>e.type==='records'&&e.title===r.section&&e.stage===r.stage)){entries.push({type:'records',title:r.section,stage:r.stage,pages:pagesOf(r)});}}
    entries.sort((a,b)=>((a.pages||[])[0]||0)-((b.pages||[])[0]||0));
    el.innerHTML=entries.map(section=>section.type==='text'?`<details class="document-group"><summary>${escape(section.title)}</summary><div class="document-group-content">${escape(section.content)}<br>${(section.pages||[]).map(p=>linkPage(p)).join(' · ')}</div></details>`:`<a class="doc-link" href="${escape(source((section.pages||[])[0]))}" target="_blank" rel="noopener"><span>${escape(section.title)}</span><span>${escape((section.pages||[])[0]?pageLabel(section.pages[0]):'PDF')} ↗</span></a>`).join('');
  }
  function renderComparison(){
    const records=[...state.selected].map(recordByCode).filter(Boolean);
    $('#compare-items').innerHTML=records.length?records.map(r=>`<article class="compare-item"><div class="record-meta"><span class="record-code">${escape(r.code)}</span><span class="record-context">${escape([r.stage,r.section].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' · '))}</span></div><p class="record-title">${escape(text(r.title))}</p><dl>${field('Eixo',r.axis)}${field('Objeto de conhecimento',r.object_levels?.length ? r.object_levels.join('\n') : r.object)}${field(r.stage==='Ensino Médio'?'Competência específica':'Habilidade',r.competency)}${field('Explicação da habilidade',r.explanation)}${field('Exemplos',r.examples)}</dl>${sourceLinks(r)}<button class="plain-button" type="button" data-remove="${escape(r.code)}">Remover da comparação ×</button></article>`).join(''):'<div class="status-card"><strong>Escolha registros para comparar</strong>Na consulta, selecione “+ Comparar” nos objetivos ou habilidades que deseja reunir.</div>';
  }
  function openRecordFromHash() {
    const match=location.hash.match(/^#registro=(.+)$/);
    if(!match)return;
    let code;try{code=decodeURIComponent(match[1]);}catch{return;}
    if(!recordByCode(code))return;
    state.stage='';state.section='';state.axis='';state.object='';state.competency='';state.examplesOnly=false;
    $('#examples-only').checked=false;state.query=code;state.limit=24;$('#query').value=code;state.expanded.add(code);render();$('#consulta').scrollIntoView({block:'start'});
  }
  function focusAfter(selector){ const el=$(selector); if(el) el.focus({preventScroll:true}); }
  $('#hero-search').addEventListener('submit',event=>{event.preventDefault();setQuery($('#hero-query').value);});
  $('#results-search').addEventListener('submit',event=>{event.preventDefault();setQuery($('#query').value);});
  $('#query').addEventListener('input',event=>{state.query=event.target.value.trim();state.limit=24;render();});
  $('#examples-only').addEventListener('change',event=>{state.examplesOnly=event.target.checked;state.limit=24;render();});
  for(const [key,el] of Object.entries(inputs)){el.addEventListener('change',event=>{state[key]=event.target.value;if(key==='stage'){state.section='';state.axis='';state.object='';state.competency='';}if(key==='section'){state.axis='';state.object='';state.competency='';}state.limit=24;render();});}
  $('#clear-filters').addEventListener('click',()=>{state.stage='';state.section='';state.axis='';state.object='';state.competency='';state.examplesOnly=false;state.query='';state.limit=24;$('#examples-only').checked=false;$('#query').value='';$('#hero-query').value='';render();});
  document.addEventListener('click',event=>{
    const stage=event.target.closest('[data-stage]'), example=event.target.closest('[data-search-example]'), view=event.target.closest('[data-view]'), expand=event.target.closest('[data-expand]'), select=event.target.closest('[data-select]'), more=event.target.closest('[data-more]'), open=event.target.closest('[data-open-compare]'), close=event.target.closest('[data-close-compare]'), remove=event.target.closest('[data-remove]');
    if(stage) setStage(stage.dataset.stage);
    if(example) setQuery(example.dataset.searchExample);
    if(view){state.view=view.dataset.view;render();focusAfter(`[data-view="${state.view}"]`);}
    if(expand){const code=expand.dataset.expand;state.expanded.has(code)?state.expanded.delete(code):state.expanded.add(code);render();focusAfter(`[data-expand="${CSS.escape(code)}"]`);}
    if(select){const code=select.dataset.select;state.selected.has(code)?state.selected.delete(code):state.selected.add(code);render();focusAfter(`[data-select="${CSS.escape(code)}"]`);}
    if(more){state.limit+=24;render();}
    if(open){comparisonOpener=open;renderComparison();const dialog=$('#compare-dialog');if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');updateFloatingCompare();}
    if(close){const dialog=$('#compare-dialog');if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');}
    if(remove){state.selected.delete(remove.dataset.remove);renderComparison();render();}
  });
  window.addEventListener('hashchange',openRecordFromHash);
  async function initialize(){
    try{
      const response=await fetch('data/bncc.json');if(!response.ok)throw new Error('Não foi possível carregar os dados.');
      const data=await response.json();if(!Array.isArray(data.records)||!Array.isArray(data.sections))throw new Error('Formato de dados inválido.');
      state.records=data.records;state.sections=data.sections;renderDocument();render();
      openRecordFromHash();
    }catch(error){console.error(error);$('#results').innerHTML=`<div class="status-card"><strong>Não foi possível carregar os resultados</strong>O documento original está disponível para consulta.<br><a href="${escape(PDF)}" target="_blank" rel="noopener">Abrir PDF completo ↗</a></div>`;$('#document-sections').innerHTML=`<a class="doc-link" href="${escape(PDF)}" target="_blank" rel="noopener">Consultar o PDF completo <span>↗</span></a>`;}
  }
  initialize();
})();
