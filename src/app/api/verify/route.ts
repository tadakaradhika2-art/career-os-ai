
import { NextRequest, NextResponse } from "next/server";
import { getFallbackChallengeForSkill } from "@/lib/assessment-bank";
import { generateGeminiJson } from "@/lib/gemini";
import {
  AssessmentDifficulty,
  InternalVerificationChallenge,
  QuestionFeedbackItem,
  VerificationEvaluation,
  VerificationQuestion,
} from "@/types/career";
import {
  encryptAssessment,
  decryptAssessment,
} from "@/lib/assessment-token";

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
  assessmentToken: string;
  answers: Record<string, string | number>;
}

const VALID_DIFFICULTIES: AssessmentDifficulty[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
];

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from",
  "into", "when", "what", "which", "your", "about",
  "would", "should", "could", "more", "than", "only",
  "both", "have", "will", "each",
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
      ? `Clear structured reasoning (${points}/${q.maxPoints || 20} pts) covering key concepts.`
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
          ans !== undefined &&
          ans !== "" &&
          Number(ans) === q.correctOptionIndex;

        const pts = isCorrect ? maxPts : 0;

        return {
          questionId: q.id,
          type: q.type,
          pointsEarned: pts,
          maxPoints: maxPts,
          isStrong: isCorrect,
          comment: isCorrect
            ? `Correct (${pts}/${maxPts} pts).`
            : `Incorrect (0/${maxPts} pts).`,
          explanation: `Correct answer: "${q.options[q.correctOptionIndex]}". ${q.rubricHint}`,
        };
      }
    }

    return evaluateWrittenFallback(q, ans);
  });

  const totalEarned = feedbackItems.reduce(
    (sum, item) => sum + item.pointsEarned,
    0
  );

  const totalPossible =
    feedbackItems.reduce((sum, item) => sum + item.maxPoints, 0) || 100;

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
      ? `Level Up ${skillName} to ${
          difficulty === "Advanced"
            ? "Production Case Study"
            : difficulty === "Intermediate"
              ? "Advanced Mastery"
              : "Intermediate Practice"
        }`
      : `Master ${skillName} Core & Debugging Gaps`,
    recommendedMissionDescription: passed
      ? `Apply your verified ${skillName} (${difficulty}) skills in a measurable portfolio deliverable.`
      : `Practice ${
          weakTopics[0] || "core concepts"
        } in ${skillName} and retake verification to unlock your Passport badge.`,
    recommendedMissionLevel: passed
      ? difficulty === "Beginner"
        ? "Intermediate"
        : "Advanced"
      : difficulty,
    poweredBy: "fallback",
  };
}

function isValidQuestionSet(
  questions: VerificationQuestion[]
): boolean {
  const expectedTypes = [
    "mcq",
    "output_prediction",
    "debugging",
    "scenario",
    "short_answer",
  ];

  return (
    questions.length === 5 &&
    questions.every((q, index) => {
      const objective = index < 3;

      return (
        q.id === `q${index + 1}` &&
        q.type === expectedTypes[index] &&
        typeof q.prompt === "string" &&
        q.prompt.length > 0 &&
        q.prompt.length <= 3000 &&
        q.maxPoints === 20 &&
        typeof q.rubricHint === "string" &&
        q.rubricHint.length > 0 &&
        q.rubricHint.length <= 2000 &&
        (objective
          ? Array.isArray(q.options) &&
            q.options.length === 4 &&
            q.options.every((option) => typeof option === "string") &&
            Number.isInteger(q.correctOptionIndex) &&
            q.correctOptionIndex! >= 0 &&
            q.correctOptionIndex! < 4
          : q.correctOptionIndex === undefined)
      );
    })
  );
}

function isValidAnswers(
  answers: unknown,
  questions: VerificationQuestion[]
): answers is Record<string, string | number> {
  if (
    !answers ||
    typeof answers !== "object" ||
    Array.isArray(answers)
  ) {
    return false;
  }

  const answerRecord = answers as Record<string, unknown>;
  const allowedIds = new Set(questions.map((q) => q.id));

  return Object.entries(answerRecord).every(([id, value]) => {
    if (!allowedIds.has(id)) return false;

    if (typeof value === "string") {
      return value.length <= 10_000;
    }

    if (typeof value === "number") {
      return Number.isInteger(value) && value >= 0 && value <= 3;
    }

    return false;
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    if (body.action === "generate") {
      const payload = body as GeneratePayload;

      const {
        skillName,
        difficulty = "Intermediate",
        difficultyReason = "Calibrated to your current profile and history.",
        currentProficiency,
        targetRole,
        previousScore,
      } = payload;

      if (
        typeof skillName !== "string" ||
        !skillName.trim() ||
        skillName.length > 100 ||
        !VALID_DIFFICULTIES.includes(difficulty) ||
        typeof currentProficiency !== "number" ||
        !Number.isFinite(currentProficiency) ||
        currentProficiency < 0 ||
        currentProficiency > 100 ||
        typeof targetRole !== "string" ||
        targetRole.length > 200 ||
        (previousScore !== undefined &&
          (typeof previousScore !== "number" ||
            !Number.isFinite(previousScore) ||
            previousScore < 0 ||
            previousScore > 100))
      ) {
        return NextResponse.json(
          { error: "Invalid assessment request." },
          { status: 400 }
        );
      }

      const prompt = `Create exactly 5 questions for a ${difficulty}-level ${skillName} skill assessment for a student targeting ${targetRole || "tech internships"}.

Current familiarity: ${currentProficiency}%
Previous score: ${previousScore ?? "Not available"}%

Required question types in order:
1. q1: mcq, four options, correctOptionIndex and rubricHint.
2. q2: output_prediction, codeSnippet, four options, correctOptionIndex and rubricHint.
3. q3: debugging, buggy codeSnippet, four options, correctOptionIndex and rubricHint.
4. q4: scenario, written response, rubricHint.
5. q5: short_answer, written response, rubricHint.

Each question must have maxPoints: 20.
Return a JSON object with skillName, difficulty, passThreshold: 70, rubricSummary, and questions.
Do not omit correctOptionIndex or rubricHint where required.`;

      const aiResult =
        await generateGeminiJson<InternalVerificationChallenge>(
          prompt,
          "You are CareerOS Skill Verification Architect. Design rigorous, unambiguous internship-level assessments with accurate code snippets."
        );

      let privateChallenge: InternalVerificationChallenge =
        getFallbackChallengeForSkill(
          skillName,
          difficulty,
          difficultyReason
        );

      if (
        aiResult &&
        Array.isArray(aiResult.data.questions) &&
        isValidQuestionSet(aiResult.data.questions)
      ) {
        privateChallenge = {
          ...aiResult.data,
          skillName,
          difficulty,
          difficultyReason,
          passThreshold: 70,
          poweredBy: "gemini",
        };
      }

      if (!isValidQuestionSet(privateChallenge.questions)) {
        return NextResponse.json(
          { error: "Assessment could not be prepared safely." },
          { status: 500 }
        );
      }

      const now = Date.now();

      const assessmentToken = encryptAssessment({
        version: 1,
        issuedAt: now,
        expiresAt: now + 30 * 60 * 1000,
        skillName: privateChallenge.skillName,
        difficulty: privateChallenge.difficulty,
        poweredBy: privateChallenge.poweredBy,
        questions: privateChallenge.questions,
      });

      const publicQuestions = privateChallenge.questions.map(
        ({ correctOptionIndex, rubricHint, ...publicQuestion }) =>
          publicQuestion
      );

      return NextResponse.json({
        skillName: privateChallenge.skillName,
        difficulty: privateChallenge.difficulty,
        difficultyReason: privateChallenge.difficultyReason,
        passThreshold: privateChallenge.passThreshold,
        rubricSummary: privateChallenge.rubricSummary,
        questions: publicQuestions,
        assessmentToken,
        poweredBy: privateChallenge.poweredBy,
      });
    }

    if (body.action === "evaluate") {
      const payload = body as EvaluatePayload;
      const { assessmentToken, answers } = payload;

      if (
        typeof assessmentToken !== "string" ||
        !assessmentToken ||
        assessmentToken.length > 100_000
      ) {
        return NextResponse.json(
          { error: "A valid assessment token is required." },
          { status: 400 }
        );
      }

      let assessment;

      try {
        assessment = decryptAssessment(assessmentToken);
      } catch {
        return NextResponse.json(
          { error: "Assessment token is invalid or expired. Please generate a new assessment." },
          { status: 400 }
        );
      }

      if (!isValidQuestionSet(assessment.questions)) {
        return NextResponse.json(
          { error: "Assessment data is invalid." },
          { status: 400 }
        );
      }

      if (!isValidAnswers(answers, assessment.questions)) {
        return NextResponse.json(
          { error: "Invalid answer submission." },
          { status: 400 }
        );
      }

      const { skillName, difficulty, questions, poweredBy } = assessment;

      const prompt = `Evaluate this student's ${difficulty}-level "${skillName}" assessment.

Trusted questions, answer key, grading rubrics, and student submissions:
${questions
  .map((q) => {
    const ans = answers[q.id];

    const rendered =
      q.options && typeof q.correctOptionIndex === "number"
        ? `Selected option index ${ans}: "${q.options[Number(ans)] ?? "No selection"}". Correct option: "${q.options[q.correctOptionIndex]}".`
        : `Written response: "${ans ?? ""}"`;

    return `Question: ${q.prompt}
Type: ${q.type}
Code: ${q.codeSnippet ?? ""}
Rubric: ${q.rubricHint}
Student response: ${rendered}`;
  })
  .join("\n\n")}

Grade objectively and fairly.
Objective questions receive 20 points if correct, otherwise 0.
Written questions receive 0-20 points based on technical accuracy and rubric coverage.
A strong response earns at least 14 points.
Pass requires score >= 70 and at least 3 strong responses.

Return JSON containing summaryFeedback, improvementSuggestions, questionFeedback, recommendedMissionTitle, recommendedMissionDescription, and recommendedMissionLevel.`;

      let aiResult: Awaited<
        ReturnType<typeof generateGeminiJson<VerificationEvaluation>>
      > = null;

      try {
        aiResult = await generateGeminiJson<VerificationEvaluation>(
          prompt,
          "You are CareerOS Rubric Evaluator. Grade strictly and fairly against the trusted server-side answer key and rubric."
        );
      } catch {
        aiResult = null;
      }

      if (
        poweredBy === "gemini" &&
        aiResult &&
        Array.isArray(aiResult.data.questionFeedback) &&
        aiResult.data.questionFeedback.length === questions.length &&
        questions.every((q) =>
          aiResult!.data.questionFeedback.some(
            (feedback) => feedback.questionId === q.id
          )
        )
      ) {
        const questionFeedback = questions.map((q) => {
          const feedback = aiResult!.data.questionFeedback.find(
            (item) => item.questionId === q.id
          )!;

          const pointsEarned = Math.max(
            0,
            Math.min(q.maxPoints, Number(feedback.pointsEarned) || 0)
          );

          return {
            ...feedback,
            type: q.type,
            maxPoints: q.maxPoints,
            pointsEarned,
            isStrong: pointsEarned >= 14,
          };
        });

        const totalPossible = questions.reduce(
          (sum, q) => sum + q.maxPoints,
          0
        );

        const totalEarned = questionFeedback.reduce(
          (sum, q) => sum + q.pointsEarned,
          0
        );

        const score = Math.round(
          (totalEarned / totalPossible) * 100
        );

        const strongCount = questionFeedback.filter(
          (item) => item.isStrong
        ).length;

        const result: VerificationEvaluation = {
          ...aiResult.data,
          skillName,
          difficulty,
          score,
          passed: score >= 70 && strongCount >= 3,
          passThreshold: 70,
          strongQuestionsCount: strongCount,
          questionFeedback,
          poweredBy: "gemini",
        };

        return NextResponse.json(result);
      }

      return NextResponse.json(
        evaluateFallback(skillName, difficulty, questions, answers)
      );
    }

    return NextResponse.json(
      { error: "Invalid action" },
      { status: 400 }
    );
  } catch (error) {
    console.error("[/api/verify] Error:", error);

    return NextResponse.json(
      { error: "Failed to process skill verification." },
      { status: 500 }
    );
  }
}
