/* ==========================================================================
   Interactive Controls, Filters, CSS Lab, Modals & Contact Actions
   ========================================================================== */

import { createLabAudio } from './audio.js';
import { burstSuccessParticles } from './animations.js';
import { LAB_CSS_SNIPPETS } from './css-lab-snippets.js';

let toastTimer = null;

async function copyTextToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const tmp = document.createElement('textarea');
  tmp.value = text;
  tmp.style.position = 'fixed';
  tmp.style.opacity = '0';
  document.body.appendChild(tmp);
  tmp.select();
  document.execCommand('copy');
  tmp.remove();
}

export function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('is-visible');
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2600);
}

export function initThemeSwitcher() {
  const toggleBtn = document.getElementById('theme-toggle');
  const sunIcon = document.getElementById('theme-icon-sun');
  const moonIcon = document.getElementById('theme-icon-moon');
  if (!toggleBtn) return;

  const syncIcons = (theme) => {
    const isLight = theme === 'light';
    toggleBtn.setAttribute('aria-pressed', String(isLight));
    if (sunIcon && moonIcon) {
      sunIcon.hidden = isLight;
      moonIcon.hidden = !isLight;
    }
  };

  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  syncIcons(current);

  toggleBtn.addEventListener('click', () => {
    const active = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = active === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('it-portfolio-theme', next);
    } catch (e) {}
    syncIcons(next);
    showToast(`Switched to ${next} theme`);
  });
}

export function initMobileMenu() {
  const menuBtn = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (!menuBtn || !mobileNav) return;

  const setOpen = (open) => {
    mobileNav.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
  };

  menuBtn.addEventListener('click', () => {
    const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      menuBtn.focus();
    }
  });
}

export function initImageFallbacksAndProfilePreview() {
  // Resilient fallback if any image fails to load
  const profileImg = document.getElementById('profile-photo');
  const profileInner = document.getElementById('profile-frame-inner');
  if (profileImg && profileInner) {
    profileImg.addEventListener('error', () => {
      profileInner.classList.add('is-fallback');
    });
  }

  document.querySelectorAll('.project-card__img').forEach((img) => {
    img.addEventListener('error', () => {
      img.style.display = 'none';
      img.parentElement?.classList.add('is-fallback');
    });
  });
}

export function initSkillsTabs() {
  const modeTabs = Array.from(document.querySelectorAll('[data-qa-tab]'));
  const panels = {
    matrix: document.getElementById('qa-panel-matrix'),
    chart: document.getElementById('qa-panel-chart'),
    generator: document.getElementById('qa-panel-generator'),
    api: document.getElementById('qa-panel-api'),
    itlab: document.getElementById('qa-panel-itlab'),
  };
  if (!modeTabs.length) return;

  const activateTab = (tabKey, focusTab = false) => {
    modeTabs.forEach((btn) => {
      const active = btn.getAttribute('data-qa-tab') === tabKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      if (active && focusTab) btn.focus();
    });

    Object.entries(panels).forEach(([key, panel]) => {
      if (panel) panel.hidden = key !== tabKey;
    });

    if (tabKey === 'chart') {
      window.requestAnimationFrame(() => {
        window.dispatchEvent(new Event('resize'));
      });
    }
  };

  modeTabs.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-qa-tab') || 'matrix';
      activateTab(key);
    });

    btn.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      const nextBtn = modeTabs[(idx + dir + modeTabs.length) % modeTabs.length];
      const nextKey = nextBtn?.getAttribute('data-qa-tab') || 'matrix';
      activateTab(nextKey, true);
    });
  });
}

export function initSkillFiltersAndInspector() {
  const tabs = Array.from(document.querySelectorAll('[data-skill-filter]'));
  const cards = Array.from(document.querySelectorAll('[data-skill-category]'));
  const inspector = document.getElementById('skill-inspector');
  const skillButtons = Array.from(document.querySelectorAll('.skill-item[data-skill-note]'));
  const searchInput = document.getElementById('skill-search');
  const clearBtn = document.getElementById('skill-search-clear');
  const emptyState = document.getElementById('skills-empty');
  const emptyText = document.getElementById('skills-empty-text');
  const resetBtn = document.getElementById('skills-reset-btn');

  let activeCategory = 'all';
  let searchQuery = '';

  const applyFilters = () => {
    const query = searchQuery.trim().toLowerCase();
    let visibleCardsCount = 0;

    if (clearBtn) {
      clearBtn.hidden = query.length === 0;
    }

    cards.forEach((card) => {
      const cat = card.getAttribute('data-skill-category');
      const matchesCategory = activeCategory === 'all' || cat === activeCategory;
      const cardSkills = Array.from(card.querySelectorAll('.skill-item'));
      const countEl = card.querySelector('.skill-card__count');
      let visibleInCard = 0;

      cardSkills.forEach((btn) => {
        const label = (btn.textContent || '').toLowerCase();
        const matchesQuery = !query || label.includes(query);
        btn.classList.toggle('is-hidden', !matchesQuery);
        if (matchesQuery) visibleInCard += 1;
      });

      const showCard = matchesCategory && visibleInCard > 0;
      card.classList.toggle('is-filtered-out', !showCard);

      if (countEl) {
        countEl.textContent = query
          ? `${visibleInCard} / ${cardSkills.length} skills`
          : `${cardSkills.length} skills`;
      }

      if (showCard) visibleCardsCount += 1;
    });

    if (emptyState) {
      const hasNoMatches = visibleCardsCount === 0;
      emptyState.hidden = !hasNoMatches;
      if (hasNoMatches && emptyText) {
        emptyText.textContent = query
          ? `No skill badges match "${searchQuery.trim()}".`
          : 'No skills found in this category.';
      }
    }
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeCategory = tab.getAttribute('data-skill-filter') || 'all';
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value;
      applyFilters();
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && searchInput.value) {
        e.preventDefault();
        searchInput.value = '';
        searchQuery = '';
        applyFilters();
      }
    });
  }

  clearBtn?.addEventListener('click', () => {
    if (searchInput) {
      searchInput.value = '';
      searchInput.focus();
    }
    searchQuery = '';
    applyFilters();
  });

  resetBtn?.addEventListener('click', () => {
    activeCategory = 'all';
    searchQuery = '';
    if (searchInput) searchInput.value = '';
    tabs.forEach((t) => {
      const isAll = t.getAttribute('data-skill-filter') === 'all';
      t.classList.toggle('is-active', isAll);
      t.setAttribute('aria-selected', String(isAll));
    });
    applyFilters();
    searchInput?.focus();
  });

  skillButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      skillButtons.forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      if (inspector) {
        inspector.textContent = `${btn.textContent}: ${btn.getAttribute('data-skill-note')}`;
      }
    });
  });
}

export function initProjects() {
  // Expandable inline descriptions
  document.querySelectorAll('[data-expand-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-expand-btn');
      const target = targetId ? document.getElementById(targetId) : null;
      if (!target) return;

      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      target.hidden = expanded;
      btn.textContent = expanded ? 'Details' : 'Hide Details';
    });
  });

  // Project Detail Modal + Sample QA Test Plan & Bug Report Artifacts
  const projectData = {
    gta: {
      meta: 'Game Development · Prototype',
      title: 'GTA-Like Game',
      img: './src/assets/images/project_gta_game_1797012904709.jpg',
      alt: 'GTA-Like Game driving and walking mechanics visual preview',
      desc: 'A game development project featuring driving and walking mechanics.',
      note: 'Status: In development (local prototype — no public deployed URL). Focuses on character movement, vehicle entry/exit transitions, and driving physics.',
      testPlan: {
        scope: 'Sample state-transition, input handling, and collision QA suite for on-foot walking and vehicle driving modes.',
        cases: [
          {
            id: 'TC-GTA-01',
            title: 'Enter and exit vehicle state transition',
            steps: 'Walk within 2m interaction radius of stationary car -> press interaction key -> verify camera & control swap -> exit vehicle.',
            expected: 'Player transitions smoothly to driver seat, vehicle HUD activates, and on-foot collider re-enables cleanly on exit.',
          },
          {
            id: 'TC-GTA-02',
            title: 'High-speed braking and boundary collision check',
            steps: 'Accelerate vehicle to top speed -> hold brake while steering into curb/wall collider -> inspect chassis response.',
            expected: 'Vehicle decelerates without clipping through static world geometry or locking steering input.',
          },
          {
            id: 'TC-GTA-03',
            title: 'Rapid toggle stress test (Walk <-> Drive)',
            steps: 'Trigger vehicle entry and exit inputs repeatedly within 3 seconds on sloped terrain.',
            expected: 'Input cooldown prevents duplicate camera spawn, orphaned player state, or falling under terrain.',
          },
        ],
      },
      bugReport: {
        id: 'BUG-GTA-014',
        title: 'Player character clips into door collider when exiting vehicle parked beside wall',
        severity: 'Major',
        priority: 'High',
        environment: 'Local Prototype Build · Windows 11 · 1920x1080',
        preconditions: 'Vehicle parked with driver-side door < 0.8m from a static building wall collider.',
        steps: [
          'Drive vehicle flush alongside a static building wall on the driver side.',
          'Bring vehicle speed to 0 and press Exit Vehicle key.',
          'Attempt forward walking movement immediately after exit animation.',
        ],
        expected: 'Exit check detects blocked driver door and spawns player on clear passenger side or safe offset.',
        actual: 'Character spawns at fixed local offset inside wall mesh and cannot walk free without jumping.',
      },
    },
    csharp: {
      meta: 'Web Learning · C#',
      title: 'C# Learning Platform',
      img: './src/assets/images/project_csharp_platform_1797012905472.jpg',
      alt: 'C# Learning Platform code editor and CLI practice preview',
      desc: 'A web-based learning program with interactive lessons and command-line practice.',
      note: 'Repository: github.com/IsmayilOfficial/C-master. Structured around guided lessons and interactive CLI exercises for learning C#.',
      repoUrl: 'https://github.com/IsmayilOfficial/C-master',
      repoLabel: 'Open C-master on GitHub',
      testPlan: {
        scope: 'Sample functional, negative-input, and UI persistence QA plan covering interactive C# lessons and CLI runner exercises.',
        cases: [
          {
            id: 'TC-CS-01',
            title: 'Execute valid C# exercise snippet in CLI pane',
            steps: 'Open Lesson 02 (Loops) -> enter valid Console.WriteLine loop -> click Run Exercise.',
            expected: 'Standard output prints expected iterations, and lesson progress status marks exercise complete.',
          },
          {
            id: 'TC-CS-02',
            title: 'Compiler syntax error feedback handling',
            steps: 'Omit trailing semicolon in C# snippet -> click Run Exercise -> inspect diagnostics area.',
            expected: 'Clear compiler error line/column message renders in CLI pane without freezing UI or clearing editor code.',
          },
          {
            id: 'TC-CS-03',
            title: 'Lesson navigation retains unsaved draft state',
            steps: 'Edit code in Exercise 1 -> switch to Lesson Overview tab -> return to Exercise 1.',
            expected: 'Draft code and CLI command history remain intact across tab navigation.',
          },
        ],
      },
      bugReport: {
        id: 'BUG-CS-009',
        title: 'CLI output pane fails to clear previous run error banner after successful retry',
        severity: 'Moderate',
        priority: 'Medium',
        environment: 'Local Web Build · Chrome Desktop · Dark Theme',
        preconditions: 'User is on any interactive C# lesson with CLI practice enabled.',
        steps: [
          'Run code containing a syntax error so the CLI error banner displays.',
          'Fix the syntax error in the editor and click Run Exercise again.',
          'Observe CLI status header above stdout output.',
        ],
        expected: 'Previous compile error banner clears immediately and status updates to "Execution succeeded".',
        actual: 'Valid stdout prints below, while the stale error banner remains visible above the output pane.',
      },
    },
    ainews: {
      meta: 'Content Workflow · AI News',
      title: 'AI News Video Scripts',
      img: './src/assets/images/project_ai_news_1797012906040.jpg',
      alt: 'AI News Video Scripts editorial workflow preview',
      desc: 'Daily AI news research, selection of the top five stories and preparation of 60-second video scripts.',
      note: 'Editorial workflow project covering daily monitoring, signal selection of the top five AI stories, and concise 60-second script structuring.',
      testPlan: {
        scope: 'Sample data-validation, deduplication, and timing QA checklist for daily AI news curation and 60-second script output.',
        cases: [
          {
            id: 'TC-AI-01',
            title: 'Strict top-5 story ranking and source attribution check',
            steps: 'Ingest daily source feed (25+ items) -> run ranking filter -> inspect selected Top 5 batch.',
            expected: 'Exactly 5 distinct stories output, each mapped to a verified primary source URL and timestamp.',
          },
          {
            id: 'TC-AI-02',
            title: 'Duplicate story suppression across wire feeds',
            steps: 'Feed two syndicated articles covering the same model announcement with varied headlines.',
            expected: 'Deduplication step keeps the highest-signal primary announcement and drops redundant rewrites.',
          },
          {
            id: 'TC-AI-03',
            title: '60-second spoken word-count pacing validation',
            steps: 'Generate final video script for Top 5 batch -> run pacing check at 140–155 WPM target.',
            expected: 'Script total stays within 135–160 words with clear hook, 5 bullet beats, and closing summary.',
          },
        ],
      },
      bugReport: {
        id: 'BUG-AI-006',
        title: 'Duplicate announcement ranked twice when headline omits vendor prefix',
        severity: 'Minor',
        priority: 'Medium',
        environment: 'Editorial Pipeline Checklist · Daily Batch Review',
        preconditions: 'Daily feed contains both official blog post and secondary news recap for the same release.',
        steps: [
          'Pull daily AI headlines into curation sheet.',
          'Compare headline similarity when one source omits the company prefix.',
          'Inspect generated Top 5 selection list.',
        ],
        expected: 'Topic-similarity check flags both links as the same event and promotes a 5th distinct story.',
        actual: 'Both items pass strict title match check, leaving only 4 unique topics in the daily Top 5 batch.',
      },
    },
  };

  const modal = document.getElementById('project-modal');
  const modalMeta = document.getElementById('modal-meta');
  const modalTitle = document.getElementById('modal-title');
  const modalImg = document.getElementById('modal-img');
  const modalDesc = document.getElementById('modal-desc');
  const modalNote = document.getElementById('modal-note');
  const modalTestPlanScope = document.getElementById('modal-testplan-scope');
  const modalTestCases = document.getElementById('modal-testcases');
  const modalBugCard = document.getElementById('modal-bug-card');
  const modalTabs = Array.from(document.querySelectorAll('[data-modal-tab]'));
  const modalPanels = {
    overview: document.getElementById('modal-panel-overview'),
    testplan: document.getElementById('modal-panel-testplan'),
    bugreport: document.getElementById('modal-panel-bugreport'),
  };
  const copyTestPlanBtn = document.getElementById('modal-copy-testplan');
  const copyBugBtn = document.getElementById('modal-copy-bug');
  const modalRepoWrap = document.getElementById('modal-repo-wrap');
  const modalRepoLink = document.getElementById('modal-repo-link');
  const closeBtn = document.getElementById('modal-close');
  let lastTrigger = null;
  let activeProjectKey = null;

  const setModalTab = (tabKey) => {
    modalTabs.forEach((btn) => {
      const active = btn.getAttribute('data-modal-tab') === tabKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    Object.entries(modalPanels).forEach(([key, panel]) => {
      if (panel) panel.hidden = key !== tabKey;
    });
  };

  const renderQaArtifacts = (data) => {
    if (modalTestPlanScope) {
      modalTestPlanScope.textContent = data.testPlan.scope;
    }

    if (modalTestCases) {
      modalTestCases.replaceChildren();
      data.testPlan.cases.forEach((tc) => {
        const card = document.createElement('article');
        card.className = 'qa-testcase-item';

        const head = document.createElement('div');
        head.className = 'qa-testcase-item__head';

        const idEl = document.createElement('span');
        idEl.className = 'qa-testcase-item__id';
        idEl.textContent = tc.id;

        const titleEl = document.createElement('strong');
        titleEl.textContent = tc.title;

        head.append(idEl, titleEl);

        const stepsEl = document.createElement('p');
        stepsEl.className = 'qa-testcase-item__line';
        const stepsLabel = document.createElement('strong');
        stepsLabel.textContent = 'Steps: ';
        stepsEl.append(stepsLabel, document.createTextNode(tc.steps));

        const expEl = document.createElement('p');
        expEl.className = 'qa-testcase-item__line';
        const expLabel = document.createElement('strong');
        expLabel.textContent = 'Expected: ';
        expEl.append(expLabel, document.createTextNode(tc.expected));

        card.append(head, stepsEl, expEl);
        modalTestCases.appendChild(card);
      });
    }

    if (modalBugCard) {
      const bug = data.bugReport;
      modalBugCard.replaceChildren();

      const header = document.createElement('div');
      header.className = 'qa-bug-card__head';

      const bugId = document.createElement('span');
      bugId.className = 'qa-testcase-item__id';
      bugId.textContent = bug.id;

      const bugTitle = document.createElement('h4');
      bugTitle.className = 'qa-bug-card__title';
      bugTitle.textContent = bug.title;

      header.append(bugId, bugTitle);

      const meta = document.createElement('div');
      meta.className = 'qa-bug-meta';
      meta.textContent = `Severity: ${bug.severity} · Priority: ${bug.priority} · ${bug.environment}`;

      const preEl = document.createElement('p');
      preEl.className = 'qa-bug-row';
      const preLabel = document.createElement('strong');
      preLabel.textContent = 'Preconditions: ';
      preEl.append(preLabel, document.createTextNode(bug.preconditions));

      const stepsWrap = document.createElement('div');
      stepsWrap.className = 'qa-bug-row';
      const stepsTitle = document.createElement('strong');
      stepsTitle.textContent = 'Steps to Reproduce:';
      const ol = document.createElement('ol');
      ol.className = 'qa-bug-steps';
      bug.steps.forEach((step) => {
        const li = document.createElement('li');
        li.textContent = step;
        ol.appendChild(li);
      });
      stepsWrap.append(stepsTitle, ol);

      const expRow = document.createElement('p');
      expRow.className = 'qa-bug-row';
      const expStrong = document.createElement('strong');
      expStrong.textContent = 'Expected Result: ';
      expRow.append(expStrong, document.createTextNode(bug.expected));

      const actRow = document.createElement('p');
      actRow.className = 'qa-bug-row';
      const actStrong = document.createElement('strong');
      actStrong.textContent = 'Actual Result: ';
      actRow.append(actStrong, document.createTextNode(bug.actual));

      modalBugCard.append(header, meta, preEl, stepsWrap, expRow, actRow);
    }
  };

  modalTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      setModalTab(btn.getAttribute('data-modal-tab') || 'overview');
    });
  });

  copyTestPlanBtn?.addEventListener('click', async () => {
    const data = activeProjectKey ? projectData[activeProjectKey] : null;
    if (!data) return;
    const formatted = [
      `# Sample QA Test Plan — ${data.title}`,
      `Scope: ${data.testPlan.scope}`,
      '',
      ...data.testPlan.cases.map(
        (tc) => `${tc.id}: ${tc.title}\nSteps: ${tc.steps}\nExpected: ${tc.expected}\n`
      ),
    ].join('\n');
    try {
      await copyTextToClipboard(formatted);
      showToast(`Copied ${data.title} sample test plan`);
    } catch {
      showToast('Unable to copy test plan');
    }
  });

  copyBugBtn?.addEventListener('click', async () => {
    const data = activeProjectKey ? projectData[activeProjectKey] : null;
    if (!data) return;
    const bug = data.bugReport;
    const formatted = [
      `${bug.id}: ${bug.title}`,
      `Severity: ${bug.severity} | Priority: ${bug.priority}`,
      `Environment: ${bug.environment}`,
      `Preconditions: ${bug.preconditions}`,
      '',
      'Steps to Reproduce:',
      ...bug.steps.map((s, i) => `${i + 1}. ${s}`),
      '',
      `Expected Result: ${bug.expected}`,
      `Actual Result: ${bug.actual}`,
    ].join('\n');
    try {
      await copyTextToClipboard(formatted);
      showToast(`Copied ${bug.id} sample bug report`);
    } catch {
      showToast('Unable to copy bug report');
    }
  });

  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  };

  document.querySelectorAll('[data-open-project]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-open-project');
      const initialTab = btn.getAttribute('data-open-tab') || 'overview';
      const data = key ? projectData[key] : null;
      if (!data || !modal) return;

      activeProjectKey = key;
      lastTrigger = btn;
      if (modalMeta) modalMeta.textContent = data.meta;
      if (modalTitle) modalTitle.textContent = data.title;
      if (modalImg) {
        modalImg.src = data.img;
        modalImg.alt = data.alt;
      }
      if (modalDesc) modalDesc.textContent = data.desc;
      if (modalNote) modalNote.textContent = data.note;
      if (modalRepoWrap && modalRepoLink) {
        if (data.repoUrl) {
          modalRepoLink.href = data.repoUrl;
          modalRepoLink.textContent = data.repoLabel || 'Open on GitHub';
          modalRepoWrap.hidden = false;
        } else {
          modalRepoWrap.hidden = true;
        }
      }

      renderQaArtifacts(data);
      setModalTab(initialTab);

      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      closeBtn?.focus();
    });
  });

  closeBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

export function initCssLab(toggleGlobalCursor) {
  const labAudio = createLabAudio();
  const audioToggleBtn = document.getElementById('lab-audio-toggle');
  const audioIconOff = document.getElementById('lab-audio-icon-off');
  const audioIconOn = document.getElementById('lab-audio-icon-on');
  const audioLabel = document.getElementById('lab-audio-label');

  const syncAudioUI = (isOn) => {
    if (!audioToggleBtn) return;
    audioToggleBtn.setAttribute('aria-pressed', String(isOn));
    if (audioIconOff && audioIconOn) {
      audioIconOff.hidden = isOn;
      audioIconOn.hidden = !isOn;
    }
    if (audioLabel) {
      audioLabel.textContent = isOn ? 'Sound: On' : 'Sound: Off';
    }
  };

  syncAudioUI(labAudio.isEnabled());

  audioToggleBtn?.addEventListener('click', () => {
    const next = labAudio.toggle();
    syncAudioUI(next);
    showToast(next ? 'CSS Lab audio feedback enabled' : 'CSS Lab audio feedback muted');
  });

  // Filter tabs + Default top-6 view with Show All 20 toggle
  const filterTabs = Array.from(document.querySelectorAll('[data-lab-filter]'));
  const labCards = Array.from(document.querySelectorAll('[data-lab-category]'));
  const expandBar = document.getElementById('lab-expand-bar');
  const countStatus = document.getElementById('lab-count-status');
  const showAllBtn = document.getElementById('lab-show-all-btn');
  const DEFAULT_LAB_LIMIT = 6;
  let activeFilter = 'all';
  let showAllDemos = false;

  const syncLabVisibility = () => {
    if (activeFilter === 'all') {
      labCards.forEach((card, idx) => {
        card.classList.toggle('is-hidden', !showAllDemos && idx >= DEFAULT_LAB_LIMIT);
      });
      if (expandBar) expandBar.hidden = false;
      if (countStatus) {
        countStatus.textContent = showAllDemos
          ? `Showing all ${labCards.length} CSS demos`
          : `Showing ${Math.min(DEFAULT_LAB_LIMIT, labCards.length)} of ${labCards.length} CSS demos`;
      }
      if (showAllBtn) {
        showAllBtn.textContent = showAllDemos
          ? `Show Fewer (${DEFAULT_LAB_LIMIT})`
          : `Show All ${labCards.length} Demos`;
        showAllBtn.setAttribute('aria-expanded', String(showAllDemos));
      }
    } else {
      labCards.forEach((card) => {
        const cat = card.getAttribute('data-lab-category');
        card.classList.toggle('is-hidden', cat !== activeFilter);
      });
      if (expandBar) expandBar.hidden = true;
    }
  };

  syncLabVisibility();

  showAllBtn?.addEventListener('click', () => {
    labAudio.playClick();
    showAllDemos = !showAllDemos;
    syncLabVisibility();
  });

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      labAudio.playClick();
      activeFilter = tab.getAttribute('data-lab-filter') || 'all';
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      syncLabVisibility();
    });
  });

  // Subtle hover hum, control click cues, plus Copy CSS + collapsible code drawers
  labCards.forEach((card, index) => {
    card.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
        labAudio.playHoverHum();
      }
    });

    card.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('button, [role="button"]') : null;
      if (!btn) return;
      if (btn.hasAttribute('data-replay-target')) {
        labAudio.playReplayChime();
      } else {
        labAudio.playClick();
      }
    });

    const foot = card.querySelector('.lab-card__foot');
    const codeTag = foot?.querySelector('.lab-class-code');
    const selectorKey = codeTag?.textContent?.trim() || '';
    const snippet = LAB_CSS_SNIPPETS[selectorKey];
    if (!foot || !snippet) return;

    const existingBtn = foot.querySelector('button');
    const actionsWrap = document.createElement('div');
    actionsWrap.className = 'lab-card__actions';
    if (existingBtn) {
      actionsWrap.appendChild(existingBtn);
    }

    const drawerId = `lab-code-drawer-${index + 1}`;

    const codeToggleBtn = document.createElement('button');
    codeToggleBtn.type = 'button';
    codeToggleBtn.className = 'btn btn--ghost btn--sm';
    codeToggleBtn.textContent = 'CSS';
    codeToggleBtn.setAttribute('aria-expanded', 'false');
    codeToggleBtn.setAttribute('aria-controls', drawerId);

    const copyCssBtn = document.createElement('button');
    copyCssBtn.type = 'button';
    copyCssBtn.className = 'btn btn--ghost btn--sm';
    copyCssBtn.textContent = 'Copy';

    actionsWrap.append(codeToggleBtn, copyCssBtn);
    foot.appendChild(actionsWrap);

    const drawer = document.createElement('div');
    drawer.className = 'lab-code-drawer';
    drawer.id = drawerId;
    drawer.hidden = true;

    const pre = document.createElement('pre');
    pre.className = 'lab-code-pre';
    const codeEl = document.createElement('code');
    codeEl.textContent = snippet;
    pre.appendChild(codeEl);
    drawer.appendChild(pre);
    card.appendChild(drawer);

    codeToggleBtn.addEventListener('click', () => {
      const willOpen = drawer.hidden;
      drawer.hidden = !willOpen;
      codeToggleBtn.setAttribute('aria-expanded', String(willOpen));
      codeToggleBtn.textContent = willOpen ? 'Hide CSS' : 'CSS';
      card.classList.toggle('is-drawer-open', willOpen);
    });

    let copyTimer = null;
    copyCssBtn.addEventListener('click', async () => {
      try {
        await copyTextToClipboard(snippet);
        copyCssBtn.textContent = 'Copied';
        if (copyTimer) window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          copyCssBtn.textContent = 'Copy';
        }, 1600);
        showToast(`Copied ${selectorKey} CSS`);
      } catch {
        showToast('Unable to copy CSS snippet');
      }
    });
  });

  // Generic toggle-active elements (e.g., Info reveal card, Neon button, Animated card)
  document.querySelectorAll('[data-toggle-active]').forEach((el) => {
    const toggle = () => {
      const active = el.classList.toggle('is-active');
      if (el.hasAttribute('aria-pressed')) {
        el.setAttribute('aria-pressed', String(active));
      }
    };
    el.addEventListener('click', toggle);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });

  // Target toggles (e.g., 3D perspective, hover transform, image reveal)
  document.querySelectorAll('[data-toggle-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-toggle-target');
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      const active = target.classList.toggle('is-active');
      btn.textContent = active ? 'Reset' : 'Activate';
    });
  });

  // Replay animation helper
  const replayElement = (el) => {
    if (!el) return;
    const prevAnim = el.style.animation;
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = prevAnim || '';
  };

  document.querySelectorAll('[data-replay-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-replay-target');
      replayElement(id ? document.getElementById(id) : null);
    });
  });

  document.getElementById('lab-replay-all')?.addEventListener('click', () => {
    labAudio.playReplayChime();
    ['lab-demo-1', 'lab-demo-6', 'lab-demo-7', 'lab-demo-10', 'lab-demo-20'].forEach((id) => {
      replayElement(document.getElementById(id));
    });
    showToast('Replayed CSS Lab animations');
  });

  // Demo 12: Custom Cursor Sandbox + Global Cursor Toggle
  const cursorZone = document.getElementById('lab-cursor-zone');
  const reticle = document.getElementById('lab-cursor-reticle');
  if (cursorZone && reticle) {
    cursorZone.addEventListener('pointermove', (e) => {
      const rect = cursorZone.getBoundingClientRect();
      reticle.style.left = `${e.clientX - rect.left}px`;
      reticle.style.top = `${e.clientY - rect.top}px`;
    });
  }

  document.getElementById('toggle-global-cursor')?.addEventListener('click', () => {
    if (typeof toggleGlobalCursor === 'function') {
      const active = toggleGlobalCursor();
      showToast(active ? 'Global custom cursor enabled' : 'Global custom cursor disabled');
    }
  });

  // Demo 13: Scroll-based animation bar
  const scrollTrack = document.getElementById('lab-scroll-track');
  const scrollBar = document.getElementById('lab-scroll-bar');
  if (scrollTrack && scrollBar) {
    scrollTrack.addEventListener('scroll', () => {
      const max = scrollTrack.scrollHeight - scrollTrack.clientHeight;
      const ratio = max > 0 ? Math.max(0.1, scrollTrack.scrollTop / max) : 0.1;
      scrollBar.style.setProperty('--lab-scroll', ratio.toFixed(3));
    });
  }

  // Demo 15: Interactive Navigation Indicators
  const navIndicator = document.getElementById('lab-nav-indicator');
  if (navIndicator) {
    const indButtons = Array.from(navIndicator.querySelectorAll('[data-tab-index]'));
    indButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = btn.getAttribute('data-tab-index') || '0';
        navIndicator.style.setProperty('--active-tab', idx);
        indButtons.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
      });
    });
  }

  // Demo 16: CSS Grid Layout Switch
  const bentoGrid = document.getElementById('lab-demo-16');
  document.getElementById('lab-toggle-grid')?.addEventListener('click', () => {
    bentoGrid?.classList.toggle('is-alt');
  });

  // Demo 17: Container Query Width Toggle
  const containerHost = document.getElementById('lab-demo-17');
  document.getElementById('lab-toggle-container')?.addEventListener('click', () => {
    containerHost?.classList.toggle('is-compact');
  });

  // Demo 18: Card Flip
  const flipCard = document.getElementById('lab-demo-18');
  const flipBtn = document.getElementById('lab-flip-btn');
  const toggleFlip = () => {
    if (!flipCard) return;
    const flipped = flipCard.classList.toggle('is-flipped');
    flipCard.setAttribute('aria-pressed', String(flipped));
  };
  flipCard?.addEventListener('click', toggleFlip);
  flipCard?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleFlip();
    }
  });
  flipBtn?.addEventListener('click', toggleFlip);

  // Demo 19: Spotlight Hover
  const spotlightCard = document.getElementById('lab-demo-19');
  if (spotlightCard) {
    spotlightCard.addEventListener('pointermove', (e) => {
      const rect = spotlightCard.getBoundingClientRect();
      spotlightCard.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      spotlightCard.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    });
  }
}

export function initContactActions() {
  const copyBtn = document.getElementById('copy-email-btn');
  let copyResetTimer = null;

  copyBtn?.addEventListener('click', async () => {
    const email = copyBtn.getAttribute('data-copy-text') || 'tahmazov.ismayil@gmail.com';
    try {
      await copyTextToClipboard(email);
      burstSuccessParticles(copyBtn);
      copyBtn.textContent = 'Copied!';
      if (copyResetTimer) window.clearTimeout(copyResetTimer);
      copyResetTimer = window.setTimeout(() => {
        copyBtn.textContent = 'Copy Email';
      }, 1800);
      showToast(`Copied ${email}`);
    } catch {
      showToast('Unable to copy automatically — please use Send Email');
    }
  });

  const mailtoForm = document.getElementById('mailto-form');
  mailtoForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const subjectInput = document.getElementById('mail-subject');
    const bodyInput = document.getElementById('mail-body');
    const submitBtn = mailtoForm.querySelector('button[type="submit"]');
    const subject = encodeURIComponent(subjectInput?.value.trim() || 'Portfolio Inquiry');
    const body = encodeURIComponent(bodyInput?.value.trim() || '');
    burstSuccessParticles(submitBtn || mailtoForm);
    window.location.href = `mailto:tahmazov.ismayil@gmail.com?subject=${subject}&body=${body}`;
    showToast('Opening your email client...');
  });
}
