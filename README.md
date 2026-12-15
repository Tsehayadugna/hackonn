# hackon — On-Demand Hackathons & Engineering Arena

A modern React web application built with **Vite**, **Tailwind CSS**, and **React Router**.

**hackon** is an on-demand hackathon platform where university students, developers, communities, and companies can create hackathons, join competitions, build teams, and participate in structured solo coding challenges.

---

## Key Features
- Hackathon discovery: Browse, search, and filter hackathons by status, format, and topic.
- Hackathon creation: Organizers can publish hackathons with details, tracks, prizes, and problem statements.
- Participant accounts: Register, sign in, and manage a developer profile.
- Hackathon participation: Join hackathons, form teams, invite teammates, and submit projects.
- Solo coding challenges: Browse challenges, submit solutions, and track progress.
- Bookmarks: Save hackathons to revisit later.
- Developer dashboard: View your profile, activity, challenge progress, and hackathon participation.
- REST API: A Node.js and Express backend provides authentication and hackathon, team, challenge, submission, and bookmark endpoints.
- Persistent data: PostgreSQL stores application data, managed through Prisma ORM.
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
