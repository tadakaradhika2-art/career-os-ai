import {
  CareerOSState,
  InternshipListing,
} from "@/types/career";

export const SEEDED_INTERNSHIPS: InternshipListing[] = [
  {
    id: "int-ai-swe",
    company: "Vertex AI Labs",
    role: "AI Engineer Intern",
    location: "San Francisco, CA / Hybrid",
    stipend: "$48/hr",
    deadline: "Rolling · Priority Jan 15",
    track: "AI Engineer",
    requiredSkills: ["Python", "TypeScript", "LLM & Prompt Engineering", "REST APIs"],
    preferredSkills: ["React & Next.js", "SQL & Data Modeling", "System Design"],
    requiredExperience: "1+ deployed AI/LLM project or research assistantship",
    eligibleYears: ["Junior", "Senior", "Graduate"],
    description:
      "Build full-stack AI workflows, structured LLM evaluation pipelines, and responsive developer interfaces alongside applied research engineers.",
  },
  {
    id: "int-ml-eng",
    company: "DeepSignal Systems",
    role: "ML Engineer Intern",
    location: "San Jose, CA / Hybrid",
    stipend: "$50/hr",
    deadline: "Jan 25",
    track: "ML Engineer",
    requiredSkills: ["Python", "Machine Learning", "Data Structures", "SQL & Data Modeling"],
    preferredSkills: ["System Design", "Docker & Cloud Run"],
    requiredExperience: "1+ ML modeling project with validation benchmarks",
    eligibleYears: ["Junior", "Senior", "Graduate"],
    description:
      "Train, evaluate, and serve ranking and classification pipelines while preventing data leakage and latency regressions in production.",
  },
  {
    id: "int-fullstack",
    company: "PulseCloud",
    role: "Full Stack Developer Intern",
    location: "Remote (US/Global)",
    stipend: "$42/hr",
    deadline: "Feb 1",
    track: "Full Stack Developer",
    requiredSkills: ["React & Next.js", "TypeScript", "REST APIs", "SQL & Data Modeling"],
    preferredSkills: ["System Design", "HTML/CSS", "JavaScript"],
    requiredExperience: "1+ full-stack web application deployed or hackathon project",
    eligibleYears: ["Sophomore", "Junior", "Senior"],
    description:
      "Ship customer-facing SaaS dashboards, design TypeScript APIs, and collaborate directly with product designers in weekly sprints.",
  },
  {
    id: "int-frontend",
    company: "CanvasUI",
    role: "Frontend Developer Intern",
    location: "Remote",
    stipend: "$40/hr",
    deadline: "Feb 12",
    track: "Frontend Developer",
    requiredSkills: ["React & Next.js", "JavaScript", "HTML/CSS", "TypeScript"],
    preferredSkills: ["REST APIs", "User Research"],
    requiredExperience: "Portfolio of responsive web interfaces or design-system work",
    eligibleYears: ["Freshman", "Sophomore", "Junior", "Senior"],
    description:
      "Build accessible, responsive component libraries, interactive data visualizations, and smooth client state flows.",
  },
  {
    id: "int-cloud-backend",
    company: "ScaleGrid",
    role: "Backend Developer Intern",
    location: "Austin, TX",
    stipend: "$45/hr",
    deadline: "Jan 20",
    track: "Backend Developer",
    requiredSkills: ["Python", "REST APIs", "SQL & Data Modeling", "System Design"],
    preferredSkills: ["Data Structures", "Java", "Docker & Cloud Run"],
    requiredExperience: "Experience building REST services, database schemas, or APIs",
    eligibleYears: ["Junior", "Senior", "Graduate"],
    description:
      "Design resilient microservices, optimize database queries, and deploy containerized workloads to serverless cloud infrastructure.",
  },
  {
    id: "int-data-sci",
    company: "MetricFlow",
    role: "Data Scientist Intern",
    location: "New York, NY",
    stipend: "$44/hr",
    deadline: "Jan 28",
    track: "Data Scientist",
    requiredSkills: ["Python", "SQL & Data Modeling", "Machine Learning", "Product Analytics"],
    preferredSkills: ["LLM & Prompt Engineering", "Data Structures"],
    requiredExperience: "Quantitative data analysis or predictive modeling project",
    eligibleYears: ["Sophomore", "Junior", "Senior", "Graduate"],
    description:
      "Analyze user funnels, build predictive churn models, and present actionable product insights to leadership.",
  },
  {
    id: "int-data-analyst",
    company: "ClarityOps",
    role: "Data Analyst Intern",
    location: "Chicago, IL / Hybrid",
    stipend: "$36/hr",
    deadline: "Feb 18",
    track: "Data Analyst",
    requiredSkills: ["SQL & Data Modeling", "Product Analytics", "Python"],
    preferredSkills: ["User Research", "Communication"],
    requiredExperience: "Coursework or project analyzing structured datasets and KPIs",
    eligibleYears: ["Freshman", "Sophomore", "Junior", "Senior"],
    description:
      "Write analytical SQL queries, build retention & conversion dashboards, and partner with product leads to measure launch impact.",
  },
  {
    id: "int-apm",
    company: "Launchpad Studio",
    role: "Associate Product Manager Intern",
    location: "Seattle, WA / Hybrid",
    stipend: "$40/hr",
    deadline: "Feb 10",
    track: "Product Manager",
    requiredSkills: ["Product Strategy", "Product Analytics", "User Research"],
    preferredSkills: ["SQL & Data Modeling", "LLM & Prompt Engineering", "React & Next.js"],
    requiredExperience: "Product spec/PRD, campus leadership, or user discovery project",
    eligibleYears: ["Sophomore", "Junior", "Senior"],
    description:
      "Own a 10-week AI feature discovery cycle: run student user interviews, write PRDs, define success metrics, and partner with engineering.",
  },
];

export const DEMO_PERSONAS: Record<string, CareerOSState> = {
  aarav: {
    activePersonaId: "aarav",
    profile: {
      id: "aarav",
      name: "Aarav Sharma",
      university: "State Institute of Technology",
      degreeLevel: "B.S.",
      major: "Computer Science",
      academicYear: "Junior (3rd Year)",
      graduationYear: "2027",
      bio: "CS junior passionate about building AI-powered developer tools and clean web products. Led a 4-person hackathon team to finals using Next.js and Python.",
      interests: [
        "Generative AI & Agents",
        "Full-Stack Web Apps",
        "Developer Tools",
        "EdTech & Social Impact",
      ],
      targetRoles: ["AI / ML Engineer", "Full-Stack Engineer"],
      projectsSummary:
        "1) CampusGPT: RAG study assistant built with Python & Next.js (180 student users). 2) FinTrack: Personal expense tracker with TypeScript & PostgreSQL.",
      experienceSummary:
        "Undergraduate AI Lab Research Assistant (1 semester); Hackathon Finalist (2x); CS Peer Tutor.",
      preferredWorkStyle: "Fast Prototyping & Product Building",
      careerGoals:
        "Land a Summer 2027 Applied AI or Full-Stack Engineering internship and build production AI developer tools.",
      assessmentAnswers: {
        problemSolvingPreference: "rapid_prototyping",
        energySource: "ai_systems",
        ambiguityApproach: "minimal_repro",
        collaborationStyle: "integrator",
        impactFocus: "applied_ai_impact",
        reflectionNote:
          "I love taking an AI idea from notebook prototype to a usable web product that classmates actually test.",
        tradeoffSliders: {
          buildVsResearch: 4,
          independentVsTeam: 4,
          breadthVsDepth: 3,
        },
      },
      xp: 640,
      streakDays: 6,
    },
    dna: {
      archetype: "Builder-Architect",
      headline:
        "High shipping velocity paired with strong applied-AI curiosity; verifying backend systems will unlock top-tier internships.",
      summary:
        "You thrive at turning ambiguous ideas into working products quickly. Your blend of frontend craft and LLM experimentation gives you an edge for Applied AI and Product Engineering internships, while formalizing System Design and SQL depth will elevate your interview pass rate.",
      dimensions: [
        {
          label: "Technical Depth",
          score: 76,
          description: "Strong foundation in Python, TypeScript, and web frameworks.",
        },
        {
          label: "AI & Data Fluency",
          score: 82,
          description: "Hands-on experience building RAG and LLM workflows.",
        },
        {
          label: "Product Thinking",
          score: 74,
          description: "Builds with real users in mind (180+ CampusGPT users).",
        },
        {
          label: "Execution Speed",
          score: 88,
          description: "Proven hackathon prototyping and shipping momentum.",
        },
        {
          label: "System Rigor",
          score: 56,
          description: "Opportunity to deepen distributed caching, SQL indexing, and scale patterns.",
        },
        {
          label: "Communication",
          score: 71,
          description: "Clear project storytelling; can quantify metrics even further.",
        },
      ],
      strengths: [
        "Rapid end-to-end prototyping (Next.js + Python)",
        "Applied LLM integration with real student adoption",
        "Cross-functional hackathon leadership & integration",
      ],
      growthAreas: [
        "System Design & scalability trade-offs",
        "SQL query optimization & data modeling",
        "Verified proof across React & LLM Evaluation",
      ],
      interestProfile: [
        {
          area: "Generative AI & Agents",
          affinity: 92,
          signal: "Primary driver across projects and energy-source preference",
        },
        {
          area: "Full-Stack Web Apps",
          affinity: 85,
          signal: "Strong prototyping momentum in React, Next.js & TypeScript",
        },
        {
          area: "Developer Tools",
          affinity: 78,
          signal: "Drawn to workflow automation and technical leverage",
        },
        {
          area: "EdTech & Social Impact",
          affinity: 72,
          signal: "Built CampusGPT for 180+ student learners",
        },
      ],
      recommendedTracks: [
        {
          role: "AI / ML Engineer",
          fitScore: 87,
          reason:
            "Matches your applied RAG project experience, Python fluency (Verified 86%), and strong drive to ship intelligent software.",
          growthOutlook: "+34% intern demand",
          skillGaps: [
            {
              skill: "LLM & Prompt Engineering",
              status: "unverified",
              currentLevel: 80,
              targetLevel: 85,
              actionHint: "Complete AI Skill Verification to prove structured eval & RAG skills.",
            },
            {
              skill: "System Design",
              status: "needs_boost",
              currentLevel: 48,
              targetLevel: 72,
              actionHint: "Practice rate-limiting, caching, and latency budgets for LLM APIs.",
            },
            {
              skill: "SQL & Data Modeling",
              status: "needs_boost",
              currentLevel: 58,
              targetLevel: 74,
              actionHint: "Strengthen indexing and retrieval dataset schemas.",
            },
          ],
          nextSteps: [
            "Verify LLM & Prompt Engineering in Skill Verification",
            "Add evaluation latency/accuracy metrics to CampusGPT case study",
            "Build a rate-limited AI gateway architecture writeup",
          ],
        },
        {
          role: "Full-Stack Engineer",
          fitScore: 84,
          reason:
            "Leverages your verified TypeScript (81%), React/Next.js product builds, and rapid cross-layer integration.",
          growthOutlook: "+22% intern demand",
          skillGaps: [
            {
              skill: "React & Next.js",
              status: "unverified",
              currentLevel: 84,
              targetLevel: 85,
              actionHint: "Run Skill Verification to convert self-reported React fluency into a badge.",
            },
            {
              skill: "System Design",
              status: "needs_boost",
              currentLevel: 48,
              targetLevel: 75,
              actionHint: "Study API pagination, caching, and stateless Cloud Run scaling.",
            },
            {
              skill: "SQL & Data Modeling",
              status: "needs_boost",
              currentLevel: 58,
              targetLevel: 75,
              actionHint: "Practice relational schema joins and query EXPLAIN plans.",
            },
          ],
          nextSteps: [
            "Verify React & Next.js and REST APIs",
            "Optimize FinTrack PostgreSQL queries and document latency gains",
            "Run Future Simulator comparing Full-Stack vs AI Engineer",
          ],
        },
        {
          role: "Product Manager",
          fitScore: 71,
          reason:
            "Strong user intuition from CampusGPT adoption, though requires deeper structured analytics and user research.",
          growthOutlook: "+18% intern demand",
          skillGaps: [
            {
              skill: "Product Analytics",
              status: "missing",
              currentLevel: 0,
              targetLevel: 75,
              actionHint: "Learn funnel conversion, cohort retention, and A/B test sizing.",
            },
            {
              skill: "User Research",
              status: "missing",
              currentLevel: 0,
              targetLevel: 72,
              actionHint: "Run 5 structured student interviews and synthesize a PRD.",
            },
          ],
          nextSteps: [
            "Write a 2-page PRD for CampusGPT v2 with North Star metrics",
            "Add Product Strategy & Analytics to your tracked skills",
          ],
        },
      ],
      personalizedNextSteps: [
        "Pass Skill Verification for Python, TypeScript, and React & Next.js to earn your first Verified Passport credentials.",
        "Complete a focused System Design sprint covering caching, rate limits, and SQL indexing.",
        "Run Future Simulator on AI / ML Engineer vs Full-Stack Engineer to lock your 6-month plan.",
      ],
      assessmentCompleted: true,
      poweredBy: "demo",
      scoreBasisNote:
        "Demo student baseline derived from sample onboarding inputs; complete Skill Verification assessments to earn Verified Credentials.",
      analyzedAt: "2026-12-01T10:00:00.000Z",
    },
    skills: [
      {
        id: "sk-python",
        name: "Python",
        category: "Technical",
        proficiency: 78,
        verified: false,
        assessmentAttempts: 0,
      },
      {
        id: "sk-ts",
        name: "TypeScript",
        category: "Technical",
        proficiency: 74,
        verified: false,
        assessmentAttempts: 0,
      },
      {
        id: "sk-react",
        name: "React & Next.js",
        category: "Technical",
        proficiency: 80,
        verified: false,
        assessmentAttempts: 0,
      },
      {
        id: "sk-llm",
        name: "LLM & Prompt Engineering",
        category: "AI & Data",
        proficiency: 76,
        verified: false,
        assessmentAttempts: 0,
      },
      {
        id: "sk-rest",
        name: "REST APIs",
        category: "Technical",
        proficiency: 72,
        verified: false,
        assessmentAttempts: 0,
      },
      {
        id: "sk-sql",
        name: "SQL & Data Modeling",
        category: "AI & Data",
        proficiency: 58,
        verified: false,
        assessmentAttempts: 0,
      },
      {
        id: "sk-sys",
        name: "System Design",
        category: "Technical",
        proficiency: 48,
        verified: false,
        assessmentAttempts: 0,
      },
    ],
    missions: [
      {
        id: "mis-1",
        title: "Verify React & Next.js Architecture",
        description:
          "Complete the interactive Skill Verification challenge for React & Next.js to turn self-reported fluency into a verified credential.",
        targetSkill: "React & Next.js",
        level: "Intermediate",
        learningObjective:
          "Master Next.js App Router server/client boundaries, state colocation, and resilient UI error handling.",
        whyItMatters:
          "Front-end & Full-Stack internships test practical React architecture and debugging over syntax trivia.",
        completionCriteria:
          "Finish prep review and score 70%+ across the 5-question Skill Verification assessment.",
        priority: "Quick Win",
        estimatedHours: 1,
        xpReward: 150,
        status: "in_progress",
        source: "Career DNA",
        steps: [
          { id: "s1", label: "Review App Router server vs client boundaries", done: true },
          { id: "s2", label: "Pass React Skill Verification with 70%+ score", done: false },
        ],
      },
      {
        id: "mis-2",
        title: "Design a Rate-Limited LLM Gateway",
        description:
          "Bridge your System Design gap by architecting caching, token budgeting, and retry backoff for an AI API endpoint.",
        targetSkill: "System Design",
        level: "Advanced",
        learningObjective:
          "Apply token-bucket rate limiting, cache invalidation, and exponential backoff to external AI APIs.",
        whyItMatters:
          "AI / ML Engineer internships expect candidates to protect latency and API budgets under burst traffic.",
        completionCriteria:
          "Complete all 3 architecture tasks and pass Intermediate/Advanced System Design verification.",
        priority: "High",
        estimatedHours: 4,
        xpReward: 250,
        status: "todo",
        source: "Skill Gap",
        steps: [
          { id: "s1", label: "Draft architecture diagram with Redis token bucket", done: false },
          { id: "s2", label: "Benchmark latency & failure fallback path", done: false },
          { id: "s3", label: "Document trade-offs in a 1-page README", done: false },
        ],
      },
      {
        id: "mis-3",
        title: "SQL Indexing & Funnel Query Sprint",
        description:
          "Optimize 3 slow analytical queries using composite indexes and window functions for internship technical screens.",
        targetSkill: "SQL & Data Modeling",
        level: "Beginner",
        learningObjective:
          "Write accurate window functions (ROW_NUMBER, LAG) and reason about B-tree index selectivity.",
        whyItMatters:
          "SQL screening questions appear across Applied AI, Backend, and Data Science internship interviews.",
        completionCriteria:
          "Practice window functions & EXPLAIN plans, then verify SQL in the Assessment Center.",
        priority: "High",
        estimatedHours: 3,
        xpReward: 200,
        status: "todo",
        source: "Internship Prep",
        steps: [
          { id: "s1", label: "Practice window functions (ROW_NUMBER, LAG)", done: false },
          { id: "s2", label: "Analyze EXPLAIN plans on a sample 100k-row table", done: false },
        ],
      },
    ],
    assessmentHistory: [],
    credentials: [],
    lastSimulation: {
      id: "sim-initial",
      scenarioName: "90-Day AI Engineer Sprint",
      primaryRole: "AI Engineer",
      comparisonRole: "Full Stack Developer",
      comparedRoles: ["AI Engineer", "Full Stack Developer"],
      durationDays: 90,
      horizonMonths: 3,
      dailyHours: 2,
      weeklyDays: 6,
      weeklyHours: 12,
      projectsPlanned: 2,
      skillsToVerify: ["Python", "LLM & Prompt Engineering", "System Design"],
      selectedLevers: [
        "Verify Core Technical Stack",
        "Ship 1 Production AI Case Study",
        "Weekly System Design Drills",
      ],
      projectedReadiness: 86,
      comparisonReadiness: 82,
      readinessGain: 18,
      salaryBand: "$44–$56/hr intern · $140k–$170k new-grad",
      keyInsight:
        "Modeled 90-day projection at 2 hrs/day × 6 days/week (12 hrs/wk) with 2 planned projects lifts AI Engineer readiness from 68% to 86%.",
      projectionDisclaimer:
        "Modeled projection based on your planned hours, projects, and skill verifications—not a guaranteed hiring outcome.",
      trajectory: [
        { month: 0, label: "Day 0", baselineReadiness: 68, acceleratedReadiness: 68 },
        { month: 1, label: "Day 30", baselineReadiness: 70, acceleratedReadiness: 75 },
        { month: 2, label: "Day 60", baselineReadiness: 72, acceleratedReadiness: 81 },
        { month: 3, label: "Day 90", baselineReadiness: 74, acceleratedReadiness: 86 },
      ],
      milestones: [
        {
          month: "Days 1–30",
          title: "Verify Core Stack",
          outcome: "Pass Skill Verification for Python and LLM & Prompt Engineering; benchmark CampusGPT.",
        },
        {
          month: "Days 31–60",
          title: "Close Systems & SQL Gaps",
          outcome: "Build 1 Rate-Limited AI Gateway project and pass SQL optimization drills.",
        },
        {
          month: "Days 61–90",
          title: "Portfolio & Internship Applications",
          outcome: "Ship 2nd AI case study and submit verified applications to top AI labs.",
        },
      ],
      criticalGapsToClose: [
        "System Design under latency constraints",
        "SQL query optimization & schema design",
        "Verified Passport proof in Python & LLM Engineering",
      ],
      pathComparisons: [
        {
          role: "AI Engineer",
          currentReadiness: 68,
          projectedReadiness: 86,
          readinessGain: 18,
          estimatedTimeToBar: "~65 days at 12 hrs/wk",
          salaryBand: "$44–$56/hr intern · $140k–$170k new-grad",
          currentGaps: ["Unverified Python/LLM", "System Design (48%)", "SQL (58%)"],
          recommendedProjects: [
            "CampusGPT Eval Suite with latency & hallucination benchmarks",
            "Rate-Limited LLM Gateway with Redis caching",
          ],
          learningPriorities: [
            "Verify Python & LLM Engineering",
            "System Design rate limiting & caching",
            "SQL indexing & retrieval schemas",
          ],
        },
        {
          role: "Full Stack Developer",
          currentReadiness: 67,
          projectedReadiness: 82,
          readinessGain: 15,
          estimatedTimeToBar: "~75 days at 12 hrs/wk",
          salaryBand: "$40–$52/hr intern · $128k–$158k new-grad",
          currentGaps: ["Unverified React/TypeScript", "SQL (58%)", "System Design (48%)"],
          recommendedProjects: [
            "Multi-tenant SaaS Analytics Dashboard in Next.js + PostgreSQL",
            "Idempotent REST API service deployed on Cloud Run",
          ],
          learningPriorities: [
            "Verify React & TypeScript",
            "Database schema & query tuning",
            "API pagination & auth patterns",
          ],
        },
      ],
      generatedAt: "2026-12-01T10:05:00.000Z",
      poweredBy: "fallback",
    },
    savedSimulations: [],
    prepPlans: {},
    customInternships: [],
    lastUpdated: "2026-12-01T10:05:00.000Z",
  },
  maya: {
    activePersonaId: "maya",
    profile: {
      id: "maya",
      name: "Maya Lin",
      university: "Pacific Tech University",
      degreeLevel: "B.S.",
      major: "Data Science & Cognitive Science",
      academicYear: "Sophomore (2nd Year)",
      graduationYear: "2028",
      bio: "Sophomore blending statistical modeling with human-centered product discovery. Conducted campus transit usability research and built retention dashboards.",
      interests: [
        "Product Strategy & UX",
        "Data Science & Analytics",
        "Generative AI & Agents",
        "EdTech & Social Impact",
      ],
      targetRoles: ["Product Manager", "Data Scientist"],
      projectsSummary:
        "1) TransitPulse: Analyzed 40k bus rider logs in Python/SQL and proposed route UI improvements. 2) StudyBuddy PRD: Wireframed an AI flashcard feature with 25 user interviews.",
      experienceSummary:
        "Product Design Club PM Fellow; Campus Usability Lab Volunteer.",
      preferredWorkStyle: "Collaborative Cross-Functional Leadership",
      careerGoals:
        "Secure an APM or Product Data Science internship where user research meets quantitative experimentation.",
      assessmentAnswers: {
        problemSolvingPreference: "user_discovery",
        energySource: "strategy_insights",
        ambiguityApproach: "peer_whiteboard",
        collaborationStyle: "coordinator",
        impactFocus: "product_ownership",
        reflectionNote:
          "I enjoy uncovering why users drop off in data and translating those insights into clear product specs.",
        tradeoffSliders: {
          buildVsResearch: 2,
          independentVsTeam: 5,
          breadthVsDepth: 4,
        },
      },
      xp: 480,
      streakDays: 4,
    },
    dna: {
      archetype: "Insight Strategist",
      headline:
        "Rare blend of quantitative rigor and user empathy; ideal trajectory for Product Management & Product Data Science.",
      summary:
        "You translate messy behavioral data into clear user narratives. Strengthening structured product metrics frameworks and verifying SQL/Python fluency will make you stand out even as a sophomore.",
      dimensions: [
        { label: "Technical Depth", score: 62, description: "Strong Python notebooks; expanding production API knowledge." },
        { label: "AI & Data Fluency", score: 79, description: "Comfortable exploring datasets and evaluating AI UX." },
        { label: "Product Thinking", score: 86, description: "Runs structured interviews and frames sharp problem statements." },
        { label: "Execution Speed", score: 74, description: "Consistent research synthesis and prototype iteration." },
        { label: "System Rigor", score: 52, description: "Growing familiarity with event pipelines and schemas." },
        { label: "Communication", score: 89, description: "Persuasive storytelling backed by user evidence." },
      ],
      strengths: [
        "User research synthesis into actionable specs",
        "Data-backed storytelling with Python & SQL",
        "High empathy & cross-functional coordination",
      ],
      growthAreas: [
        "Experimentation & A/B testing statistics",
        "API literacy for technical PM interviews",
        "Verifying SQL & Product Analytics credentials",
      ],
      interestProfile: [
        {
          area: "Product Strategy & UX",
          affinity: 94,
          signal: "Core driver across StudyBuddy PRD and user discovery answers",
        },
        {
          area: "Data Science & Analytics",
          affinity: 84,
          signal: "40k+ rider log analysis in Python & SQL",
        },
        {
          area: "Generative AI & Agents",
          affinity: 74,
          signal: "Designing trustworthy AI UX and study workflows",
        },
        {
          area: "EdTech & Social Impact",
          affinity: 79,
          signal: "Transit and student learning usability initiatives",
        },
      ],
      recommendedTracks: [
        {
          role: "Product Manager",
          fitScore: 90,
          reason:
            "Aligns with your verified Product Strategy (88%), user interviews, and cross-functional leadership style.",
          growthOutlook: "+18% intern demand",
          skillGaps: [
            {
              skill: "Product Analytics",
              status: "unverified",
              currentLevel: 74,
              targetLevel: 82,
              actionHint: "Verify experimentation, retention cohorts, and funnel metrics.",
            },
            {
              skill: "User Research",
              status: "unverified",
              currentLevel: 84,
              targetLevel: 85,
              actionHint: "Earn Verified badge to showcase structured discovery rigor.",
            },
            {
              skill: "REST APIs",
              status: "missing",
              currentLevel: 0,
              targetLevel: 65,
              actionHint: "Build technical PM fluency in API contracts and latency trade-offs.",
            },
          ],
          nextSteps: [
            "Verify Product Analytics & User Research",
            "Expand StudyBuddy PRD with AI evaluation & cost guardrails",
            "Review Launchpad Studio APM Intern prep roadmap",
          ],
        },
        {
          role: "Data Scientist",
          fitScore: 81,
          reason:
            "Builds directly on your Python/SQL analysis of 40k+ behavioral records and hypothesis testing mindset.",
          growthOutlook: "+26% intern demand",
          skillGaps: [
            {
              skill: "SQL & Data Modeling",
              status: "unverified",
              currentLevel: 70,
              targetLevel: 82,
              actionHint: "Verify window functions, indexing, and funnel SQL queries.",
            },
            {
              skill: "Python",
              status: "unverified",
              currentLevel: 68,
              targetLevel: 80,
              actionHint: "Strengthen pandas/modeling verification score.",
            },
          ],
          nextSteps: [
            "Pass SQL & Data Modeling verification",
            "Publish TransitPulse notebook with statistical significance tests",
          ],
        },
        {
          role: "AI / ML Engineer",
          fitScore: 63,
          reason:
            "Requires deeper software systems & production backend practice beyond current data/product focus.",
          growthOutlook: "+34% intern demand",
          skillGaps: [
            {
              skill: "TypeScript",
              status: "missing",
              currentLevel: 0,
              targetLevel: 72,
              actionHint: "Learn typed full-stack app integration for AI tools.",
            },
            {
              skill: "System Design",
              status: "missing",
              currentLevel: 0,
              targetLevel: 70,
              actionHint: "Study API gateways, async queues, and caching.",
            },
          ],
          nextSteps: [
            "Focus first on Product Manager or Data Scientist tracks",
            "Optionally build a small full-stack AI prototype with Python + APIs",
          ],
        },
      ],
      personalizedNextSteps: [
        "Verify Product Strategy, Product Analytics, and SQL & Data Modeling in the Assessment Center.",
        "Complete the AI Feature Spec mission with measurable guardrail KPIs.",
        "Generate a 4-week prep plan for Associate Product Manager Intern roles.",
      ],
      assessmentCompleted: true,
      poweredBy: "demo",
      scoreBasisNote:
        "Demo student baseline derived from sample onboarding inputs; complete Skill Verification assessments to earn Verified Credentials.",
      analyzedAt: "2026-12-01T10:00:00.000Z",
    },
    skills: [
      {
        id: "sk-pm",
        name: "Product Strategy",
        category: "Product",
        proficiency: 80,
        verified: false,
        assessmentAttempts: 0,
      },
      {
        id: "sk-ur",
        name: "User Research",
        category: "Product",
        proficiency: 82,
        verified: false,
        assessmentAttempts: 0,
      },
      {
        id: "sk-pa",
        name: "Product Analytics",
        category: "AI & Data",
        proficiency: 74,
        verified: false,
        assessmentAttempts: 0,
      },
      {
        id: "sk-sql",
        name: "SQL & Data Modeling",
        category: "AI & Data",
        proficiency: 70,
        verified: false,
        assessmentAttempts: 0,
      },
      {
        id: "sk-python",
        name: "Python",
        category: "Technical",
        proficiency: 68,
        verified: false,
        assessmentAttempts: 0,
      },
      {
        id: "sk-llm",
        name: "LLM & Prompt Engineering",
        category: "AI & Data",
        proficiency: 65,
        verified: false,
        assessmentAttempts: 0,
      },
    ],
    missions: [
      {
        id: "mis-m1",
        title: "Verify Product Analytics & Experimentation",
        description:
          "Pass the Product Analytics verification assessment covering retention cohorts, A/B power, and guardrail metrics.",
        targetSkill: "Product Analytics",
        level: "Intermediate",
        learningObjective:
          "Design statistically sound A/B tests and distinguish vanity metrics from cohort retention.",
        whyItMatters:
          "APM and Product Data Science interviews heavily test experimentation trade-offs.",
        completionCriteria:
          "Review funnel metrics and pass Product Analytics verification at 70%+.",
        priority: "Quick Win",
        estimatedHours: 1,
        xpReward: 150,
        status: "todo",
        source: "Internship Prep",
        steps: [
          { id: "s1", label: "Review funnel conversion vs retention metrics", done: false },
          { id: "s2", label: "Complete Skill Verification assessment", done: false },
        ],
      },
      {
        id: "mis-m2",
        title: "Write an AI Feature Spec with Eval Metrics",
        description:
          "Expand StudyBuddy into a complete 2-page PRD specifying latency budgets, hallucination guardrails, and success KPIs.",
        targetSkill: "LLM & Prompt Engineering",
        level: "Beginner",
        learningObjective:
          "Translate qualitative user pain points into measurable AI quality and latency targets.",
        whyItMatters:
          "AI-first product teams look for PMs who understand evaluation rubrics and cost constraints.",
        completionCriteria:
          "Draft the PRD sections and add concrete quality guardrails.",
        priority: "High",
        estimatedHours: 3,
        xpReward: 220,
        status: "in_progress",
        source: "Career DNA",
        steps: [
          { id: "s1", label: "Define primary user pain & target persona", done: true },
          { id: "s2", label: "Add AI quality & cost guardrail table", done: false },
        ],
      },
    ],
    assessmentHistory: [],
    credentials: [],
    lastSimulation: null,
    savedSimulations: [],
    prepPlans: {},
    customInternships: [],
    lastUpdated: "2026-12-01T10:00:00.000Z",
  },
};

export const AVAILABLE_SIMULATION_LEVERS = [
  "Verify Core Technical Stack",
  "Ship 1 Production AI Case Study",
  "Weekly System Design Drills",
  "Open-Source / Research Contribution",
  "Mock Interviews & Storytelling",
];
