/* ==========================================================================
   CSS Experimentation Lab — Copyable Reference Snippets (01–20)
   ========================================================================== */

export const LAB_CSS_SNIPPETS = {
  '.lab-gradient-flow': `.lab-gradient-flow {
  background: linear-gradient(-45deg, #0f172a, #4c1d95, #1d4ed8, #0e7490);
  background-size: 300% 300%;
  animation: gradientShift 7s ease infinite;
}

@keyframes gradientShift {
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}`,

  '.lab-glass-panel': `.lab-glass-panel {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid rgba(255, 255, 255, 0.22);
  box-shadow: 0 12px 30px rgba(2, 6, 23, 0.35);
}`,

  '.lab-neon-btn': `.lab-neon-btn {
  border: 1px solid #22d3ee;
  box-shadow: 0 0 12px rgba(34, 211, 238, 0.35),
              inset 0 0 10px rgba(34, 211, 238, 0.14);
  transition: transform 160ms ease, box-shadow 260ms ease;
}

.lab-neon-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 0 24px rgba(34, 211, 238, 0.65),
              0 0 42px rgba(139, 92, 246, 0.35);
}`,

  '.lab-perspective-card': `.lab-perspective-stage {
  perspective: 900px;
}

.lab-perspective-card {
  transform-style: preserve-3d;
  transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
}

.lab-perspective-stage:hover .lab-perspective-card {
  transform: rotateX(10deg) rotateY(-14deg) translateZ(8px);
}`,

  '.lab-hover-transform': `.lab-hover-transform {
  transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1),
              box-shadow 320ms cubic-bezier(0.22, 1, 0.36, 1);
}

.lab-hover-transform:hover {
  transform: translateY(-6px) scale(1.03) rotate(-1.5deg);
  box-shadow: 0 0 42px rgba(139, 92, 246, 0.22);
}`,

  '.lab-animated-border': `@property --lab-angle {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: false;
}

.lab-animated-border {
  padding: 2px;
  border-radius: 14px;
  background: conic-gradient(from var(--lab-angle), #8b5cf6, #3b82f6, #22d3ee, #8b5cf6);
  animation: spinAngle 4s linear infinite;
}`,

  '.lab-morph-shape': `.lab-morph-shape {
  width: 92px;
  height: 92px;
  background: linear-gradient(135deg, #8b5cf6, #22d3ee);
  animation: morphBlob 6.5s ease-in-out infinite;
}

@keyframes morphBlob {
  0%, 100% { border-radius: 42% 58% 65% 35% / 44% 38% 62% 56%; }
  50%      { border-radius: 66% 34% 48% 52% / 36% 64% 36% 64%; }
}`,

  '.lab-css-loader': `.lab-css-loader__ring {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: 3px solid rgba(148, 163, 184, 0.2);
  border-top-color: #22d3ee;
  border-right-color: #8b5cf6;
  animation: loaderSpin 0.95s linear infinite;
}`,

  '.lab-float-layer': `.lab-float-item {
  animation: floatSlow 3.4s ease-in-out infinite;
}

.lab-float-item--alt {
  animation: floatReverse 3.9s ease-in-out infinite;
}

@keyframes floatSlow {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-7px); }
}`,

  '.lab-text-reveal': `.lab-text-reveal {
  animation: textClipReveal 1.1s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes textClipReveal {
  from { clip-path: inset(0 100% 0 0); transform: translateY(8px); opacity: 0.4; }
  to   { clip-path: inset(0 0 0 0); transform: translateY(0); opacity: 1; }
}`,

  '.lab-image-reveal': `.lab-image-reveal img {
  transform: scale(1.08);
  clip-path: inset(0 65% 0 0);
  transition: clip-path 0.65s cubic-bezier(0.22, 1, 0.36, 1),
              transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
}

.lab-image-reveal:hover img,
.lab-image-reveal.is-active img {
  clip-path: inset(0 0 0 0);
  transform: scale(1);
}`,

  '.lab-cursor-zone': `.lab-cursor-zone {
  position: relative;
  overflow: hidden;
  cursor: crosshair;
}

.lab-cursor-zone__reticle {
  position: absolute;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 2px solid #22d3ee;
  pointer-events: none;
  transform: translate(-50%, -50%);
}`,

  '.lab-scroll-bar': `.lab-scroll-bar {
  position: sticky;
  top: 0;
  height: 4px;
  width: 100%;
  background: linear-gradient(90deg, #8b5cf6, #22d3ee);
  transform-origin: left;
  transform: scaleX(var(--lab-scroll, 0.15));
}`,

  '.lab-marquee': `.lab-marquee {
  overflow: hidden;
  mask-image: linear-gradient(to right, transparent, black 12%, black 88%, transparent);
}

.lab-marquee__track {
  display: flex;
  width: max-content;
  gap: 1.5rem;
  animation: marqueeScroll 14s linear infinite;
}

.lab-marquee:hover .lab-marquee__track {
  animation-play-state: paused;
}`,

  '.lab-nav-indicator': `.lab-nav-indicator {
  position: relative;
  display: inline-grid;
  grid-template-columns: repeat(3, 1fr);
}

.lab-nav-indicator__thumb {
  width: calc((100% - 8px) / 3);
  transform: translateX(calc(var(--active-tab, 0) * 100%));
  transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
}`,

  '.lab-bento-grid': `.lab-bento-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-auto-rows: 34px;
  gap: 6px;
}

.lab-bento-grid__cell--lead {
  grid-column: span 2;
  grid-row: span 2;
}`,

  '.lab-container-query': `.lab-container-host {
  container-type: inline-size;
}

.lab-container-query {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.5rem;
}

@container (min-width: 220px) {
  .lab-container-query { grid-template-columns: 1fr 1fr; }
}`,

  '.lab-flip-card': `.lab-flip-scene { perspective: 900px; }

.lab-flip-card {
  transform-style: preserve-3d;
  transition: transform 600ms cubic-bezier(0.22, 1, 0.36, 1);
}

.lab-flip-card.is-flipped { transform: rotateY(180deg); }

.lab-flip-card__face { backface-visibility: hidden; }`,

  '.lab-spotlight-card': `.lab-spotlight-card {
  position: relative;
  overflow: hidden;
}

.lab-spotlight-card::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(
    220px circle at var(--spot-x, 50%) var(--spot-y, 50%),
    rgba(34, 211, 238, 0.24),
    transparent 65%
  );
}`,

  '.lab-gradient-type': `.lab-gradient-type {
  background: linear-gradient(90deg, #8b5cf6, #22d3ee, #3b82f6, #8b5cf6);
  background-size: 250% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: gradientShift 4.5s linear infinite;
}`,
};
