import { CareerDnaAssessmentAnswers, SkillItem } from "@/types/career";

export const ACADEMIC_YEARS = [
  "Freshman (1st Year)",
  "Sophomore (2nd Year)",
  "Junior (3rd Year)",
  "Senior (4th Year)",
  "Graduate / Master's",
];

export const INTEREST_OPTIONS = [
  "Generative AI & Agents",
  "Full-Stack Web Apps",
  "Data Science & Analytics",
  "Product Strategy & UX",
  "Cloud & Distributed Systems",
  "Developer Tools",
  "FinTech & Quantitative Tech",
  "EdTech & Social Impact",
  "Cybersecurity",
  "Robotics & Edge AI",
];

export const WORK_STYLE_OPTIONS = [
  "Fast Prototyping & Product Building",
  "Deep Technical & Algorithmic Research",
  "Data-Driven Analysis & Experimentation",
  "Collaborative Cross-Functional Leadership",
  "Independent Deep-Focus Craft",
];

export const COMMON_SKILL_SUGGESTIONS: {
  name: string;
  category: SkillItem["category"];
}[] = [
  { name: "Python", category: "Technical" },
  { name: "TypeScript", category: "Technical" },
  { name: "React & Next.js", category: "Technical" },
  { name: "LLM & Prompt Engineering", category: "AI & Data" },
  { name: "SQL & Data Modeling", category: "AI & Data" },
  { name: "REST APIs", category: "Technical" },
  { name: "System Design", category: "Technical" },
  { name: "Product Strategy", category: "Product" },
  { name: "User Research", category: "Product" },
  { name: "Product Analytics", category: "AI & Data" },
  { name: "Docker & Cloud Run", category: "Technical" },
  { name: "Communication", category: "Core" },
];

export interface AssessmentQuestionDef {
  key: keyof Omit<
    CareerDnaAssessmentAnswers,
    "reflectionNote" | "tradeoffSliders"
  >;
  category: "Interests" | "Problem Solving" | "Strengths" | "Collaboration";
  prompt: string;
  options: {
    value: string;
    label: string;
    detail: string;
  }[];
}

export const DNA_ASSESSMENT_QUESTIONS: AssessmentQuestionDef[] = [
  {
    key: "problemSolvingPreference",
    category: "Problem Solving",
    prompt:
      "Your hackathon team is handed an ambiguous problem with 24 hours on the clock. Where do you naturally gravitate first?",
    options: [
      {
        value: "rapid_prototyping",
        label: "Ship a working end-to-end prototype fast",
        detail: "Wire up UI, APIs, and live flow so everyone can see it work.",
      },
      {
        value: "data_patterns",
        label: "Explore the data & design evaluation metrics",
        detail: "Find signal, edge cases, and measurable success criteria first.",
      },
      {
        value: "system_architecture",
        label: "Design clean architecture & failure boundaries",
        detail: "Ensure the backend, latency, and state model hold up cleanly.",
      },
      {
        value: "user_discovery",
        label: "Define the user pain point & core workflow",
        detail: "Interview users, prioritize features, and shape the story.",
      },
    ],
  },
  {
    key: "energySource",
    category: "Interests",
    prompt: "Which type of coursework or project leaves you most energized?",
    options: [
      {
        value: "ai_systems",
        label: "Building intelligent AI agents & model pipelines",
        detail: "Prompts, RAG, structured outputs, and applied ML accuracy.",
      },
      {
        value: "product_craft",
        label: "Crafting intuitive interfaces & user-facing products",
        detail: "Responsive UX, interaction polish, and immediate user impact.",
      },
      {
        value: "scale_infra",
        label: "Optimizing APIs, databases & cloud infrastructure",
        detail: "Concurrency, query speed, containers, and reliability.",
      },
      {
        value: "strategy_insights",
        label: "Turning behavioral insights into product strategy",
        detail: "Funnel experiments, user research synthesis, and roadmaps.",
      },
    ],
  },
  {
    key: "ambiguityApproach",
    category: "Problem Solving",
    prompt:
      "When you hit a tough bug or unfamiliar technology with sparse documentation, how do you unblock yourself?",
    options: [
      {
        value: "minimal_repro",
        label: "Isolate variables with a minimal reproducible test",
        detail: "Systematic root-cause narrowing until the assumption breaks.",
      },
      {
        value: "first_principles",
        label: "Read source/specs to understand internals first",
        detail: "Build a deep mental model before changing code.",
      },
      {
        value: "peer_whiteboard",
        label: "Talk through trade-offs with a teammate or mentor",
        detail: "Externalize reasoning to spot blind spots quickly.",
      },
      {
        value: "iterative_experiments",
        label: "Run quick side-by-side experiments & compare outputs",
        detail: "Test 2–3 hypotheses empirically and keep what works.",
      },
    ],
  },
  {
    key: "collaborationStyle",
    category: "Collaboration",
    prompt:
      "In a 4-person engineering/product group project, teammates usually rely on you to:",
    options: [
      {
        value: "integrator",
        label: "Connect frontend, backend & AI pieces together",
        detail: "Bridge technical boundaries and keep momentum moving.",
      },
      {
        value: "coordinator",
        label: "Clarify scope, align milestones & present the pitch",
        detail: "Keep the team focused on user value and clear storytelling.",
      },
      {
        value: "deep_specialist",
        label: "Own the hardest technical or analytical component",
        detail: "Go deep on algorithms, data quality, or core infrastructure.",
      },
      {
        value: "quality_guardian",
        label: "Spot edge cases, structure tests & polish UX",
        detail: "Elevate reliability and final execution quality.",
      },
    ],
  },
  {
    key: "impactFocus",
    category: "Strengths",
    prompt:
      "Looking ahead to your target internship, what kind of impact do you want to be known for?",
    options: [
      {
        value: "applied_ai_impact",
        label: "Shipping reliable AI features used by real people",
        detail: "Bridging model capability with production software.",
      },
      {
        value: "fullstack_velocity",
        label: "Owning full-stack product features from DB to UI",
        detail: "High ownership and crisp engineering execution.",
      },
      {
        value: "analytical_rigor",
        label: "Driving decisions with rigorous models & data",
        detail: "Experimentation, metrics, and predictive insight.",
      },
      {
        value: "product_ownership",
        label: "Shaping product direction with engineering & users",
        detail: "Clear prioritization, user empathy, and measurable outcomes.",
      },
    ],
  },
];

export const DEFAULT_ASSESSMENT_ANSWERS: CareerDnaAssessmentAnswers = {
  problemSolvingPreference: "rapid_prototyping",
  energySource: "ai_systems",
  ambiguityApproach: "minimal_repro",
  collaborationStyle: "integrator",
  impactFocus: "applied_ai_impact",
  reflectionNote: "",
  tradeoffSliders: {
    buildVsResearch: 4,
    independentVsTeam: 3,
    breadthVsDepth: 3,
  },
};
