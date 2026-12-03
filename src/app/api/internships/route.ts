import { NextRequest, NextResponse } from "next/server";
import { generateGeminiJson } from "@/lib/gemini";
import { computeInternshipMatch } from "@/lib/storage";
import {
  InternshipListing,
  InternshipPrepPlan,
  SkillItem,
  StudentProfile,
} from "@/types/career";

interface InternshipPlanRequest {
  profile: StudentProfile;
  skills: SkillItem[];
  internship: InternshipListing;
}

interface GeminiPrepOutput {
  readinessVerdict: string;
  weeklyPlan: { week: string; focus: string; deliverable: string }[];
  resumeTweaks: string[];
  interviewFocus: string[];
  outreachPitch: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as InternshipPlanRequest;
    const { profile, skills, internship } = body;

    const match = computeInternshipMatch(internship, skills, profile);

    const prompt = `Create a personalized 4-Week Internship Preparation Plan for this college student.
Student Profile:
- Name: ${profile.name} (${profile.academicYear || ""} ${profile.major}, Class of ${profile.graduationYear})
- Projects: ${profile.projectsSummary}
- Experience: ${profile.experienceSummary || "Coursework & projects"}
- Student Skills: ${skills.map((s) => `${s.name} (${s.proficiency}%, ${s.verified ? "VERIFIED" : "Self-reported"})`).join(", ")}

Target Internship:
- Role: ${internship.role} at ${internship.company} (${internship.track})
- Required Experience: ${match.requiredExperience}
- Required Skills: ${internship.requiredSkills.join(", ")}
- Preferred Skills: ${internship.preferredSkills.join(", ")}
- Description: ${internship.description}

Match Diagnostics (Verified skills prioritized over self-reported):
- Match Score: ${match.matchScore}%
- Verified Matching Skills: ${match.verifiedMatchedSkills.join(", ") || "None yet"}
- Self-Reported Matching Skills: ${match.selfReportedMatchedSkills.join(", ") || "None"}
- Missing / Weak Skills: ${match.missingSkills.join(", ") || "None"}
- Eligibility & Experience Gaps: ${match.eligibilityGaps.join("; ") || "None"}

Return strictly valid JSON:
{
  "readinessVerdict": "1-2 honest sentences explaining why this role matches/gaps and highest-ROI prep focus",
  "weeklyPlan": [
    { "week": "Week 1", "focus": "Close top gap or verify core skill", "deliverable": "Concrete artifact or verified badge" },
    { "week": "Week 2", "focus": "Core technical/project depth", "deliverable": "Concrete deliverable" },
    { "week": "Week 3", "focus": "Experience framing & system/case practice", "deliverable": "Concrete deliverable" },
    { "week": "Week 4", "focus": "Mock interviews & targeted outreach", "deliverable": "Final application + tailored pitch" }
  ],
  "resumeTweaks": ["3 specific resume bullet upgrades referencing their actual projects"],
  "interviewFocus": ["3 likely technical/behavioral interview topics for this specific role"],
  "outreachPitch": "3-sentence personalized outreach message referencing their real work and verified/core skills"
}`;

    const aiResult = await generateGeminiJson<GeminiPrepOutput>(
      prompt,
      "You are CareerOS Internship Intelligence Strategist. Be honest about eligibility/skill gaps and prioritize verified proof."
    );

    if (aiResult && Array.isArray(aiResult.data.weeklyPlan)) {
      const plan: InternshipPrepPlan = {
        internshipId: internship.id,
        roleTitle: internship.role,
        company: internship.company,
        matchScore: match.matchScore,
        readinessVerdict: aiResult.data.readinessVerdict,
        matchedSkills: match.matchedSkills,
        verifiedMatchedSkills: match.verifiedMatchedSkills,
        selfReportedMatchedSkills: match.selfReportedMatchedSkills,
        missingSkills: match.missingSkills,
        eligibilityGaps: match.eligibilityGaps,
        weeklyPlan: aiResult.data.weeklyPlan.slice(0, 4),
        resumeTweaks: aiResult.data.resumeTweaks.slice(0, 4),
        interviewFocus: (aiResult.data.interviewFocus ?? []).slice(0, 4),
        outreachPitch: aiResult.data.outreachPitch,
        poweredBy: "gemini",
      };
      return NextResponse.json(plan);
    }

    const topGap =
      match.missingSkills[0] ||
      internship.preferredSkills[0] ||
      "System Design";
    const topUnverified =
      match.selfReportedMatchedSkills[0] || internship.requiredSkills[0];

    const fallbackPlan: InternshipPrepPlan = {
      internshipId: internship.id,
      roleTitle: internship.role,
      company: internship.company,
      matchScore: match.matchScore,
      readinessVerdict: `${match.matchExplanation} Focus Weeks 1–2 on verifying ${topUnverified} and closing ${topGap}.`,
      matchedSkills: match.matchedSkills,
      verifiedMatchedSkills: match.verifiedMatchedSkills,
      selfReportedMatchedSkills: match.selfReportedMatchedSkills,
      missingSkills: match.missingSkills,
      eligibilityGaps: match.eligibilityGaps,
      weeklyPlan: [
        {
          week: "Week 1",
          focus: `Verify Core Skill: ${topUnverified}`,
          deliverable: `Pass ${topUnverified} in the Skill Verification Center (70%+) to upgrade self-reported status to Verified.`,
        },
        {
          week: "Week 2",
          focus: `Close Primary Gap: ${topGap}`,
          deliverable: `Complete 1 focused build or problem set addressing ${topGap} for ${internship.track}.`,
        },
        {
          week: "Week 3",
          focus: "Experience Proof & Resume Calibration",
          deliverable: `Align 2 project bullets to "${match.requiredExperience}" with quantified impact metrics.`,
        },
        {
          week: "Week 4",
          focus: "Role-Specific Interview Drills & Outreach",
          deliverable: `Complete 2 timed mock drills on ${internship.requiredSkills.slice(0, 2).join(" & ")} and send tailored outreach.`,
        },
      ],
      resumeTweaks: [
        `Highlight ${match.verifiedMatchedSkills.length > 0 ? `verified credentials in ${match.verifiedMatchedSkills.join(", ")}` : `hands-on builds using ${internship.requiredSkills.slice(0, 2).join(" & ")}`} in the top third of your resume.`,
        `Frame your projects directly against ${internship.company}'s requirement ("${match.requiredExperience}") using measurable metrics.`,
        `Address ${topGap} explicitly via a short documented mini-project or benchmark README.`,
      ],
      interviewFocus: [
        `${internship.requiredSkills.slice(0, 2).join(" & ")} debugging and code-reasoning questions`,
        `Architecture & trade-off walkthrough of ${profile.projectsSummary.split(".")[0] || "your flagship project"}`,
        `Behavioral STAR stories demonstrating ownership and ambiguity handling`,
      ],
      outreachPitch: `Hi [Hiring Team] — I'm ${profile.name}, a ${profile.academicYear || ""} ${profile.major} student at ${profile.university}. I'm excited about ${internship.company}'s ${internship.role} given my hands-on work in ${internship.requiredSkills.slice(0, 2).join(" and ")} (${profile.projectsSummary.slice(0, 85)}...). I'd love to share a concise demo or connect as applications are reviewed.`,
      poweredBy: "fallback",
    };

    return NextResponse.json(fallbackPlan);
  } catch (error) {
    console.error("[/api/internships] Error:", error);
    return NextResponse.json(
      { error: "Failed to build internship preparation plan." },
      { status: 500 }
    );
  }
}
