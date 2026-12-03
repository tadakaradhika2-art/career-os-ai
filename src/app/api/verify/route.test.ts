
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { NextRequest } from "next/server";
import { POST } from "./route";
import { generateGeminiJson } from "@/lib/gemini";
import { getFallbackChallengeForSkill } from "@/lib/assessment-bank";

vi.mock("@/lib/gemini", () => ({
  generateGeminiJson: vi.fn(),
}));

function createRequest(body: unknown) {
  return new NextRequest("http://localhost/api/verify", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

const generationPayload = {
  action: "generate",
  skillName: "JavaScript",
  difficulty: "Intermediate",
  difficultyReason: "Based on current proficiency",
  currentProficiency: 50,
  targetRole: "AI / ML Engineer",
};

const stopWords = new Set([
  "the", "and", "for", "with", "that", "this", "from",
  "into", "when", "what", "which", "your", "about",
  "would", "should", "could", "more", "than", "only",
  "both", "have", "will", "each",
]);

function createStrongWrittenAnswer(rubricHint: string) {
  const keywords = rubricHint
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(
      (word) => word.length >= 4 && !stopWords.has(word)
    )
    .slice(0, 3);

  return (
    `This answer explains ${keywords.join(" ")} ` +
    "through practical implementation details. ".repeat(5)
  );
}

async function generateAssessment() {
  const response = await POST(createRequest(generationPayload));
  const data = await response.json();

  return { response, data };
}

describe("Skill Verification API", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.stubEnv(
      "ASSESSMENT_SECRET",
      "test-assessment-secret-0123456789-abcdef"
    );

    vi.mocked(generateGeminiJson).mockResolvedValue(null);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("should generate a fallback assessment with a secure token", async () => {
    const { response, data } = await generateAssessment();

    expect(response.status).toBe(200);
    expect(data.skillName).toBe("JavaScript");
    expect(data.poweredBy).toBe("fallback");
    expect(data.assessmentToken).toBeTruthy();
    expect(data.questions).toHaveLength(5);

    for (const question of data.questions) {
      expect(question).not.toHaveProperty("correctOptionIndex");
      expect(question).not.toHaveProperty("rubricHint");
    }
  });

  it("should evaluate answers using trusted server-side questions", async () => {
    const { data: challenge } = await generateAssessment();

    const privateChallenge = getFallbackChallengeForSkill(
      "JavaScript",
      "Intermediate",
      "Based on current proficiency"
    );

    const answers: Record<string, string | number> = {};

    for (const question of privateChallenge.questions) {
      if (
        question.type === "mcq" ||
        question.type === "output_prediction" ||
        question.type === "debugging"
      ) {
        answers[question.id] = question.correctOptionIndex!;
      } else {
        answers[question.id] = createStrongWrittenAnswer(
          question.rubricHint
        );
      }
    }

    const response = await POST(
      createRequest({
        action: "evaluate",
        assessmentToken: challenge.assessmentToken,
        answers,
      })
    );

    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result.poweredBy).toBe("fallback");
    expect(result.score).toBeGreaterThanOrEqual(70);
    expect(result.passed).toBe(true);
    expect(result.questionFeedback).toHaveLength(5);
  });

  it("should give zero points for incorrect objective answers", async () => {
    const { data: challenge } = await generateAssessment();

    const privateChallenge = getFallbackChallengeForSkill(
      "JavaScript",
      "Intermediate",
      "Based on current proficiency"
    );

    const answers: Record<string, string | number> = {};

    for (const question of privateChallenge.questions) {
      if (
        question.type === "mcq" ||
        question.type === "output_prediction" ||
        question.type === "debugging"
      ) {
        answers[question.id] =
          (question.correctOptionIndex! + 1) % 4;
      } else {
        answers[question.id] = "";
      }
    }

    const response = await POST(
      createRequest({
        action: "evaluate",
        assessmentToken: challenge.assessmentToken,
        answers,
      })
    );

    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result.questionFeedback[0].pointsEarned).toBe(0);
    expect(result.questionFeedback[1].pointsEarned).toBe(0);
    expect(result.questionFeedback[2].pointsEarned).toBe(0);
    expect(result.passed).toBe(false);
  });

  it("should reject a tampered assessment token", async () => {
    const { data: challenge } = await generateAssessment();

    const parts = challenge.assessmentToken.split(".");
    parts[2] = `${parts[2]}x`;

    const tamperedToken = parts.join(".");

    const response = await POST(
      createRequest({
        action: "evaluate",
        assessmentToken: tamperedToken,
        answers: {},
      })
    );

    const result = await response.json();

    expect(response.status).toBe(400);
    expect(result.error).toContain("invalid or expired");
  });

  it("should reject evaluation without an assessment token", async () => {
    const response = await POST(
      createRequest({
        action: "evaluate",
        answers: {},
      })
    );

    const result = await response.json();

    expect(response.status).toBe(400);
    expect(result.error).toBe(
      "A valid assessment token is required."
    );
  });

  it("should reject the old client-supplied question format", async () => {
    const response = await POST(
      createRequest({
        action: "evaluate",
        skillName: "JavaScript",
        questions: [],
        answers: {},
      })
    );

    expect(response.status).toBe(400);
  });

  it("should reject an unsupported action", async () => {
    const response = await POST(
      createRequest({
        action: "unknown",
      })
    );

    const result = await response.json();

    expect(response.status).toBe(400);
    expect(result.error).toBe("Invalid action");
  });
});
