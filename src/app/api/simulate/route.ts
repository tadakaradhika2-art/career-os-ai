import { NextRequest, NextResponse } from "next/server";
import { generateGeminiJson } from "@/lib/gemini";
import {
  AdaptiveMission,
  AssessmentHistoryItem,
  CareerDna,
  CareerPathProjection,
  CareerSimulationResult,
  SkillItem,
  StudentProfile,
} from "@/types/career";

interface SimulateRequestBody {
  scenarioName?: string;
  profile: StudentProfile;
  dna?: CareerDna;
  skills: SkillItem[];
  assessmentHistory?: AssessmentHistoryItem[];
  missions?: AdaptiveMission[];
  primaryRole: string;
  comparisonRole: string;
  comparedRoles?: string[];
  durationDays?: 30 | 60 | 90;
  horizonMonths?: number;
  dailyHours?: number;
  weeklyDays?: number;
  weeklyHours?: number;
  projectsPlanned?: number;
  skillsToVerify?: string[];
  selectedLevers?: string[];
}

interface GeminiSimulationOutput {
  keyInsight: string;
  milestones: { month: string; title: string; outcome: string }[];
  criticalGapsToClose: string[];
  pathComparisons: CareerPathProjection[];
}

const ROLE_REQUIREMENTS: Record<
  string,
  {
    coreSkills: string[];
    salaryBand: string;
    projects: string[];
    priorities: string[];
  }
> = {
  "AI Engineer": {
    coreSkills: ["Python", "LLM & Prompt Engineering", "REST APIs", "TypeScript", "System Design"],
    salaryBand: "$44–$56/hr intern · $140k–$170k new-grad",
    projects: [
      "Grounded RAG Copilot with automated citation & hallucination evals",
      "Rate-limited multi-provider LLM API gateway with caching",
    ],
    priorities: [
      "Verify Python & LLM Engineering credentials",
      "Master structured JSON outputs & eval harnesses",
      "Practice System Design rate limiting & latency budgets",
    ],
  },
  "ML Engineer": {
    coreSkills: ["Python", "Machine Learning", "Data Structures", "SQL & Data Modeling", "System Design"],
    salaryBand: "$45–$58/hr intern · $142k–$175k new-grad",
    projects: [
      "End-to-end tabular/NLP classifier with leakage-free sklearn Pipeline",
      "Containerized FastAPI model-serving endpoint with latency monitoring",
    ],
    priorities: [
      "Verify Python, Machine Learning & Data Structures",
      "Eliminate train/test leakage in preprocessing pipelines",
      "Practice model evaluation metrics (PR-AUC, F1, calibration)",
    ],
  },
  "Data Scientist": {
    coreSkills: ["Python", "SQL & Data Modeling", "Machine Learning", "Product Analytics"],
    salaryBand: "$38–$50/hr intern · $122k–$152k new-grad",
    projects: [
      "Cohort retention & churn prediction study with feature importance",
      "A/B experiment simulator with statistical power & guardrail analysis",
    ],
    priorities: [
      "Verify SQL window functions & Python modeling",
      "Master experimentation & causal inference basics",
      "Communicate business impact in crisp visual summaries",
    ],
  },
  "Full Stack Developer": {
    coreSkills: ["React & Next.js", "TypeScript", "REST APIs", "SQL & Data Modeling", "System Design"],
    salaryBand: "$40–$52/hr intern · $128k–$158k new-grad",
    projects: [
      "Full-stack Next.js + PostgreSQL SaaS workflow with auth & optimistic UI",
      "Containerized REST backend deployed to Google Cloud Run",
    ],
    priorities: [
      "Verify React, TypeScript & SQL credentials",
      "Master App Router server/client security boundaries",
      "Strengthen SQL indexing & API error resilience",
    ],
  },
  "Backend Developer": {
    coreSkills: ["Python", "Java", "REST APIs", "SQL & Data Modeling", "System Design", "Data Structures"],
    salaryBand: "$42–$54/hr intern · $130k–$162k new-grad",
    projects: [
      "High-throughput async API queue worker with idempotency keys",
      "Indexed relational schema & query benchmark report on 1M+ rows",
    ],
    priorities: [
      "Verify Python/Java, SQL & System Design",
      "Practice concurrency, caching, and retry backoff patterns",
      "Solve medium Data Structures problems under timed conditions",
    ],
  },
  "Frontend Developer": {
    coreSkills: ["React & Next.js", "JavaScript", "HTML/CSS", "TypeScript"],
    salaryBand: "$36–$48/hr intern · $115k–$145k new-grad",
    projects: [
      "Accessible, responsive component library with keyboard navigation",
      "Interactive SVG data visualization dashboard with zero layout shift",
    ],
    priorities: [
      "Verify React, JavaScript & HTML/CSS credentials",
      "Master event loop, AbortController & React state colocation",
      "Audit mobile responsiveness & WCAG accessibility",
    ],
  },
  "Data Analyst": {
    coreSkills: ["SQL & Data Modeling", "Product Analytics", "Python"],
    salaryBand: "$32–$42/hr intern · $95k–$120k new-grad",
    projects: [
      "Multi-funnel SaaS KPI dashboard with cohort SQL queries",
      "Executive insight deck turning raw behavioral logs into action items",
    ],
    priorities: [
      "Verify SQL & Product Analytics credentials",
      "Master CTEs, window functions & funnel conversion math",
      "Practice clear stakeholder storytelling",
    ],
  },
  "Product Manager": {
    coreSkills: ["Product Strategy", "User Research", "Product Analytics", "REST APIs"],
    salaryBand: "$38–$50/hr intern · $125k–$155k new-grad",
    projects: [
      "2-page AI Feature PRD with North Star metrics & evaluation guardrails",
      "10-student usability synthesis report with prioritized roadmap",
    ],
    priorities: [
      "Verify Product Strategy & Product Analytics",
      "Build API/data literacy for technical PM interviews",
      "Practice structured product sense & trade-off prompts",
    ],
  },
};

function computeRoleBaseline(role: string, skills: SkillItem[]): {
  currentReadiness: number;
  gaps: string[];
  config: (typeof ROLE_REQUIREMENTS)[string];
} {
  const config =
    ROLE_REQUIREMENTS[role] ?? ROLE_REQUIREMENTS["Full Stack Developer"];

  let scoreSum = 0;
  const gaps: string[] = [];

  for (const req of config.coreSkills) {
    const found = skills.find(
      (s) =>
        s.name.toLowerCase() === req.toLowerCase() ||
        s.name.toLowerCase().includes(req.toLowerCase()) ||
        req.toLowerCase().includes(s.name.toLowerCase())
    );
    if (found) {
      const effective = found.verified
        ? Math.min(98, found.proficiency + 8)
        : Math.round(found.proficiency * 0.78);
      scoreSum += effective;
      if (!found.verified) {
        gaps.push(`${found.name} (Unverified · ${found.proficiency}%)`);
      } else if (found.proficiency < 75) {
        gaps.push(`${found.name} (Boost ${found.proficiency}% → 75%+)`);
      }
    } else {
      scoreSum += 22;
      gaps.push(`${req} (Missing)`);
    }
  }

  const currentReadiness = Math.max(
    28,
    Math.min(84, Math.round(scoreSum / config.coreSkills.length))
  );

  return { currentReadiness, gaps: gaps.slice(0, 4), config };
}

function buildDayTrajectory(
  baseStart: number,
  projectedEnd: number,
  durationDays: 30 | 60 | 90
) {
  const checkpoints =
    durationDays === 30
      ? [0, 10, 20, 30]
      : durationDays === 60
      ? [0, 15, 30, 45, 60]
      : [0, 15, 30, 45, 60, 75, 90];

  return checkpoints.map((day, idx) => {
    const t = day / durationDays;
    const ease = 1 - Math.pow(1 - t, 1.55);
    const baseline = Math.min(98, Math.round(baseStart + t * (durationDays >= 90 ? 7 : 4)));
    const accelerated = Math.min(
      97,
      Math.round(baseStart + ease * (projectedEnd - baseStart))
    );
    return {
      month: idx,
      label: day === 0 ? "Day 0" : `Day ${day}`,
      baselineReadiness: baseline,
      acceleratedReadiness: accelerated,
    };
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as SimulateRequestBody;
    const {
      scenarioName,
      profile,
      dna,
      skills = [],
      assessmentHistory = [],
      missions = [],
      primaryRole,
      comparisonRole,
      comparedRoles,
      durationDays = 90,
      dailyHours = 2,
      weeklyDays = 6,
      projectsPlanned = 2,
      skillsToVerify = [],
      selectedLevers = [],
    } = body;

    const rolesList = Array.from(
      new Set(
        (comparedRoles && comparedRoles.length >= 2
          ? comparedRoles
          : [primaryRole, comparisonRole]
        ).filter(Boolean)
      )
    ).slice(0, 3);

    const effectivePrimary = rolesList[0] || primaryRole || "AI Engineer";
    const effectiveSecondary =
      rolesList[1] || comparisonRole || "Full Stack Developer";

    const computedWeeklyHours =
      typeof body.weeklyHours === "number" &&
      body.dailyHours === undefined &&
      body.weeklyDays === undefined
        ? body.weeklyHours
        : Math.max(2, Math.min(42, dailyHours * weeklyDays));

    const validDuration: 30 | 60 | 90 =
      durationDays === 30 || durationDays === 60 || durationDays === 90
        ? durationDays
        : body.horizonMonths && body.horizonMonths <= 1
        ? 30
        : body.horizonMonths && body.horizonMonths <= 2
        ? 60
        : 90;

    const totalPlannedHours = Math.round((computedWeeklyHours / 7) * validDuration);
    const completedMissionsCount = missions.filter(
      (m) => m.status === "completed"
    ).length;

    const deterministicComparisons: CareerPathProjection[] = rolesList.map(
      (role) => {
        const { currentReadiness, gaps, config } = computeRoleBaseline(
          role,
          skills
        );
        const hoursFactor = Math.min(18, Math.round((totalPlannedHours / 180) * 14));
        const projectsFactor = Math.min(10, projectsPlanned * 3);
        const verifyFactor = Math.min(10, skillsToVerify.length * 3);
        const leverFactor = Math.min(6, selectedLevers.length * 2);
        const missionMomentum = Math.min(4, completedMissionsCount);

        const gain = Math.max(
          4,
          Math.min(
            36,
            hoursFactor +
              projectsFactor +
              verifyFactor +
              leverFactor +
              missionMomentum
          )
        );
        const projected = Math.min(96, currentReadiness + gain);
        const daysTo80 =
          currentReadiness >= 80
            ? "Already near 80% bar"
            : `~${Math.max(
                20,
                Math.min(
                  120,
                  Math.round(((80 - currentReadiness) / Math.max(6, gain)) * validDuration)
                )
              )} days at ${computedWeeklyHours} hrs/wk`;

        return {
          role,
          currentReadiness,
          projectedReadiness: projected,
          readinessGain: projected - currentReadiness,
          estimatedTimeToBar: daysTo80,
          salaryBand: config.salaryBand,
          currentGaps:
            gaps.length > 0
              ? gaps
              : ["Maintain verified proof & timed interview practice"],
          recommendedProjects: config.projects,
          learningPriorities: config.priorities,
        };
      }
    );

    const primaryComp = deterministicComparisons[0];
    const secondaryComp = deterministicComparisons[1] ?? primaryComp;

    const prompt = `Run a personalized ${validDuration}-day Future Career Simulation comparing ${rolesList.join(" vs ")} for this student.
IMPORTANT: Clearly model realistic projections (not guarantees) based on actual inputs.

Student Context:
- Name: ${profile.name} (${profile.academicYear || ""} ${profile.major})
- Career DNA Archetype: ${dna?.archetype || "Builder"}
- Tracked Skills: ${skills.map((s) => `${s.name} (${s.proficiency}%, ${s.verified ? "Verified" : "Self-reported"})`).join(", ")}
- Recent Assessments: ${assessmentHistory.slice(0, 4).map((h) => `${h.skillName}: ${h.score}% (${h.passed ? "Passed" : "Retry"})`).join("; ") || "None yet"}
- Completed Missions: ${completedMissionsCount}

Simulation Inputs:
- Duration: ${validDuration} days (~${totalPlannedHours} total learning hours)
- Study Schedule: ${dailyHours} hrs/day x ${weeklyDays} days/week (${computedWeeklyHours} hrs/week)
- Projects Planned: ${projectsPlanned}
- Skills Intending to Verify: ${skillsToVerify.join(", ") || "None selected"}
- Baseline Anchors: ${deterministicComparisons.map((c) => `${c.role} starts at ${c.currentReadiness}% -> estimated ${c.projectedReadiness}%`).join("; ")}

Return strictly valid JSON:
{
  "keyInsight": "2 concise sentences comparing the paths under this exact ${validDuration}-day schedule as a modeled projection",
  "milestones": [
    { "month": "Days 1–${Math.round(validDuration / 3)}", "title": "Milestone 1", "outcome": "Specific verification or build deliverable" },
    { "month": "Days ${Math.round(validDuration / 3) + 1}–${Math.round((validDuration * 2) / 3)}", "title": "Milestone 2", "outcome": "Specific project or gap-closure deliverable" },
    { "month": "Days ${Math.round((validDuration * 2) / 3) + 1}–${validDuration}", "title": "Milestone 3", "outcome": "Internship readiness & application deliverable" }
  ],
  "criticalGapsToClose": ["3 concrete gaps for ${effectivePrimary}"],
  "pathComparisons": [
    {
      "role": "${effectivePrimary}",
      "currentReadiness": ${primaryComp.currentReadiness},
      "projectedReadiness": 40-96,
      "readinessGain": 4-35,
      "estimatedTimeToBar": "e.g. ~55 days at ${computedWeeklyHours} hrs/wk",
      "salaryBand": "realistic intern + new-grad band",
      "currentGaps": ["2-3 specific current gaps"],
      "recommendedProjects": ["2 concrete role-specific portfolio projects"],
      "learningPriorities": ["3 ordered priorities"]
    }
  ]
}`;

    const aiResult = await generateGeminiJson<GeminiSimulationOutput>(
      prompt,
      "You are CareerOS Future Simulator. Produce grounded, realistic 30/60/90-day learning trajectories anchored in verified vs self-reported skills."
    );

    const finalComparisons =
      aiResult &&
      Array.isArray(aiResult.data.pathComparisons) &&
      aiResult.data.pathComparisons.length >= rolesList.length
        ? aiResult.data.pathComparisons.slice(0, rolesList.length).map((pc, i) => {
            const det = deterministicComparisons[i] ?? primaryComp;
            const proj = Math.max(
              det.currentReadiness + 2,
              Math.min(96, Math.round(pc.projectedReadiness || det.projectedReadiness))
            );
            return {
              ...det,
              ...pc,
              role: det.role,
              currentReadiness: det.currentReadiness,
              projectedReadiness: proj,
              readinessGain: proj - det.currentReadiness,
            };
          })
        : deterministicComparisons;

    const finalPrimary = finalComparisons[0];
    const finalSecondary = finalComparisons[1] ?? finalPrimary;

    const result: CareerSimulationResult = {
      id: `sim-${Date.now()}`,
      scenarioName:
        scenarioName?.trim() ||
        `${validDuration}-Day ${effectivePrimary} (${computedWeeklyHours}h/wk)`,
      primaryRole: effectivePrimary,
      comparisonRole: effectiveSecondary,
      comparedRoles: rolesList,
      durationDays: validDuration,
      horizonMonths: validDuration === 30 ? 1 : validDuration === 60 ? 2 : 3,
      dailyHours,
      weeklyDays,
      weeklyHours: computedWeeklyHours,
      projectsPlanned,
      skillsToVerify,
      selectedLevers,
      projectedReadiness: finalPrimary.projectedReadiness,
      comparisonReadiness: finalSecondary.projectedReadiness,
      readinessGain: finalPrimary.readinessGain,
      salaryBand: finalPrimary.salaryBand,
      keyInsight:
        aiResult?.data.keyInsight ||
        `Modeled ${validDuration}-day projection (${dailyHours}h/day × ${weeklyDays} days/wk = ${totalPlannedHours} total hrs, ${projectsPlanned} project(s), ${skillsToVerify.length} planned verification(s)): ${effectivePrimary} is projected to move from ${finalPrimary.currentReadiness}% to ${finalPrimary.projectedReadiness}%, compared with ${finalSecondary.projectedReadiness}% for ${effectiveSecondary}.`,
      projectionDisclaimer:
        "Modeled Projection Only: Readiness numbers estimate learning trajectory assuming consistent study hours, verified assessments, and completed projects—not guaranteed internship offers.",
      trajectory: buildDayTrajectory(
        finalPrimary.currentReadiness,
        finalPrimary.projectedReadiness,
        validDuration
      ),
      milestones:
        aiResult?.data.milestones?.slice(0, 4) || [
          {
            month: `Days 1–${Math.round(validDuration / 3)}`,
            title: "Verify Baseline & Close Quick Gaps",
            outcome:
              skillsToVerify.length > 0
                ? `Complete Skill Verification for ${skillsToVerify.slice(0, 2).join(", ")}.`
                : `Verify core ${effectivePrimary} skills in the Assessment Center.`,
          },
          {
            month: `Days ${Math.round(validDuration / 3) + 1}–${Math.round((validDuration * 2) / 3)}`,
            title: `Ship ${Math.max(1, projectsPlanned)} Portfolio Build(s)`,
            outcome: finalPrimary.recommendedProjects[0] || `Complete a measurable ${effectivePrimary} project.`,
          },
          {
            month: `Days ${Math.round((validDuration * 2) / 3) + 1}–${validDuration}`,
            title: "Targeted Internship Execution",
            outcome: `Reach ~${finalPrimary.projectedReadiness}% projected readiness and execute 4-week Internship Prep Plans.`,
          },
        ],
      criticalGapsToClose:
        aiResult?.data.criticalGapsToClose?.slice(0, 4) ||
        finalPrimary.currentGaps,
      pathComparisons: finalComparisons,
      generatedAt: new Date().toISOString(),
      poweredBy: aiResult ? "gemini" : "fallback",
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("[/api/simulate] Error:", error);
    return NextResponse.json(
      { error: "Failed to run career simulation." },
      { status: 500 }
    );
  }
}
