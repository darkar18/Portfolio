/* ==========================================================================
   Alex V Ajith — Portfolio & Living Work Tracker (v2)
   Single source of truth: data/works.json + data/github-stats.json
   Deep-linked modal routes: #work/<id>
   Privacy-friendly click/event tracking hook (GoatCounter-compatible)
   ========================================================================== */

(() => {
  'use strict';

  /* ---------- Analytics Helper (zero-cookie, silent no-op if disabled) ---------- */
  const trackEvent = (name, label = '') => {
    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      window.goatcounter.count({
        path: `event/${name}${label ? '/' + label : ''}`,
        title: `${name}${label ? ': ' + label : ''}`,
        event: true
      });
    }
  };

  /* ---------- State ---------- */
  let WORKS = [];
  let MILESTONES = [];
  let GH_STATS = { user: null, repos: {}, generatedAt: null };
  let activeFilter = 'all';
  let activeView = 'cards';
  let lastFocus = null;

  /* ---------- DOM Refs ---------- */
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const navAnchors = document.querySelectorAll('.nav-links .nav-link');
  const sections = document.querySelectorAll('main section[id]');

  const featuredSlot = document.getElementById('featuredWorkSlot');
  const worksGrid = document.getElementById('worksGrid');
  const worksCardsView = document.getElementById('worksCardsView');
  const worksLedgerView = document.getElementById('worksLedgerView');
  const worksLedgerBody = document.getElementById('worksLedgerBody');
  const milestonesList = document.getElementById('milestonesList');
  const githubSyncStamp = document.getElementById('githubSyncStamp');
  const heroGithubSummary = document.getElementById('heroGithubSummary');

  const filterBtns = document.querySelectorAll('.filter-btn');
  const viewBtns = document.querySelectorAll('.toggle-btn');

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
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
  };

  /* ---------- Utilities ---------- */
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const formatShortDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const statusClass = (status) => `is-${String(status || 'shipped').toLowerCase().replace(/\s+/g, '-')}`;

  const getRepoActivity = (work) => {
    if (!work.repo || !GH_STATS.repos?.[work.repo]) return null;
    return GH_STATS.repos[work.repo];
  };

  /* ---------- Render Counts ---------- */
  const updateCounts = () => {
    const counts = {
      all: WORKS.length,
      production: WORKS.filter((w) => w.category === 'production').length,
      research: WORKS.filter((w) => w.category === 'research').length,
      vision: WORKS.filter((w) => w.category === 'vision').length,
      apps: WORKS.filter((w) => w.category === 'apps').length
    };
    const map = { countAll: counts.all, countProduction: counts.production, countResearch: counts.research, countVision: counts.vision, countApps: counts.apps };
    Object.entries(map).forEach(([id, n]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = `(${n})`;
    });
  };

  /* ---------- Render Cards & Ledger ---------- */
  const filteredWorks = () =>
    activeFilter === 'all' ? WORKS : WORKS.filter((w) => w.category === activeFilter);

  const renderRepoMeta = (work) => {
    const info = getRepoActivity(work);
    const parts = [];
    if (info) {
      if (info.stars > 0) parts.push(`${info.stars} ★`);
      if (info.pushedAt) parts.push(`Updated ${formatShortDate(info.pushedAt)}`);
    } else {
      parts.push(work.dateLabel || String(work.year));
    }
    return parts.join(' · ');
  };

  const renderWorks = () => {
    const items = filteredWorks();
    const featured = activeFilter === 'all' || activeFilter === 'production'
      ? items.find((w) => w.featured)
      : null;
    const gridItems = featured ? items.filter((w) => w.id !== featured.id) : items;

    // Featured Slot
    if (featured) {
      featuredSlot.innerHTML = `
        <article class="featured-card" data-work-id="${esc(featured.id)}" tabindex="0" role="button" aria-label="Open details for ${esc(featured.title)}">
          ${featured.image ? `
            <div class="featured-media">
              <img src="${esc(featured.image)}" alt="${esc(featured.imageAlt || featured.title)}" width="${featured.imageW || 1200}" height="${featured.imageH || 675}" loading="lazy" decoding="async" />
            </div>` : ''}
          <div class="featured-body">
            <div class="card-meta-top">
              <span class="eyebrow mono">${esc(featured.kicker)}</span>
              <span class="status-badge mono ${statusClass(featured.status)}">${esc(featured.status)}</span>
            </div>
            <h3>${esc(featured.title)}</h3>
            <p>${esc(featured.summary)}</p>
            <div class="tag-row">${featured.stack.slice(0, 6).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
            <span class="card-cta">Open work record →</span>
          </div>
        </article>`;
    } else {
      featuredSlot.innerHTML = '';
    }

    // Balanced 2-col Cards
    worksGrid.innerHTML = gridItems.map((w) => `
      <article class="work-card" data-work-id="${esc(w.id)}" tabindex="0" role="button" aria-label="Open details for ${esc(w.title)}">
        ${w.image ? `
          <div class="work-media">
            <img src="${esc(w.image)}" alt="${esc(w.imageAlt || w.title)}" width="${w.imageW || 1100}" height="${w.imageH || 618}" loading="lazy" decoding="async" />
          </div>` : ''}
        <div class="work-body">
          <div class="card-meta-top">
            <span class="eyebrow mono">${esc(w.kicker)}</span>
            <span class="status-badge mono ${statusClass(w.status)}">${esc(w.status)}</span>
          </div>
          <h3>${esc(w.title)}</h3>
          <p>${esc(w.summary)}</p>
          <div class="tag-row">${w.stack.slice(0, 5).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
          <div class="work-footer mono">
            <span>${esc(renderRepoMeta(w))}</span>
            <span class="card-cta">Details →</span>
          </div>
        </div>
      </article>`).join('');

    // Ledger View (all filtered items sorted newest first)
    const sorted = [...items].sort((a, b) => (b.year - a.year) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    worksLedgerBody.innerHTML = sorted.map((w) => {
      const activity = renderRepoMeta(w);
      return `
        <tr data-work-id="${esc(w.id)}" tabindex="0" role="button" aria-label="Open ${esc(w.title)}">
          <td class="mono muted">${esc(w.year)}</td>
          <td>
            <div class="ledger-title">${esc(w.title)}</div>
            <div class="ledger-sub">${esc(w.kicker)}</div>
          </td>
          <td class="mono muted">${esc(w.type)}</td>
          <td><span class="status-badge mono ${statusClass(w.status)}">${esc(w.status)}</span></td>
          <td class="ledger-stack">${esc(w.stack.slice(0, 3).join(', '))}</td>
          <td class="mono muted">${esc(activity)}</td>
          <td class="col-action mono"><span class="accent">View →</span></td>
        </tr>`;
    }).join('');

    // Bind open triggers
    document.querySelectorAll('[data-work-id]').forEach((el) => {
      const open = () => openWorkModal(el.dataset.workId, true);
      el.addEventListener('click', open);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });

    worksCardsView.hidden = activeView !== 'cards';
    worksLedgerView.hidden = activeView !== 'ledger';
  };

  /* ---------- Render Chronological Build & Career Log ---------- */
  const renderMilestones = () => {
    milestonesList.innerHTML = MILESTONES.map((m) => `
      <li class="log-item">
        <span class="log-date mono">${esc(m.date)}</span>
        <span class="log-kind mono">${esc(m.kind)}</span>
        <div class="log-body">
          <div class="log-title">${esc(m.title)}</div>
          <p class="log-detail">${esc(m.detail)}</p>
        </div>
        ${m.workId ? `<a href="#work/${esc(m.workId)}" class="log-link" data-jump-work="${esc(m.workId)}">Open →</a>` : '<span></span>'}
      </li>`).join('');

    milestonesList.querySelectorAll('[data-jump-work]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        openWorkModal(a.dataset.jumpWork, true);
      });
    });
  };

  /* ---------- Work Modal + Deep-Link Hash Routing (#work/<id>) ---------- */
  const openWorkModal = (id, pushHash = false) => {
    const work = WORKS.find((w) => w.id === id);
    if (!work) return;
    lastFocus = document.activeElement;

    modalKicker.textContent = `${work.kicker} · ${work.dateLabel || work.year}`;
    modalStatus.textContent = work.status;
    modalStatus.className = `status-badge mono ${statusClass(work.status)}`;
    modalTitle.textContent = work.title;
    modalSummary.textContent = work.summary;

    const info = getRepoActivity(work);
    const notes = [];
    if (work.note) notes.push(work.note);
    if (info) {
      notes.push(`GitHub: ${info.stars} stars · ${info.forks} forks · last pushed ${formatShortDate(info.pushedAt)}`);
    }
    if (notes.length) {
      modalNote.textContent = notes.join('  |  ');
      modalNote.hidden = false;
    } else {
      modalNote.hidden = true;
    }

    modalHighlights.innerHTML = (work.highlights || []).map((h) => `<li>${esc(h)}</li>`).join('');
    modalTags.innerHTML = (work.stack || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('');
    modalLinks.innerHTML = (work.links || []).map((l) => `
      <a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm ${l.primary ? 'btn-primary' : 'btn-secondary'}" data-track="work_link" data-track-label="${esc(work.id)}">
        ${esc(l.label)} ↗
      </a>`).join('');

    modalShareBtn.dataset.shareId = work.id;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modalCloseBtn.focus();

    if (pushHash) {
      history.replaceState(null, '', `#work/${work.id}`);
    }
    trackEvent('work_open', work.id);
  };

  const closeWorkModal = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (location.hash.startsWith('#work/')) {
      history.replaceState(null, '', '#works');
    }
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  };

  modalCloseBtn.addEventListener('click', closeWorkModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeWorkModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeWorkModal();
  });

  modalShareBtn.addEventListener('click', async () => {
    const id = modalShareBtn.dataset.shareId;
    const url = `${location.origin}${location.pathname}#work/${id}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Deep link copied');
      trackEvent('work_share_copy', id);
    } catch {
      showToast(url);
    }
  });

  const handleHashRoute = () => {
    const match = location.hash.match(/^#work\/([a-z0-9-]+)$/i);
    if (match && WORKS.length) openWorkModal(match[1], false);
  };
  window.addEventListener('hashchange', handleHashRoute);

  /* ---------- Filters & View Switch ---------- */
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

  /* ---------- Interactive Architecture Blueprint SVG ---------- */
  const ARCH_BLUEPRINTS = {
    ide: {
      caption: 'Litmus7 DFI Digital Brain IDE — real-time topology visualization & debugging across Python, TypeScript, and Rust GUI bundles.',
      nodes: [
        { x: 24,  y: 66, w: 158, h: 66, title: 'Neuro-Symbolic Core', sub: 'Python · Models' },
        { x: 256, y: 24, w: 162, h: 60, title: 'Service Gateway', sub: 'REST · gRPC' },
        { x: 256, y: 116, w: 162, h: 60, title: 'Live Event Bus', sub: 'WebSockets · SSE', accent: true },
        { x: 498, y: 66, w: 170, h: 66, title: 'Rust GUI Bundle', sub: 'Graph Layout & State', accent: true },
        { x: 740, y: 66, w: 156, h: 66, title: 'Web IDE Client', sub: 'TypeScript Explorer' }
      ],
      edges: [
        { d: 'M182 88 C218 88, 220 54, 256 54', label: 'gRPC' },
        { d: 'M182 110 C218 110, 220 146, 256 146', label: 'Stream' },
        { d: 'M418 54 C456 54, 460 86, 498 86', label: 'REST' },
        { d: 'M418 146 C456 146, 460 112, 498 112', label: 'SSE/WS' },
        { d: 'M668 99 L740 99', label: 'Render' }
      ]
    },
    crag: {
      caption: 'PixDynamics CRAG Pipeline — evaluates retrieved context before synthesis to ground responses across domain knowledge.',
      nodes: [
        { x: 24,  y: 66, w: 146, h: 66, title: 'User Query', sub: 'REST · Chatbot API' },
        { x: 226, y: 66, w: 150, h: 66, title: 'Vector Retriever', sub: 'Dense + Metadata' },
        { x: 432, y: 24, w: 168, h: 60, title: 'Relevance Grader', sub: 'CRAG Evaluator', accent: true },
        { x: 432, y: 116, w: 168, h: 60, title: 'Query Correction', sub: 'Rewrite / Fallback' },
        { x: 662, y: 66, w: 114, h: 66, title: 'LLM Synth', sub: 'Grounded' },
        { x: 816, y: 66, w: 84,  h: 66, title: 'Output', sub: 'Cited', accent: true }
      ],
      edges: [
        { d: 'M170 99 L226 99', label: 'Embed' },
        { d: 'M376 86 C404 86, 404 54, 432 54', label: 'Top-K' },
        { d: 'M516 84 L516 116', label: 'Low Conf.' },
        { d: 'M600 54 C630 54, 632 88, 662 88', label: 'Pass' },
        { d: 'M600 146 C630 146, 632 110, 662 110', label: 'Retry' },
        { d: 'M776 99 L816 99', label: 'JSON' }
      ]
    },
    mcp: {
      caption: 'prathidhwani-session MCP Agent Loop — tool discovery, conversational memory, and multi-agent report generation.',
      nodes: [
        { x: 24,  y: 66, w: 150, h: 66, title: 'Flask Web App', sub: 'WarmUpBot UI' },
        { x: 238, y: 66, w: 164, h: 66, title: 'MCP Client Agent', sub: 'Intent + Memory', accent: true },
        { x: 470, y: 24, w: 168, h: 60, title: 'Custom MCP Server', sub: 'Tools & Schemas', accent: true },
        { x: 470, y: 116, w: 168, h: 60, title: 'Analytics Agent', sub: 'Data Inspection' },
        { x: 706, y: 66, w: 188, h: 66, title: 'Writer Agent', sub: 'Structured Reports' }
      ],
      edges: [
        { d: 'M174 99 L238 99', label: 'HTTP' },
        { d: 'M402 86 C436 86, 436 54, 470 54', label: 'MCP' },
        { d: 'M402 112 C436 112, 436 146, 470 146', label: 'Context' },
        { d: 'M638 54 C672 54, 672 86, 706 86', label: 'Result' },
        { d: 'M638 146 C672 146, 672 112, 706 112', label: 'Insights' }
      ]
    }
  };

  const archSvg = document.getElementById('archSvg');
  const archCaption = document.getElementById('archCaption');
  const archTabs = document.querySelectorAll('.arch-tab');

  const svgEl = (tag, attrs = {}) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    return el;
  };

  const renderArch = (key) => {
    const bp = ARCH_BLUEPRINTS[key];
    if (!bp || !archSvg) return;
    archSvg.innerHTML = '';

    const defs = svgEl('defs');
    const marker = svgEl('marker', { id: 'arrowHead', viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '6', markerHeight: '6', orient: 'auto-start-reverse' });
    marker.appendChild(svgEl('path', { d: 'M 0 1 L 10 5 L 0 9 z', fill: '#F43F5E' }));
    defs.appendChild(marker);
    archSvg.appendChild(defs);

    bp.edges.forEach((edge) => {
      archSvg.appendChild(svgEl('path', { d: edge.d, class: 'arch-edge' }));
      archSvg.appendChild(svgEl('path', { d: edge.d, class: 'arch-edge-flow', 'marker-end': 'url(#arrowHead)' }));
      const probe = svgEl('path', { d: edge.d });
      archSvg.appendChild(probe);
      const pt = probe.getPointAtLength(probe.getTotalLength() * 0.5);
      probe.remove();
      const lbl = svgEl('text', { x: pt.x, y: pt.y - 8, class: 'arch-edge-label' });
      lbl.textContent = edge.label;
      archSvg.appendChild(lbl);
    });

    bp.nodes.forEach((n) => {
      const g = svgEl('g', { class: `arch-node${n.accent ? ' is-accent' : ''}` });
      g.appendChild(svgEl('rect', { x: n.x, y: n.y, width: n.w, height: n.h, rx: 8 }));
      const t = svgEl('text', { x: n.x + n.w / 2, y: n.y + n.h / 2 - 4, 'text-anchor': 'middle', class: 'arch-node-title' });
      t.textContent = n.title;
      const s = svgEl('text', { x: n.x + n.w / 2, y: n.y + n.h / 2 + 15, 'text-anchor': 'middle', class: 'arch-node-sub' });
      s.textContent = n.sub;
      g.append(t, s);
      archSvg.appendChild(g);
    });

    archCaption.textContent = bp.caption;
  };

  archTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      archTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderArch(tab.dataset.arch);
      trackEvent('arch_tab', tab.dataset.arch);
    });
  });
  renderArch('ide');

  /* ---------- Navbar Scroll State & Mobile Drawer ---------- */
  const onScroll = () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 24);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress.style.width = `${max > 0 ? Math.min(100, (y / max) * 100) : 0}%`;

    let current = 'home';
    for (const sec of sections) {
      if (y >= sec.offsetTop - 160) current = sec.id;
    }
    navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href')?.slice(1) === current));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  menuToggle.addEventListener('click', () => {
    const open = !navLinks.classList.contains('open');
    menuToggle.classList.toggle('open', open);
    navLinks.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  });
  navAnchors.forEach((a) => a.addEventListener('click', () => {
    menuToggle.classList.remove('open');
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));

  /* ---------- Scroll Reveal (below-the-fold only) ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('in-view');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.1 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in-view'));
  }

  /* ---------- Global Click Tracking + Email Copy ---------- */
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

  /* ---------- Resilient Contact Composer (Gmail Web / Mail App / Copy) ---------- */
  const form = document.getElementById('contactForm');
  const readForm = () => {
    const name = document.getElementById('senderName').value.trim();
    const email = document.getElementById('senderEmail').value.trim();
    const subject = document.getElementById('senderSubject').value.trim();
    const message = document.getElementById('senderMessage').value.trim();
    return { name, email, subject, message, body: `${message}\n\n—\n${name}\n${email}` };
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { subject, body } = readForm();
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=alexvajith18@gmail.com&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    showToast('Opening Gmail draft…');
    trackEvent('form_submit', 'gmail');
  });

  document.getElementById('submitMailtoBtn').addEventListener('click', () => {
    if (!form.reportValidity()) return;
    const { subject, body } = readForm();
    window.location.href = `mailto:alexvajith18@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    trackEvent('form_submit', 'mailto');
  });

  document.getElementById('submitCopyBtn').addEventListener('click', async () => {
    if (!form.reportValidity()) return;
    const { subject, body } = readForm();
    try {
      await navigator.clipboard.writeText(`To: alexvajith18@gmail.com\nSubject: ${subject}\n\n${body}`);
      showToast('Draft copied to clipboard');
      trackEvent('form_submit', 'copy');
    } catch {
      showToast('Copy failed — select message manually');
    }
  });

  /* ---------- Bootstrap Data ---------- */
  const init = async () => {
    try {
      const [worksRes, statsRes] = await Promise.all([
        fetch('data/works.json', { cache: 'no-cache' }),
        fetch('data/github-stats.json', { cache: 'no-cache' }).catch(() => null)
      ]);

      if (!worksRes.ok) throw new Error(`works.json HTTP ${worksRes.status}`);
      const worksData = await worksRes.json();
      WORKS = worksData.works || [];
      MILESTONES = worksData.milestones || [];

      if (statsRes && statsRes.ok) {
        GH_STATS = await statsRes.json();
        const synced = formatShortDate(GH_STATS.generatedAt);
        githubSyncStamp.textContent = synced ? `GitHub stats synced ${synced}` : '';
        if (GH_STATS.user?.publicRepos) {
          heroGithubSummary.textContent = `${GH_STATS.user.publicRepos} public repos · Springer 2024 DOI`;
        }
      } else {
        githubSyncStamp.textContent = '';
      }

      updateCounts();
      renderWorks();
      renderMilestones();
      handleHashRoute();
    } catch (err) {
      worksGrid.innerHTML = `<p class="muted">Could not load <code>data/works.json</code> (${esc(err.message)}).</p>`;
      githubSyncStamp.textContent = 'Stats unavailable';
    }
  };

  init();
})();
