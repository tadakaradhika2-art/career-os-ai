export type ModuleId =
  | "overview"
  | "dna"
  | "simulator"
  | "verify"
  | "missions"
  | "internships";

export type AssessmentDifficulty = "Beginner" | "Intermediate" | "Advanced";

export type VerificationQuestionType =
  | "mcq"
  | "scenario"
  | "debugging"
  | "output_prediction"
  | "short_answer";

export interface SkillItem {
  id: string;
  name: string;
  category: "Technical" | "AI & Data" | "Product" | "Core";
  proficiency: number; // 0-100
  verified: boolean;
  verificationScore?: number;
  verificationLevel?: AssessmentDifficulty;
  assessmentAttempts?: number;
  lastVerifiedAt?: string;
  aiFeedback?: string;
}

export interface DnaDimension {
  label: string;
  score: number; // 0-100
  description: string;
}

export interface InterestAffinity {
  area: string;
  affinity: number; // 0-100 signal from selected interests & assessment
  signal: string;
}

export interface CareerSkillGap {
  skill: string;
  status: "missing" | "unverified" | "needs_boost";
  currentLevel: number;
  targetLevel: number;
  actionHint: string;
}

export interface CareerTrackFit {
  role: string;
  fitScore: number; // 0-100 estimated alignment score
  reason: string;
  growthOutlook: string;
  skillGaps?: CareerSkillGap[];
  nextSteps?: string[];
}

export interface CareerDnaAssessmentAnswers {
  problemSolvingPreference: string;
  energySource: string;
  ambiguityApproach: string;
  collaborationStyle: string;
  impactFocus: string;
  reflectionNote: string;
  tradeoffSliders: {
    buildVsResearch: number; // 1-5
    independentVsTeam: number; // 1-5
    breadthVsDepth: number; // 1-5
  };
}

export interface CareerDna {
  archetype: string;
  headline: string;
  summary: string;
  dimensions: DnaDimension[];
  strengths: string[];
  growthAreas: string[];
  interestProfile?: InterestAffinity[];
  recommendedTracks: CareerTrackFit[];
  personalizedNextSteps?: string[];
  assessmentCompleted?: boolean;
  poweredBy?: "gemini" | "fallback" | "demo";
  scoreBasisNote?: string;
  analyzedAt: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  university: string;
  degreeLevel?: string;
  major: string;
  academicYear?: string;
  graduationYear: string;
  bio: string;
  interests: string[];
  targetRoles: string[];
  projectsSummary: string;
  experienceSummary?: string;
  preferredWorkStyle?: string;
  careerGoals?: string;
  assessmentAnswers?: CareerDnaAssessmentAnswers;
  xp: number;
  streakDays: number;
}

export interface SimulationPoint {
  month: number;
  label: string;
  baselineReadiness: number;
  acceleratedReadiness: number;
}

export interface SimulationMilestone {
  month: string;
  title: string;
  outcome: string;
}

export interface CareerPathProjection {
  role: string;
  currentReadiness: number;
  projectedReadiness: number;
  readinessGain: number;
  estimatedTimeToBar: string;
  salaryBand: string;
  currentGaps: string[];
  recommendedProjects: string[];
  learningPriorities: string[];
}

export interface CareerSimulationResult {
  id: string;
  scenarioName?: string;
  primaryRole: string;
  comparisonRole: string;
  comparedRoles?: string[];
  durationDays?: 30 | 60 | 90;
  horizonMonths: number;
  dailyHours?: number;
  weeklyDays?: number;
  weeklyHours: number;
  projectsPlanned?: number;
  skillsToVerify?: string[];
  selectedLevers: string[];
  projectedReadiness: number;
  comparisonReadiness: number;
  readinessGain: number;
  salaryBand: string;
  keyInsight: string;
  projectionDisclaimer?: string;
  trajectory: SimulationPoint[];
  milestones: SimulationMilestone[];
  criticalGapsToClose: string[];
  pathComparisons?: CareerPathProjection[];
  generatedAt: string;
  poweredBy: "gemini" | "fallback";
}


// Private question data used only by the server for evaluation.
export interface VerificationQuestion {
  id: string;
  type: VerificationQuestionType;
  prompt: string;
  codeSnippet?: string;
  options?: string[];
  correctOptionIndex?: number;
  expectedOutput?: string;
  maxPoints: number;
  rubricHint: string;
}

// Safe question data that can be sent to the browser.
export type PublicVerificationQuestion = Omit<
  VerificationQuestion,
  "correctOptionIndex" | "rubricHint"
>;

// Complete private challenge used by the server.
export interface InternalVerificationChallenge {
  skillName: string;
  difficulty: AssessmentDifficulty;
  difficultyReason?: string;
  passThreshold: number;
  rubricSummary: string;
  questions: VerificationQuestion[];
  poweredBy: "gemini" | "fallback";
}

// Public challenge sent to the frontend.
export interface VerificationChallenge {
  skillName: string;
  difficulty: AssessmentDifficulty;
  difficultyReason?: string;
  passThreshold: number;
  rubricSummary: string;
  questions: PublicVerificationQuestion[];
  assessmentToken: string;
  poweredBy: "gemini" | "fallback";
}

export interface QuestionFeedbackItem {
  questionId: string;
  type: VerificationQuestionType;
  pointsEarned: number;
  maxPoints: number;
  isStrong: boolean;
  comment: string;
  explanation: string;
}

export interface VerificationEvaluation {
  skillName: string;
  difficulty: AssessmentDifficulty;
  score: number;
  passed: boolean;
  passThreshold: number;
  strongQuestionsCount: number;
  summaryFeedback: string;
  improvementSuggestions: string[];
  questionFeedback: QuestionFeedbackItem[];
  recommendedMissionTitle: string;
  recommendedMissionDescription: string;
  recommendedMissionLevel: AssessmentDifficulty;
  poweredBy: "gemini" | "fallback";
}

export interface AssessmentHistoryItem {
  id: string;
  skillName: string;
  difficulty: AssessmentDifficulty;
  score: number;
  passed: boolean;
  previousProficiency: number;
  newProficiency: number;
  strongQuestionsCount: number;
  questionCount: number;
  summaryFeedback: string;
  poweredBy: "gemini" | "fallback";
  attemptedAt: string;
}

export interface SkillCredential {
  id: string;
  skillName: string;
  level: AssessmentDifficulty;
  score: number;
  verifiedAt: string;
  evidenceSummary: string;
  rubricSnapshot: string;
  disclaimer: string;
}

export interface MissionStep {
  id: string;
  label: string;
  done: boolean;
}

export interface AdaptiveMission {
  id: string;
  title: string;
  description: string;
  targetSkill: string;
  level?: AssessmentDifficulty;
  learningObjective?: string;
  whyItMatters?: string;
  completionCriteria?: string;
  priority: "High" | "Medium" | "Quick Win";
  estimatedHours: number;
  xpReward: number;
  status: "todo" | "in_progress" | "completed";
  source: "Career DNA" | "Skill Gap" | "Internship Prep" | "Assessment";
  steps: MissionStep[];
  completedAt?: string;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progressText: string;
}

export interface InternshipListing {
  id: string;
  company: string;
  role: string;
  location: string;
  stipend: string;
  deadline: string;
  track: string;
  requiredSkills: string[];
  preferredSkills: string[];
  requiredExperience?: string;
  eligibleYears?: string[];
  description: string;
}

export interface InternshipPrepPlan {
  internshipId: string;
  roleTitle: string;
  company: string;
  matchScore: number;
  readinessVerdict: string;
  matchedSkills: string[];
  verifiedMatchedSkills?: string[];
  selfReportedMatchedSkills?: string[];
  missingSkills: string[];
  eligibilityGaps?: string[];
  weeklyPlan: {
    week: string;
    focus: string;
    deliverable: string;
  }[];
  resumeTweaks: string[];
  interviewFocus?: string[];
  outreachPitch: string;
  poweredBy: "gemini" | "fallback";
}

export interface CareerOSState {
  activePersonaId: string;
  profile: StudentProfile;
  dna: CareerDna;
  skills: SkillItem[];
  missions: AdaptiveMission[];
  assessmentHistory: AssessmentHistoryItem[];
  credentials: SkillCredential[];
  lastSimulation: CareerSimulationResult | null;
  savedSimulations: CareerSimulationResult[];
  prepPlans: Record<string, InternshipPrepPlan>;
  customInternships: InternshipListing[];
  lastUpdated: string;
}
