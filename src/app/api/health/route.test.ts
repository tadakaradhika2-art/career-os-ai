
import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET } from "./route";

vi.mock("@/lib/gemini", () => ({
  isGeminiConfigured: vi.fn(),
  getGeminiModel: vi.fn(),
}));

import { isGeminiConfigured, getGeminiModel } from "@/lib/gemini";

describe("Health API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return a successful health response", async () => {
    vi.mocked(isGeminiConfigured).mockReturnValue(false);
    vi.mocked(getGeminiModel).mockReturnValue("gemini-2.5-flash");

    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.status).toBe("ok");
    expect(data.service).toBe("career-os-ai");
  });

  it("should return fallback mode when Gemini is not configured", async () => {
    vi.mocked(isGeminiConfigured).mockReturnValue(false);
    vi.mocked(getGeminiModel).mockReturnValue("gemini-2.5-flash");

    const response = await GET();
    const data = await response.json();

    expect(data.geminiConfigured).toBe(false);
    expect(data.aiMode).toBe("fallback");
  });

  it("should return live mode when Gemini is configured", async () => {
    vi.mocked(isGeminiConfigured).mockReturnValue(true);
    vi.mocked(getGeminiModel).mockReturnValue("gemini-2.5-flash");

    const response = await GET();
    const data = await response.json();

    expect(data.geminiConfigured).toBe(true);
    expect(data.aiMode).toBe("live");
  });

  it("should include a valid timestamp", async () => {
    vi.mocked(isGeminiConfigured).mockReturnValue(false);
    vi.mocked(getGeminiModel).mockReturnValue("gemini-2.5-flash");

    const response = await GET();
    const data = await response.json();

    expect(Number.isNaN(Date.parse(data.timestamp))).toBe(false);
  });
});
