/* ==========================================================================
   Alex V Ajith — Portfolio Interactivity
   - Navbar scroll state, mobile drawer, scroll-spy & progress line
   - Role rotator
   - IntersectionObserver reveal animations
   - Project category filtering & accessible detail modal
   - Interactive SVG System Signal Flow explorer
   - Email copy button & mailto contact composer
   ========================================================================== */

(() => {
  'use strict';

  /* ---------- Data: Project Details ---------- */
  const PROJECTS = {
    'digital-brain-ide': {
      kicker: 'FLAGSHIP OWNERSHIP · LITMUS7 DFI · NOV 2025 – PRESENT',
      title: 'Digital Brain Graph Web IDE',
      desc: 'End-to-end graph-based web IDE built inside Litmus7’s Deep Future Intelligence (DFI) AGI Innovation Hub to inspect, visualize, and live-debug a complex neuro-symbolic AI system.',
      highlights: [
        'Owned architecture and delivery from UI topology rendering down to backend streaming contracts.',
        'Integrated Python services, TypeScript web interfaces, and Rust-based GUI bundles for high-responsiveness graph interaction.',
        'Connected distributed components over REST APIs, gRPC, WebSockets, and Server-Sent Events (SSE) for real-time process observability.',
        'Partnered across LangGraph orchestration, model serving, Kubernetes MLOps, and security hardening.'
      ],
      tags: ['Python', 'TypeScript', 'Rust GUI', 'REST', 'gRPC', 'WebSockets', 'SSE', 'Neuro-Symbolic AI', 'Kubernetes'],
      links: []
    },
    'responsible-ai': {
      kicker: 'OPEN SOURCE · PUBLIC REPOSITORY · JAVASCRIPT & PYTHON',
      title: 'Responsible & Ethical AI Lab',
      desc: 'Interactive static lab website and educator toolkit created for researchers, AI graduate students, and faculty exploring Responsible AI engineering.',
      highlights: [
        'Five hands-on browser labs: Fairness & Bias thresholds, XAI additive attribution (LIME/SHAP), Laplace Differential Privacy, Adversarial Robustness, and Model Card Governance.',
        'Curated historical & regulatory timelines spanning foundational papers, incidents, GDPR, and the EU AI Act.',
        'Includes Faculty Development Program slides (Responsible_AI_Engineering_FDP.pptx) plus optional LLM attack TUI (llm_attack_tui.py) and key-isolating proxy server.'
      ],
      tags: ['JavaScript', 'Python', 'Fairness', 'XAI', 'Differential Privacy', 'Robustness', 'AI Governance'],
      links: [
        { label: 'View Repository on GitHub', url: 'https://github.com/darkar18/Responsible_Ethical_AI_Practices' }
      ]
    },
    'prathidhwani-mcp': {
      kicker: 'OPEN SOURCE WORKSHOP · 7 STARS · PYTHON',
      title: 'Agentic AI with MCP & Flask',
      desc: 'Step-by-step Prathidhwani workshop repository demonstrating how to build tool-using, memory-aware AI agents with the Model Context Protocol (MCP) and Flask.',
      highlights: [
        'Progressive tutorial modules covering custom MCP servers/clients, conversational memory, and tool calling.',
        'Multi-agent architecture featuring analytics, chatbot, and writer agents wired behind a Flask WarmUpBot web app.',
        'Modern Python workflow managed with uv, pytest scaffolding, and Gemini / LangChain-compatible provider setup.'
      ],
      tags: ['MCP', 'Python', 'Flask', 'LangChain', 'Gemini API', 'uv', 'Agent Orchestration'],
      links: [
        { label: 'View Workshop on GitHub', url: 'https://github.com/darkar18/prathidhwani-session' }
      ]
    },
    'pixl-chatbot': {
      kicker: 'PRODUCTION SYSTEM · PIXDYNAMICS (PIXL.AI)',
      title: 'Pixl Agentic Chatbot',
      desc: 'Configurable backend architecture for a performance-oriented AI chatbot API powering customer-facing LLM workflows.',
      highlights: [
        'Designed modular service boundaries for prompt routing, tool integration, and configurable client deployments.',
        'Integrated retrieval-grounded response workflows with strict evaluation and error-handling guardrails.',
        'Containerized for reproducible Linux and Docker deployment alongside Kafka event pipelines.'
      ],
      tags: ['Python', 'FastAPI / Flask', 'Agentic AI', 'LLM Orchestration', 'Docker', 'Kafka'],
      links: []
    },
    'cognitive-services': {
      kicker: 'PRODUCTION SUITE · 25 REST ENDPOINTS · PIXDYNAMICS',
      title: 'Cognitive Services & CRAG Suite',
      desc: 'Production collection of 25 RESTful cognitive-service endpoints spanning Corrective RAG, document intelligence, vision, and privacy protection.',
      highlights: [
        'Engineered a Corrective Retrieval-Augmented Generation (CRAG) pipeline to improve factual grounding over domain knowledge.',
        'Delivered intelligent document processing, face search, duplicate-record identification, and Aadhaar-document masking APIs.',
        'Improved service accuracy, response speed, and error rates through iterative model fine-tuning and benchmarking.'
      ],
      tags: ['CRAG', 'RAG', 'Document AI', 'Face Search', 'PII Masking', 'REST APIs', 'Fine-Tuning'],
      links: []
    },
    'interface-gan': {
      kicker: 'OPEN SOURCE · COMPANION TO SPRINGER 2023 PAPER',
      title: 'Conditional Face Generation (InterFaceGAN++)',
      desc: 'StyleGAN2 latent-space manipulation and boundary identification experiments exploring semantic disentanglement across facial attributes.',
      highlights: [
        'Maps linear semantic boundaries in StyleGAN2 latent space to edit attributes while preserving identity structure.',
        'Supports attribute classifiers trained with ViT-base features alongside custom SVM boundaries.',
        'Directly accompanies the Springer 2023 comparative evaluation paper on StyleGAN vs. DCGAN.'
      ],
      tags: ['Python', 'PyTorch', 'StyleGAN2', 'ViT', 'Latent-Space Manipulation'],
      links: [
        { label: 'interface-gan Repo', url: 'https://github.com/darkar18/interface-gan' },
        { label: 'style-interface Repo', url: 'https://github.com/darkar18/style-interface' }
      ]
    },
    'baby-cry': {
      kicker: 'OPEN SOURCE · AUDIO DEEP LEARNING · PYTORCH',
      title: 'Baby Cry Audio Classification',
      desc: 'Deep neural network pipeline classifying infant cries into five distinct categories using the Donate a Cry audio corpus.',
      highlights: [
        'Extracts MFCC acoustic representations to capture spectral and temporal cues in infant cry audio.',
        'Trains a sequential PyTorch deep learning classifier across five labeled cry categories.',
        'Documented in reproducible Jupyter notebooks for experimentation and evaluation.'
      ],
      tags: ['Python', 'PyTorch', 'MFCC', 'Sequential Analysis', 'Jupyter Notebook'],
      links: [
        { label: 'View Repository on GitHub', url: 'https://github.com/darkar18/Baby-Cry-Audio-Classification' }
      ]
    },
    'traffic-light': {
      kicker: 'OPEN SOURCE · 2 STARS · COMPUTER VISION',
      title: 'Adaptive AI Traffic Management',
      desc: 'Computer vision decision engine designed to manage traffic signal timing efficiently using real-time vehicle detection.',
      highlights: [
        'Separate optimized pipelines for daytime (FinaltryDay.py) and nighttime (Finaltrynight.py) traffic conditions.',
        'Built with OpenCV, cvlib, TensorFlow, and Keras to translate detections into signal-timing decisions.'
      ],
      tags: ['Python', 'OpenCV', 'TensorFlow', 'Keras', 'cvlib'],
      links: [
        { label: 'View Repository on GitHub', url: 'https://github.com/darkar18/Traffic_light' }
      ]
    }
  };

  /* ---------- Data: Interactive Architecture Blueprints ---------- */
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
      caption: 'PixDynamics CRAG Pipeline — grades retrieved context before generation to reduce hallucinations across domain APIs.',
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
      caption: 'prathidhwani-session MCP Agent Loop — standardized tool discovery, conversational memory, and multi-agent reporting.',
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

  /* ---------- Navbar, Scroll Progress & Scroll-Spy ---------- */
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const navLinks = document.querySelectorAll('.nav-links .nav-link');
  const sections = document.querySelectorAll('main section[id]');

  const onScroll = () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 24);

    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? Math.min(100, (y / docH) * 100) : 0;
    scrollProgress.style.width = `${pct}%`;

    let currentId = 'home';
    for (const sec of sections) {
      if (y >= sec.offsetTop - 160) {
        currentId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.slice(1);
      link.classList.toggle('active', target === currentId);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile Menu Drawer ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const navContainer = document.getElementById('navLinks');

  const closeMenu = () => {
    menuToggle.classList.remove('open');
    navContainer.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  };

  menuToggle.addEventListener('click', () => {
    const open = !navContainer.classList.contains('open');
    menuToggle.classList.toggle('open', open);
    navContainer.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  });

  navLinks.forEach((link) => link.addEventListener('click', closeMenu));

  /* ---------- Rotating Role Headline ---------- */
  const roleRotator = document.getElementById('roleRotator');
  const roles = [
    'Agentic AI Systems',
    'Graph-Based AI IDEs',
    'Neuro-Symbolic Models',
    'Distributed Backends',
    'Production LLM Pipelines'
  ];
  let roleIdx = 0;

  if (roleRotator && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => {
      roleRotator.classList.add('switching');
      setTimeout(() => {
        roleIdx = (roleIdx + 1) % roles.length;
        roleRotator.textContent = roles[roleIdx];
        roleRotator.classList.remove('switching');
      }, 260);
    }, 3100);
  }

  /* ---------- Scroll Reveal Observer ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  /* ---------- Project Category Filters ---------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const filterTargets = document.querySelectorAll('[data-project-id]');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });

      filterTargets.forEach((card) => {
        const cats = (card.dataset.category || '').split(/\s+/);
        const show = cat === 'all' || cats.includes(cat);
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ---------- Interactive Architecture Blueprint SVG ---------- */
  const archSvg = document.getElementById('archSvg');
  const archCaption = document.getElementById('archCaption');
  const archTabs = document.querySelectorAll('.arch-tab');

  const createSvgEl = (tag, attrs = {}) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    return el;
  };

  const renderArch = (key) => {
    const bp = ARCH_BLUEPRINTS[key];
    if (!bp || !archSvg) return;

    archSvg.innerHTML = '';

    // Defs for arrow marker
    const defs = createSvgEl('defs');
    const marker = createSvgEl('marker', {
      id: 'arrowHead',
      viewBox: '0 0 10 10',
      refX: '8',
      refY: '5',
      markerWidth: '6',
      markerHeight: '6',
      orient: 'auto-start-reverse'
    });
    marker.appendChild(createSvgEl('path', { d: 'M 0 1 L 10 5 L 0 9 z', fill: '#E11D48' }));
    defs.appendChild(marker);
    archSvg.appendChild(defs);

    // Edges
    bp.edges.forEach((edge) => {
      archSvg.appendChild(createSvgEl('path', { d: edge.d, class: 'arch-edge' }));
      archSvg.appendChild(createSvgEl('path', { d: edge.d, class: 'arch-edge-flow', 'marker-end': 'url(#arrowHead)' }));

      // Label placement along path midpoint
      const pathProbe = createSvgEl('path', { d: edge.d });
      archSvg.appendChild(pathProbe);
      const len = pathProbe.getTotalLength();
      const pt = pathProbe.getPointAtLength(len * 0.5);
      pathProbe.remove();

      const lbl = createSvgEl('text', {
        x: pt.x,
        y: pt.y - 8,
        class: 'arch-edge-label'
      });
      lbl.textContent = edge.label;
      archSvg.appendChild(lbl);
    });

    // Nodes
    bp.nodes.forEach((node) => {
      const g = createSvgEl('g', {
        class: `arch-node${node.accent ? ' is-accent' : ''}`
      });
      g.appendChild(createSvgEl('rect', {
        x: node.x,
        y: node.y,
        width: node.w,
        height: node.h,
        rx: 8
      }));

      const title = createSvgEl('text', {
        x: node.x + node.w / 2,
        y: node.y + node.h / 2 - 4,
        'text-anchor': 'middle',
        class: 'arch-node-title'
      });
      title.textContent = node.title;

      const sub = createSvgEl('text', {
        x: node.x + node.w / 2,
        y: node.y + node.h / 2 + 15,
        'text-anchor': 'middle',
        class: 'arch-node-sub'
      });
      sub.textContent = node.sub;

      g.appendChild(title);
      g.appendChild(sub);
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
    });
  });

  renderArch('ide');

  /* ---------- Project Detail Modal ---------- */
  const modal = document.getElementById('projectModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalKicker = document.getElementById('modalKicker');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalHighlights = document.getElementById('modalHighlights');
  const modalTags = document.getElementById('modalTags');
  const modalActions = document.getElementById('modalActions');

  let lastFocus = null;

  const openModal = (id) => {
    const data = PROJECTS[id];
    if (!data) return;
    lastFocus = document.activeElement;

    modalKicker.textContent = data.kicker;
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;

    modalHighlights.innerHTML = '';
    data.highlights.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      modalHighlights.appendChild(li);
    });

    modalTags.innerHTML = '';
    data.tags.forEach((t) => {
      const span = document.createElement('span');
      span.className = 'tag';
      span.textContent = t;
      modalTags.appendChild(span);
    });

    modalActions.innerHTML = '';
    data.links.forEach((lnk, idx) => {
      const a = document.createElement('a');
      a.href = lnk.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = idx === 0 ? 'btn btn-primary' : 'btn btn-secondary';
      a.textContent = `${lnk.label} ↗`;
      modalActions.appendChild(a);
    });

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modalCloseBtn.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus();
    }
  };

  filterTargets.forEach((card) => {
    card.addEventListener('click', () => openModal(card.dataset.projectId));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal(card.dataset.projectId);
      }
    });
  });

  modalCloseBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  /* ---------- Toast Helper ---------- */
  const toast = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  };

  /* ---------- Copy Email Button ---------- */
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = 'alexvajith18@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = 'COPIED';
        showToast('Email copied to clipboard');
        setTimeout(() => (copyEmailBtn.textContent = 'COPY'), 1800);
      } catch {
        showToast('Copy failed — use alexvajith18@gmail.com');
      }
    });
  }

  /* ---------- Mailto Contact Form ---------- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('senderName').value.trim();
      const email = document.getElementById('senderEmail').value.trim();
      const subject = document.getElementById('senderSubject').value.trim();
      const message = document.getElementById('senderMessage').value.trim();

      const body = `${message}\n\n—\n${name}\n${email}`;
      const mailto = `mailto:alexvajith18@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
      showToast('Opening mail client…');
    });
  }
})();
