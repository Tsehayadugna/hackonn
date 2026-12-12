# hackon — On-Demand Hackathons & Engineering Arena

A modern React web application built with **Vite**, **Tailwind CSS**, and **React Router**.

**hackon** is an on-demand hackathon platform where university students, developers, communities, and companies can create hackathons, join competitions, build teams, and participate in structured solo coding challenges.

---

## 🚀 Key Features

- **Futuristic & Minimal Charcoal Interface**: Designed with `#080B11` charcoal bases, `#0E1422` card surfaces, subtle borders, and `#00F0FF` electric-blue accents.
- **7 Core Pages**:
  1. `Landing (/)`: Hero, platform pillars for universities and enterprises, featured hackathons, solo arena showcase, metrics ticker, 4-step workflow, and minimal footer.
  2. `Dashboard (/dashboard)`: Developer stats (ELO rating, global rank, sprint streak), registered competitions with live countdowns, squad management, and activity feed.
  3. `Explore Hackathons (/hackathons)`: Live keyword search, domain tag filters, status tabs (Live, Upcoming, Past), format selectors, sort options, and Grid/List toggle.
  4. `Create Hackathon (/create-hackathon)`: Multi-step wizard with real-time live preview card, custom track/prize builders, and automatic platform publishing.
  5. `Hackathon Details (/hackathons/:id)`: Comprehensive tabs for Overview, Milestones & Timeline, Prizes & Sponsor Tracks, Squad Matchmaking & Teammate Finder, and Rules of Competition.
  6. `Solo Arena (/solo-arena)`: Timed algorithmic sprints with split-pane problem statements, interactive code editor (TypeScript, Python, Go), and sandboxed test runner.
  7. `Profile (/profile)`: Developer credentials, 28-day contribution heatmap, skill radar breakdown, tournament history, and achievement badges.
- **Global Search Modal (`⌘K` / `Ctrl+K`)**: Instant platform-wide lookup for competitions, tracks, and challenges.
- **Local Persistence & State**: Powered by `HackathonContext` with instant reactive state and `localStorage` caching.

---

## 🛠️ Tech Stack

- **React 18** + **Vite 5**
- **Tailwind CSS 3** (Custom charcoal and electric color extensions)
- **React Router 6**
- **Lucide Icons**

---

## 💻 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm

### Installation & Run

```bash
# Install dependencies
npm install

# Start local development server
npm run dev
```

Open `http://localhost:3000` in your browser.

### Production Build

```bash
npm run build
npm run preview
```
