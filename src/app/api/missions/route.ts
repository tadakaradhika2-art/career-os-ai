import { NextRequest, NextResponse } from "next/server";
import { generateGeminiJson } from "@/lib/gemini";
import {
  AdaptiveMission,
  AssessmentDifficulty,
  AssessmentHistoryItem,
  CareerDna,
  SkillItem,
  StudentProfile,
} from "@/types/career";

interface MissionsPayload {
  profile: StudentProfile;
  dna: CareerDna;
  skills: SkillItem[];
  existingMissions: AdaptiveMission[];
  assessmentHistory?: AssessmentHistoryItem[];
}

interface GeminiMissionsOutput {
  missions: {
    title: string;
    description: string;
    targetSkill: string;
    level: AssessmentDifficulty;
    learningObjective: string;
    whyItMatters: string;
    completionCriteria: string;
    priority: "High" | "Medium" | "Quick Win";
    estimatedHours: number;
    xpReward: number;
    source: "Career DNA" | "Skill Gap" | "Internship Prep" | "Assessment";
    steps: string[];
  }[];
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as MissionsPayload;
    const {
      profile,
      dna,
      skills,
      existingMissions = [],
      assessmentHistory = [],
    } = body;

    const weakestSkills = [...skills]
      .sort((a, b) => a.proficiency - b.proficiency)
      .slice(0, 3);
    const unverifiedSkills = skills.filter((s) => !s.verified).slice(0, 3);
    const recentFailures = assessmentHistory
      .filter((a) => !a.passed)
      .slice(0, 2);
    const topTrack = dna.recommendedTracks?.[0]?.role || profile.targetRoles[0] || "Tech Internship";
    const trackGaps = dna.recommendedTracks?.[0]?.skillGaps ?? [];

    const prompt = `Generate 3 personalized Adaptive Missions for this student using their Career DNA, skill gaps, and recent assessment results.

Student: ${profile.name} (${profile.academicYear || ""} ${profile.major})
Primary Career Track: ${topTrack}
Career DNA Archetype: ${dna.archetype}
Track Skill Gaps: ${trackGaps.map((g) => `${g.skill} (${g.status}: ${g.currentLevel}% -> ${g.targetLevel}%)`).join("; ") || dna.growthAreas.join("; ")}
Weakest Skills: ${weakestSkills.map((s) => `${s.name} (${s.proficiency}%)`).join(", ")}
Unverified Skills: ${unverifiedSkills.map((s) => s.name).join(", ")}
Recent Assessment History: ${
      assessmentHistory.length > 0
        ? assessmentHistory
            .slice(0, 4)
            .map(
              (h) =>
                `${h.skillName} [${h.difficulty}]: ${h.score}% (${h.passed ? "PASSED" : "NEEDS IMPROVEMENT"})`
            )
            .join("; ")
        : "No assessments attempted yet"
    }
Active Mission Titles (do not repeat): ${existingMissions.map((m) => m.title).join(", ")}

Return strictly valid JSON with 3 missions spanning Beginner, Intermediate, or Advanced levels appropriately:
{
  "missions": [
    {
      "title": "Actionable 4-7 word mission title",
      "description": "1-2 sentences summarizing the task",
      "targetSkill": "Exact skill name",
      "level": "Beginner" | "Intermediate" | "Advanced",
      "learningObjective": "1 clear sentence describing what the student will master",
      "whyItMatters": "1 sentence tying this skill directly to ${topTrack} internships",
      "completionCriteria": "Specific measurable bar to mark this mission complete",
      "priority": "High" | "Medium" | "Quick Win",
      "estimatedHours": 1-6,
      "xpReward": 120-300,
      "source": "Career DNA" | "Skill Gap" | "Internship Prep" | "Assessment",
      "steps": ["3 concrete step-by-step tasks"]
    }
  ]
}`;

    const aiResult = await generateGeminiJson<GeminiMissionsOutput>(
      prompt,
      "You are CareerOS Adaptive Mission Architect. Design practical, measurable learning missions calibrated to the student's Career DNA and assessment results."
    );

    if (aiResult && Array.isArray(aiResult.data.missions)) {
      const formatted: AdaptiveMission[] = aiResult.data.missions
        .slice(0, 3)
        .map((m, idx) => ({
          id: `mis-${Date.now()}-${idx}`,
          title: m.title,
          description: m.description,
          targetSkill: m.targetSkill,
          level: m.level || "Intermediate",
          learningObjective: m.learningObjective,
          whyItMatters: m.whyItMatters,
          completionCriteria: m.completionCriteria,
          priority: m.priority || "High",
          estimatedHours: Math.max(
            1,
            Math.min(12, Math.round(m.estimatedHours || 2))
          ),
          xpReward: Math.max(100, Math.min(400, Math.round(m.xpReward || 180))),
          status: "todo",
          source: m.source || "Skill Gap",
          steps: (m.steps || ["Practice core patterns", "Verify skill"]).map(
            (label, sIdx) => ({
              id: `step-${Date.now()}-${idx}-${sIdx}`,
              label,
              done: false,
            })
          ),
        }));
      return NextResponse.json({ missions: formatted, poweredBy: "gemini" });
    }

    const remediationSkill =
      recentFailures[0]?.skillName ||
      trackGaps[0]?.skill ||
      weakestSkills[0]?.name ||
      "System Design";
    const verifySkill =
      unverifiedSkills[0]?.name || skills[0]?.name || "Python";
    const advancedSkill =
      skills.find((s) => s.verified)?.name ||
      trackGaps[1]?.skill ||
      skills[1]?.name ||
      "React";

    const fallbackMissions: AdaptiveMission[] = [
      {
        id: `mis-${Date.now()}-0`,
        title: `Strengthen ${remediationSkill} Foundations`,
        description: recentFailures[0]
          ? `Follow up on your ${recentFailures[0].score}% ${remediationSkill} assessment by targeting debugging and scenario trade-offs.`
          : `Close your ${remediationSkill} gap identified in Career DNA for ${topTrack} readiness.`,
        targetSkill: remediationSkill,
        level: "Beginner",
        learningObjective: `Build confident debugging, edge-case handling, and core reasoning in ${remediationSkill}.`,
        whyItMatters: `${topTrack} internships expect dependable fundamentals in ${remediationSkill} during technical screens.`,
        completionCriteria: `Complete all 3 tasks and pass ${remediationSkill} Skill Verification at 70%+.`,
        priority: "High",
        estimatedHours: 3,
        xpReward: 220,
        status: "todo",
        source: recentFailures[0] ? "Assessment" : "Skill Gap",
        steps: [
          {
            id: "s1",
            label: `Review 3 common debugging pitfalls in ${remediationSkill}`,
            done: false,
          },
          {
            id: "s2",
            label: `Build a small reproducible ${remediationSkill} mini-exercise`,
            done: false,
          },
          {
            id: "s3",
            label: `Attempt Skill Verification for ${remediationSkill}`,
            done: false,
          },
        ],
      },
      {
        id: `mis-${Date.now()}-1`,
        title: `Earn Passport Credential: ${verifySkill}`,
        description: `Convert ${verifySkill} from Self-Reported to Verified so Career DNA gaps and Internship Match scores update with live proof.`,
        targetSkill: verifySkill,
        level: "Intermediate",
        learningObjective: `Demonstrate internship-ready judgment across MCQs, output prediction, debugging, and scenarios in ${verifySkill}.`,
        whyItMatters: `Verified credentials carry higher weight in Internship Readiness matching and validate your ${dna.archetype} profile.`,
        completionCriteria: `Score 70+/100 with at least 3 strong answers in the Assessment Center.`,
        priority: "Quick Win",
        estimatedHours: 1,
        xpReward: 180,
        status: "todo",
        source: "Career DNA",
        steps: [
          {
            id: "s1",
            label: `Review output prediction & debugging patterns for ${verifySkill}`,
            done: false,
          },
          {
            id: "s2",
            label: `Pass the 5-question ${verifySkill} assessment`,
            done: false,
          },
        ],
      },
      {
        id: `mis-${Date.now()}-2`,
        title: `Production ${advancedSkill} Architecture Case Study`,
        description: `Push ${advancedSkill} to Advanced readiness by documenting scale trade-offs, benchmarks, and failure recovery for ${topTrack}.`,
        targetSkill: advancedSkill,
        level: "Advanced",
        learningObjective: `Apply ${advancedSkill} in a production-grade design with measurable latency/quality metrics.`,
        whyItMatters: `Sets you apart from typical coursework resumes in ${topTrack} final-round interviews.`,
        completionCriteria: `Complete architecture notes, benchmark 1 bottleneck, and add outcome bullets to your Internship Prep Plan.`,
        priority: "Medium",
        estimatedHours: 4,
        xpReward: 280,
        status: "todo",
        source: "Internship Prep",
        steps: [
          {
            id: "s1",
            label: `Define latency, reliability, and edge-case constraints for ${advancedSkill}`,
            done: false,
          },
          {
            id: "s2",
            label: "Measure before/after performance or accuracy metrics",
            done: false,
          },
          {
            id: "s3",
            label: `Attempt Advanced Skill Verification for ${advancedSkill}`,
            done: false,
          },
        ],
      },
    ];

    return NextResponse.json({
      missions: fallbackMissions,
      poweredBy: "fallback",
    });
  } catch (error) {
    console.error("[/api/missions] Error:", error);
    return NextResponse.json(
      { error: "Failed to generate adaptive missions." },
      { status: 500 }
    );
  }
}
