import { NextRequest, NextResponse } from "next/server";
import { generateGeminiJson } from "@/lib/gemini";
import {
  CareerDna,
  CareerSkillGap,
  CareerTrackFit,
  InterestAffinity,
  SkillItem,
  StudentProfile,
} from "@/types/career";

interface DnaApiPayload {
  profile: StudentProfile;
  existingSkills: SkillItem[];
}

interface GeminiDnaOutput {
  archetype: string;
  headline: string;
  summary: string;
  dimensions: { label: string; score: number; description: string }[];
  strengths: string[];
  growthAreas: string[];
  interestProfile: InterestAffinity[];
  recommendedTracks: CareerTrackFit[];
  personalizedNextSteps: string[];
  suggestedSkills: {
    name: string;
    category: "Technical" | "AI & Data" | "Product" | "Core";
    proficiency: number;
  }[];
}

const TRACK_BLUEPRINTS: Record<
  string,
  { requiredSkills: { name: string; target: number; hint: string }[]; outlook: string }
> = {
  "AI / ML Engineer": {
    outlook: "+34% intern demand",
    requiredSkills: [
      { name: "Python", target: 82, hint: "Build & verify async Python + data pipeline fluency." },
      { name: "LLM & Prompt Engineering", target: 80, hint: "Document structured evals, RAG accuracy & guardrails." },
      { name: "System Design", target: 72, hint: "Practice rate-limiting, caching & model latency budgets." },
      { name: "SQL & Data Modeling", target: 72, hint: "Strengthen retrieval dataset & analytics SQL schemas." },
    ],
  },
  "Full-Stack Engineer": {
    outlook: "+22% intern demand",
    requiredSkills: [
      { name: "TypeScript", target: 80, hint: "Prove strict typing and API contract safety." },
      { name: "React & Next.js", target: 82, hint: "Verify App Router server/client patterns & state UX." },
      { name: "REST APIs", target: 78, hint: "Build validated endpoints with clear error handling." },
      { name: "System Design", target: 72, hint: "Study caching, pagination, and stateless Cloud Run scaling." },
    ],
  },
  "Data Scientist": {
    outlook: "+26% intern demand",
    requiredSkills: [
      { name: "Python", target: 82, hint: "Verify pandas, modeling, and reproducible experiment scripts." },
      { name: "SQL & Data Modeling", target: 82, hint: "Master window functions, CTEs, and funnel queries." },
      { name: "Product Analytics", target: 78, hint: "Practice A/B test power, cohorts, and guardrail KPIs." },
    ],
  },
  "Product Manager": {
    outlook: "+18% intern demand",
    requiredSkills: [
      { name: "Product Strategy", target: 82, hint: "Verify North Star metrics and roadmap prioritization." },
      { name: "User Research", target: 80, hint: "Run structured discovery interviews and synthesize PRDs." },
      { name: "Product Analytics", target: 76, hint: "Connect feature hypotheses to retention & conversion metrics." },
      { name: "REST APIs", target: 65, hint: "Build technical PM fluency around API & data trade-offs." },
    ],
  },
  "Cloud & Platform Engineer": {
    outlook: "+25% intern demand",
    requiredSkills: [
      { name: "Docker & Cloud Run", target: 78, hint: "Containerize stateless services with multi-stage builds." },
      { name: "System Design", target: 78, hint: "Design resilient queues, retries, and observability." },
      { name: "Python", target: 76, hint: "Automate deployment scripts and health probes." },
      { name: "SQL & Data Modeling", target: 72, hint: "Understand indexing, connection pooling & migrations." },
    ],
  },
};

function computeSkillGapsForRole(
  role: string,
  skills: SkillItem[]
): CareerSkillGap[] {
  const blueprint =
    TRACK_BLUEPRINTS[role] ?? TRACK_BLUEPRINTS["Full-Stack Engineer"];
  const skillMap = new Map(skills.map((s) => [s.name.toLowerCase(), s]));

  const gaps: CareerSkillGap[] = [];
  for (const req of blueprint.requiredSkills) {
    const existing =
      skillMap.get(req.name.toLowerCase()) ??
      skills.find(
        (s) =>
          s.name.toLowerCase().includes(req.name.toLowerCase()) ||
          req.name.toLowerCase().includes(s.name.toLowerCase())
      );

    if (!existing) {
      gaps.push({
        skill: req.name,
        status: "missing",
        currentLevel: 0,
        targetLevel: req.target,
        actionHint: req.hint,
      });
    } else if (!existing.verified && existing.proficiency >= req.target - 8) {
      gaps.push({
        skill: existing.name,
        status: "unverified",
        currentLevel: existing.proficiency,
        targetLevel: req.target,
        actionHint: `Self-reported at ${existing.proficiency}% — pass Skill Verification to prove readiness.`,
      });
    } else if (existing.proficiency < req.target) {
      gaps.push({
        skill: existing.name,
        status: "needs_boost",
        currentLevel: existing.proficiency,
        targetLevel: req.target,
        actionHint: req.hint,
      });
    }
  }

  return gaps.slice(0, 4);
}

function buildFallbackDna(
  profile: StudentProfile,
  existingSkills: SkillItem[]
): { dna: CareerDna; mergedSkills: SkillItem[] } {
  const answers = profile.assessmentAnswers;
  const text = `${profile.major} ${profile.bio} ${profile.projectsSummary} ${profile.experienceSummary ?? ""} ${profile.careerGoals ?? ""} ${profile.interests.join(" ")} ${profile.targetRoles.join(" ")}`.toLowerCase();

  const buildBias = answers?.tradeoffSliders?.buildVsResearch ?? 3;
  const teamBias = answers?.tradeoffSliders?.independentVsTeam ?? 3;

  const isAI =
    answers?.energySource === "ai_systems" ||
    answers?.impactFocus === "applied_ai_impact" ||
    /ai|ml|llm|rag|machine learning|agent/.test(text);
  const isWeb =
    answers?.problemSolvingPreference === "rapid_prototyping" ||
    answers?.impactFocus === "fullstack_velocity" ||
    /react|next|typescript|web|full-stack|fullstack/.test(text);
  const isData =
    answers?.problemSolvingPreference === "data_patterns" ||
    answers?.impactFocus === "analytical_rigor" ||
    /data|analytics|sql|statistics|model/.test(text);
  const isProduct =
    answers?.problemSolvingPreference === "user_discovery" ||
    answers?.impactFocus === "product_ownership" ||
    /product|pm|user|research|prd|ux/.test(text);
  const isSystems =
    answers?.problemSolvingPreference === "system_architecture" ||
    answers?.energySource === "scale_infra" ||
    /cloud|docker|system|backend|distributed/.test(text);

  const archetype = isAI && isWeb
    ? "Builder-Architect"
    : isProduct && isData
    ? "Insight Strategist"
    : isSystems
    ? "Systems Crafter"
    : isAI
    ? "Applied AI Explorer"
    : "Product Engineer";

  const skillAvg = (matcher: RegExp, base: number) => {
    const matched = existingSkills.filter((s) => matcher.test(s.name.toLowerCase()));
    if (matched.length === 0) return base;
    return Math.round(
      matched.reduce((sum, s) => sum + s.proficiency, 0) / matched.length
    );
  };

  const dimensions = [
    {
      label: "Technical Depth",
      score: Math.min(94, Math.max(45, skillAvg(/python|typescript|react|rest|docker/, isWeb || isSystems ? 74 : 60))),
      description: "Reflects your self-reported & verified engineering skills.",
    },
    {
      label: "AI & Data Fluency",
      score: Math.min(94, Math.max(45, skillAvg(/llm|sql|analytics|python/, isAI || isData ? 78 : 56))),
      description: "Driven by AI/data interests, projects, and analytical preferences.",
    },
    {
      label: "Product Thinking",
      score: Math.min(94, Math.max(48, (isProduct ? 84 : 68) + (teamBias >= 4 ? 4 : 0))),
      description: "Measures user-first framing and problem prioritization.",
    },
    {
      label: "Execution Speed",
      score: Math.min(95, Math.max(52, (buildBias >= 4 ? 85 : 70) + (profile.projectsSummary.length > 40 ? 5 : 0))),
      description: "Signals prototyping velocity and hands-on shipping bias.",
    },
    {
      label: "System Rigor",
      score: Math.min(92, Math.max(42, skillAvg(/system|sql|docker|rest/, isSystems ? 74 : 52))),
      description: "Captures architecture, database modeling, and reliability depth.",
    },
    {
      label: "Communication",
      score: Math.min(94, Math.max(55, (teamBias >= 4 ? 82 : 68) + (isProduct ? 6 : 0))),
      description: "Derived from collaboration preference and storytelling clarity.",
    },
  ];

  const candidateRoles = [
    {
      role: "AI / ML Engineer",
      score:
        58 +
        (isAI ? 20 : 0) +
        (answers?.energySource === "ai_systems" ? 8 : 0) +
        (existingSkills.some((s) => /python|llm/i.test(s.name)) ? 6 : 0),
      reason:
        "Matches your enthusiasm for intelligent systems, Python/LLM tooling, and turning AI concepts into working software.",
    },
    {
      role: "Full-Stack Engineer",
      score:
        58 +
        (isWeb ? 18 : 0) +
        (buildBias >= 4 ? 7 : 0) +
        (existingSkills.some((s) => /react|typescript/i.test(s.name)) ? 7 : 0),
      reason:
        "Aligns with your end-to-end prototyping drive, modern web stack, and cross-layer integration style.",
    },
    {
      role: "Data Scientist",
      score:
        55 +
        (isData ? 20 : 0) +
        (answers?.problemSolvingPreference === "data_patterns" ? 8 : 0) +
        (existingSkills.some((s) => /sql|analytics|python/i.test(s.name)) ? 7 : 0),
      reason:
        "Fits your analytical rigor, pattern discovery mindset, and interest in data-backed decisions.",
    },
    {
      role: "Product Manager",
      score:
        54 +
        (isProduct ? 22 : 0) +
        (teamBias >= 4 ? 7 : 0) +
        (existingSkills.some((s) => /product|user/i.test(s.name)) ? 7 : 0),
      reason:
        "Plays to your user discovery focus, cross-functional alignment, and ability to frame clear outcomes.",
    },
    {
      role: "Cloud & Platform Engineer",
      score:
        52 +
        (isSystems ? 22 : 0) +
        (existingSkills.some((s) => /docker|system|rest/i.test(s.name)) ? 8 : 0),
      reason:
        "Suits your interest in backend reliability, scalable APIs, and infrastructure craft.",
    },
  ]
    .map((item) => ({
      ...item,
      score: Math.min(95, Math.max(52, item.score)),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const recommendedTracks: CareerTrackFit[] = candidateRoles.map((item) => {
    const gaps = computeSkillGapsForRole(item.role, existingSkills);
    return {
      role: item.role,
      fitScore: item.score,
      reason: item.reason,
      growthOutlook: TRACK_BLUEPRINTS[item.role]?.outlook ?? "+20% intern demand",
      skillGaps: gaps,
      nextSteps: [
        gaps[0]
          ? `Close ${gaps[0].skill}: ${gaps[0].actionHint}`
          : `Verify your strongest ${item.role} skill in Skill Verification`,
        `Run Future Simulator comparing ${item.role} against your #2 recommendation`,
        `Check Internship Readiness matches for ${item.role} roles`,
      ],
    };
  });

  const interestProfile: InterestAffinity[] = (
    profile.interests.length > 0
      ? profile.interests
      : ["Generative AI & Agents", "Full-Stack Web Apps", "Product Strategy & UX"]
  )
    .slice(0, 5)
    .map((area, idx) => ({
      area,
      affinity: Math.max(62, 92 - idx * 7),
      signal:
        idx === 0
          ? "Primary interest signal aligned with your Career DNA assessment"
          : "Selected in your onboarding interest profile",
    }));

  const strengths: string[] = [
    answers?.problemSolvingPreference === "user_discovery"
      ? "User-centric problem framing & discovery discipline"
      : answers?.problemSolvingPreference === "data_patterns"
      ? "Analytical hypothesis framing & metric-driven thinking"
      : answers?.problemSolvingPreference === "system_architecture"
      ? "Structured systems thinking & failure-boundary awareness"
      : "Rapid end-to-end prototyping & shipping momentum",
    profile.preferredWorkStyle
      ? `Clear alignment with ${profile.preferredWorkStyle}`
      : "Adaptable cross-functional problem solving",
    existingSkills.some((s) => s.verified)
      ? `Verified proof in ${existingSkills
          .filter((s) => s.verified)
          .map((s) => s.name)
          .join(", ")}`
      : "Broad self-reported foundation ready for AI skill verification",
  ];

  const unverifiedCount = existingSkills.filter((s) => !s.verified).length;
  const growthAreas: string[] = [
    unverifiedCount > 0
      ? `Verify your ${unverifiedCount} self-reported skill(s) via interactive assessments`
      : "Expand skill breadth for your top target role",
    recommendedTracks[0]?.skillGaps?.[0]
      ? `Address ${recommendedTracks[0].skillGaps[0].skill} gap for ${recommendedTracks[0].role}`
      : "Deepen system design & production trade-off fluency",
    "Quantify project outcomes (users, latency, accuracy) for internship screens",
  ];

  const personalizedNextSteps = [
    recommendedTracks[0]?.skillGaps?.[0]
      ? `Priority 1 (${recommendedTracks[0].role}): ${recommendedTracks[0].skillGaps[0].actionHint}`
      : `Verify your top core skill for ${recommendedTracks[0]?.role ?? "your target track"}`,
    `Simulate a 6-month trajectory for ${recommendedTracks[0]?.role ?? "AI / ML Engineer"} vs ${recommendedTracks[1]?.role ?? "Full-Stack Engineer"} in Future Simulator.`,
    `Generate a 4-week Internship Preparation Plan tailored to ${profile.careerGoals ? "your stated career goal" : "your top matched internship"}.`,
  ];

  const dna: CareerDna = {
    archetype,
    headline: `${profile.name} aligns strongly with ${archetype} roles—led by ${recommendedTracks[0]?.role} (${recommendedTracks[0]?.fitScore}% estimated fit).`,
    summary: `Across your ${profile.academicYear || "college"} ${profile.major} background, ${profile.preferredWorkStyle || "builder"} work style, and Career DNA assessment answers, your strongest signal points toward ${recommendedTracks[0]?.role} and ${recommendedTracks[1]?.role}. Focus next on verifying self-reported skills and closing targeted gaps below.`,
    dimensions,
    strengths,
    growthAreas,
    interestProfile,
    recommendedTracks,
    personalizedNextSteps,
    assessmentCompleted: Boolean(answers),
    poweredBy: "fallback",
    scoreBasisNote:
      "Computed from your onboarding selections, self-reported skills, and Career DNA assessment answers (not externally verified scores).",
    analyzedAt: new Date().toISOString(),
  };

  return { dna, mergedSkills: existingSkills };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as DnaApiPayload;
    const { profile, existingSkills = [] } = body;

    if (!profile?.name) {
      return NextResponse.json(
        { error: "Student profile is required." },
        { status: 400 }
      );
    }

    const answers = profile.assessmentAnswers;
    const prompt = `Analyze this college student's full onboarding profile and interactive Career DNA Assessment responses to produce a personalized Career DNA Report.

Student Profile:
- Name: ${profile.name}
- Education: ${profile.degreeLevel || ""} ${profile.major} at ${profile.university}
- Academic Year: ${profile.academicYear || "Undergraduate"} (Class of ${profile.graduationYear})
- Bio: ${profile.bio}
- Interests: ${profile.interests.join(", ")}
- Preferred Work Style: ${profile.preferredWorkStyle || "Not specified"}
- Career Goals: ${profile.careerGoals || profile.targetRoles.join(", ")}
- Target Roles: ${profile.targetRoles.join(", ")}
- Projects: ${profile.projectsSummary}
- Experience: ${profile.experienceSummary || "None specified"}
- Current Skills (note: ONLY skills with verified=true are verified; others are self-reported): ${
      existingSkills.length > 0
        ? existingSkills
            .map(
              (s) =>
                `${s.name} (self/current:${s.proficiency}%, verified:${s.verified})`
            )
            .join(", ")
        : "None listed yet"
    }

Interactive Career DNA Assessment Answers:
${
  answers
    ? `- Problem solving preference: ${answers.problemSolvingPreference}
- Energy source: ${answers.energySource}
- Ambiguity approach: ${answers.ambiguityApproach}
- Collaboration style: ${answers.collaborationStyle}
- Impact focus: ${answers.impactFocus}
- Trade-off sliders (1-5): Build vs Research=${answers.tradeoffSliders.buildVsResearch}, Independent vs Team=${answers.tradeoffSliders.independentVsTeam}, Breadth vs Depth=${answers.tradeoffSliders.breadthVsDepth}
- Reflection: "${answers.reflectionNote || "None"}"`
    : "No assessment answers submitted."
}

CRITICAL RULES:
- Do NOT claim self-reported skills are verified.
- Provide realistic, grounded scores based strictly on the inputs above.
- Return EXACTLY 3 recommendedTracks, each with tailored explanation, skillGaps, and nextSteps.

Return strictly valid JSON matching this schema:
{
  "archetype": "2-3 word career archetype title",
  "headline": "One crisp insight sentence",
  "summary": "2-3 sentences of personalized career intelligence",
  "dimensions": [
    { "label": "Technical Depth", "score": 40-95, "description": "short reason" },
    { "label": "AI & Data Fluency", "score": 40-95, "description": "short reason" },
    { "label": "Product Thinking", "score": 40-95, "description": "short reason" },
    { "label": "Execution Speed", "score": 40-95, "description": "short reason" },
    { "label": "System Rigor", "score": 40-95, "description": "short reason" },
    { "label": "Communication", "score": 40-95, "description": "short reason" }
  ],
  "strengths": ["3 specific strengths tied to profile & assessment"],
  "growthAreas": ["3 concrete growth areas"],
  "interestProfile": [
    { "area": "Interest domain", "affinity": 55-96, "signal": "Why this stands out" }
  ],
  "recommendedTracks": [
    {
      "role": "Career Role Title",
      "fitScore": 55-96,
      "reason": "2 sentences explaining why this career fits their strengths, interests, and work style",
      "growthOutlook": "e.g. +28% intern demand",
      "skillGaps": [
        { "skill": "Skill Name", "status": "missing | unverified | needs_boost", "currentLevel": 0-85, "targetLevel": 70-88, "actionHint": "Specific action" }
      ],
      "nextSteps": ["2-3 concrete steps for this role"]
    }
  ],
  "personalizedNextSteps": ["3-4 high-leverage overall next steps"],
  "suggestedSkills": [
    { "name": "Skill Name", "category": "Technical | AI & Data | Product | Core", "proficiency": 45-85 }
  ]
}`;

    const aiResult = await generateGeminiJson<GeminiDnaOutput>(
      prompt,
      "You are CareerOS Career DNA Analyst. Ground every insight in the student's actual profile, self-reported skills, and assessment choices without exaggerating or fabricating verified credentials."
    );

    if (aiResult && Array.isArray(aiResult.data.recommendedTracks)) {
      const existingMap = new Map(
        existingSkills.map((s) => [s.name.toLowerCase(), s])
      );
      const mergedSkills: SkillItem[] = [...existingSkills];
      for (const s of aiResult.data.suggestedSkills ?? []) {
        if (!existingMap.has(s.name.toLowerCase())) {
          mergedSkills.push({
            id: `sk-${s.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
            name: s.name,
            category: s.category || "Technical",
            proficiency: Math.max(35, Math.min(85, Math.round(s.proficiency))),
            verified: false,
          });
        }
      }

      const tracks = aiResult.data.recommendedTracks.slice(0, 3).map((t) => ({
        ...t,
        skillGaps:
          t.skillGaps && t.skillGaps.length > 0
            ? t.skillGaps
            : computeSkillGapsForRole(t.role, mergedSkills),
        nextSteps: t.nextSteps ?? [],
      }));

      const dna: CareerDna = {
        archetype: aiResult.data.archetype,
        headline: aiResult.data.headline,
        summary: aiResult.data.summary,
        dimensions: aiResult.data.dimensions.slice(0, 6),
        strengths: aiResult.data.strengths.slice(0, 4),
        growthAreas: aiResult.data.growthAreas.slice(0, 4),
        interestProfile: (aiResult.data.interestProfile ?? []).slice(0, 5),
        recommendedTracks: tracks,
        personalizedNextSteps: (aiResult.data.personalizedNextSteps ?? []).slice(
          0,
          4
        ),
        assessmentCompleted: Boolean(answers),
        poweredBy: "gemini",
        scoreBasisNote:
          "Personalized analysis generated by Gemini AI from your onboarding profile and assessment responses; only skills with a Verified badge reflect graded assessments.",
        analyzedAt: new Date().toISOString(),
      };

      return NextResponse.json({
        dna,
        skills: mergedSkills,
        poweredBy: "gemini",
      });
    }

    const fallback = buildFallbackDna(profile, existingSkills);
    return NextResponse.json({
      dna: fallback.dna,
      skills: fallback.mergedSkills,
      poweredBy: "fallback",
    });
  } catch (error) {
    console.error("[/api/dna] Error:", error);
    return NextResponse.json(
      { error: "Failed to analyze Career DNA." },
      { status: 500 }
    );
  }
}
