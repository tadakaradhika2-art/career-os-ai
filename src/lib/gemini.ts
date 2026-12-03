import { GoogleGenAI } from "@google/genai";

export function getGeminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
}

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== "your_gemini_api_key_here");
}

function stripMarkdownFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

export async function generateGeminiJson<T>(
  prompt: string,
  systemInstruction: string
): Promise<{ data: T; poweredBy: "gemini" } | null> {
  if (typeof window !== "undefined") {
    throw new Error("generateGeminiJson must only run on the server.");
  }

  if (!isGeminiConfigured()) {
    return null;
  }

  const apiKey = process.env.GEMINI_API_KEY!.trim();
  const model = getGeminiModel();

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.4,
      },
    });

    const text = response.text;
    if (!text) return null;

    const cleaned = stripMarkdownFences(text);
    const parsed = JSON.parse(cleaned) as T;
    return { data: parsed, poweredBy: "gemini" };
  } catch (error) {
    console.error("[CareerOS][Gemini] Request failed, using fallback:", error);
    return null;
  }
}
