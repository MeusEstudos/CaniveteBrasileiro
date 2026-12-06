/* Canivete Brasileiro: aplicação principal (JavaScript puro, sem dependências).
 *
 * Organização deste arquivo:
 *  - Estado .............. filtros e dados carregados na memória
 *  - Utilidades .......... formatação, ícones SVG e cores por categoria
 *  - Avisos e confirmação  mensagens rápidas (toasts) e diálogo de exclusão
 *  - Dados ............... leitura do armazenamento local (js/db.js)
 *  - Busca inteligente ... filtro por tags, categoria, favoritas e texto
 *  - Telas ............... catálogo, favoritas, detalhe, formulário, diário, ajustes
 *  - Compartilhamento .... Web Share API e janela com copiar texto/WhatsApp/e-mail
 *  - Ações globais ....... cliques tratados por delegação no documento
 *  - Roteamento .......... rotas por hash (#/, #/favoritas, #/ferramenta/:id…)
 *  - Offline e PWA ....... selo offline, instalação e atualização do Service Worker
 */
(function () {
  'use strict';

  const DB = window.CaniveteDB;
  const SEED = window.CaniveteSeed;
  const APP_VERSION = '1.0.3';
  const APP_URL = new URL('./', location.href).href; // endereço do app, usado no convite ao compartilhar

  const $view = document.getElementById('view');
  const $toasts = document.getElementById('toasts');

  /* ================= Estado ================= */
  const state = {
    tools: [],
    uses: [],
    query: '',
    tags: [],          // tags selecionadas no filtro (rótulo original; a comparação ignora acentos e maiúsculas)
    category: '',
    sort: 'relevancia',
    showAllTags: false,
    diaryQuery: '',
    installPrompt: null,
    storageKind: ''
  };

  /* ================= Utilidades ================= */
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

  const fmtDate = (ts) => new Date(ts).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

  const todayISO = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  };

  const safeUrl = (u) => {
    if (!u) return '';
    try {
      const url = new URL(u, APP_URL);
      return /^https?:$/.test(url.protocol) ? url.href : '';
    } catch (e) { return ''; }
  };

  const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };

  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

  const ICON = {
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.6 2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"/></svg>',
    edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>',
    link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
    copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    pen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h8M4 20l1-4L16 5a2.1 2.1 0 0 1 3 3L8 19z"/></svg>',
    whats: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/></svg>'
  };

  /* Cores por categoria (paleta Brasil terrosa) */
  const CAT_COLORS = ['verde', 'ocre', 'anil', 'mata', 'terra', 'petroleo'];
  const catColor = (cat) => {
    const i = SEED.CATEGORIES.indexOf(cat);
    if (i >= 0) return CAT_COLORS[i];
    let h = 0;
    for (const ch of String(cat)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return CAT_COLORS[h % CAT_COLORS.length];
  };
  const shortCat = (cat) => (cat && SEED.SHORT[cat]) || cat || 'Sem categoria';

  /* ================= Avisos (toasts) e confirmação ================= */
  function toast(msg, opts = {}) {
    const el = document.createElement('div');
    el.className = 'toast' + (opts.type ? ' toast-' + opts.type : '');
    el.setAttribute('role', 'status');
    el.innerHTML = `<span>${esc(msg)}</span>`;
    if (opts.action) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'toast-action';
      b.textContent = opts.action.label;
      b.addEventListener('click', () => { opts.action.run(); dismiss(); });
      el.appendChild(b);
    }
    $toasts.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    let gone = false;
    function dismiss() {
      if (gone) return; gone = true;
      el.classList.remove('show');
      setTimeout(() => el.remove(), 300);
    }
    setTimeout(dismiss, opts.duration || 3200);
    return dismiss;
  }

  function confirmAction({ title, text, ok = 'Excluir' }) {
    const dlg = document.getElementById('confirmDialog');
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmText').textContent = text;
    document.getElementById('confirmOk').textContent = ok;
    if (typeof dlg.showModal !== 'function') return Promise.resolve(window.confirm(title + '\n\n' + text));
    return new Promise((resolve) => {
      dlg.returnValue = '';
      dlg.showModal();
      dlg.addEventListener('close', () => resolve(dlg.returnValue === 'ok'), { once: true });
    });
  }

  /* ================= Dados ================= */
  async function loadData() {
    const [tools, uses] = await Promise.all([DB.getTools(), DB.getUses()]);
    state.tools = tools;
    state.uses = uses;
  }

  const usesCount = (toolId) => state.uses.reduce((n, u) => n + (u.toolId === toolId ? 1 : 0), 0);

  /* Conta as tags de um conjunto de ferramentas (por padrão, todas as cadastradas). */
  function tagStats(tools = state.tools) {
    const map = new Map();
    for (const t of tools) {
      for (const tag of t.tags || []) {
        const k = norm(tag);
        if (!k) continue;
        const cur = map.get(k) || { key: k, label: tag, count: 0 };
        cur.count++;
        map.set(k, cur);
      }
    }
    return [...map.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'pt-BR'));
  }

  function categories() {
    const set = new Set(SEED.CATEGORIES.filter((c) => state.tools.some((t) => t.category === c)));
    state.tools.forEach((t) => t.category && set.add(t.category));
    return [...set];
  }

  /* Remove das tags selecionadas as que não existem mais em nenhuma ferramenta
     (ex.: depois de editar ou excluir uma ferramenta). */
  function pruneSelectedTags() {
    const existing = new Set(tagStats().map((s) => s.key));
    state.tags = state.tags.filter((t) => existing.has(norm(t)));
    if (state.category && !state.tools.some((t) => t.category === state.category)) state.category = '';
  }

  /* ================= Busca inteligente =================
     Filtros combinados (E): escopo (favoritas), categoria, TODAS as tags
     selecionadas e todas as palavras digitadas. A pontuação só ordena. */
  function search({ favoritesOnly, ignoreQuery }) {
    const tokens = ignoreQuery ? [] : norm(state.query).split(/\s+/).filter(Boolean);
    const selTags = state.tags.map(norm);
    const usesByTool = new Map();
    for (const u of state.uses) {
      usesByTool.set(u.toolId, (usesByTool.get(u.toolId) || '') + ' ' + norm(u.problem + ' ' + (u.how || '')));
    }

    const results = [];
    for (const t of state.tools) {
      if (favoritesOnly && !t.favorite) continue;
      if (state.category && t.category !== state.category) continue;

      const tTags = (t.tags || []).map(norm);
      let score = 0;

      if (selTags.length) {
        if (!selTags.every((s) => tTags.includes(s))) continue;
        score += selTags.length * 10;
      }

      if (tokens.length) {
        const name = norm(t.name);
        const desc = norm(t.description);
        const cat = norm(t.category);
        const diary = usesByTool.get(t.id) || '';
        let all = true;
        for (const tok of tokens) {
          let s = 0;
          if (name.includes(tok)) s += name.startsWith(tok) ? 8 : 5;
          if (tTags.some((x) => x.includes(tok))) s += tTags.some((x) => x === tok) ? 6 : 4;
          if (cat.includes(tok)) s += 2;
          if (desc.includes(tok)) s += 1;
          if (diary.includes(tok)) s += 1;
          if (!s) { all = false; break; }
          score += s;
        }
        if (!all) continue;
      }

      results.push({ tool: t, score });
    }

    const byName = (a, b) => a.tool.name.localeCompare(b.tool.name, 'pt-BR');
    const sorters = {
      relevancia: (a, b) => b.score - a.score || (b.tool.favorite - a.tool.favorite) || (b.tool.createdAt - a.tool.createdAt),
      az: byName,
      recentes: (a, b) => b.tool.updatedAt - a.tool.updatedAt,
      usadas: (a, b) => usesCount(b.tool.id) - usesCount(a.tool.id) || byName(a, b)
    };
    results.sort(sorters[state.sort] || sorters.relevancia);
    return results;
  }

  /* ================= Componentes (cartões e botão de favorito) ================= */
  function toolCard({ tool }, i) {
    const n = usesCount(tool.id);
    const sel = state.tags.map(norm);
    return `
      <article class="card cat-${catColor(tool.category)}" data-id="${esc(tool.id)}" style="--i:${i || 0}">
        <a class="card-link" href="#/ferramenta/${encodeURIComponent(tool.id)}" aria-label="Ver detalhes de ${esc(tool.name)}"></a>
        <div class="card-head">
          <span class="cat-label">${esc(shortCat(tool.category))}</span>
          ${favButton(tool)}
        </div>
        <h3 class="card-title">${esc(tool.name)}</h3>
        <p class="card-desc">${esc(tool.description)}</p>
        <div class="card-foot">
          <ul class="tags" aria-label="Tags">
            ${(tool.tags || []).map((tag) => `<li><button type="button" class="tag${sel.includes(norm(tag)) ? ' is-on' : ''}" data-tag="${esc(tag)}">#${esc(tag)}</button></li>`).join('')}
          </ul>
          ${n ? `<span class="uses-badge" title="${plural(n, 'uso registrado', 'usos registrados')}">${ICON.pen}${n}</span>` : ''}
        </div>
      </article>`;
  }

  function favButton(tool, big) {
    return `<button type="button" class="fav${tool.favorite ? ' is-fav' : ''}${big ? ' fav-big' : ''}" data-fav="${esc(tool.id)}"
      aria-pressed="${tool.favorite ? 'true' : 'false'}" aria-label="${tool.favorite ? 'Remover dos favoritos' : 'Marcar como favorita'}"
      title="${tool.favorite ? 'Remover dos favoritos' : 'Marcar como favorita'}">${ICON.star}</button>`;
  }

  /* ================= Telas ================= */
  function viewCatalog(favoritesOnly) {
    pruneSelectedTags();
    const favCount = state.tools.filter((t) => t.favorite).length;

    const title = favoritesOnly
      ? `<h1 class="page-title">Suas <em>favoritas</em></h1><p class="page-sub">${plural(favCount, 'ferramenta guardada', 'ferramentas guardadas')} no bolso.</p>`
      : `<h1 class="page-title">Qual problema você quer <em>resolver</em> hoje?</h1><p class="page-sub">Digite ou escolha tags e o canivete mostra a ferramenta certa.</p>`;

    $view.innerHTML = `
      <section class="hero">
        ${title}
        <div class="searchbox" role="search">
          <label class="sr-only" for="q">Buscar por problema, nome ou tag</label>
          <span class="search-icon">${ICON.search}</span>
          <input id="q" type="search" autocomplete="off" enterkeyhint="search"
            placeholder="Ex.: priorização, causa raiz, metas…" value="${esc(state.query)}"
            role="combobox" aria-expanded="false" aria-controls="suggest" aria-autocomplete="list">
          <ul id="suggest" class="suggest" role="listbox" hidden></ul>
        </div>

        <div id="tagArea"></div>
      </section>

      <div id="catalogBody"></div>
    `;

    renderCatalogBody(favoritesOnly);

    bindSearch();
  }


  /* Redesenha tags, filtros e resultados (sem tocar no campo de busca,
     para não perder o foco enquanto a pessoa digita). */
  function renderCatalogBody(favoritesOnly) {
    const results = search({ favoritesOnly });
    renderTagArea(results);
    const cats = categories();
    const favCount = state.tools.filter((t) => t.favorite).length;
    const empty = favoritesOnly && !favCount
      ? `<div class="empty">
           <div class="empty-art">${ICON.star}</div>
           <h2>Nenhuma favorita ainda</h2>
           <p>Toque na estrela de uma ferramenta para guardá-la aqui e achar rapidinho.</p>
           <a class="btn btn-primary" href="#/">Explorar o catálogo</a>
         </div>`
      : `<div class="empty">
           <div class="empty-art">${ICON.search}</div>
           <h2>Nada encontrado</h2>
           <p>Tente outras palavras, remova alguma tag ou cadastre uma ferramenta nova.</p>
           <div class="row-gap">
             <button type="button" class="btn btn-ghost" data-action="clear-filters">Limpar filtros</button>
             <a class="btn btn-primary" href="#/nova">${ICON.plus}Nova ferramenta</a>
           </div>
         </div>`;
    document.getElementById('catalogBody').innerHTML = `
      <div class="filters">
        <div class="cat-scroll" role="group" aria-label="Filtrar por categoria">
          <button type="button" class="cat-chip${!state.category ? ' is-on' : ''}" data-cat="">Todas</button>
          ${cats.map((c) => `<button type="button" class="cat-chip cat-${catColor(c)}${state.category === c ? ' is-on' : ''}" data-cat="${esc(c)}" title="${esc(c)}">${esc(shortCat(c))}</button>`).join('')}
        </div>
        <div class="results-bar">
          <span class="count">${plural(results.length, 'ferramenta', 'ferramentas')}</span>
          <label class="sort">
            <span class="sr-only">Ordenar por</span>
            <select id="sort">
              <option value="relevancia"${state.sort === 'relevancia' ? ' selected' : ''}>Mais relevantes</option>
              <option value="az"${state.sort === 'az' ? ' selected' : ''}>A–Z</option>
              <option value="recentes"${state.sort === 'recentes' ? ' selected' : ''}>Editadas recentemente</option>
              <option value="usadas"${state.sort === 'usadas' ? ' selected' : ''}>Mais usadas</option>
            </select>
          </label>
        </div>
      </div>

      ${results.length ? `<div class="grid">${results.map(toolCard).join('')}</div>` : empty}`;
    document.getElementById('sort').addEventListener('change', (e) => { state.sort = e.target.value; renderCatalogBody(favoritesOnly); });
  }

  /* Nuvem de tags: mostra apenas tags que existem nas ferramentas exibidas
     no momento. Assim, qualquer tag clicada sempre filtra e nunca zera a lista. */
  function renderTagArea(results) {
    const selKeys = state.tags.map(norm);
    const cloud = tagStats(results.map((r) => r.tool)).filter((s) => !selKeys.includes(s.key));
    const limit = matchMedia('(min-width: 640px)').matches ? 14 : 8;
    const shownCloud = state.showAllTags ? cloud : cloud.slice(0, limit);
    document.getElementById('tagArea').innerHTML = `
        ${state.tags.length ? `
          <div class="selected-tags" aria-label="Tags selecionadas">
            ${state.tags.map((t) => `<button type="button" class="chip chip-on" data-untag="${esc(t)}" aria-label="Remover tag ${esc(t)}">#${esc(t)} ${ICON.x}</button>`).join('')}
            <button type="button" class="link-btn" data-action="clear-tags">limpar</button>
          </div>` : ''}

        ${cloud.length ? `<div class="tag-cloud" aria-label="${state.tags.length ? 'Refinar com mais tags' : 'Tags populares'}">
          ${shownCloud.map((s) => `<button type="button" class="chip" data-tag="${esc(s.label)}">#${esc(s.label)}<small>${s.count}</small></button>`).join('')}
          ${cloud.length > limit ? `<button type="button" class="link-btn" data-action="toggle-tags">${state.showAllTags ? 'menos tags' : `+${cloud.length - limit} tags`}</button>` : ''}
        </div>` : ''}`;
  }

  function bindSearch() {
    const input = document.getElementById('q');
    const list = document.getElementById('suggest');
    let active = -1;
    let items = [];

    const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); active = -1; };
    const renderSuggest = () => {
      const q = norm(input.value);
      if (!q) { close(); return; }
      const sel = state.tags.map(norm);
      const scope = search({ favoritesOnly: currentRoute().name === 'favoritas', ignoreQuery: true }).map((r) => r.tool);
      items = tagStats(scope).filter((s) => !sel.includes(s.key) && s.key.includes(q)).slice(0, 6);
      if (!items.length) { close(); return; }
      list.innerHTML = items.map((s, i) => `<li role="option" id="sg-${i}" data-tag="${esc(s.label)}" class="${i === active ? 'is-active' : ''}" aria-selected="${i === active}">#${esc(s.label)} <small>${plural(s.count, 'ferramenta', 'ferramentas')}</small></li>`).join('');
      list.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    };

    let timer;
    input.addEventListener('input', () => {
      active = -1;
      renderSuggest();
      clearTimeout(timer);
      timer = setTimeout(() => {
        state.query = input.value;
        const r = currentRoute();
        renderCatalogBody(r.name === 'favoritas');
      }, 120);
    });
    input.addEventListener('keydown', (e) => {
      if (!list.hidden && items.length) {
        if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % items.length; renderSuggest(); return; }
        if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + items.length) % items.length; renderSuggest(); return; }
        if (e.key === 'Enter' && active >= 0) { e.preventDefault(); addTag(items[active].label, true); return; }
        if (e.key === 'Escape') { close(); return; }
      }
      if (e.key === 'Enter') { input.blur(); }
    });
    input.addEventListener('blur', () => setTimeout(close, 150));
    list.addEventListener('mousedown', (e) => {
      const li = e.target.closest('li[data-tag]');
      if (li) { e.preventDefault(); addTag(li.dataset.tag, true); }
    });
  }

  function addTag(label, fromSuggest) {
    const r = currentRoute();
    if (r.name !== 'catalogo' && r.name !== 'favoritas') {
      // Tag clicada fora do catálogo (ex.: página da ferramenta): começa uma busca nova só com ela.
      state.tags = [label]; state.query = ''; state.category = '';
      location.hash = '#/';
      return;
    }
    if (!state.tags.map(norm).includes(norm(label))) state.tags.push(label);
    if (fromSuggest) state.query = '';
    render();
    if (fromSuggest) { const q = document.getElementById('q'); q && q.focus(); }
  }

  async function viewDetail(id) {
    const tool = state.tools.find((t) => t.id === id);
    if (!tool) return viewNotFound();
    const uses = state.uses.filter((u) => u.toolId === id).sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.createdAt - a.createdAt);
    const link = safeUrl(tool.link);
    document.title = `${tool.name} · Canivete Brasileiro`;

    $view.innerHTML = `
      <div class="detail cat-${catColor(tool.category)}">
        <a href="#/" class="back" data-action="back">${ICON.back}Voltar</a>

        <header class="detail-head">
          <span class="cat-label">${esc(tool.category || 'Sem categoria')}</span>
          <div class="detail-title-row">
            <h1>${esc(tool.name)}</h1>
            ${favButton(tool, true)}
          </div>
          <p class="detail-desc">${esc(tool.description) || '<em>Sem descrição.</em>'}</p>
          ${(tool.tags || []).length ? `<ul class="tags tags-lg" aria-label="Tags">${tool.tags.map((t) => `<li><button type="button" class="tag" data-tag="${esc(t)}" title="Ver ferramentas com esta tag">#${esc(t)}</button></li>`).join('')}</ul>` : ''}
        </header>

        <div class="actions">
          ${link ? `<a class="btn btn-primary" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${ICON.link}Abrir referência <small>${esc(hostOf(link))}</small></a>` : ''}
          <button type="button" class="btn btn-secondary" data-action="share">${ICON.share}Compartilhar</button>
          <a class="btn btn-ghost" href="#/editar/${encodeURIComponent(tool.id)}">${ICON.edit}Editar</a>
          <button type="button" class="btn btn-ghost btn-danger-text" data-action="delete-tool">${ICON.trash}Excluir</button>
        </div>

        <section class="diary" aria-labelledby="diaryTitle">
          <div class="diary-head">
            <h2 id="diaryTitle">Diário de soluções</h2>
            <span class="muted">${plural(uses.length, 'registro', 'registros')}</span>
          </div>

          <details class="use-form-wrap" ${uses.length ? '' : 'open'}>
            <summary class="btn btn-ocre">${ICON.pen}Registre como você usou</summary>
            <form class="use-form" id="useForm" novalidate>
              <label class="field">
                <span>Qual problema ou solução foi resolvido? <b aria-hidden="true">*</b></span>
                <input name="problem" required maxlength="200" placeholder="Ex.: Atrasos recorrentes nas entregas da equipe">
              </label>
              <label class="field">
                <span>Como ela foi útil nessa situação?</span>
                <textarea name="how" rows="3" maxlength="2000" placeholder="Ex.: Mapeamos as causas com a equipe e descobrimos que…"></textarea>
              </label>
              <label class="field field-inline">
                <span>Quando?</span>
                <input name="date" type="date" value="${todayISO()}" max="${todayISO()}">
              </label>
              <div class="form-actions">
                <button type="submit" class="btn btn-primary">Salvar no diário</button>
              </div>
            </form>
          </details>

          ${uses.length ? `<ol class="timeline">${uses.map(useItem).join('')}</ol>`
            : `<p class="diary-empty">Ainda não há registros. Quando usar esta ferramenta, anote aqui o problema e como ela ajudou: vira um caderno de referência para o futuro.</p>`}
        </section>

        <p class="meta-line">Cadastrada em ${fmtDate(tool.createdAt)}${tool.updatedAt && tool.updatedAt - tool.createdAt > 1000 ? ` · editada em ${fmtDate(tool.updatedAt)}` : ''}</p>
      </div>`;

    const form = document.getElementById('useForm');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const problem = String(fd.get('problem') || '').trim();
      if (!problem) {
        form.elements.problem.focus();
        form.elements.problem.setAttribute('aria-invalid', 'true');
        toast('Conte qual problema foi resolvido.', { type: 'warn' });
        return;
      }
      await DB.saveUse({ toolId: id, problem, how: String(fd.get('how') || '').trim(), date: fd.get('date') || todayISO() });
      await loadData();
      render();
      toast('Uso registrado e salvo no aparelho ✓', { type: 'ok' });
    });
  }

  function useItem(u, opts = {}) {
    const tool = opts.withTool ? state.tools.find((t) => t.id === u.toolId) : null;
    const when = u.date ? new Date(u.date + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }) : fmtDate(u.createdAt);
    return `
      <li class="use" data-use="${esc(u.id)}">
        <div class="use-dot" aria-hidden="true"></div>
        <div class="use-body">
          <div class="use-meta">
            <time datetime="${esc(u.date || '')}">${esc(when)}</time>
            ${tool ? `<a class="use-tool cat-${catColor(tool.category)}" href="#/ferramenta/${encodeURIComponent(tool.id)}">${esc(tool.name)}</a>` : ''}
          </div>
          <h3>${esc(u.problem)}</h3>
          ${u.how ? `<p>${esc(u.how)}</p>` : ''}
        </div>
        <button type="button" class="icon-btn" data-del-use="${esc(u.id)}" aria-label="Excluir registro" title="Excluir registro">${ICON.trash}</button>
      </li>`;
  }

  function viewForm(id) {
    const editing = id ? state.tools.find((t) => t.id === id) : null;
    if (id && !editing) return viewNotFound();
    const t = editing || { name: '', description: '', link: '', category: '', tags: [] };
    const tags = (t.tags || []).slice();
    document.title = `${editing ? 'Editar' : 'Nova'} ferramenta · Canivete Brasileiro`;

    $view.innerHTML = `
      <div class="form-page">
        <a href="${editing ? '#/ferramenta/' + encodeURIComponent(editing.id) : '#/'}" class="back">${ICON.back}${editing ? 'Voltar para a ferramenta' : 'Voltar'}</a>
        <h1 class="page-title">${editing ? 'Editar <em>ferramenta</em>' : 'Nova <em>ferramenta</em>'}</h1>
        <p class="page-sub">${editing ? 'Ajuste o que precisar. Tudo fica salvo no seu aparelho.' : 'Guarde mais uma lâmina no seu canivete.'}</p>

        <form id="toolForm" class="tool-form" novalidate>
          <label class="field">
            <span>Nome <b aria-hidden="true">*</b></span>
            <input name="name" required maxlength="120" value="${esc(t.name)}" placeholder="Ex.: Matriz de Eisenhower">
          </label>
          <label class="field">
            <span>Descrição</span>
            <textarea name="description" rows="4" maxlength="1500" placeholder="Para que serve e quando usar">${esc(t.description)}</textarea>
          </label>
          <label class="field">
            <span>Link ou recurso</span>
            <input name="link" type="url" inputmode="url" maxlength="600" value="${esc(t.link)}" placeholder="https://…">
          </label>
          <label class="field">
            <span>Categoria</span>
            <input name="category" list="catList" maxlength="80" value="${esc(t.category)}" placeholder="Escolha ou crie uma categoria">
            <datalist id="catList">${categories().map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
          </label>
          <div class="field">
            <span id="tagsLabel">Tags <small class="muted">(palavras do problema que ela resolve; Enter ou vírgula para adicionar)</small></span>
            <div class="tag-input" id="tagInput">
              <ul class="tag-input-list" id="tagList" aria-labelledby="tagsLabel"></ul>
              <input id="tagEntry" list="tagSuggest" autocomplete="off" placeholder="Ex.: Priorização" aria-labelledby="tagsLabel" enterkeyhint="enter">
              <datalist id="tagSuggest">${tagStats().map((s) => `<option value="${esc(s.label)}">`).join('')}</datalist>
            </div>
          </div>
          <div class="form-actions">
            <a class="btn btn-ghost" href="${editing ? '#/ferramenta/' + encodeURIComponent(editing.id) : '#/'}">Cancelar</a>
            <button type="submit" class="btn btn-primary">${editing ? 'Salvar alterações' : 'Adicionar ao canivete'}</button>
          </div>
        </form>
      </div>`;

    const form = document.getElementById('toolForm');
    const list = document.getElementById('tagList');
    const entry = document.getElementById('tagEntry');

    const drawTags = () => {
      list.innerHTML = tags.map((tg, i) => `<li><span class="chip chip-on">#${esc(tg)}<button type="button" data-rm="${i}" aria-label="Remover tag ${esc(tg)}">${ICON.x}</button></span></li>`).join('');
    };
    const pushTag = (raw) => {
      String(raw).split(',').map((s) => s.trim().replace(/^#/, '')).filter(Boolean).forEach((v) => {
        if (!tags.map(norm).includes(norm(v))) tags.push(v.slice(0, 40));
      });
      drawTags();
    };
    drawTags();
    entry.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        if (entry.value.trim()) { pushTag(entry.value); entry.value = ''; }
      } else if (e.key === 'Backspace' && !entry.value && tags.length) {
        tags.pop(); drawTags();
      }
    });
    entry.addEventListener('change', () => { if (entry.value.trim()) { pushTag(entry.value); entry.value = ''; } });
    list.addEventListener('click', (e) => {
      const b = e.target.closest('[data-rm]');
      if (b) { tags.splice(+b.dataset.rm, 1); drawTags(); entry.focus(); }
    });
    document.getElementById('tagInput').addEventListener('click', (e) => { if (e.target.id === 'tagInput') entry.focus(); });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (entry.value.trim()) { pushTag(entry.value); entry.value = ''; }
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      let link = String(fd.get('link') || '').trim();
      form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
      if (!name) {
        form.elements.name.setAttribute('aria-invalid', 'true');
        form.elements.name.focus();
        toast('Dê um nome para a ferramenta.', { type: 'warn' });
        return;
      }
      if (link && !/^[a-z][a-z0-9+.-]*:/i.test(link)) link = 'https://' + link;
      if (link && !safeUrl(link)) {
        form.elements.link.setAttribute('aria-invalid', 'true');
        form.elements.link.focus();
        toast('O link precisa começar com http:// ou https://', { type: 'warn' });
        return;
      }
      const saved = await DB.saveTool(Object.assign({}, editing || {}, {
        name,
        description: String(fd.get('description') || '').trim(),
        link,
        category: String(fd.get('category') || '').trim(),
        tags
      }));
      await loadData();
      toast(editing ? 'Alterações salvas no aparelho ✓' : 'Ferramenta adicionada ao canivete ✓', { type: 'ok' });
      location.hash = '#/ferramenta/' + encodeURIComponent(saved.id);
    });

    if (!editing) form.elements.name.focus({ preventScroll: true });
  }

  function viewDiary() {
    const q = norm(state.diaryQuery);
    const all = state.uses.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.createdAt - a.createdAt);
    const list = q ? all.filter((u) => {
      const t = state.tools.find((x) => x.id === u.toolId);
      return norm(u.problem + ' ' + (u.how || '') + ' ' + (t ? t.name : '')).includes(q);
    }) : all;
    const toolsUsed = new Set(state.uses.map((u) => u.toolId)).size;

    $view.innerHTML = `
      <section class="hero">
        <h1 class="page-title">Diário de <em>soluções</em></h1>
        <p class="page-sub">${all.length ? `${plural(all.length, 'registro', 'registros')} com ${plural(toolsUsed, 'ferramenta', 'ferramentas')}. Seu histórico de problemas resolvidos.` : 'Seu histórico de problemas resolvidos aparece aqui.'}</p>
        ${all.length ? `
        <div class="searchbox">
          <label class="sr-only" for="dq">Buscar no diário</label>
          <span class="search-icon">${ICON.search}</span>
          <input id="dq" type="search" autocomplete="off" placeholder="Buscar no diário…" value="${esc(state.diaryQuery)}">
        </div>` : ''}
      </section>
      ${all.length ? (list.length ? `<ol class="timeline timeline-wide">${list.map((u) => useItem(u, { withTool: true })).join('')}</ol>`
        : `<div class="empty"><h2>Nada encontrado no diário</h2><p>Tente outra palavra.</p></div>`)
        : `<div class="empty">
             <div class="empty-art">${ICON.pen}</div>
             <h2>Seu diário está em branco</h2>
             <p>Abra uma ferramenta e toque em <strong>“Registre como você usou”</strong> para anotar o problema resolvido e como ela ajudou.</p>
             <a class="btn btn-primary" href="#/">Escolher uma ferramenta</a>
           </div>`}
    `;
    const dq = document.getElementById('dq');
    if (dq) {
      let tm;
      dq.addEventListener('input', () => {
        clearTimeout(tm);
        tm = setTimeout(() => {
          state.diaryQuery = dq.value;
          const pos = dq.selectionStart;
          render();
          const again = document.getElementById('dq');
          again.focus();
          try { again.setSelectionRange(pos, pos); } catch (e) { /* sem ação: navegador não permite posicionar o cursor */ }
        }, 150);
      });
    }
  }

  function viewSettings() {
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    $view.innerHTML = `
      <section class="hero">
        <h1 class="page-title">Ajustes e <em>backup</em></h1>
        <p class="page-sub">Seus dados ficam salvos só neste aparelho, no navegador. Faça backup de vez em quando.</p>
      </section>

      <div class="settings">
        <section class="panel">
          <h2>Instalar o app</h2>
          ${standalone ? '<p>O Canivete Brasileiro já está instalado neste aparelho. 🎉</p>'
            : state.installPrompt ? `<p>Adicione o Canivete à tela inicial e use como um app, mesmo sem internet.</p>
              <button type="button" class="btn btn-primary" data-action="install">Instalar Canivete Brasileiro</button>`
            : isIOS ? '<p>No iPhone/iPad: toque em <strong>Compartilhar</strong> no Safari e depois em <strong>Adicionar à Tela de Início</strong>.</p>'
            : '<p>Use o menu do navegador e escolha <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>.</p>'}
        </section>

        <section class="panel">
          <h2>Onde seus dados ficam salvos</h2>
          <p>Tudo o que você cadastra (ferramentas, favoritas e diário) fica salvo <strong>só neste navegador, neste aparelho</strong>, no ${state.storageKind === 'indexeddb' ? '<strong>IndexedDB</strong> (banco local do navegador)' : '<strong>LocalStorage</strong> do navegador'}. Nada é enviado para a internet.</p>
          <p class="muted">Os dados não sincronizam entre aparelhos. Limpar os dados do site no navegador apaga tudo, então exporte um backup de vez em quando.</p>
        </section>

        <section class="panel">
          <h2>Backup</h2>
          <p>Exporte tudo (ferramentas, favoritas e diário) em um arquivo JSON, ou importe um backup feito antes.</p>
          <div class="row-gap">
            <button type="button" class="btn btn-secondary" data-action="export">Exportar backup</button>
            <label class="btn btn-ghost file-btn">Importar backup<input type="file" accept="application/json,.json" id="importFile" hidden></label>
          </div>
        </section>

        <section class="panel">
          <h2>Catálogo inicial</h2>
          <p>Excluiu alguma ferramenta da lista original sem querer? Restaure as que faltam; suas edições e cadastros continuam como estão.</p>
          <button type="button" class="btn btn-ghost" data-action="restore-seed">Restaurar ferramentas iniciais</button>
        </section>

        <section class="panel panel-info">
          <h2>Sobre</h2>
          <dl class="stats">
            <div><dt>Ferramentas</dt><dd>${state.tools.length}</dd></div>
            <div><dt>Favoritas</dt><dd>${state.tools.filter((t) => t.favorite).length}</dd></div>
            <div><dt>Registros no diário</dt><dd>${state.uses.length}</dd></div>
          </dl>
          <p class="muted">Versão ${APP_VERSION} · armazenamento: ${state.storageKind === 'indexeddb' ? 'IndexedDB' : 'LocalStorage'} · funciona offline.</p>
          <p class="muted">© 2026 Desenvolvido por Marina Micas Jardim · Licença <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="license noopener noreferrer">CC BY-NC-SA 4.0</a>: pode compartilhar e adaptar, com crédito, sem uso comercial e mantendo a mesma licença.</p>
          <p class="muted">Canivete Brasileiro: a criatividade e o jeitinho brasileiro de encontrar soluções práticas para os problemas do dia a dia.</p>
        </section>
      </div>`;

    document.getElementById('importFile').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        const r = await DB.importAll(data);
        await loadData();
        render();
        toast(`Backup importado: ${plural(r.tools, 'ferramenta', 'ferramentas')} e ${plural(r.uses, 'registro', 'registros')} ✓`, { type: 'ok' });
      } catch (err) {
        toast('Não consegui ler esse arquivo de backup.', { type: 'warn' });
      }
      e.target.value = '';
    });
  }

  function viewNotFound() {
    $view.innerHTML = `
      <div class="empty">
        <h1 class="page-title">Essa lâmina <em>sumiu</em></h1>
        <p>A ferramenta que você procura não existe mais ou foi excluída.</p>
        <a class="btn btn-primary" href="#/">Voltar ao catálogo</a>
      </div>`;
  }

  /* ================= Compartilhamento ================= */
  function shareText(tool) {
    const lastUse = state.uses.filter((u) => u.toolId === tool.id).sort((a, b) => b.createdAt - a.createdAt)[0];
    const lines = [`🧰 ${tool.name}`];
    if (tool.description) lines.push('', tool.description);
    if (tool.category) lines.push('', `📂 Categoria: ${tool.category}`);
    if ((tool.tags || []).length) lines.push(`🏷️ Tags: ${tool.tags.map((t) => '#' + t.replace(/\s+/g, '')).join(' ')}`);
    if (safeUrl(tool.link)) lines.push(`🔗 Saiba mais: ${tool.link}`);
    if (lastUse) lines.push('', `💡 Como eu usei: ${lastUse.problem}`);
    if (lastUse && lastUse.how) lines.push(lastUse.how);
    lines.push('', '———', `Achei essa no Canivete Brasileiro, um catálogo de ferramentas e soluções com o jeitinho brasileiro de resolver problemas. Funciona até offline. Conheça e monte o seu: ${APP_URL}`);
    return lines.join('\n');
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      ta.remove();
      return ok;
    }
  }

  async function shareTool(tool) {
    const text = shareText(tool);
    const coarse = matchMedia('(pointer: coarse)').matches;
    if (navigator.share && coarse) {
      try {
        await navigator.share({ title: `${tool.name} · Canivete Brasileiro`, text });
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    openShareSheet(tool, text);
  }

  function openShareSheet(tool, text) {
    const dlg = document.createElement('dialog');
    dlg.className = 'dialog share-dialog';
    dlg.innerHTML = `
      <form method="dialog">
        <h2>Compartilhar “${esc(tool.name)}”</h2>
        <p class="muted">A mensagem já vem com um convite para conhecer o Canivete Brasileiro.</p>
        <textarea class="share-preview" rows="9" readonly aria-label="Texto que será compartilhado">${esc(text)}</textarea>
        <div class="share-grid">
          <button type="button" class="btn btn-primary" data-s="copy" autofocus>${ICON.copy}Copiar texto</button>
          ${navigator.share ? `<button type="button" class="btn btn-secondary" data-s="native">${ICON.share}Mais opções</button>` : ''}
          <a class="btn btn-ghost" href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" rel="noopener noreferrer">${ICON.whats}WhatsApp</a>
          <a class="btn btn-ghost" href="mailto:?subject=${encodeURIComponent(tool.name + ' · Canivete Brasileiro')}&body=${encodeURIComponent(text)}">${ICON.mail}E-mail</a>
        </div>
        <div class="dialog-actions"><button value="close" class="btn btn-ghost">Fechar</button></div>
      </form>`;
    document.body.appendChild(dlg);
    dlg.addEventListener('close', () => dlg.remove());
    dlg.addEventListener('click', async (e) => {
      if (e.target === dlg) { dlg.close(); return; }
      const b = e.target.closest('[data-s]');
      if (!b) return;
      if (b.dataset.s === 'copy') {
        const ok = await copyText(text);
        toast(ok ? 'Texto copiado! É só colar onde quiser ✓' : 'Não deu para copiar. Selecione o texto e copie manualmente.', { type: ok ? 'ok' : 'warn' });
        if (ok) dlg.close();
      } else if (b.dataset.s === 'native') {
        try { await navigator.share({ title: tool.name, text }); dlg.close(); } catch (err) { /* compartilhamento cancelado pela pessoa */ }
      }
    });
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else copyText(text).then((ok) => { toast(ok ? 'Texto copiado ✓' : 'Não foi possível copiar.'); dlg.remove(); });
  }

  /* ================= Ações globais (delegação) ================= */
  document.addEventListener('click', async (e) => {
    const favBtn = e.target.closest('[data-fav]');
    if (favBtn) {
      e.preventDefault();
      const tool = state.tools.find((t) => t.id === favBtn.dataset.fav);
      if (!tool) return;
      tool.favorite = !tool.favorite;
      await DB.saveTool(Object.assign({}, tool, { updatedAt: tool.updatedAt }));
      await loadData();
      favBtn.classList.add('pop');
      toast(tool.favorite ? 'Guardada nas favoritas ★' : 'Removida das favoritas', { type: tool.favorite ? 'ok' : undefined, duration: 1800 });
      setTimeout(() => {
        const y = window.scrollY;
        render();
        window.scrollTo(0, y);
      }, 220);
      return;
    }

    const tagBtn = e.target.closest('[data-tag]');
    if (tagBtn && !tagBtn.closest('#suggest')) {
      e.preventDefault();
      const label = tagBtn.dataset.tag;
      const sel = state.tags.map(norm);
      const i = sel.indexOf(norm(label));
      if (i >= 0 && currentRoute().name !== 'detalhe') state.tags.splice(i, 1);
      else addTag(label);
      const r = currentRoute();
      if (r.name === 'catalogo' || r.name === 'favoritas') render();
      return;
    }

    const untag = e.target.closest('[data-untag]');
    if (untag) {
      state.tags = state.tags.filter((t) => norm(t) !== norm(untag.dataset.untag));
      render();
      return;
    }

    const catBtn = e.target.closest('[data-cat]');
    if (catBtn) {
      state.category = catBtn.dataset.cat;
      render();
      return;
    }

    const delUse = e.target.closest('[data-del-use]');
    if (delUse) {
      const ok = await confirmAction({ title: 'Excluir este registro?', text: 'O registro de uso será apagado do diário. Essa ação não pode ser desfeita.' });
      if (!ok) return;
      await DB.deleteUse(delUse.dataset.delUse);
      await loadData();
      render();
      toast('Registro excluído');
      return;
    }

    const act = e.target.closest('[data-action]');
    if (!act) return;
    const action = act.dataset.action;
    const route = currentRoute();

    if (action === 'back') {
      e.preventDefault();
      if (state.cameFromApp && history.length > 1) history.back();
      else location.hash = '#/';
    } else if (action === 'clear-tags') {
      state.tags = []; render();
    } else if (action === 'clear-filters') {
      state.tags = []; state.query = ''; state.category = ''; render();
    } else if (action === 'toggle-tags') {
      state.showAllTags = !state.showAllTags; render();
    } else if (action === 'share') {
      const tool = state.tools.find((t) => t.id === route.id);
      if (tool) shareTool(tool);
    } else if (action === 'delete-tool') {
      const tool = state.tools.find((t) => t.id === route.id);
      if (!tool) return;
      const n = usesCount(tool.id);
      const ok = await confirmAction({
        title: `Excluir “${tool.name}”?`,
        text: `A ferramenta${n ? ` e ${plural(n, 'registro do diário', 'registros do diário')}` : ''} serão apagados deste aparelho. Essa ação não pode ser desfeita.`
      });
      if (!ok) return;
      await DB.deleteTool(tool.id);
      await loadData();
      toast('Ferramenta excluída');
      location.hash = '#/';
    } else if (action === 'export') {
      const data = await DB.exportAll();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `canivete-brasileiro-backup-${todayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      toast('Backup exportado ✓', { type: 'ok' });
    } else if (action === 'restore-seed') {
      const n = await DB.restoreSeed(SEED);
      await loadData();
      render();
      toast(n ? `${plural(n, 'ferramenta restaurada', 'ferramentas restauradas')} ✓` : 'Todas as ferramentas iniciais já estão no catálogo.', { type: n ? 'ok' : undefined });
    } else if (action === 'install' && state.installPrompt) {
      state.installPrompt.prompt();
      const choice = await state.installPrompt.userChoice;
      state.installPrompt = null;
      if (choice && choice.outcome === 'accepted') toast('Instalado! Procure o Canivete na sua tela inicial ✓', { type: 'ok' });
      render();
    }
  });

  /* ================= Roteamento ================= */
  function currentRoute() {
    const h = location.hash.replace(/^#\/?/, '');
    const [name, ...rest] = h.split('/');
    const id = rest.length ? decodeURIComponent(rest.join('/')) : undefined;
    switch (name) {
      case '': return { name: 'catalogo' };
      case 'favoritas': return { name: 'favoritas' };
      case 'diario': return { name: 'diario' };
      case 'ajustes': return { name: 'ajustes' };
      case 'nova': return { name: 'nova' };
      case 'editar': return { name: 'editar', id };
      case 'ferramenta': return { name: 'detalhe', id };
      default: return { name: 'notfound' };
    }
  }

  function render() {
    const r = currentRoute();
    document.title = 'Canivete Brasileiro · seu catálogo de ferramentas e soluções';
    document.querySelectorAll('[data-nav]').forEach((a) => {
      const on = a.dataset.nav === r.name;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    switch (r.name) {
      case 'catalogo': return viewCatalog(false);
      case 'favoritas': return viewCatalog(true);
      case 'diario': return viewDiary();
      case 'ajustes': return viewSettings();
      case 'nova': return viewForm();
      case 'editar': return viewForm(r.id);
      case 'detalhe': return viewDetail(r.id);
      default: return viewNotFound();
    }
  }

  let lastRouteName = null;
  window.addEventListener('hashchange', () => {
    const r = currentRoute();
    state.cameFromApp = true;
    render();
    if (r.name !== lastRouteName || r.name === 'detalhe') {
      window.scrollTo({ top: 0 });
      if (r.name !== 'catalogo' && r.name !== 'favoritas') $view.focus({ preventScroll: true });
    }
    lastRouteName = r.name;
  });

  /* ================= Offline / online ================= */
  const badge = document.getElementById('netBadge');
  function updateNet(showToast) {
    const off = !navigator.onLine;
    badge.hidden = !off;
    document.documentElement.classList.toggle('is-offline', off);
    if (showToast) {
      toast(off ? 'Você está offline. Tudo continua funcionando e salvando no aparelho.' : 'Conexão de volta ✓', { type: off ? 'warn' : 'ok', duration: 3600 });
    }
  }
  window.addEventListener('online', () => updateNet(true));
  window.addEventListener('offline', () => updateNet(true));

  /* ================= PWA ================= */
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.installPrompt = e;
    if (currentRoute().name === 'ajustes') render();
  });

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
    navigator.serviceWorker.register('sw.js').then((reg) => {
      const notify = (worker) => {
        toast('Nova versão do Canivete disponível.', {
          duration: 12000,
          action: { label: 'Atualizar', run: () => worker.postMessage('SKIP_WAITING') }
        });
      };
      if (reg.waiting && navigator.serviceWorker.controller) notify(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed') {
            if (navigator.serviceWorker.controller) notify(nw);
            else toast('Pronto para usar offline ✓', { type: 'ok' });
          }
        });
      });
    }).catch((err) => console.warn('[Canivete] SW não registrado:', err));

    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloading) return;
      reloading = true;
      location.reload();
    });
  }

  /* ================= Início ================= */
  async function init() {
    try {
      state.storageKind = await DB.kind();
      const firstRun = await DB.seedIfNeeded(SEED);
      await loadData();
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      lastRouteName = currentRoute().name;
      render();
      updateNet(false);
      if (firstRun) toast(`Bem-vindo! ${state.tools.length} ferramentas já estão no seu canivete.`, { type: 'ok', duration: 4200 });
    } catch (err) {
      console.error(err);
      $view.innerHTML = `<div class="empty"><h1 class="page-title">Ops!</h1><p>Não consegui abrir o armazenamento local deste navegador.</p></div>`;
    }
    registerSW();
  }

  init();
})();
