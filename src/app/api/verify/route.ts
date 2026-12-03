import { NextRequest, NextResponse } from "next/server";
import { getFallbackChallengeForSkill } from "@/lib/assessment-bank";
import { generateGeminiJson } from "@/lib/gemini";
import {
  AssessmentDifficulty,
  QuestionFeedbackItem,
  VerificationChallenge,
  VerificationEvaluation,
  VerificationQuestion,
} from "@/types/career";

interface GeneratePayload {
  action: "generate";
  skillName: string;
  difficulty?: AssessmentDifficulty;
  difficultyReason?: string;
  currentProficiency: number;
  targetRole: string;
  previousScore?: number;
}

interface EvaluatePayload {
  action: "evaluate";
  skillName: string;
  difficulty: AssessmentDifficulty;
  questions: VerificationQuestion[];
  answers: Record<string, string | number>;
}

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "that",
  "this",
  "from",
  "into",
  "when",
  "what",
  "which",
  "your",
  "about",
  "would",
  "should",
  "could",
  "more",
  "than",
  "only",
  "both",
  "have",
  "will",
  "each",
]);

function extractRubricKeywords(rubricHint: string): string[] {
  return Array.from(
    new Set(
      rubricHint
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 4 && !STOP_WORDS.has(w))
    )
  );
}

function evaluateWrittenFallback(
  q: VerificationQuestion,
  rawAnswer: string | number | undefined
): QuestionFeedbackItem {
  const text = typeof rawAnswer === "string" ? rawAnswer.trim() : "";
  const words = text.split(/\s+/).filter(Boolean);
  const lower = text.toLowerCase();
  const keywords = extractRubricKeywords(q.rubricHint);
  const matchedKeywords = keywords.filter((kw) => lower.includes(kw));

  let points = 0;
  if (words.length >= 22 && matchedKeywords.length >= 2) {
    points = 18;
  } else if (words.length >= 14 && matchedKeywords.length >= 1) {
    points = 15;
  } else if (words.length >= 10) {
    points = 12;
  } else if (words.length >= 4) {
    points = 7;
  } else {
    points = 2;
  }

  const isStrong = points >= 14;
  return {
    questionId: q.id,
    type: q.type,
    pointsEarned: points,
    maxPoints: q.maxPoints || 20,
    isStrong,
    comment: isStrong
      ? `Clear structured reasoning (${points}/${q.maxPoints || 20} pts) covering key concepts${matchedKeywords.length ? ` (${matchedKeywords.slice(0, 3).join(", ")})` : ""}.`
      : `Partial credit (${points}/${q.maxPoints || 20} pts). Expand with specific implementation mechanics and trade-offs.`,
    explanation: `Expected rubric focus: ${q.rubricHint}`,
  };
}

function evaluateFallback(
  skillName: string,
  difficulty: AssessmentDifficulty,
  questions: VerificationQuestion[],
  answers: Record<string, string | number>
): VerificationEvaluation {
  const feedbackItems: QuestionFeedbackItem[] = questions.map((q) => {
    const ans = answers[q.id];
    const maxPts = q.maxPoints || 20;

    if (
      q.type === "mcq" ||
      q.type === "output_prediction" ||
      q.type === "debugging"
    ) {
      if (q.options && typeof q.correctOptionIndex === "number") {
        const isCorrect =
          ans !== undefined && ans !== "" && Number(ans) === q.correctOptionIndex;
        const pts = isCorrect ? maxPts : 0;
        return {
          questionId: q.id,
          type: q.type,
          pointsEarned: pts,
          maxPoints: maxPts,
          isStrong: isCorrect,
          comment: isCorrect
            ? `Correct (${pts}/${maxPts} pts).`
            : `Incorrect (0/${maxPts} pts). Selected "${q.options[Number(ans)] ?? "No answer"}".`,
          explanation: `Correct answer: "${q.options[q.correctOptionIndex]}". ${q.rubricHint}`,
        };
      }
    }

    return evaluateWrittenFallback(q, ans);
  });

  const totalEarned = feedbackItems.reduce((s, f) => s + f.pointsEarned, 0);
  const totalPossible = feedbackItems.reduce((s, f) => s + f.maxPoints, 0) || 100;
  const score = Math.max(
    0,
    Math.min(100, Math.round((totalEarned / totalPossible) * 100))
  );
  const strongCount = feedbackItems.filter((f) => f.isStrong).length;
  const passThreshold = 70;
  const passed = score >= passThreshold && strongCount >= 3;

  const weakTopics = feedbackItems
    .filter((f) => !f.isStrong)
    .map((f) => f.type.replace("_", " "));

  const suggestions = passed
    ? [
        `Advance to ${difficulty === "Beginner" ? "Intermediate" : "Advanced"} level verification for ${skillName} next.`,
        `Reference your ${skillName} credential evidence inside Internship Readiness prep plans.`,
      ]
    : [
        weakTopics.length > 0
          ? `Review missed ${weakTopics.join(" and ")} questions using the explanations below.`
          : `Strengthen applied ${skillName} reasoning with concrete trade-offs.`,
        `Complete the recommended ${skillName} Adaptive Mission, then re-test at ${difficulty} level.`,
      ];

  return {
    skillName,
    difficulty,
    score,
    passed,
    passThreshold,
    strongQuestionsCount: strongCount,
    summaryFeedback: passed
      ? `Passed ${difficulty} ${skillName} assessment (${score}/100, ${strongCount}/${questions.length} strong). Verified Credential earned!`
      : `Scored ${score}/100 (${strongCount}/${questions.length} strong). Pass criteria requires ${passThreshold}+/100 and at least 3 strong responses.`,
    improvementSuggestions: suggestions,
    questionFeedback: feedbackItems,
    recommendedMissionTitle: passed
      ? `Level Up ${skillName} to ${difficulty === "Advanced" ? "Production Case Study" : difficulty === "Intermediate" ? "Advanced Mastery" : "Intermediate Practice"}`
      : `Master ${skillName} Core & Debugging Gaps`,
    recommendedMissionDescription: passed
      ? `Apply your verified ${skillName} (${difficulty}) skills in a measurable portfolio deliverable.`
      : `Practice ${weakTopics[0] || "core concepts"} in ${skillName} and retake verification to unlock your Passport badge.`,
    recommendedMissionLevel: passed
      ? difficulty === "Beginner"
        ? "Intermediate"
        : "Advanced"
      : difficulty,
    poweredBy: "fallback",
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GeneratePayload | EvaluatePayload;

    if (body.action === "generate") {
      const {
        skillName,
        difficulty = "Intermediate",
        difficultyReason = "Calibrated to your current profile and history.",
        currentProficiency,
        targetRole,
        previousScore,
      } = body;

      const prompt = `Create a 5-question ${difficulty}-level interactive Skill Verification assessment for a college student targeting ${targetRole || "tech internships"}.
Skill: ${skillName}
Difficulty Level: ${difficulty}
Current Familiarity: ${currentProficiency}%${typeof previousScore === "number" ? `\nPrevious Assessment Score: ${previousScore}%` : ""}

REQUIREMENTS:
Include EXACTLY 5 questions (20 points each, total 100), covering ALL 5 required types in order:
1. id: "q1", type: "mcq" (4 options, conceptual question)
2. id: "q2", type: "output_prediction" (include concise codeSnippet + 4 options predicting output/behavior)
3. id: "q3", type: "debugging" (include concise buggy codeSnippet + 4 options identifying the bug/fix)
4. id: "q4", type: "scenario" (practical real-world engineering/product scenario requiring a written response)
5. id: "q5", type: "short_answer" (short conceptual written question)

Return strictly valid JSON:
{
  "skillName": "${skillName}",
  "difficulty": "${difficulty}",
  "passThreshold": 70,
  "rubricSummary": "5 questions x 20 pts (100 total). Pass criteria: Score >= 70/100 and >= 3 strong answers.",
  "questions": [
    {
      "id": "q1",
      "type": "mcq",
      "maxPoints": 20,
      "prompt": "...",
      "options": ["A", "B", "C", "D"],
      "correctOptionIndex": 0,
      "rubricHint": "Clear explanation of the right answer"
    },
    {
      "id": "q2",
      "type": "output_prediction",
      "maxPoints": 20,
      "prompt": "What does this snippet output?",
      "codeSnippet": "...",
      "options": ["A", "B", "C", "D"],
      "correctOptionIndex": 0,
      "rubricHint": "Step-by-step trace explanation"
    },
    {
      "id": "q3",
      "type": "debugging",
      "maxPoints": 20,
      "prompt": "Identify the bug in this snippet:",
      "codeSnippet": "...",
      "options": ["A", "B", "C", "D"],
      "correctOptionIndex": 0,
      "rubricHint": "Root cause and correct fix explanation"
    },
    {
      "id": "q4",
      "type": "scenario",
      "maxPoints": 20,
      "prompt": "Scenario: ...",
      "rubricHint": "Key architectural points required for full credit"
    },
    {
      "id": "q5",
      "type": "short_answer",
      "maxPoints": 20,
      "prompt": "...",
      "rubricHint": "Key conceptual distinction required for full credit"
    }
  ]
}`;

      const aiResult = await generateGeminiJson<VerificationChallenge>(
        prompt,
        "You are CareerOS Skill Verification Architect. Design rigorous, unambiguous internship-level assessments with accurate code snippets."
      );

      if (
        aiResult &&
        Array.isArray(aiResult.data.questions) &&
        aiResult.data.questions.length >= 4
      ) {
        return NextResponse.json({
          ...aiResult.data,
          skillName,
          difficulty,
          difficultyReason,
          passThreshold: 70,
          poweredBy: "gemini",
        });
      }

      return NextResponse.json(
        getFallbackChallengeForSkill(skillName, difficulty, difficultyReason)
      );
    }

    if (body.action === "evaluate") {
      const { skillName, difficulty = "Intermediate", questions, answers } = body;

      const prompt = `Evaluate this student's ${difficulty}-level "${skillName}" Skill Verification assessment using a strict 20-point rubric per question (100 points total).

Questions & Student Submissions:
${questions
  .map((q) => {
    const ans = answers[q.id];
    const rendered =
      q.options && typeof q.correctOptionIndex === "number"
        ? `Selected option index ${ans}: "${q.options[Number(ans)] ?? "No selection"}" (Correct index: ${q.correctOptionIndex}: "${q.options[q.correctOptionIndex]}")`
        : `Written response: "${ans ?? ""}"`;
    return `- [${q.id}] (${q.type}, max ${q.maxPoints || 20} pts) ${q.prompt}${q.codeSnippet ? `\n  Code:\n${q.codeSnippet}` : ""}\n  Rubric: ${q.rubricHint}\n  Student: ${rendered}`;
  })
  .join("\n\n")}

GRADING RULES:
- For objective questions with options (mcq, output_prediction, debugging), award 20 if selected index matches correctOptionIndex, else 0.
- For written questions (scenario, short_answer), award 0-20 strictly based on technical accuracy, completeness against the rubric, and clarity (short/empty answers get low scores).
- Pass criteria: score >= 70 AND strongQuestionsCount >= 3 (where isStrong = pointsEarned >= 14).

Return strictly valid JSON:
{
  "skillName": "${skillName}",
  "difficulty": "${difficulty}",
  "score": 0-100,
  "passed": boolean,
  "passThreshold": 70,
  "strongQuestionsCount": 0-5,
  "summaryFeedback": "2 crisp sentences summarizing overall performance",
  "improvementSuggestions": ["2-3 specific study or practice suggestions"],
  "questionFeedback": [
    {
      "questionId": "q1",
      "type": "mcq",
      "pointsEarned": 0-20,
      "maxPoints": 20,
      "isStrong": boolean,
      "comment": "Specific feedback on the student's answer",
      "explanation": "Detailed explanation of the right concept/solution"
    }
  ],
  "recommendedMissionTitle": "Short targeted mission title",
  "recommendedMissionDescription": "1 sentence next step based on missed areas",
  "recommendedMissionLevel": "Beginner | Intermediate | Advanced"
}`;

      const aiResult = await generateGeminiJson<VerificationEvaluation>(
        prompt,
        "You are CareerOS Rubric Evaluator. Grade strictly and fairly against the rubric; never inflate empty or vague answers."
      );

      if (
        aiResult &&
        Array.isArray(aiResult.data.questionFeedback) &&
        aiResult.data.questionFeedback.length > 0
      ) {
        const totalScore = Math.max(
          0,
          Math.min(
            100,
            Math.round(
              aiResult.data.questionFeedback.reduce(
                (s, qf) => s + Math.max(0, Math.min(20, qf.pointsEarned)),
                0
              )
            )
          )
        );
        const strongCount = aiResult.data.questionFeedback.filter(
          (qf) => qf.isStrong
        ).length;
        const passed = totalScore >= 70 && strongCount >= 3;

        return NextResponse.json({
          ...aiResult.data,
          skillName,
          difficulty,
          score: totalScore,
          passed,
          passThreshold: 70,
          strongQuestionsCount: strongCount,
          poweredBy: "gemini",
        });
      }

      return NextResponse.json(
        evaluateFallback(skillName, difficulty, questions, answers)
      );
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("[/api/verify] Error:", error);
    return NextResponse.json(
      { error: "Failed to process skill verification." },
      { status: 500 }
    );
  }
}
