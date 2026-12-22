/* ==========================================================================
   Interactive Controls, Filters, CSS Lab, Modals & Contact Actions
   ========================================================================== */

import { createLabAudio } from './audio.js';
import { burstSuccessParticles } from './animations.js';

let toastTimer = null;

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

  // Allow easy preview replacement of the profile placeholder
  const uploadInput = document.getElementById('profile-upload');
  const uploadBtn = document.getElementById('profile-upload-btn');
  if (uploadInput && uploadBtn && profileImg && profileInner) {
    uploadBtn.addEventListener('click', () => uploadInput.click());
    uploadInput.addEventListener('change', () => {
      const file = uploadInput.files?.[0];
      if (!file) return;
      const objectUrl = URL.createObjectURL(file);
      profileInner.classList.remove('is-fallback');
      profileImg.src = objectUrl;
      profileImg.alt = `Uploaded profile portrait preview: ${file.name}`;
      showToast('Profile photo preview updated');
    });
  }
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

  // Project Detail Modal (honest details, no invented live URLs)
  const projectData = {
    gta: {
      meta: 'Game Development · Prototype',
      title: 'GTA-Like Game',
      img: './src/assets/images/project_gta_game_1797012904709.jpg',
      alt: 'GTA-Like Game driving and walking mechanics visual preview',
      desc: 'A game development project featuring driving and walking mechanics.',
      note: 'Status: In development (local prototype — no public deployed URL). Focuses on character movement, vehicle entry/exit transitions, and driving physics.',
    },
    csharp: {
      meta: 'Web Learning · C#',
      title: 'C# Learning Platform',
      img: './src/assets/images/project_csharp_platform_1797012905472.jpg',
      alt: 'C# Learning Platform code editor and CLI practice preview',
      desc: 'A web-based learning program with interactive lessons and command-line practice.',
      note: 'Status: In development (local build — not publicly deployed). Structured around guided lessons and interactive CLI exercises for learning C#.',
    },
    ainews: {
      meta: 'Content Workflow · AI News',
      title: 'AI News Video Scripts',
      img: './src/assets/images/project_ai_news_1797012906040.jpg',
      alt: 'AI News Video Scripts editorial workflow preview',
      desc: 'Daily AI news research, selection of the top five stories and preparation of 60-second video scripts.',
      note: 'Editorial workflow project covering daily monitoring, signal selection of the top five AI stories, and concise 60-second script structuring.',
    },
  };

  const modal = document.getElementById('project-modal');
  const modalMeta = document.getElementById('modal-meta');
  const modalTitle = document.getElementById('modal-title');
  const modalImg = document.getElementById('modal-img');
  const modalDesc = document.getElementById('modal-desc');
  const modalNote = document.getElementById('modal-note');
  const closeBtn = document.getElementById('modal-close');
  let lastTrigger = null;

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
      const data = key ? projectData[key] : null;
      if (!data || !modal) return;

      lastTrigger = btn;
      if (modalMeta) modalMeta.textContent = data.meta;
      if (modalTitle) modalTitle.textContent = data.title;
      if (modalImg) {
        modalImg.src = data.img;
        modalImg.alt = data.alt;
      }
      if (modalDesc) modalDesc.textContent = data.desc;
      if (modalNote) modalNote.textContent = data.note;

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

  // Filter tabs
  const filterTabs = Array.from(document.querySelectorAll('[data-lab-filter]'));
  const labCards = Array.from(document.querySelectorAll('[data-lab-category]'));

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      labAudio.playClick();
      const filter = tab.getAttribute('data-lab-filter');
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      labCards.forEach((card) => {
        const cat = card.getAttribute('data-lab-category');
        card.classList.toggle('is-hidden', filter !== 'all' && cat !== filter);
      });
    });
  });

  // Subtle hover hum and control click cues on Lab cards
  labCards.forEach((card) => {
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
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const tmp = document.createElement('textarea');
        tmp.value = email;
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        tmp.remove();
      }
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
