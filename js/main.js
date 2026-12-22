/* ==========================================================================
   Portfolio Entry Point
   ========================================================================== */

import {
  initHeroParticles,
  initHeroOrb,
  initScrollProgressAndReveals,
  initTiltCards,
  initCustomCursor,
} from './animations.js';

import {
  initThemeSwitcher,
  initMobileMenu,
  initImageFallbacksAndProfilePreview,
  initSkillFiltersAndInspector,
  initProjects,
  initCssLab,
  initContactActions,
} from './interactions.js';

import { initTestScenarioGenerator } from './qa-generator.js';

document.addEventListener('DOMContentLoaded', () => {
  initThemeSwitcher();
  initMobileMenu();
  initImageFallbacksAndProfilePreview();
  initHeroParticles();
  initHeroOrb();
  initScrollProgressAndReveals();
  initTiltCards();
  const toggleGlobalCursor = initCustomCursor();
  initSkillFiltersAndInspector();
  initProjects();
  initCssLab(toggleGlobalCursor);
  initContactActions();
  initTestScenarioGenerator();
});
