"use client";

import React, { useRef, useState } from "react";
import {
  Award,
  CheckCircle2,
  Code2,
  Compass,
  History,
  Loader2,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";
import { SKILL_CATALOG } from "@/lib/assessment-bank";
import { recommendDifficultyForSkill } from "@/lib/storage";
import {
  AssessmentDifficulty,
  AssessmentHistoryItem,
  CareerDna,
  SkillCredential,
  SkillItem,
  StudentProfile,
  VerificationChallenge,
  VerificationEvaluation,
  VerificationQuestionType,
} from "@/types/career";
import { ReadinessRing } from "./Charts";
import { SkillPassportView } from "./SkillPassportView";

interface SkillVerificationModuleProps {
  profile: StudentProfile;
  dna: CareerDna;
  skills: SkillItem[];
  assessmentHistory: AssessmentHistoryItem[];
  credentials: SkillCredential[];
  onAddSkill: (name: string, category: SkillItem["category"]) => SkillItem;
  onAssessmentEvaluated: (
    skillName: string,
    difficulty: AssessmentDifficulty,
    evaluation: VerificationEvaluation
  ) => void;
  onCreateMissionFromEval: (
    skillName: string,
    title: string,
    description: string,
    level: AssessmentDifficulty
  ) => void;
}

const QUESTION_TYPE_LABELS: Record<VerificationQuestionType, string> = {
  mcq: "Multiple Choice",
  output_prediction: "Code Output Prediction",
  debugging: "Debugging Challenge",
  scenario: "Practical Scenario",
  short_answer: "Short-Answer Concept",
};

export function SkillVerificationModule({
  profile,
  dna,
  skills,
  assessmentHistory,
  credentials,
  onAddSkill,
  onAssessmentEvaluated,
  onCreateMissionFromEval,
}: SkillVerificationModuleProps) {
  const [subTab, setSubTab] = useState<"center" | "passport" | "history">(
    "center"
  );
  const [filter, setFilter] = useState<string>("All");
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillCategory, setNewSkillCategory] =
    useState<SkillItem["category"]>("Technical");

  const [activeSkill, setActiveSkill] = useState<SkillItem | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<AssessmentDifficulty>("Intermediate");
  const [difficultyReason, setDifficultyReason] = useState<string>("");
  const [challenge, setChallenge] = useState<VerificationChallenge | null>(
    null
  );
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [evaluation, setEvaluation] = useState<VerificationEvaluation | null>(
    null
  );
  const [loadingStage, setLoadingStage] = useState<
    "idle" | "generating" | "evaluating"
  >("idle");
  const [missionAdded, setMissionAdded] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const studioRef = useRef<HTMLDivElement | null>(null);

  const categories = ["All", "Technical", "AI & Data", "Product", "Core"];
  const filteredSkills =
    filter === "All" ? skills : skills.filter((s) => s.category === filter);

  // Pull recommended skills from Career DNA gaps
  const dnaRecommendedSkills = Array.from(
    new Set(
      dna.recommendedTracks
        .flatMap((t) => t.skillGaps ?? [])
        .map((g) => g.skill)
    )
  ).slice(0, 5);

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    onAddSkill(trimmed, newSkillCategory);
    setNewSkillName("");
  };

  const launchChallenge = async (
    skill: SkillItem,
    overrideDifficulty?: AssessmentDifficulty
  ) => {
    const rec = recommendDifficultyForSkill(skill, assessmentHistory);
    const chosenDifficulty = overrideDifficulty ?? rec.level;
    const reason = overrideDifficulty
      ? `Manually selected ${overrideDifficulty} level (recommended: ${rec.level}).`
      : rec.reason;

    const lastAttempt = assessmentHistory.find(
      (h) => h.skillName.toLowerCase() === skill.name.toLowerCase()
    );

    setSubTab("center");
    setActiveSkill(skill);
    setSelectedDifficulty(chosenDifficulty);
    setDifficultyReason(reason);
    setChallenge(null);
    setEvaluation(null);
    setAnswers({});
    setMissionAdded(false);
    setErrorMsg(null);
    setLoadingStage("generating");

    setTimeout(() => {
      studioRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }, 60);

    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate",
          skillName: skill.name,
          difficulty: chosenDifficulty,
          difficultyReason: reason,
          currentProficiency: skill.proficiency,
          targetRole:
            dna.recommendedTracks[0]?.role ||
            profile.targetRoles[0] ||
            "Tech Internship",
          previousScore: lastAttempt?.score,
        }),
      });
      if (!res.ok) throw new Error("Failed to generate");
      const data = (await res.json()) as VerificationChallenge;
      setChallenge(data);
    } catch {
      setErrorMsg("Unable to generate assessment right now. Please try again.");
    } finally {
      setLoadingStage("idle");
    }
  };

  const handleQuickAssessSkillName = (
    name: string,
    category: SkillItem["category"] = "Technical"
  ) => {
    const existing = skills.find(
      (s) => s.name.toLowerCase() === name.toLowerCase()
    );
    const targetSkill = existing ?? onAddSkill(name, category);
    launchChallenge(targetSkill);
  };

  const submitAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challenge || !activeSkill) return;
    setErrorMsg(null);
    setLoadingStage("evaluating");

    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "evaluate",
          skillName: activeSkill.name,
          difficulty: challenge.difficulty,
          questions: challenge.questions,
          answers,
        }),
      });
      if (!res.ok) throw new Error("Failed to evaluate");
      const data = (await res.json()) as VerificationEvaluation;
      setEvaluation(data);
      onAssessmentEvaluated(activeSkill.name, challenge.difficulty, data);
    } catch {
      setErrorMsg("Unable to grade assessment right now. Please retry.");
    } finally {
      setLoadingStage("idle");
    }
  };

  const verifiedCount = skills.filter((s) => s.verified).length;

  return (
    <div className="space-y-6">
      {/* Header + Sub-tabs */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Skill Verification & Passport
          </h1>
          <p className="text-sm text-slate-400">
            5-format AI rubric assessments across Beginner, Intermediate, and
            Advanced levels with Verified Passport credentials.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-[#0d1424] p-1">
          <button
            type="button"
            onClick={() => setSubTab("center")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              subTab === "center"
                ? "bg-indigo-500 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            Assessment Center
          </button>
          <button
            type="button"
            onClick={() => setSubTab("passport")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              subTab === "passport"
                ? "bg-emerald-500 text-slate-950"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            Skill Passport ({verifiedCount})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("history")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              subTab === "history"
                ? "bg-violet-500 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <History className="h-3.5 w-3.5" />
            History ({assessmentHistory.length})
          </button>
        </div>
      </div>

      {subTab === "passport" && (
        <SkillPassportView
          studentName={profile.name}
          skills={skills}
          credentials={credentials}
          history={assessmentHistory}
          onAssessSkill={(sk) => launchChallenge(sk)}
        />
      )}

      {subTab === "history" && (
        <div className="space-y-4 rounded-2xl border border-white/10 bg-[#0d1424] p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">
                Assessment History & Skill Growth
              </h2>
              <p className="text-xs text-slate-400">
                Every completed assessment updates adaptive difficulty and tracks
                proficiency delta.
              </p>
            </div>
          </div>

          {assessmentHistory.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/15 bg-slate-950/40 p-8 text-center text-xs text-slate-400">
              No assessments completed yet. Switch to the{" "}
              <button
                type="button"
                onClick={() => setSubTab("center")}
                className="font-semibold text-indigo-300 underline"
              >
                Assessment Center
              </button>{" "}
              to test your first skill.
            </div>
          ) : (
            <div className="space-y-3">
              {assessmentHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/60 p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-white">
                        {item.skillName}
                      </span>
                      <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] text-slate-300">
                        {item.difficulty}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          item.passed
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {item.passed ? "Passed · Credential Earned" : "Needs Practice"}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {new Date(item.attemptedAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">
                      {item.summaryFeedback}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <div className="text-right text-xs">
                      <div className="text-slate-400">Proficiency</div>
                      <div className="font-mono font-semibold text-indigo-300">
                        {item.previousProficiency}% → {item.newProficiency}%
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-1.5 text-center">
                      <div className="font-mono text-base font-bold text-white">
                        {item.score}%
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {item.strongQuestionsCount}/{item.questionCount} strong
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === "center" && (
        <>
          {/* Recommended from Career DNA + Core Skill Catalog */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="rounded-2xl border border-indigo-500/25 bg-indigo-950/20 p-4 lg:col-span-5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
                <Compass className="h-4 w-4" />
                Recommended from Your Career DNA
              </div>
              <p className="mb-3 text-[11px] text-slate-400">
                High-ROI skills from your top career path gaps:
              </p>
              <div className="flex flex-wrap gap-2">
                {dnaRecommendedSkills.length > 0 ? (
                  dnaRecommendedSkills.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => handleQuickAssessSkillName(name)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/35 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-100 transition hover:bg-indigo-500/30"
                    >
                      <Sparkles className="h-3 w-3 text-emerald-300" />
                      {name}
                    </button>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">
                    Complete Career DNA to surface gap targets.
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0d1424] p-4 lg:col-span-7">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <Code2 className="h-4 w-4 text-emerald-400" />
                Supported Assessment Catalog (Quick Launch)
              </div>
              <p className="mb-3 text-[11px] text-slate-400">
                Launch a 5-format assessment (MCQ, Output Prediction, Debugging,
                Scenario & Short Answer):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SKILL_CATALOG.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() =>
                      handleQuickAssessSkillName(item.name, item.category)
                    }
                    className="rounded-lg border border-white/10 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-emerald-400/40 hover:text-emerald-200"
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Filter & Add Custom Skill */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#0d1424] p-4 lg:flex-row lg:items-center">
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    filter === cat
                      ? "bg-indigo-500 text-white"
                      : "bg-slate-900/70 text-slate-400 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <form onSubmit={handleAddSkill} className="flex flex-wrap gap-2">
              <input
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                placeholder="Add skill (e.g. Java, Data Structures)"
                className="rounded-xl border border-white/10 bg-slate-900/80 px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-400"
              />
              <select
                value={newSkillCategory}
                onChange={(e) =>
                  setNewSkillCategory(e.target.value as SkillItem["category"])
                }
                className="rounded-xl border border-white/10 bg-slate-900/80 px-2.5 py-1.5 text-xs text-slate-200 outline-none"
              >
                <option value="Technical">Technical</option>
                <option value="AI & Data">AI & Data</option>
                <option value="Product">Product</option>
                <option value="Core">Core</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>
          </div>

          {/* Skills Grid + Assessment Studio */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div
              className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
                activeSkill ? "xl:col-span-5" : "xl:col-span-12 xl:grid-cols-3"
              }`}
            >
              {filteredSkills.map((skill) => {
                const isSelected = activeSkill?.id === skill.id;
                const rec = recommendDifficultyForSkill(
                  skill,
                  assessmentHistory
                );
                return (
                  <div
                    key={skill.id}
                    className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                      isSelected
                        ? "border-indigo-400 bg-indigo-950/25"
                        : "border-white/10 bg-[#0d1424] hover:border-white/20"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                            {skill.category}
                          </span>
                          <h3 className="mt-0.5 text-base font-semibold text-white">
                            {skill.name}
                          </h3>
                        </div>
                        {skill.verified ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Verified {skill.verificationScore ?? skill.proficiency}%
                          </span>
                        ) : (skill.assessmentAttempts ?? 0) > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/15 px-2.5 py-0.5 text-[11px] text-amber-200">
                            <TrendingUp className="h-3 w-3" />
                            Assessed ({skill.verificationScore}%)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[11px] text-slate-400">
                            <ShieldAlert className="h-3 w-3" />
                            Self-reported
                          </span>
                        )}
                      </div>

                      <div className="mt-3 space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-400">Proficiency</span>
                          <span className="font-mono font-semibold text-slate-200">
                            {skill.proficiency}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              skill.verified
                                ? "bg-emerald-400"
                                : "bg-indigo-400"
                            }`}
                            style={{ width: `${skill.proficiency}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-2.5 text-[11px] text-slate-400">
                        Next recommended level:{" "}
                        <strong className="text-indigo-300">{rec.level}</strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => launchChallenge(skill)}
                      className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-indigo-400/30 bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/25"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {skill.verified
                        ? `Challenge ${rec.level} Level`
                        : "Start AI Assessment"}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Interactive Assessment Studio */}
            {activeSkill && (
              <div
                ref={studioRef}
                className="rounded-2xl border border-indigo-500/30 bg-[#0d1424] p-5 xl:col-span-7"
              >
                <div className="mb-4 flex flex-wrap items-start justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <div className="text-xs font-medium text-indigo-300">
                      AI Skill Assessment Center · {selectedDifficulty}
                    </div>
                    <h2 className="text-lg font-bold text-white">
                      {activeSkill.name}
                    </h2>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {difficultyReason}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex rounded-lg border border-white/10 bg-slate-900/80 p-0.5">
                      {(["Beginner", "Intermediate", "Advanced"] as const).map(
                        (lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => launchChallenge(activeSkill, lvl)}
                            className={`rounded-md px-2 py-1 text-[10px] font-semibold transition ${
                              selectedDifficulty === lvl
                                ? "bg-indigo-500 text-white"
                                : "text-slate-400 hover:text-white"
                            }`}
                          >
                            {lvl}
                          </button>
                        )
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSkill(null)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                      aria-label="Close assessment panel"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {errorMsg && (
                  <div className="mb-3 rounded-xl border border-rose-500/30 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
                    {errorMsg}
                  </div>
                )}

                {loadingStage === "generating" && (
                  <div className="flex flex-col items-center justify-center py-14 text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
                    <p className="mt-3 text-sm font-medium text-slate-200">
                      Generating {selectedDifficulty} {activeSkill.name}{" "}
                      assessment...
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Including MCQ, Output Prediction, Debugging, Scenario &
                      Short Answer
                    </p>
                  </div>
                )}

                {loadingStage === "idle" && challenge && !evaluation && (
                  <form onSubmit={submitAssessment} className="space-y-4">
                    <div className="rounded-xl border border-indigo-400/20 bg-indigo-950/25 px-3.5 py-2.5 text-xs text-indigo-200">
                      <strong>Scoring Rubric:</strong>{" "}
                      {challenge.rubricSummary}
                    </div>

                    {challenge.questions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="space-y-2.5 rounded-xl border border-white/10 bg-slate-900/60 p-4"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-indigo-300">
                            Q{idx + 1} · {QUESTION_TYPE_LABELS[q.type]}
                          </span>
                          <span className="font-mono text-[11px] text-slate-400">
                            {q.maxPoints || 20} pts
                          </span>
                        </div>

                        <p className="text-sm leading-relaxed text-white">
                          {q.prompt}
                        </p>

                        {q.codeSnippet && (
                          <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#060913] p-3 font-mono text-xs text-emerald-200">
                            <code>{q.codeSnippet}</code>
                          </pre>
                        )}

                        {q.options && q.options.length > 0 ? (
                          <div className="space-y-2 pt-1">
                            {q.options.map((opt, oIdx) => {
                              const selected = answers[q.id] === oIdx;
                              return (
                                <label
                                  key={opt}
                                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border px-3 py-2 text-xs transition ${
                                    selected
                                      ? "border-indigo-400 bg-indigo-500/20 text-white"
                                      : "border-white/10 bg-slate-950/50 text-slate-300 hover:border-white/25"
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={q.id}
                                    checked={selected}
                                    onChange={() =>
                                      setAnswers((prev) => ({
                                        ...prev,
                                        [q.id]: oIdx,
                                      }))
                                    }
                                    required
                                    className="mt-0.5 accent-indigo-400"
                                  />
                                  <span>{opt}</span>
                                </label>
                              );
                            })}
                          </div>
                        ) : (
                          <textarea
                            rows={3}
                            required
                            value={(answers[q.id] as string) || ""}
                            onChange={(e) =>
                              setAnswers((prev) => ({
                                ...prev,
                                [q.id]: e.target.value,
                              }))
                            }
                            placeholder="Write your technical reasoning, edge cases, and approach..."
                            className="w-full rounded-xl border border-white/10 bg-slate-950/70 p-3 text-xs text-white outline-none focus:border-indigo-400"
                          />
                        )}
                      </div>
                    ))}

                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:from-emerald-400 hover:to-teal-400"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Submit Assessment for Rubric Grading
                    </button>
                  </form>
                )}

                {loadingStage === "evaluating" && (
                  <div className="flex flex-col items-center justify-center py-14 text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
                    <p className="mt-3 text-sm font-medium text-slate-200">
                      Grading against 100-point rubric...
                    </p>
                  </div>
                )}

                {evaluation && (
                  <div className="space-y-4">
                    <div
                      className={`flex flex-col items-center gap-4 rounded-xl border p-4 sm:flex-row ${
                        evaluation.passed
                          ? "border-emerald-500/35 bg-emerald-950/20"
                          : "border-amber-500/35 bg-amber-950/20"
                      }`}
                    >
                      <ReadinessRing
                        value={evaluation.score}
                        size={92}
                        strokeWidth={8}
                        label={evaluation.passed ? "Verified" : "Retry"}
                        accent={evaluation.passed ? "emerald" : "amber"}
                      />
                      <div className="space-y-1 text-center sm:text-left">
                        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                          <span className="text-sm font-bold text-white">
                            {evaluation.passed
                              ? `${evaluation.skillName} (${evaluation.difficulty}) Verified!`
                              : `${evaluation.skillName} (${evaluation.difficulty}) — Keep Practicing`}
                          </span>
                          <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] text-slate-200">
                            {evaluation.strongQuestionsCount}/
                            {evaluation.questionFeedback.length} strong
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-slate-300">
                          {evaluation.summaryFeedback}
                        </p>
                      </div>
                    </div>

                    {/* Improvement Suggestions */}
                    {evaluation.improvementSuggestions?.length > 0 && (
                      <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3.5 text-xs">
                        <div className="font-semibold text-indigo-300">
                          Suggestions & Next Focus
                        </div>
                        <ul className="mt-1.5 space-y-1 text-slate-300">
                          {evaluation.improvementSuggestions.map((s) => (
                            <li key={s}>• {s}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Per-Question Rubric Breakdown & Explanations */}
                    <div className="space-y-2.5">
                      {evaluation.questionFeedback.map((qf, idx) => (
                        <div
                          key={qf.questionId}
                          className="rounded-xl border border-white/10 bg-slate-900/60 p-3.5 text-xs"
                        >
                          <div className="flex items-center justify-between font-semibold">
                            <span className="text-slate-200">
                              Q{idx + 1} · {QUESTION_TYPE_LABELS[qf.type]}
                            </span>
                            <span
                              className={
                                qf.isStrong
                                  ? "text-emerald-400"
                                  : "text-amber-300"
                              }
                            >
                              {qf.pointsEarned}/{qf.maxPoints} pts ·{" "}
                              {qf.isStrong ? "Strong" : "Needs Review"}
                            </span>
                          </div>
                          <p className="mt-1 text-slate-200">{qf.comment}</p>
                          <p className="mt-1.5 rounded-lg bg-slate-950/60 px-2.5 py-1.5 text-[11px] text-slate-400">
                            <strong className="text-slate-300">
                              Explanation:
                            </strong>{" "}
                            {qf.explanation}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Recommended Adaptive Mission */}
                    <div className="rounded-xl border border-indigo-500/25 bg-indigo-950/25 p-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-indigo-300">
                          Recommended Adaptive Mission
                        </span>
                        <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold text-indigo-200">
                          {evaluation.recommendedMissionLevel}
                        </span>
                      </div>
                      <div className="mt-1 text-sm font-semibold text-white">
                        {evaluation.recommendedMissionTitle}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-300">
                        {evaluation.recommendedMissionDescription}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={missionAdded}
                          onClick={() => {
                            onCreateMissionFromEval(
                              evaluation.skillName,
                              evaluation.recommendedMissionTitle,
                              evaluation.recommendedMissionDescription,
                              evaluation.recommendedMissionLevel
                            );
                            setMissionAdded(true);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-400 disabled:bg-emerald-600"
                        >
                          {missionAdded ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" /> Added to
                              Adaptive Missions
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" /> Add to Adaptive
                              Missions
                            </>
                          )}
                        </button>
                        {evaluation.passed && (
                          <button
                            type="button"
                            onClick={() => setSubTab("passport")}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                          >
                            <Award className="h-3.5 w-3.5" />
                            View in Skill Passport
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
