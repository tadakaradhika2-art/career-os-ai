import { NextResponse } from "next/server";
import { getGeminiModel, isGeminiConfigured } from "@/lib/gemini";

export async function GET() {
  const configured = isGeminiConfigured();
  return NextResponse.json({
    status: "ok",
    service: "career-os-ai",
    geminiConfigured: configured,
    geminiModel: getGeminiModel(),
    aiMode: configured ? "live" : "fallback",
    timestamp: new Date().toISOString(),
  });
}
