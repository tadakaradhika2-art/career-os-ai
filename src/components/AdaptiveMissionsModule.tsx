"use client";

import React, { useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  Clock,
  Flame,
  Loader2,
  Play,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  Zap,
} from "lucide-react";
import { computeEarnedBadges, getLevelInfo } from "@/lib/storage";
import {
  AdaptiveMission,
  AssessmentDifficulty,
  CareerOSState,
} from "@/types/career";

interface AdaptiveMissionsModuleProps {
  state: CareerOSState;
  onToggleStep: (missionId: string, stepId: string) => void;
  onStartMission: (missionId: string) => void;
  onAddMissions: (newMissions: AdaptiveMission[]) => void;
  onDeleteMission: (missionId: string) => void;
  onJumpToVerify: () => void;
}

export function AdaptiveMissionsModule({
  state,
  onToggleStep,
  onStartMission,
  onAddMissions,
  onDeleteMission,
  onJumpToVerify,
}: AdaptiveMissionsModuleProps) {
  const { profile, dna, skills, missions, assessmentHistory } = state;

  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "completed"
  >("all");
  const [levelFilter, setLevelFilter] = useState<"All" | AssessmentDifficulty>(
    "All"
  );
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const completedCount = missions.filter(
    (m) => m.status === "completed"
  ).length;
  const pendingCount = missions.length - completedCount;
  const verifiedCount = skills.filter((s) => s.verified).length;
  const levelInfo = getLevelInfo(profile.xp);
  const badges = useMemo(() => computeEarnedBadges(state), [state]);
  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;

  const visibleMissions = missions.filter((m) => {
    const matchesStatus =
      statusFilter === "active"
        ? m.status !== "completed"
        : statusFilter === "completed"
        ? m.status === "completed"
        : true;
    const matchesLevel =
      levelFilter === "All"
        ? true
        : (m.level || "Intermediate") === levelFilter;
    return matchesStatus && matchesLevel;
  });

  // Recommend next highest-impact mission based on assessment failures or Career DNA gaps
  const recommendedNextMission = useMemo(() => {
    const active = missions.filter((m) => m.status !== "completed");
    if (active.length === 0) return null;

    const failedSkill = assessmentHistory.find((a) => !a.passed)?.skillName;
    if (failedSkill) {
      const match = active.find(
        (m) => m.targetSkill.toLowerCase() === failedSkill.toLowerCase()
      );
      if (match) return { mission: match, reason: `Follow-up to your recent ${failedSkill} assessment` };
    }

    const dnaGapSkill = dna.recommendedTracks[0]?.skillGaps?.[0]?.skill;
    if (dnaGapSkill) {
      const match = active.find(
        (m) => m.targetSkill.toLowerCase() === dnaGapSkill.toLowerCase()
      );
      if (match) return { mission: match, reason: `Targets top Career DNA gap for ${dna.recommendedTracks[0].role}` };
    }

    return {
      mission: active[0],
      reason: "Highest priority active quest in your roadmap",
    };
  }, [missions, assessmentHistory, dna]);

  const handleGenerateMissions = async () => {
    setGenerating(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/missions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          dna,
          skills,
          existingMissions: missions,
          assessmentHistory,
        }),
      });
      if (!res.ok) throw new Error("Failed to generate missions");
      const data = await res.json();
      if (Array.isArray(data.missions)) {
        onAddMissions(data.missions);
      }
    } catch {
      setErrorMsg("Unable to generate new missions right now. Please retry.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Adaptive Missions & Learning Progress
          </h1>
          <p className="text-sm text-slate-400">
            Personalized Beginner, Intermediate, and Advanced missions generated
            from Career DNA gaps and Skill Verification performance.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateMissions}
          disabled={generating}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-indigo-500 to-emerald-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:from-indigo-400 hover:to-emerald-400 disabled:opacity-60"
        >
          {generating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Designing Missions...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generate Adaptive Missions
            </>
          )}
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-2.5 text-xs text-rose-200">
          {errorMsg}
        </div>
      )}

      {/* Module 4: Learning Progress & Gamification Dashboard */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-white/10 bg-[#0d1424] p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">
                  Level {levelInfo.level} · {levelInfo.title}
                </div>
                <div className="text-lg font-bold text-white">
                  {profile.xp} Total XP
                </div>
              </div>
            </div>

            <div className="text-right text-xs">
              <div className="text-slate-400">Next Level</div>
              <div className="font-mono font-semibold text-amber-300">
                {levelInfo.xpInLevel}/{levelInfo.xpPerLevel} XP
              </div>
            </div>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-500"
              style={{ width: `${levelInfo.progressPct}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3">
              <div className="text-[11px] text-slate-400">Verified Skills</div>
              <div className="mt-1 font-mono text-lg font-bold text-emerald-300">
                {verifiedCount}/{skills.length}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3">
              <div className="text-[11px] text-slate-400">Completed</div>
              <div className="mt-1 font-mono text-lg font-bold text-indigo-300">
                {completedCount}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3">
              <div className="text-[11px] text-slate-400">Pending</div>
              <div className="mt-1 font-mono text-lg font-bold text-white">
                {pendingCount}
              </div>
            </div>
          </div>
        </div>

        {/* Achievement Badges */}
        <div className="rounded-2xl border border-white/10 bg-[#0d1424] p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <Trophy className="h-4 w-4 text-amber-400" />
              Achievement Badges
            </h2>
            <span className="font-mono text-xs text-amber-300">
              {unlockedBadgesCount}/{badges.length} unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {badges.map((b) => (
              <div
                key={b.id}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                  b.unlocked
                    ? "border-emerald-500/30 bg-emerald-950/20 text-white"
                    : "border-white/5 bg-slate-900/50 text-slate-400"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Award
                    className={`h-4 w-4 shrink-0 ${
                      b.unlocked ? "text-amber-300" : "text-slate-600"
                    }`}
                  />
                  <div>
                    <div className="font-semibold">{b.title}</div>
                    <div className="text-[10px] text-slate-400">
                      {b.description}
                    </div>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    b.unlocked
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {b.unlocked ? "Unlocked" : b.progressText}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recommended Next Mission Spotlight */}
      {recommendedNextMission && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/45 via-[#0d1424] to-emerald-950/20 p-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
              <Target className="h-3.5 w-3.5" />
              Recommended Next Mission · {recommendedNextMission.reason}
            </div>
            <div className="text-base font-bold text-white">
              {recommendedNextMission.mission.title}
            </div>
            <p className="text-xs text-slate-300">
              {recommendedNextMission.mission.learningObjective ||
                recommendedNextMission.mission.description}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {recommendedNextMission.mission.status === "todo" && (
              <button
                type="button"
                onClick={() =>
                  onStartMission(recommendedNextMission.mission.id)
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-400"
              >
                <Play className="h-3.5 w-3.5" />
                Start Mission
              </button>
            )}
            <button
              type="button"
              onClick={onJumpToVerify}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Verify {recommendedNextMission.mission.targetSkill}
            </button>
          </div>
        </div>
      )}

      {/* Filter Bars */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "all", label: `All (${missions.length})` },
              { id: "active", label: `Active (${pendingCount})` },
              { id: "completed", label: `Completed (${completedCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab.id
                  ? "bg-indigo-500 text-white"
                  : "border border-white/10 bg-[#0d1424] text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["All", "Beginner", "Intermediate", "Advanced"] as const).map(
            (lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  levelFilter === lvl
                    ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40"
                    : "border border-white/10 bg-[#0d1424] text-slate-400 hover:text-white"
                }`}
              >
                {lvl}
              </button>
            )
          )}
        </div>
      </div>

      {/* Mission Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {visibleMissions.map((mission) => {
          const doneSteps = mission.steps.filter((s) => s.done).length;
          const pct =
            mission.steps.length > 0
              ? Math.round((doneSteps / mission.steps.length) * 100)
              : 0;
          const isCompleted = mission.status === "completed";
          const levelLabel = mission.level || "Intermediate";

          const levelBadge =
            levelLabel === "Advanced"
              ? "border-violet-400/35 bg-violet-500/15 text-violet-200"
              : levelLabel === "Beginner"
              ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
              : "border-sky-400/35 bg-sky-500/15 text-sky-200";

          return (
            <div
              key={mission.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                isCompleted
                  ? "border-emerald-500/30 bg-emerald-950/15"
                  : "border-white/10 bg-[#0d1424]"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${levelBadge}`}
                    >
                      {levelLabel}
                    </span>
                    <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300">
                      {mission.targetSkill}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      via {mission.source}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {mission.status === "todo" && (
                      <button
                        type="button"
                        onClick={() => onStartMission(mission.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/20 px-2.5 py-1 text-[11px] font-semibold text-indigo-200 hover:bg-indigo-500/35"
                      >
                        <Play className="h-3 w-3" /> Start
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteMission(mission.id)}
                      className="rounded-lg p-1 text-slate-500 hover:bg-white/10 hover:text-rose-300"
                      aria-label="Delete mission"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="flex items-center gap-2 text-base font-bold text-white">
                    {isCompleted && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    )}
                    {mission.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {mission.description}
                  </p>
                </div>

                {(mission.learningObjective || mission.whyItMatters) && (
                  <div className="space-y-1.5 rounded-xl border border-white/10 bg-slate-950/45 p-3 text-[11px]">
                    {mission.learningObjective && (
                      <div className="text-slate-200">
                        <strong className="text-indigo-300">Objective:</strong>{" "}
                        {mission.learningObjective}
                      </div>
                    )}
                    {mission.whyItMatters && (
                      <div className="text-slate-300">
                        <strong className="text-emerald-300">
                          Why it matters:
                        </strong>{" "}
                        {mission.whyItMatters}
                      </div>
                    )}
                    {mission.completionCriteria && (
                      <div className="text-slate-400">
                        <strong className="text-slate-200">
                          Completion criteria:
                        </strong>{" "}
                        {mission.completionCriteria}
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  {mission.steps.map((step) => (
                    <label
                      key={step.id}
                      className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-white/5 bg-slate-900/60 px-3 py-2 text-xs text-slate-200 transition hover:border-white/15"
                    >
                      <input
                        type="checkbox"
                        checked={step.done}
                        onChange={() => onToggleStep(mission.id, step.id)}
                        className="mt-0.5 h-3.5 w-3.5 rounded accent-emerald-400"
                      />
                      <span
                        className={
                          step.done ? "text-slate-500 line-through" : ""
                        }
                      >
                        {step.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="mt-4 border-t border-white/10 pt-3">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3 text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {mission.estimatedHours}h est.
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                      <Zap className="h-3.5 w-3.5" />+{mission.xpReward} XP
                    </span>
                    <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] uppercase text-slate-300">
                      {mission.status.replace("_", " ")}
                    </span>
                  </div>
                  <span className="font-mono text-slate-300">{pct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isCompleted ? "bg-emerald-400" : "bg-indigo-400"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
