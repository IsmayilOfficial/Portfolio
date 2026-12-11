# Ismayil Tahmazov — Interactive Developer Portfolio

**QA Engineer (Manual + Automation) | IT Specialist** · Baku, Azerbaijan  
> *"I break software to make it better."*

Interactive personal portfolio built with semantic HTML5, modular CSS3, and vanilla JavaScript—featuring a dedicated **20-experiment CSS Lab**, dark/light theme switching, interactive 3D skill cards, a professional experience timeline, and preserved versions of the original repository demos.

---

## Profile & Visual Previews

### Ismayil Tahmazov
<img src="./public/assets/aistudio/img-u7533197725813671091-1-make-this-2020-selfie-into-the-warm-night-cafe-sty_c21b0f3c.jpg" alt="Ismayil Tahmazov" width="320" />

### Project Showcase & CSS Lab Visuals
| GTA-Like Game | C# Learning Platform | AI News Video Scripts | CSS Image Reveal Lab |
| :---: | :---: | :---: | :---: |
| ![GTA-Like Game](./src/assets/images/project_gta_game_1797012904709.jpg) | ![C# Learning Platform](./src/assets/images/project_csharp_platform_1797012905472.jpg) | ![AI News Video Scripts](./src/assets/images/project_ai_news_1797012906040.jpg) | ![CSS Image Reveal](./src/assets/images/lab_css_reveal_1797012905859.jpg) |

> **Original Demos Preserved:**  
> - **Live Info** (`/Info/`) — Circular `clip-path` hover reveal card  
> - **CSS Card Animation** (`/CSS_Card_Animation/`) — Slide-up gradient card with animated underline reveal

---

## Key Features

- **Hero Experience**: Animated gradient typography, particle canvas backdrop, pointer-tracking orb, floating skill badges, downloadable CV PDF, and personal portrait (with quick local photo swap).
- **About & Experience Timeline**: Verified background covering 4 years of IT support at Efir-az MMC (2021–2025) and 3 years of freelance QA (2023–Present), plus animated summary metric cards and a refactored `Info` clip-path reveal card.
- **Interactive Skills Showcase**: Filterable across *QA & Testing*, *Automation*, *Tools & Development*, and *IT Support* with 3D pointer tilt, radial spotlight hover, and an interactive skill inspector.
- **Project Portfolio**: *GTA-Like Game*, *C# Learning Platform*, and *AI News Video Scripts* with expandable inline details and accessible modal previews, plus refactored original studies.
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
│   └── icons/favicon.svg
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
