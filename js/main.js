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
  initSkillsTabs,
  initSkillFiltersAndInspector,
  initProjects,
  initCssLab,
  initContactActions,
} from './interactions.js';

import { initTestScenarioGenerator } from './qa-generator.js';
import { initApiValidator } from './qa-api-lab.js';
import { initItTroubleshootLab } from './it-troubleshoot-lab.js';

document.addEventListener('DOMContentLoaded', () => {
  initThemeSwitcher();
  initMobileMenu();
  initImageFallbacksAndProfilePreview();
  initHeroParticles();
  initHeroOrb();
  initScrollProgressAndReveals();
  initTiltCards();
  const toggleGlobalCursor = initCustomCursor();
  initSkillsTabs();
  initSkillFiltersAndInspector();
  initProjects();
  initCssLab(toggleGlobalCursor);
  initContactActions();
  initTestScenarioGenerator();
  initApiValidator();
  initItTroubleshootLab();
});
