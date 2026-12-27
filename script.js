/* ==========================================================================
   Alex V Ajith — Paperback Dev Notebook Interactivity
   Single source of truth: data/works.json + data/github-stats.json
   Deep links: #work/<id> · Zero-cookie analytics hook (GoatCounter)
   ========================================================================== */

(() => {
  'use strict';

  const trackEvent = (name, label = '') => {
    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      window.goatcounter.count({
        path: `event/${name}${label ? '/' + label : ''}`,
        title: `${name}${label ? ': ' + label : ''}`,
        event: true
      });
    }
  };

  let WORKS = [];
  let MILESTONES = [];
  let GH_STATS = { user: null, repos: {}, generatedAt: null };
  let activeFilter = 'all';
  let activeView = 'index';
  let lastFocus = null;

  const header = document.getElementById('navbar');
  const menuBtn = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const navAnchors = navLinks.querySelectorAll('a[href^="#"]');
  const sections = document.querySelectorAll('main section[id]');

  const worksIndexView = document.getElementById('worksIndexView');
  const worksCardsView = document.getElementById('worksCardsView');
  const milestonesList = document.getElementById('milestonesList');
  const syncStamp = document.getElementById('githubSyncStamp');
  const authorStat = document.getElementById('authorStat');

  const filterBtns = document.querySelectorAll('.filter-link');
  const viewBtns = document.querySelectorAll('.switch-btn');

  const modal = document.getElementById('workModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalKicker = document.getElementById('modalKicker');
  const modalStatus = document.getElementById('modalStatus');
  const modalTitle = document.getElementById('modalTitle');
  const modalSummary = document.getElementById('modalSummary');
  const modalNote = document.getElementById('modalNote');
  const modalHighlights = document.getElementById('modalHighlights');
  const modalTags = document.getElementById('modalTags');
  const modalLinks = document.getElementById('modalLinks');
  const modalShareBtn = document.getElementById('modalShareBtn');

  const toast = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  };

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const shortDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const stampClass = (status) => `is-${String(status || 'shipped').toLowerCase().replace(/\s+/g, '-')}`;

  const repoActivity = (work) => {
    const info = work.repo ? GH_STATS.repos?.[work.repo] : null;
    if (!info) return work.dateLabel || String(work.year);
    const parts = [];
    if (info.stars > 0) parts.push(`${info.stars} ★`);
    if (info.pushedAt) parts.push(`pushed ${shortDate(info.pushedAt)}`);
    return parts.join(' · ') || String(work.year);
  };

  const filteredWorks = () =>
    (activeFilter === 'all' ? WORKS : WORKS.filter((w) => w.category === activeFilter))
      .slice()
      .sort((a, b) => (b.year - a.year) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

  const updateCounts = () => {
    const counts = {
      countAll: WORKS.length,
      countProduction: WORKS.filter((w) => w.category === 'production').length,
      countResearch: WORKS.filter((w) => w.category === 'research').length,
      countVision: WORKS.filter((w) => w.category === 'vision').length,
      countApps: WORKS.filter((w) => w.category === 'apps').length
    };
    Object.entries(counts).forEach(([id, n]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = `(${n})`;
    });
  };

  const renderWorks = () => {
    const items = filteredWorks();

    // Default Paperback Table-of-Contents Index
    worksIndexView.innerHTML = items.map((w) => `
      <li class="index-row" data-work-id="${esc(w.id)}" tabindex="0" role="button" aria-label="Read notes for ${esc(w.title)}">
        <span class="index-year mono">${esc(w.year)}</span>
        <div class="index-main">
          <span class="index-title">${esc(w.title)}</span>
          <span class="index-desc">${esc(w.summary)}</span>
        </div>
        <div class="index-meta">
          <span class="stamp ${stampClass(w.status)}">${esc(w.status)}</span>
          <span class="index-activity mono">${esc(repoActivity(w))}</span>
        </div>
      </li>`).join('');

    // Alternate Cards View
    worksCardsView.innerHTML = items.map((w) => `
      <article class="paper-card" data-work-id="${esc(w.id)}" tabindex="0" role="button" aria-label="Read notes for ${esc(w.title)}">
        <div class="card-top">
          <span class="mono muted">${esc(w.kicker)}</span>
          <span class="stamp ${stampClass(w.status)}">${esc(w.status)}</span>
        </div>
        <h3>${esc(w.title)}</h3>
        <p>${esc(w.summary)}</p>
        <div class="card-foot mono">
          <span>${esc(repoActivity(w))}</span>
          <span class="ink-red">Read notes →</span>
        </div>
      </article>`).join('');

    document.querySelectorAll('[data-work-id]').forEach((el) => {
      const open = () => openModal(el.dataset.workId, true);
      el.addEventListener('click', open);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });

    worksIndexView.hidden = activeView !== 'index';
    worksCardsView.hidden = activeView !== 'notes';
  };

  const renderMilestones = () => {
    milestonesList.innerHTML = MILESTONES.map((m) => `
      <li class="log-row">
        <span class="log-date mono">${esc(m.date)}</span>
        <span class="log-kind mono">${esc(m.kind)}</span>
        <div class="log-text"><strong>${esc(m.title)}</strong> — ${esc(m.detail)}</div>
        ${m.workId ? `<a href="#work/${esc(m.workId)}" class="log-open mono u-link" data-jump-work="${esc(m.workId)}">Notes →</a>` : '<span></span>'}
      </li>`).join('');

    milestonesList.querySelectorAll('[data-jump-work]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        openModal(a.dataset.jumpWork, true);
      });
    });
  };

  const openModal = (id, pushHash = false) => {
    const work = WORKS.find((w) => w.id === id);
    if (!work) return;
    lastFocus = document.activeElement;

    modalKicker.textContent = `${work.kicker} · ${work.dateLabel || work.year}`;
    modalStatus.textContent = work.status;
    modalStatus.className = `stamp ${stampClass(work.status)}`;
    modalTitle.textContent = work.title;
    modalSummary.textContent = work.summary;

    const info = work.repo ? GH_STATS.repos?.[work.repo] : null;
    const notes = [];
    if (work.note) notes.push(work.note);
    if (info) notes.push(`GitHub: ${info.stars} stars · ${info.forks} forks · updated ${shortDate(info.pushedAt)}`);
    if (notes.length) {
      modalNote.textContent = notes.join('  |  ');
      modalNote.hidden = false;
    } else {
      modalNote.hidden = true;
    }

    modalHighlights.innerHTML = (work.highlights || []).map((h) => `<li>${esc(h)}</li>`).join('');
    modalTags.textContent = `Stack: ${(work.stack || []).join(' · ')}`;
    modalLinks.innerHTML = (work.links || []).map((l) => `
      <a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer" class="${l.primary ? 'btn-ink' : 'btn-paper'}" data-track="work_link" data-track-label="${esc(work.id)}">
        ${esc(l.label)} ↗
      </a>`).join('');

    modalShareBtn.dataset.shareId = work.id;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modalCloseBtn.focus();

    if (pushHash) history.replaceState(null, '', `#work/${work.id}`);
    trackEvent('work_open', work.id);
  };

  const closeModal = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (location.hash.startsWith('#work/')) history.replaceState(null, '', '#works');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  };

  modalCloseBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  modalShareBtn.addEventListener('click', async () => {
    const id = modalShareBtn.dataset.shareId;
    const url = `${location.origin}${location.pathname}#work/${id}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Link copied');
      trackEvent('work_share_copy', id);
    } catch {
      showToast(url);
    }
  });

  const handleHash = () => {
    const m = location.hash.match(/^#work\/([a-z0-9-]+)$/i);
    if (m && WORKS.length) openModal(m[1], false);
  };
  window.addEventListener('hashchange', handleHash);

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderWorks();
      trackEvent('filter_click', activeFilter);
    });
  });

  viewBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeView = btn.dataset.view;
      viewBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderWorks();
      trackEvent('view_switch', activeView);
    });
  });

  /* ---------- Warm Paper Ink Sketches ---------- */
  const SKETCHES = {
    ide: {
      caption: 'Fig. 1 — Digital Brain Web IDE at Litmus7 DFI: streaming neuro-symbolic state to a Rust-backed graph explorer.',
      nodes: [
        { x: 18,  y: 60, w: 152, h: 64, title: 'Reasoning Core', sub: 'Python · Models' },
        { x: 240, y: 20, w: 156, h: 56, title: 'API Gateway', sub: 'REST · gRPC' },
        { x: 240, y: 108, w: 156, h: 56, title: 'Live Events', sub: 'WS · SSE', accent: true },
        { x: 472, y: 60, w: 162, h: 64, title: 'Rust GUI Bundle', sub: 'Graph State', accent: true },
        { x: 706, y: 60, w: 156, h: 64, title: 'Web IDE UI', sub: 'TypeScript' }
      ],
      edges: [
        { d: 'M170 80 C205 80, 205 48, 240 48', label: 'gRPC' },
        { d: 'M170 104 C205 104, 205 136, 240 136', label: 'stream' },
        { d: 'M396 48 C434 48, 434 80, 472 80', label: 'REST' },
        { d: 'M396 136 C434 136, 434 104, 472 104', label: 'SSE/WS' },
        { d: 'M634 92 L706 92', label: 'render' }
      ]
    },
    crag: {
      caption: 'Fig. 2 — Corrective RAG at PixDynamics: grading retrieved context before synthesis keeps answers grounded.',
      nodes: [
        { x: 18,  y: 60, w: 136, h: 64, title: 'Query', sub: 'Chatbot API' },
        { x: 210, y: 60, w: 146, h: 64, title: 'Retriever', sub: 'Vector DB' },
        { x: 412, y: 20, w: 162, h: 56, title: 'Grader', sub: 'CRAG Check', accent: true },
        { x: 412, y: 108, w: 162, h: 56, title: 'Rewrite', sub: 'Fallback Query' },
        { x: 632, y: 60, w: 112, h: 64, title: 'LLM', sub: 'Grounded' },
        { x: 782, y: 60, w: 82,  h: 64, title: 'Answer', sub: 'Cited', accent: true }
      ],
      edges: [
        { d: 'M154 92 L210 92', label: 'embed' },
        { d: 'M356 80 C384 80, 384 48, 412 48', label: 'top-k' },
        { d: 'M493 76 L493 108', label: 'low' },
        { d: 'M574 48 C602 48, 602 80, 632 80', label: 'pass' },
        { d: 'M574 136 C602 136, 602 104, 632 104', label: 'retry' },
        { d: 'M744 92 L782 92', label: 'json' }
      ]
    },
    mcp: {
      caption: 'Fig. 3 — Prathidhwani MCP Workshop: standard tool schemas wired between a Flask app and specialized agents.',
      nodes: [
        { x: 18,  y: 60, w: 144, h: 64, title: 'WarmUpBot', sub: 'Flask UI' },
        { x: 224, y: 60, w: 162, h: 64, title: 'MCP Client', sub: 'Memory + Intent', accent: true },
        { x: 454, y: 20, w: 164, h: 56, title: 'MCP Server', sub: 'Custom Tools', accent: true },
        { x: 454, y: 108, w: 164, h: 56, title: 'Analytics', sub: 'Data Agent' },
        { x: 686, y: 60, w: 176, h: 64, title: 'Writer Agent', sub: 'Reports' }
      ],
      edges: [
        { d: 'M162 92 L224 92', label: 'HTTP' },
        { d: 'M386 80 C420 80, 420 48, 454 48', label: 'MCP' },
        { d: 'M386 104 C420 104, 420 136, 454 136', label: 'state' },
        { d: 'M618 48 C652 48, 652 80, 686 80', label: 'tool out' },
        { d: 'M618 136 C652 136, 652 104, 686 104', label: 'notes' }
      ]
    }
  };

  const archSvg = document.getElementById('archSvg');
  const archCaption = document.getElementById('archCaption');
  const sketchTabs = document.querySelectorAll('.sketch-tab');

  const el = (tag, attrs = {}) => {
    const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, String(v)));
    return n;
  };

  const drawSketch = (key) => {
    const sk = SKETCHES[key];
    if (!sk || !archSvg) return;
    archSvg.innerHTML = '';

    const defs = el('defs');
    const mk = el('marker', { id: 'inkArrow', viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '6', markerHeight: '6', orient: 'auto-start-reverse' });
    mk.appendChild(el('path', { d: 'M 0 1 L 10 5 L 0 9 z', class: 'ink-arrow-head' }));
    defs.appendChild(mk);
    archSvg.appendChild(defs);

    sk.edges.forEach((edge) => {
      archSvg.appendChild(el('path', { d: edge.d, class: 'ink-edge' }));
      archSvg.appendChild(el('path', { d: edge.d, class: 'ink-edge-flow', 'marker-end': 'url(#inkArrow)' }));
      const probe = el('path', { d: edge.d });
      archSvg.appendChild(probe);
      const pt = probe.getPointAtLength(probe.getTotalLength() * 0.5);
      probe.remove();
      const lbl = el('text', { x: pt.x, y: pt.y - 7, class: 'ink-edge-label' });
      lbl.textContent = edge.label;
      archSvg.appendChild(lbl);
    });

    sk.nodes.forEach((n) => {
      const g = el('g', { class: `ink-node${n.accent ? ' is-accent' : ''}` });
      g.appendChild(el('rect', { x: n.x, y: n.y, width: n.w, height: n.h, rx: 3 }));
      const t = el('text', { x: n.x + n.w / 2, y: n.y + n.h / 2 - 4, 'text-anchor': 'middle', class: 'ink-node-title' });
      t.textContent = n.title;
      const s = el('text', { x: n.x + n.w / 2, y: n.y + n.h / 2 + 15, 'text-anchor': 'middle', class: 'ink-node-sub' });
      s.textContent = n.sub;
      g.append(t, s);
      archSvg.appendChild(g);
    });

    archCaption.textContent = sk.caption;
  };

  sketchTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      sketchTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      drawSketch(tab.dataset.arch);
      trackEvent('arch_tab', tab.dataset.arch);
    });
  });
  drawSketch('ide');

  /* ---------- Header scroll spy & mobile menu ---------- */
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 16);
    let cur = '';
    for (const s of sections) {
      if (window.scrollY >= s.offsetTop - 150) cur = s.id;
    }
    navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${cur}`));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  menuBtn.addEventListener('click', () => {
    const open = !navLinks.classList.contains('open');
    navLinks.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
  });
  navAnchors.forEach((a) => a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.textContent = 'Menu';
  }));

  /* ---------- Tracking, Copy Email & Postcard Form ---------- */
  document.addEventListener('click', (e) => {
    const tracked = e.target.closest('[data-track]');
    if (tracked) trackEvent(tracked.dataset.track, tracked.dataset.trackLabel || '');
  });

  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('alexvajith18@gmail.com');
        showToast('Copied alexvajith18@gmail.com');
      } catch {
        showToast('alexvajith18@gmail.com');
      }
    });
  });

  const form = document.getElementById('contactForm');
  const getDraft = () => {
    const name = document.getElementById('senderName').value.trim();
    const email = document.getElementById('senderEmail').value.trim();
    const subject = document.getElementById('senderSubject').value.trim();
    const message = document.getElementById('senderMessage').value.trim();
    return { subject, body: `${message}\n\n—\n${name}\n${email}` };
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { subject, body } = getDraft();
    window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=alexvajith18@gmail.com&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank', 'noopener,noreferrer');
    showToast('Opening Gmail draft…');
    trackEvent('form_submit', 'gmail');
  });

  document.getElementById('submitMailtoBtn').addEventListener('click', () => {
    if (!form.reportValidity()) return;
    const { subject, body } = getDraft();
    window.location.href = `mailto:alexvajith18@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    trackEvent('form_submit', 'mailto');
  });

  document.getElementById('submitCopyBtn').addEventListener('click', async () => {
    if (!form.reportValidity()) return;
    const { subject, body } = getDraft();
    try {
      await navigator.clipboard.writeText(`To: alexvajith18@gmail.com\nSubject: ${subject}\n\n${body}`);
      showToast('Postcard copied');
      trackEvent('form_submit', 'copy');
    } catch {
      showToast('Copy failed');
    }
  });

  /* ---------- Paper (Light) ↔ Chalk (Dark) Theme Toggle ---------- */
  const themeToggle = document.getElementById('themeToggle');
  const themeToggleLabel = document.getElementById('themeToggleLabel');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const syncThemeUI = () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (themeToggleLabel) themeToggleLabel.textContent = isDark ? 'Paper' : 'Chalk';
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to Paper light theme' : 'Switch to Chalk dark theme');
      themeToggle.setAttribute('aria-pressed', String(isDark));
    }
    if (themeMeta) themeMeta.setAttribute('content', isDark ? '#1A231E' : '#F5F0E6');
  };

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch {}
      syncThemeUI();
      showToast(next === 'dark' ? 'Chalkboard theme on' : 'Paper theme on');
      trackEvent('theme_toggle', next);
    });
  }
  syncThemeUI();

  /* ---------- Load Single-Source Data ---------- */
  const init = async () => {
    try {
      const [wRes, sRes] = await Promise.all([
        fetch('data/works.json', { cache: 'no-cache' }),
        fetch('data/github-stats.json', { cache: 'no-cache' }).catch(() => null)
      ]);
      if (!wRes.ok) throw new Error(`HTTP ${wRes.status}`);
      const wd = await wRes.json();
      WORKS = wd.works || [];
      MILESTONES = wd.milestones || [];

      if (sRes && sRes.ok) {
        GH_STATS = await sRes.json();
        const stamp = shortDate(GH_STATS.generatedAt);
        if (stamp) syncStamp.textContent = `Synced ${stamp}`;
        if (GH_STATS.user?.publicRepos) authorStat.textContent = `${GH_STATS.user.publicRepos} public repos`;
      }

      updateCounts();
      renderWorks();
      renderMilestones();
      handleHash();
    } catch (err) {
      worksIndexView.innerHTML = `<li class="index-row"><span class="index-desc">Could not load data/works.json (${esc(err.message)}).</span></li>`;
    }
  };

  init();
})();
