"use client";

import React from "react";
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Compass,
  Dna,
  Flame,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { SEEDED_INTERNSHIPS } from "@/data/demo-data";
import {
  calculateOverallReadiness,
  computeInternshipMatch,
} from "@/lib/storage";
import { CareerOSState, ModuleId } from "@/types/career";
import { DnaRadarChart, ReadinessRing } from "./Charts";

interface OverviewModuleProps {
  state: CareerOSState;
  onNavigate: (module: ModuleId) => void;
  onToggleMissionStep: (missionId: string, stepId: string) => void;
}

export function OverviewModule({
  state,
  onNavigate,
  onToggleMissionStep,
}: OverviewModuleProps) {
  const readiness = calculateOverallReadiness(state);
  const verifiedCount = state.skills.filter((s) => s.verified).length;
  const completedMissions = state.missions.filter(
    (m) => m.status === "completed"
  ).length;
  const activeMissions = state.missions.filter((m) => m.status !== "completed");

  const allInternships = [...state.customInternships, ...SEEDED_INTERNSHIPS];
  const rankedInternships = allInternships
    .map((item) => ({
      internship: item,
      ...computeInternshipMatch(item, state.skills, state.profile),
    }))
    .sort((a, b) => b.matchScore - a.matchScore);

  const topMatch = rankedInternships[0];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-950/60 via-[#0d1424] to-emerald-950/30 p-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Career Archetype: {state.dna.archetype}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Welcome back, {state.profile.name.split(" ")[0]}
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              {state.dna.headline}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                onClick={() => onNavigate("dna")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-400"
              >
                <Dna className="h-3.5 w-3.5" />
                Explore Career DNA
              </button>
              <button
                onClick={() => onNavigate("verify")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Verify a Skill
              </button>
              <button
                onClick={() => onNavigate("simulator")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              >
                <Compass className="h-3.5 w-3.5 text-violet-400" />
                Simulate Paths
              </button>
            </div>
          </div>

          <div className="flex items-center gap-5 self-start rounded-2xl border border-white/10 bg-slate-950/60 px-5 py-4 lg:self-center">
            <ReadinessRing
              value={readiness}
              size={108}
              label="Career Score"
              accent="emerald"
            />
            <div className="space-y-1.5 text-xs">
              <div className="text-slate-400">Primary Target</div>
              <div className="text-sm font-semibold text-white">
                {state.profile.targetRoles[0] || "AI / ML Engineer"}
              </div>
              <div className="flex items-center gap-1.5 text-amber-300">
                <Flame className="h-3.5 w-3.5" />
                <span>
                  {state.profile.xp} XP · {state.profile.streakDays}-day streak
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button
          onClick={() => onNavigate("verify")}
          className="group rounded-2xl border border-white/10 bg-[#0d1424] p-4 text-left transition hover:border-emerald-400/40"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Verified Skills</span>
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">
              {verifiedCount}/{state.skills.length}
            </span>
            <span className="text-xs text-emerald-400">
              {Math.round(
                (verifiedCount / Math.max(1, state.skills.length)) * 100
              )}
              % proven
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400 group-hover:text-slate-300">
            Pass AI assessments to boost match scores →
          </p>
        </button>

        <button
          onClick={() => onNavigate("missions")}
          className="group rounded-2xl border border-white/10 bg-[#0d1424] p-4 text-left transition hover:border-indigo-400/40"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Adaptive Missions</span>
            <Target className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">
              {completedMissions}/{state.missions.length}
            </span>
            <span className="text-xs text-indigo-300">completed</span>
          </div>
          <p className="mt-1 text-xs text-slate-400 group-hover:text-slate-300">
            {activeMissions.length} active gap-closing quests →
          </p>
        </button>

        <button
          onClick={() => onNavigate("simulator")}
          className="group rounded-2xl border border-white/10 bg-[#0d1424] p-4 text-left transition hover:border-violet-400/40"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Simulated Peak</span>
            <Compass className="h-4 w-4 text-violet-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">
              {state.lastSimulation
                ? `${state.lastSimulation.projectedReadiness}%`
                : "Ready"}
            </span>
            <span className="text-xs text-violet-300">
              {state.lastSimulation
                ? state.lastSimulation.durationDays
                  ? `in ${state.lastSimulation.durationDays}d`
                  : `in ${state.lastSimulation.horizonMonths} mo`
                : "Run sim"}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400 group-hover:text-slate-300">
            Compare career trajectories & hours →
          </p>
        </button>

        <button
          onClick={() => onNavigate("internships")}
          className="group rounded-2xl border border-white/10 bg-[#0d1424] p-4 text-left transition hover:border-amber-400/40"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Top Internship Match</span>
            <Briefcase className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">
              {topMatch ? `${topMatch.matchScore}%` : "—"}
            </span>
            <span className="truncate text-xs text-amber-300">
              {topMatch?.internship.company}
            </span>
          </div>
          <p className="mt-1 truncate text-xs text-slate-400 group-hover:text-slate-300">
            {topMatch?.internship.role} →
          </p>
        </button>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* DNA Radar Snapshot */}
        <div className="rounded-2xl border border-white/10 bg-[#0d1424] p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">
                Career DNA Fingerprint
              </h2>
              <p className="text-xs text-slate-400">
                Strength balance across 6 core dimensions
              </p>
            </div>
            <button
              onClick={() => onNavigate("dna")}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-300 hover:text-indigo-200"
            >
              Details <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <DnaRadarChart dimensions={state.dna.dimensions} />
        </div>

        {/* Active Missions & Top Internship */}
        <div className="space-y-6 lg:col-span-7">
          {/* Active Missions */}
          <div className="rounded-2xl border border-white/10 bg-[#0d1424] p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Next Adaptive Missions
                </h2>
                <p className="text-xs text-slate-400">
                  Personalized tasks targeting your highest-impact skill gaps
                </p>
              </div>
              <button
                onClick={() => onNavigate("missions")}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-300 hover:text-indigo-200"
              >
                All Missions <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {activeMissions.length === 0 ? (
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-4 text-xs text-emerald-200">
                All current missions completed! Head to Adaptive Missions to
                generate your next AI quest batch.
              </div>
            ) : (
              <div className="space-y-3">
                {activeMissions.slice(0, 2).map((mission) => (
                  <div
                    key={mission.id}
                    className="rounded-xl border border-white/10 bg-slate-900/60 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[11px] font-medium text-indigo-300">
                          {mission.targetSkill}
                        </span>
                        <span className="text-sm font-semibold text-white">
                          {mission.title}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-300">
                        <Zap className="h-3.5 w-3.5" /> +{mission.xpReward} XP
                      </span>
                    </div>
                    <div className="mt-2.5 space-y-1.5">
                      {mission.steps.map((step) => (
                        <label
                          key={step.id}
                          className="flex cursor-pointer items-center gap-2 text-xs text-slate-300 hover:text-white"
                        >
                          <input
                            type="checkbox"
                            checked={step.done}
                            onChange={() =>
                              onToggleMissionStep(mission.id, step.id)
                            }
                            className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-800 accent-emerald-400"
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
                ))}
              </div>
            )}
          </div>

          {/* Top Internship Match */}
          {topMatch && (
            <div className="rounded-2xl border border-white/10 bg-[#0d1424] p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-amber-400" />
                  <h2 className="text-base font-semibold text-white">
                    Top Internship Fit
                  </h2>
                </div>
                <button
                  onClick={() => onNavigate("internships")}
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-300 hover:text-indigo-200"
                >
                  Open Prep Planner <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-slate-900/60 p-4 sm:flex-row sm:items-center">
                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-indigo-300">
                    {topMatch.internship.company} ·{" "}
                    {topMatch.internship.location}
                  </div>
                  <div className="text-base font-semibold text-white">
                    {topMatch.internship.role}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {topMatch.matchedSkills.slice(0, 4).map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] text-emerald-300"
                      >
                        <CheckCircle2 className="h-3 w-3" /> {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <ReadinessRing
                    value={topMatch.matchScore}
                    size={84}
                    strokeWidth={8}
                    label="Match"
                    accent="indigo"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
