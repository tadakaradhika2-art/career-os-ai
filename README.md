# CareerOS (`career-os-ai`)

**An AI-powered career intelligence platform that discovers student potential, verifies actual skills, simulates future career trajectories, assigns adaptive learning missions, and guides students toward internships.**

---

## Problem Statement

College students often rely on generic career checklists and self-reported resumes without knowing:
- Which careers best match their actual strengths, interests, and problem-solving style
- Whether their technical skills hold up under real-world debugging, output prediction, and architectural scenarios
- How much time, project work, and skill verification it takes to reach internship readiness across competing paths
- Why specific internships match—or reject—their profile and what to prepare in the next 4 weeks

**CareerOS** unifies career discovery, skill verification, path simulation, adaptive quests, and internship intelligence into one cohesive operating system.

---

## Key Features

### 1. Career DNA & Student Discovery (`/dna`)
- **Multi-Step Onboarding Wizard:** Collects education, academic year, interests, self-reported skills, projects, experience, preferred work style, and career goals.
- **Interactive Career DNA Assessment:** Evaluates interests, problem-solving preferences, ambiguity handling, collaboration style, and work trade-offs.
- **Career DNA Report:** Outputs a 6-axis Capability Radar Chart, Interest Profile Affinity Chart, Current Skill Profile (separating Verified vs. Self-Reported skills), Top Strengths, Top 3 Career Recommendations with explanations, per-career Skill Gaps, and Personalized Next Steps.

### 2. AI Skill Verification & Verified Skill Passport (`/verify`)
- **5-Format Assessments:** Dynamically generates **Beginner**, **Intermediate**, and **Advanced** assessments covering Multiple Choice, Code Output Prediction, Debugging Challenges, Practical Scenarios, and Short-Answer Conceptual questions.
- **Supported Catalog & DNA Targets:** Supports Python, Java, JavaScript, React, SQL, HTML/CSS, Data Structures, Machine Learning, TypeScript, System Design, and custom skills.
- **Rubric Grading & Adaptive Difficulty:** Grades against a 100-point rubric (`>= 70/100` and `>= 3` strong responses to pass), provides per-question explanations and improvement suggestions, tracks Assessment History, and auto-calibrates recommended difficulty.
- **Verified Skill Passport:** Separates **Verified Credentials**, **Assessed — In Progress**, and **Self-Reported** skills. Awards internal CareerOS credentials strictly upon passing rubric criteria (never fabricating external certifications).

### 3. Adaptive Missions & Gamification (`/missions`)
- **Personalized Learning Quests:** Categorized as **Beginner**, **Intermediate**, and **Advanced**, each containing a Learning Objective, Why It Matters, Step-by-Step Tasks, Completion Criteria, and XP Reward.
- **Progress & Gamification:** Tracks XP, Career Builder Levels, Mission Status (`todo` / `in_progress` / `completed`), Achievement Badges, and recommends the next highest-impact mission based on Career DNA gaps and assessment performance.

### 4. Future Career Simulator (`/simulator`)
- **Multi-Path Comparison:** Compare 2–3 roles side-by-side across **AI Engineer**, **ML Engineer**, **Data Scientist**, **Full Stack Developer**, **Backend Developer**, **Frontend Developer**, **Data Analyst**, and **Product Manager**.
- **Granular Controls:** Adjust daily learning hours, weekly study days, **30 / 60 / 90-day** horizons, planned portfolio projects, and skills intended to verify.
- **Scenario Saving & Comparison:** Save named simulation scenarios in `localStorage` and compare any two saved scenarios side-by-side. Includes an explicit projection disclaimer separating modeled estimates from guaranteed hiring outcomes.

### 5. Internship Intelligence & Readiness (`/internships`)
- **Verified-Weighted Matching:** Evaluates seeded and custom-pasted internship listings against the student's actual profile, prioritizing **Verified** skills over **Self-Reported** skills.
- **Gap & Eligibility Diagnostics:** Displays match %, verified matching skills, self-reported matches, missing skills, required experience, eligibility gaps, and an explanation of why the role fits or has gaps.
- **4-Week Personalized Prep Plan:** Generates a Week 1–4 execution roadmap, resume tweaks, interview focus topics, a copyable outreach pitch, and 1-click export to Adaptive Missions.

---

## Technology Stack

- **Frontend & Full-Stack Framework:** Next.js 16 (App Router, React 19, TypeScript)
- **Styling & Icons:** Tailwind CSS v4 + Lucide React
- **Data Visualizations:** Custom responsive interactive SVG Radar, Trajectory, and Ring Charts
- **AI Engine:** Google Gemini API via official `@google/genai` SDK (default model: `gemini-2.5-flash`)
- **Persistence:** Browser `localStorage` (`career-os-state-v1`) with schema backfill
- **Deployment:** Multi-stage Docker (`output: "standalone"`) configured for **Google Cloud Run** (`PORT=8080`, `HOSTNAME=0.0.0.0`, unauthenticated public access)

---

## Architecture

```mermaid
flowchart LR
  UI["Next.js Client Dashboard (localStorage)"] -->|POST JSON| API["Next.js Server Route Handlers (/api/*)"]
  API -->|Server-only GEMINI_API_KEY| Gemini["@google/genai (gemini-2.5-flash)"]
  API -->|No key or API error| Fallback["Deterministic Fallback Models"]
  UI <-->|Cross-Module Sync| Store["CareerOS State (DNA, Skills, Credentials, Missions, Sims)"]
```

- **Server-Side Security Boundary:** `GEMINI_API_KEY` is read exclusively inside `src/lib/gemini.ts` and `src/app/api/*` Route Handlers. No `NEXT_PUBLIC_*` secrets exist anywhere in the codebase.
- **Server Endpoints:**
  - `GET /api/health` — Service health, active Gemini model, and live/fallback AI mode indicator
  - `POST /api/dna` — Career DNA onboarding & assessment analysis
  - `POST /api/verify` — Dynamic 5-format skill assessment generation & rubric evaluation
  - `POST /api/missions` — Personalized Beginner/Intermediate/Advanced mission generation
  - `POST /api/simulate` — Multi-path 30/60/90-day career trajectory modeling
  - `POST /api/internships` — Verified-priority matching & 4-week preparation roadmap

---

## Screenshots

| Module | Preview / Description |
| :--- | :--- |
| **Command Center** | `screenshots/01-command-center.png` *(Add capture of Readiness Ring, KPI cards & Radar)* |
| **Career DNA** | `screenshots/02-career-dna.png` *(Add capture of Onboarding Wizard & 3 Career Recommendations)* |
| **Skill Verification & Passport** | `screenshots/03-skill-passport.png` *(Add capture of 5-Format Assessment & Verified Credential Modal)* |
| **Adaptive Missions** | `screenshots/04-adaptive-missions.png` *(Add capture of XP/Levels, Badges & Mission Cards)* |
| **Future Simulator** | `screenshots/05-future-simulator.png` *(Add capture of 30/60/90-Day Multi-Path Comparison)* |
| **Internship Intelligence** | `screenshots/06-internship-intelligence.png` *(Add capture of Verified vs Missing Skills & 4-Week Plan)* |

---

## Local Setup Instructions

1. **Prerequisites:** Node.js `>= 20` and npm `>= 10`.
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure environment (optional — see Gemini API & Demo Mode below):**
   ```bash
   cp .env.example .env.local
   ```
4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.
5. **Run checks & production build:**
   ```bash
   npm run lint
   npm run build
   ```

---

## Gemini API Configuration

CareerOS uses `@google/genai` on the server with `gemini-2.5-flash` by default:

1. Obtain an API key from Google AI Studio.
2. Copy `.env.example` to `.env.local` (never commit `.env.local`):
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```
3. Restart the server. The **Live Gemini AI** indicator in the dashboard header and sidebar will switch from `DEMO` to `LIVE`, and `/api/health` will report `"geminiConfigured": true`.

---

## Demo Mode Explanation

- **Immediate Judge Experience:** CareerOS ships with two ready-to-explore demo student personas (**Aarav Sharma** and **Maya Lin**) plus **New Student Onboarding** to test from scratch.
- **Deterministic Fallback Mode:** If `GEMINI_API_KEY` is omitted (or an upstream API call fails), every endpoint (`/api/dna`, `/api/verify`, `/api/missions`, `/api/simulate`, `/api/internships`) runs a structured, input-aware deterministic engine so all workflows remain 100% functional end-to-end.
- **Zero Fabricated Credentials:** Demo personas start with `0` verified credentials—students earn Verified Passport credentials only by passing a rubric-graded Skill Verification assessment (`>= 70/100` and `>= 3` strong responses).

---

## Docker Instructions

Build and run the standalone production container locally on port `8080`:

```bash
docker build -t career-os-ai .
docker run -p 8080:8080 -e GEMINI_API_KEY=your_key_here -e GEMINI_MODEL=gemini-2.5-flash career-os-ai
```

Then open `http://localhost:8080`.

---

## Google Cloud Run Deployment

Deploy directly from source to Google Cloud Run (publicly accessible without authentication, listening on `0.0.0.0:$PORT`):

```bash
gcloud run deploy career-os-ai \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8080 \
  --set-env-vars GEMINI_MODEL=gemini-2.5-flash \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest
```

*(If deploying without Secret Manager during initial smoke testing, omit `--set-secrets`; the application will run cleanly in Demo Fallback Mode until `GEMINI_API_KEY` is attached.)*
