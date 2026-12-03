import { DEFAULT_ASSESSMENT_ANSWERS } from "@/data/career-dna-questions";
import { DEMO_PERSONAS } from "@/data/demo-data";
import {
  AchievementBadge,
  AssessmentDifficulty,
  AssessmentHistoryItem,
  CareerDna,
  CareerOSState,
  CareerSkillGap,
  InternshipListing,
  SkillItem,
  StudentProfile,
} from "@/types/career";

const STORAGE_KEY = "career-os-state-v1";

export function loadCareerOSState(): CareerOSState {
  if (typeof window === "undefined") {
    return structuredClone(DEMO_PERSONAS.aarav);
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = structuredClone(DEMO_PERSONAS.aarav);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as CareerOSState;
    if (!parsed?.profile || !parsed?.dna || !Array.isArray(parsed?.skills)) {
      return structuredClone(DEMO_PERSONAS.aarav);
    }
    const basePersona =
      DEMO_PERSONAS[parsed.activePersonaId] ?? DEMO_PERSONAS.aarav;

    return {
      ...basePersona,
      ...parsed,
      profile: {
        ...basePersona.profile,
        ...parsed.profile,
        assessmentAnswers:
          parsed.profile.assessmentAnswers ??
          basePersona.profile.assessmentAnswers ??
          DEFAULT_ASSESSMENT_ANSWERS,
      },
      dna: {
        ...basePersona.dna,
        ...parsed.dna,
        interestProfile:
          parsed.dna.interestProfile ?? basePersona.dna.interestProfile,
        personalizedNextSteps:
          parsed.dna.personalizedNextSteps ??
          basePersona.dna.personalizedNextSteps,
      },
      assessmentHistory: Array.isArray(parsed.assessmentHistory)
        ? parsed.assessmentHistory
        : [],
      credentials: Array.isArray(parsed.credentials) ? parsed.credentials : [],
      savedSimulations: Array.isArray(parsed.savedSimulations)
        ? parsed.savedSimulations
        : [],
    };
  } catch {
    return structuredClone(DEMO_PERSONAS.aarav);
  }
}

export function saveCareerOSState(state: CareerOSState): void {
  if (typeof window === "undefined") return;
  try {
    const updated: CareerOSState = {
      ...state,
      lastUpdated: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors in restricted browser modes
  }
}

export function getFreshPersonaState(personaId: string): CareerOSState {
  const persona = DEMO_PERSONAS[personaId] ?? DEMO_PERSONAS.aarav;
  const fresh = structuredClone(persona);
  saveCareerOSState(fresh);
  return fresh;
}

export function calculateOverallReadiness(state: CareerOSState): number {
  const skills = state.skills;
  if (skills.length === 0) return 35;

  const avgProficiency =
    skills.reduce((sum, s) => sum + s.proficiency, 0) / skills.length;
  const verifiedRatio =
    skills.filter((s) => s.verified).length / skills.length;

  const completedMissions = state.missions.filter(
    (m) => m.status === "completed"
  ).length;
  const missionBonus = Math.min(12, completedMissions * 4);

  const rawScore = Math.round(
    avgProficiency * 0.68 + verifiedRatio * 24 + missionBonus
  );
  return Math.max(20, Math.min(99, rawScore));
}

export function computeInternshipMatch(
  internship: InternshipListing,
  skills: SkillItem[],
  profile?: StudentProfile
): {
  matchScore: number;
  verifiedMatchedSkills: string[];
  selfReportedMatchedSkills: string[];
  matchedSkills: string[];
  missingSkills: string[];
  unverifiedMatched: string[];
  requiredExperience: string;
  eligibilityGaps: string[];
  matchExplanation: string;
} {
  const normalizedMap = new Map<string, SkillItem>();
  for (const s of skills) {
    normalizedMap.set(s.name.toLowerCase(), s);
  }

  const findSkill = (target: string): SkillItem | undefined => {
    const lower = target.toLowerCase();
    if (normalizedMap.has(lower)) return normalizedMap.get(lower);
    for (const [k, val] of normalizedMap.entries()) {
      if (k.includes(lower) || lower.includes(k)) return val;
    }
    return undefined;
  };

  const verifiedMatchedSkills: string[] = [];
  const selfReportedMatchedSkills: string[] = [];
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];
  const unverifiedMatched: string[] = [];

  // Prioritize verified skills (1.0 weight) over self-reported skills (0.62 weight)
  let requiredPoints = 0;
  for (const req of internship.requiredSkills) {
    const found = findSkill(req);
    if (found && found.proficiency >= 58) {
      matchedSkills.push(req);
      if (found.verified) {
        verifiedMatchedSkills.push(req);
        requiredPoints += 1.0;
      } else {
        selfReportedMatchedSkills.push(req);
        unverifiedMatched.push(req);
        requiredPoints += 0.62;
      }
    } else if (found) {
      missingSkills.push(`${req} (Needs boost: ${found.proficiency}%)`);
      requiredPoints += 0.3;
    } else {
      missingSkills.push(req);
    }
  }

  let preferredPoints = 0;
  for (const pref of internship.preferredSkills) {
    const found = findSkill(pref);
    if (found && found.proficiency >= 55) {
      matchedSkills.push(pref);
      if (found.verified) {
        verifiedMatchedSkills.push(pref);
        preferredPoints += 1.0;
      } else {
        selfReportedMatchedSkills.push(pref);
        unverifiedMatched.push(pref);
        preferredPoints += 0.6;
      }
    } else {
      missingSkills.push(pref);
    }
  }

  const reqWeight =
    internship.requiredSkills.length > 0
      ? requiredPoints / internship.requiredSkills.length
      : 1;
  const prefWeight =
    internship.preferredSkills.length > 0
      ? preferredPoints / internship.preferredSkills.length
      : 1;

  const requiredExperience =
    internship.requiredExperience ||
    "1+ relevant technical or analytical project demonstrating core stack";

  const eligibilityGaps: string[] = [];
  if (profile) {
    const yearText = `${profile.academicYear || ""} ${profile.major || ""}`.toLowerCase();
    if (
      internship.eligibleYears &&
      internship.eligibleYears.length > 0 &&
      !internship.eligibleYears.some((yr) =>
        yearText.includes(yr.toLowerCase())
      )
    ) {
      eligibilityGaps.push(
        `Preferred standing: ${internship.eligibleYears.join(", ")} (yours: ${profile.academicYear || "Not specified"})`
      );
    }

    const expText = `${profile.projectsSummary || ""} ${profile.experienceSummary || ""}`.trim();
    if (expText.length < 30) {
      eligibilityGaps.push(
        `Limited documented project/experience evidence for: ${requiredExperience}`
      );
    }
  }

  const missingReqCount = internship.requiredSkills.filter(
    (req) => !matchedSkills.includes(req)
  ).length;
  if (missingReqCount > 0) {
    eligibilityGaps.push(
      `Missing or below-threshold in ${missingReqCount} required skill(s)`
    );
  }
  if (verifiedMatchedSkills.length === 0 && matchedSkills.length > 0) {
    eligibilityGaps.push(
      "No required/preferred skills verified via assessment yet (self-reported only)"
    );
  }

  const rawScore = Math.round((reqWeight * 0.78 + prefWeight * 0.22) * 100);
  const standingPenalty =
    eligibilityGaps.some((g) => g.startsWith("Preferred standing")) ? 6 : 0;
  const matchScore = Math.max(15, Math.min(98, rawScore - standingPenalty));

  let matchExplanation = "";
  if (verifiedMatchedSkills.length > 0 && missingReqCount === 0) {
    matchExplanation = `Strong alignment (${matchScore}%): backed by ${verifiedMatchedSkills.length} verified skill(s) (${verifiedMatchedSkills.slice(0, 3).join(", ")})${
      selfReportedMatchedSkills.length > 0
        ? ` plus ${selfReportedMatchedSkills.length} self-reported match(es).`
        : "."
    }`;
  } else if (matchedSkills.length > 0) {
    matchExplanation = `Partial match (${matchScore}%): ${verifiedMatchedSkills.length} verified and ${selfReportedMatchedSkills.length} self-reported skill(s) match, while ${missingSkills.length} skill gap(s) or unverified skills currently cap your score.`;
  } else {
    matchExplanation = `Low initial match (${matchScore}%): none of the core required skills (${internship.requiredSkills.slice(0, 3).join(", ")}) are currently tracked in your profile.`;
  }

  return {
    matchScore,
    verifiedMatchedSkills: Array.from(new Set(verifiedMatchedSkills)),
    selfReportedMatchedSkills: Array.from(new Set(selfReportedMatchedSkills)),
    matchedSkills: Array.from(new Set(matchedSkills)),
    missingSkills: Array.from(new Set(missingSkills)),
    unverifiedMatched: Array.from(new Set(unverifiedMatched)),
    requiredExperience,
    eligibilityGaps,
    matchExplanation,
  };
}

export function recommendDifficultyForSkill(
  skill: SkillItem,
  history: AssessmentHistoryItem[]
): { level: AssessmentDifficulty; reason: string } {
  const attempts = history
    .filter((h) => h.skillName.toLowerCase() === skill.name.toLowerCase())
    .sort(
      (a, b) =>
        new Date(b.attemptedAt).getTime() - new Date(a.attemptedAt).getTime()
    );

  const last = attempts[0];
  if (last) {
    if (last.passed && last.score >= 82) {
      if (last.difficulty === "Beginner") {
        return {
          level: "Intermediate",
          reason: `Auto-adjusted up from Beginner after scoring ${last.score}% on your last attempt.`,
        };
      }
      return {
        level: "Advanced",
        reason: `Auto-adjusted to Advanced after your ${last.score}% pass on ${last.difficulty}.`,
      };
    }
    if (last.passed) {
      return {
        level: last.difficulty === "Beginner" ? "Intermediate" : last.difficulty,
        reason: `Recommended based on your ${last.score}% pass at ${last.difficulty} level.`,
      };
    }
    return {
      level: "Beginner",
      reason: `Calibrated to Beginner to rebuild fundamentals after scoring ${last.score}% previously.`,
    };
  }

  if (skill.proficiency >= 82) {
    return {
      level: "Intermediate",
      reason: `Matched to Intermediate based on your ${skill.proficiency}% familiarity.`,
    };
  }
  return {
    level: "Beginner",
    reason: `Starting at Beginner level to establish verified baseline proof.`,
  };
}

export function syncDnaWithVerifiedSkills(
  dna: CareerDna,
  skills: SkillItem[]
): CareerDna {
  const findMatchingSkill = (targetName: string) => {
    const lower = targetName.toLowerCase();
    return skills.find(
      (s) =>
        s.name.toLowerCase() === lower ||
        s.name.toLowerCase().includes(lower) ||
        lower.includes(s.name.toLowerCase())
    );
  };

  const updatedTracks = dna.recommendedTracks.map((track) => {
    const updatedGaps: CareerSkillGap[] = [];
    let resolvedGaps = 0;

    for (const gap of track.skillGaps ?? []) {
      const matched = findMatchingSkill(gap.skill);
      if (!matched) {
        updatedGaps.push(gap);
        continue;
      }

      if (matched.verified && matched.proficiency >= gap.targetLevel) {
        resolvedGaps += 1;
      } else if (!matched.verified && matched.proficiency >= gap.targetLevel - 6) {
        updatedGaps.push({
          ...gap,
          status: "unverified",
          currentLevel: matched.proficiency,
          actionHint: `Pass Skill Verification for ${matched.name} to resolve this gap.`,
        });
      } else {
        updatedGaps.push({
          ...gap,
          status: "needs_boost",
          currentLevel: matched.proficiency,
        });
      }
    }

    return {
      ...track,
      fitScore: Math.min(97, track.fitScore + (resolvedGaps > 0 ? 2 : 0)),
      skillGaps: updatedGaps,
    };
  });

  const avgCategory = (cat: SkillItem["category"], fallback: number) => {
    const group = skills.filter((s) => s.category === cat);
    if (group.length === 0) return fallback;
    const verifiedBonus = group.filter((s) => s.verified).length * 2;
    const avg = group.reduce((sum, s) => sum + s.proficiency, 0) / group.length;
    return Math.min(98, Math.round(avg + verifiedBonus));
  };

  const updatedDimensions = dna.dimensions.map((d) => {
    if (d.label === "Technical Depth") {
      return {
        ...d,
        score: Math.max(d.score, avgCategory("Technical", d.score)),
      };
    }
    if (d.label === "AI & Data Fluency") {
      return {
        ...d,
        score: Math.max(d.score, avgCategory("AI & Data", d.score)),
      };
    }
    if (d.label === "System Rigor") {
      const sysSkill = findMatchingSkill("System Design");
      const sqlSkill = findMatchingSkill("SQL");
      const combo =
        sysSkill && sqlSkill
          ? Math.round((sysSkill.proficiency + sqlSkill.proficiency) / 2)
          : d.score;
      return { ...d, score: Math.max(d.score, combo) };
    }
    return d;
  });

  return {
    ...dna,
    dimensions: updatedDimensions,
    recommendedTracks: updatedTracks,
  };
}

export function getLevelInfo(xp: number): {
  level: number;
  title: string;
  xpInLevel: number;
  xpPerLevel: number;
  progressPct: number;
} {
  const xpPerLevel = 250;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const xpInLevel = xp % xpPerLevel;
  const titles = [
    "Explorer",
    "Builder",
    "Practitioner",
    "Specialist",
    "Architect",
    "Career-Ready",
  ];
  const title = titles[Math.min(titles.length - 1, level - 1)];
  return {
    level,
    title,
    xpInLevel,
    xpPerLevel,
    progressPct: Math.round((xpInLevel / xpPerLevel) * 100),
  };
}

export function computeEarnedBadges(state: CareerOSState): AchievementBadge[] {
  const verifiedCount = state.credentials.length;
  const completedMissions = state.missions.filter(
    (m) => m.status === "completed"
  ).length;
  const highScorePass = state.assessmentHistory.some(
    (h) => h.passed && h.score >= 85
  );
  const hasSim = Boolean(state.lastSimulation);
  const hasPrep = Object.keys(state.prepPlans).length > 0;

  return [
    {
      id: "badge-first-verify",
      title: "First Verified Credential",
      description: "Pass any Skill Verification assessment (70%+).",
      unlocked: verifiedCount >= 1,
      progressText: `${Math.min(1, verifiedCount)}/1 verified`,
    },
    {
      id: "badge-polyglot",
      title: "Multi-Skill Passport",
      description: "Earn 3+ verified credentials in your Skill Passport.",
      unlocked: verifiedCount >= 3,
      progressText: `${Math.min(3, verifiedCount)}/3 verified`,
    },
    {
      id: "badge-ace",
      title: "Rubric Distinction",
      description: "Score 85%+ on an interactive skill assessment.",
      unlocked: highScorePass,
      progressText: highScorePass ? "85%+ achieved" : "Score 85%+ once",
    },
    {
      id: "badge-mission",
      title: "Mission Finisher",
      description: "Complete 2 Adaptive Missions to close skill gaps.",
      unlocked: completedMissions >= 2,
      progressText: `${Math.min(2, completedMissions)}/2 missions`,
    },
    {
      id: "badge-strategist",
      title: "Career Strategist",
      description: "Run Future Simulator & build an Internship Prep Plan.",
      unlocked: hasSim && hasPrep,
      progressText: `${(hasSim ? 1 : 0) + (hasPrep ? 1 : 0)}/2 tools used`,
    },
  ];
}
