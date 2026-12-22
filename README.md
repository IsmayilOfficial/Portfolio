# Ismayil Tahmazov — Interactive Developer Portfolio

**QA Engineer (Manual + Automation) | IT Specialist** · Baku, Azerbaijan  
> *"I break software to make it better."*

Interactive personal portfolio built with semantic HTML5, modular CSS3, and vanilla JavaScript—featuring a dedicated **20-experiment CSS Lab**, dark/light theme switching, interactive 3D skill cards, a professional experience timeline, and preserved versions of the original repository demos.

---

## Live App Videos

### Portfolio Walkthrough (Dark/Light Theme, Skills Filter, Projects Modal & Sections)
![Portfolio Walkthrough Video](./assets/videos/portfolio-walkthrough.gif)

- Full MP4 recording: [portfolio-walkthrough.mp4](./assets/videos/portfolio-walkthrough.mp4)

### CSS Experimentation Lab Interactive Demo
![CSS Lab Demo Video](./assets/videos/css-lab-demo.gif)

- Full MP4 recording: [css-lab-demo.mp4](./assets/videos/css-lab-demo.mp4)

---

## Real App Screenshots

### Hero Section (Dark & Light Themes)
| Dark Theme | Light Theme |
| :---: | :---: |
| ![Hero Dark Theme](./assets/screenshots/hero-dark.png) | ![Hero Light Theme](./assets/screenshots/hero-light.png) |

### About, Skills & Experience Timeline
| About & Metrics | Skills Showcase | Experience Timeline |
| :---: | :---: | :---: |
| ![About Section](./assets/screenshots/about-section.png) | ![Skills Showcase](./assets/screenshots/skills-showcase.png) | ![Experience Timeline](./assets/screenshots/experience-timeline.png) |

### Projects, CSS Experimentation Lab & Contact
| Projects & Refactored Studies | CSS Experimentation Lab | Contact Section |
| :---: | :---: | :---: |
| ![Projects Section](./assets/screenshots/projects-section.png) | ![CSS Lab](./assets/screenshots/css-lab.png) | ![Contact Section](./assets/screenshots/contact-section.png) |

### Responsive Mobile View (`390×844`)
<img src="./assets/screenshots/mobile-hero.png" alt="Mobile Hero Screenshot" width="320" />

> **Original Demos Preserved:**  
> - **Live Info** (`/Info/`) — Circular `clip-path` hover reveal card  
> - **CSS Card Animation** (`/CSS_Card_Animation/`) — Slide-up gradient card with animated underline reveal

---

## Key Features

- **Hero Experience**: Animated gradient typography, particle canvas backdrop, pointer-tracking orb, floating skill badges, downloadable CV PDF, and personal portrait (with quick local photo swap).
- **About & Experience Timeline**: Verified background covering 4 years of IT support at Efir-az MMC (2021–2025) and 3 years of freelance QA (2023–Present), plus animated summary metric cards and a refactored `Info` clip-path reveal card.
- **Interactive Skills Showcase**: Filterable across *QA & Testing*, *Automation*, *Tools & Development*, and *IT Support* with 3D pointer tilt, radial spotlight hover, and an interactive skill inspector.
- **Project Portfolio**: *GTA-Like Game*, [*C# Learning Platform*](https://github.com/IsmayilOfficial/C-master), and *AI News Video Scripts* with expandable inline details, QA test plan & bug report samples, and refactored original studies.
- **CSS Experimentation Lab (20 Demos)**: Live demonstrations with category filters, replay/activate controls, and documented CSS classes covering animated gradients, glassmorphism, neon buttons, 3D perspective, `@property` conic borders, morphing shapes, pure-CSS loaders, floating elements, text/image `clip-path` reveals, custom cursor sandbox, scroll progress, infinite marquee, sliding tab indicator, Bento CSS Grid, `@container` responsive layout, 3D card flip, spotlight hover, and gradient typography.
- **Accessibility & UX**: Dark/Light theme persistence, scroll progress indicator, back-to-top button, keyboard-accessible controls, `prefers-reduced-motion` support, copy-to-clipboard email, and a `mailto:` composer.

---

## Project Structure

```text
├── index.html                   # Main semantic portfolio page & SEO metadata
├── server.js                    # Express static server (port 3000)
├── package.json                 # Scripts and Express dependency
├── css/
│   ├── reset.css                # Modern CSS reset & focus-visible styles
│   ├── variables.css            # Dark & Light theme tokens
│   ├── animations.css           # Keyframes, refactored cards & 20 CSS Lab classes
│   ├── main.css                 # Layout, components, timeline, modal & footer
│   └── responsive.css           # Desktop, laptop, tablet & mobile breakpoints
├── js/
│   ├── main.js                  # Entry point initializing all modules
│   ├── animations.js            # Particles, orb, scroll progress, tilt & custom cursor
│   └── interactions.js          # Theme toggle, filters, CSS Lab, modal & contact
├── assets/
│   ├── cv/Ismayil_Tahmazov_CV.pdf
│   ├── icons/favicon.svg
│   ├── screenshots/             # Real captured desktop & mobile app screenshots
│   └── videos/                  # Real captured MP4 & GIF walkthrough recordings
├── public/assets/aistudio/      # Personal portrait photo used in the portfolio
├── src/assets/images/           # Project & CSS Lab visual assets
├── Info/                        # Preserved original Live Info demo
└── CSS_Card_Animation/          # Preserved original CSS Card Animation demo
```

---

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.  
To verify JavaScript syntax checks:

```bash
npm run lint
```

---

## Contact

- **Email**: `tahmazov.ismayil@gmail.com`
- **LinkedIn**: [linkedin.com/in/ismayil-tahmazov-3bab17141](https://linkedin.com/in/ismayil-tahmazov-3bab17141)
- **GitHub**: [github.com/IsmayilOfficial](https://github.com/IsmayilOfficial)
- **Location**: Baku, Azerbaijan
