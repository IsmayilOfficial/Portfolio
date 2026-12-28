# Ismayil Tahmazov — Interactive Developer Portfolio

**QA Engineer (Manual + Automation) | IT Specialist** · Baku, Azerbaijan  
> *"I break software to make it better."*

Interactive personal portfolio built with semantic HTML5, modular CSS3, vanilla JavaScript, a bundled Recharts analytics view, and an Express mock QA API server—featuring a **5-tab Skills & QA Lab workbench**, a **12-endpoint Postman-style API Validator** with a batch **Run All** suite runner, an **IT Troubleshooting & Diagnostics Lab**, a **20-experiment CSS Lab**, dark/light theme switching, and preserved versions of the original repository demos.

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

> *Note: The existing screenshots and videos above capture the core portfolio layout. New interactive tabs added since that capture—the `QA Metrics Chart`, `Pytest Generator`, `API Validator` batch suite runner, and `IT Diagnostics` Lab—can be explored live when running the app locally.*

---

## Key Features

- **Hero Experience**: Animated gradient typography, particle canvas backdrop, pointer-tracking orb, floating skill badges, downloadable CV PDF, personal portrait, and an *Open to Work* availability badge.
- **About & Experience Timeline**: Verified background covering 4 years of IT support at Efir-az MMC (2021–2025) and 3 years of freelance QA (2023–Present), plus summary metric cards and a refactored `Info` clip-path reveal card.
- **Skills & QA Lab (5-Tab Workbench)**:
  - **Skill Matrix**: Category tabs + instant keyword search filter, 3D pointer tilt cards, radial spotlight hover, and an interactive skill inspector.
  - **QA Metrics Chart**: Theme-aware Recharts bar chart comparing sample automated test pass rates and bug detection efficiency across suites and sprints.
  - **Pytest Generator**: Generates structured test scenarios and downloadable Python/Pytest templates for Web App, REST API, E-Commerce, and Admin RBAC targets.
  - **API Validator (Postman-Style + Batch Runner)**: Executes live requests against a 12-endpoint Express mock suite (`/api/qa-sandbox/*`) covering schema validation, regression toggles, edge-case HTTP errors (`429`, `502`, `409`, `503 -> 503 -> 200` flaky retries, malformed JSON, wrong `Content-Type`, empty `200` body), configurable server delays, `AbortController` client timeouts, and a **Run All Tests** batch runner with clickable pass/fail rows and JSON report export.
  - **IT Diagnostics Lab**: 6 interactive real-world IT support tickets (*DNS*, *DHCP/APIPA*, *Active Directory lockouts*, *VPN split-tunnel routing*, *1C 8.3 server service*, and *Wi-Fi PoE AP drops*) with simulated CLI diagnostic commands, root-cause checks, resolution tracking, and copyable ticket notes.
- **Project Portfolio & QA Artifacts**: *GTA-Like Game*, [*C# Learning Platform*](https://github.com/IsmayilOfficial/C-master), and *AI News Video Scripts* with expandable inline details plus a modal offering *Overview*, *Test Plan Sample*, and *Bug Report Sample* tabs (copyable in Jira format).
- **CSS Experimentation Lab (20 Demos)**: Shows the top 6 demos by default with a *Show All 20 Demos* toggle, category filters, replay/activate controls, optional Web Audio feedback, and a collapsible *CSS* code drawer + *Copy* button on every card.
- **Accessibility & UX**: Dark/Light theme persistence, scroll progress indicator, back-to-top button, keyboard-accessible tab/modal controls, `prefers-reduced-motion` support, copy-to-clipboard email with confetti burst, and a `mailto:` composer.

---

## Mock QA API Endpoint Suite (`/api/qa-sandbox`)

| Method | Path | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/qa-sandbox/endpoints` | Catalog of all registered mock QA endpoints and parameters |
| `GET` | `/api/qa-sandbox/profile` | Profile JSON schema contract check (`?simulateDefect=1`, `?delayMs`) |
| `POST` | `/api/qa-sandbox/validate-order` | Order payload validator (`201` valid / `422` invalid / `?simulateDefect=1`) |
| `GET` | `/api/qa-sandbox/status/:code` | Allowlisted HTTP status simulator (`200`–`504`) |
| `GET` | `/api/qa-sandbox/edge/timeout` | Configurable delay and `200`/`408`/`504` timeout simulator (max `8000ms`) |
| `GET` | `/api/qa-sandbox/edge/rate-limit` | `429 Too Many Requests` with `Retry-After` and `X-RateLimit-*` headers |
| `GET` | `/api/qa-sandbox/edge/malformed-json` | Intentionally truncated invalid JSON body |
| `GET` | `/api/qa-sandbox/edge/wrong-content-type` | `text/plain` response where JSON is expected |
| `GET` | `/api/qa-sandbox/edge/empty-200` | HTTP `200` with an empty payload body |
| `GET` | `/api/qa-sandbox/edge/partial-502` | Structured `502 Bad Gateway` upstream failure |
| `GET` | `/api/qa-sandbox/edge/flaky` | Deterministic `503 -> 503 -> 200` retry simulator (`?runKey`, `?reset=1`) |
| `POST` | `/api/qa-sandbox/edge/conflict` | `409 Conflict` duplicate idempotency key check |

---

## Project Structure

```text
├── index.html                   # Main semantic portfolio page & SEO metadata
├── server.js                    # Express server (port 3000) & JSON error middleware
├── server/
│   └── qa-mock-suite.js         # 12-endpoint Express mock QA & edge-case router
├── package.json                 # Scripts & dependencies (Express, React, Recharts, esbuild)
├── src/
│   └── qa-chart.jsx             # Recharts interactive QA metrics source
├── css/
│   ├── reset.css                # Modern CSS reset & focus-visible styles
│   ├── variables.css            # Dark & Light theme tokens
│   ├── animations.css           # Keyframes, refactored cards & 20 CSS Lab classes
│   ├── main.css                 # Layout, QA labs, timeline, modal & footer
│   └── responsive.css           # Desktop, laptop, tablet & mobile breakpoints
├── js/
│   ├── main.js                  # Entry point initializing all modules
│   ├── animations.js            # Particles, orb, scroll progress, tilt & confetti
│   ├── interactions.js          # Theme toggle, Skills/Lab tabs, modals & contact
│   ├── audio.js                 # Optional Web Audio feedback cues for CSS Lab
│   ├── css-lab-snippets.js      # Copy-ready CSS reference snippets (01–20)
│   ├── qa-generator.js          # Interactive test scenario & Pytest generator
│   ├── qa-api-lab.js            # Postman-style API validator & batch suite runner
│   ├── it-troubleshoot-lab.js   # Interactive IT Troubleshooting & Diagnostics Lab
│   └── qa-chart.bundle.js       # Bundled Recharts component (built via esbuild)
├── assets/
│   ├── cv/Ismayil_Tahmazov_CV.pdf
│   ├── icons/favicon.svg
│   ├── screenshots/             # Captured desktop & mobile screenshots
│   └── videos/                  # Captured MP4 & GIF walkthrough recordings
├── public/assets/aistudio/      # Personal portrait photo used in the portfolio
├── Info/                        # Preserved original Live Info demo
└── CSS_Card_Animation/          # Preserved original CSS Card Animation demo
```

---

## Running Locally

```bash
npm install
npm run build
npm run dev
```

Open `http://localhost:3000` in your browser.  
To verify JavaScript syntax checks across server and client modules:

```bash
npm run lint
```

---

## Contact

- **Email**: `tahmazov.ismayil@gmail.com`
- **LinkedIn**: [linkedin.com/in/ismayil-tahmazov-3bab17141](https://linkedin.com/in/ismayil-tahmazov-3bab17141)
- **GitHub**: [github.com/IsmayilOfficial](https://github.com/IsmayilOfficial)
- **Location**: Baku, Azerbaijan
