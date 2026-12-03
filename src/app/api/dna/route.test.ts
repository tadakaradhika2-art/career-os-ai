
import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "./route";
import { generateGeminiJson } from "@/lib/gemini";

vi.mock("@/lib/gemini", () => ({
  generateGeminiJson: vi.fn(),
  isGeminiConfigured: vi.fn(),
  getGeminiModel: vi.fn(),
}));

const validProfile = {
  name: "Test Student",
  major: "Computer Science",
  university: "Test University",
  degreeLevel: "B.Tech",
  academicYear: "3rd Year",
  graduationYear: "2028",
  bio: "Interested in AI and software development",
  interests: ["Artificial Intelligence", "Web Development"],
  preferredWorkStyle: "Independent",
  careerGoals: "Become an AI Engineer",
  targetRoles: ["AI / ML Engineer"],
  projectsSummary: "Built an AI-powered career guidance project",
  experienceSummary: "Academic projects",
};

function createRequest(body: unknown) {
  return new NextRequest("http://localhost/api/dna", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

describe("Career DNA API", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(generateGeminiJson).mockResolvedValue(null);
  });

  it("should generate a fallback Career DNA report", async () => {
    const response = await POST(
      createRequest({
        profile: validProfile,
        existingSkills: [],
      })
    );

    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.poweredBy).toBe("fallback");
    expect(data.dna).toBeDefined();
    expect(data.dna.archetype).toBeTruthy();
    expect(data.dna.recommendedTracks).toHaveLength(3);
  });

  it("should reject requests without a student profile", async () => {
    const response = await POST(
      createRequest({
        existingSkills: [],
      })
    );

    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("Student profile is required.");
  });

  it("should return an error when AI analysis fails unexpectedly", async () => {
    vi.mocked(generateGeminiJson).mockRejectedValue(
      new Error("Simulated Gemini failure")
    );

    const response = await POST(
      createRequest({
        profile: validProfile,
        existingSkills: [],
      })
    );

    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.error).toBe("Failed to analyze Career DNA.");
  });
});
