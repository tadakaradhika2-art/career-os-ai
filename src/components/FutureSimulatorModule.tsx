"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Bookmark,
  CalendarDays,
  Check,
  Clock,
  Compass,
  FolderGit2,
  GitCompare,
  Info,
  Layers,
  Loader2,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import { AVAILABLE_SIMULATION_LEVERS } from "@/data/demo-data";
import {
  AdaptiveMission,
  AssessmentHistoryItem,
  CareerDna,
  CareerSimulationResult,
  SkillItem,
  StudentProfile,
} from "@/types/career";
import { TrajectoryChart } from "./Charts";

const SIMULATOR_ROLES = [
  "AI Engineer",
  "ML Engineer",
  "Data Scientist",
  "Full Stack Developer",
  "Backend Developer",
  "Frontend Developer",
  "Data Analyst",
  "Product Manager",
];

interface FutureSimulatorModuleProps {
  profile: StudentProfile;
  dna: CareerDna;
  skills: SkillItem[];
  assessmentHistory: AssessmentHistoryItem[];
  missions: AdaptiveMission[];
  simulation: CareerSimulationResult | null;
  savedSimulations: CareerSimulationResult[];
  preselectedRole?: string | null;
  onSaveSimulation: (result: CareerSimulationResult) => void;
  onBookmarkScenario: (result: CareerSimulationResult) => void;
  onDeleteScenario: (id: string) => void;
  onJumpToMissions: () => void;
  onJumpToVerify: () => void;
}

export function FutureSimulatorModule({
  profile,
  dna,
  skills,
  assessmentHistory,
  missions,
  simulation,
  savedSimulations,
  preselectedRole,
  onSaveSimulation,
  onBookmarkScenario,
  onDeleteScenario,
  onJumpToMissions,
  onJumpToVerify,
}: FutureSimulatorModuleProps) {
  const normalizeRole = (r?: string | null) => {
    if (!r) return null;
    if (r === "AI / ML Engineer") return "AI Engineer";
    if (r === "Full-Stack Engineer") return "Full Stack Developer";
    return SIMULATOR_ROLES.includes(r) ? r : "AI Engineer";
  };

  const [selectedRoles, setSelectedRoles] = useState<string[]>(() => {
    const initialPrimary =
      normalizeRole(preselectedRole) ||
      normalizeRole(simulation?.primaryRole) ||
      normalizeRole(dna.recommendedTracks[0]?.role) ||
      "AI Engineer";
    const initialSecond =
      normalizeRole(simulation?.comparisonRole) ||
      normalizeRole(dna.recommendedTracks[1]?.role) ||
      (initialPrimary === "Full Stack Developer"
        ? "AI Engineer"
        : "Full Stack Developer");
    return Array.from(new Set([initialPrimary, initialSecond]));
  });

  const [durationDays, setDurationDays] = useState<30 | 60 | 90>(
    simulation?.durationDays || 90
  );
  const [dailyHours, setDailyHours] = useState<number>(
    simulation?.dailyHours || 2
  );
  const [weeklyDays, setWeeklyDays] = useState<number>(
    simulation?.weeklyDays || 6
  );
  const [projectsPlanned, setProjectsPlanned] = useState<number>(
    simulation?.projectsPlanned ?? 2
  );

  const unverifiedSkillNames = skills
    .filter((s) => !s.verified)
    .map((s) => s.name);
  const verifyCandidates = Array.from(
    new Set([
      ...unverifiedSkillNames,
      "Python",
      "SQL & Data Modeling",
      "System Design",
      "Machine Learning",
    ])
  ).slice(0, 8);

  const [skillsToVerify, setSkillsToVerify] = useState<string[]>(
    simulation?.skillsToVerify || unverifiedSkillNames.slice(0, 3)
  );
  const [selectedLevers, setSelectedLevers] = useState<string[]>(
    simulation?.selectedLevers || AVAILABLE_SIMULATION_LEVERS.slice(0, 3)
  );
  const [scenarioName, setScenarioName] = useState("");
  const [compareScenarioIds, setCompareScenarioIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const mapped = normalizeRole(preselectedRole);
    if (mapped) {
      setSelectedRoles((prev) =>
        [mapped, ...prev.filter((r) => r !== mapped)].slice(0, 3)
      );
    }
  }, [preselectedRole]);

  const toggleRole = (role: string) => {
    setSelectedRoles((prev) => {
      if (prev.includes(role)) {
        if (prev.length <= 2) return prev; // keep at least 2 for side-by-side comparison
        return prev.filter((r) => r !== role);
      }
      if (prev.length >= 3) {
        return [prev[0], prev[1], role];
      }
      return [...prev, role];
    });
  };

  const toggleSkillToVerify = (skill: string) => {
    setSkillsToVerify((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const toggleLever = (lever: string) => {
    setSelectedLevers((prev) =>
      prev.includes(lever) ? prev.filter((l) => l !== lever) : [...prev, lever]
    );
  };

  const runSimulation = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioName: scenarioName.trim() || undefined,
          profile,
          dna,
          skills,
          assessmentHistory,
          missions,
          primaryRole: selectedRoles[0] || "AI Engineer",
          comparisonRole: selectedRoles[1] || "Full Stack Developer",
          comparedRoles: selectedRoles,
          durationDays,
          dailyHours,
          weeklyDays,
          projectsPlanned,
          skillsToVerify,
          selectedLevers,
        }),
      });
      if (!res.ok) throw new Error("Simulation failed");
      const data = (await res.json()) as CareerSimulationResult;
      onSaveSimulation(data);
    } catch {
      setErrorMsg("Unable to run simulation right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleCompareScenario = (id: string) => {
    setCompareScenarioIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length >= 2
        ? [prev[1], id]
        : [...prev, id]
    );
  };

  const totalWeeklyHours = dailyHours * weeklyDays;
  const comparedScenarios = savedSimulations.filter((s) =>
    compareScenarioIds.includes(s.id)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Future Career Simulator
        </h1>
        <p className="text-sm text-slate-400">
          Compare 2–3 career paths across 30/60/90-day horizons, daily study
          intensity, planned projects, and skills to verify—and save scenarios
          side-by-side.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Controls Panel */}
        <div className="space-y-5 rounded-2xl border border-white/10 bg-[#0d1424] p-5 xl:col-span-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <GitCompare className="h-4 w-4 text-violet-400" />
            Simulation Controls
          </h2>

          {/* Multi-path Selector (2-3 paths) */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-300">
                Career Paths to Compare (2–3)
              </span>
              <span className="text-[11px] text-violet-300">
                {selectedRoles.length} selected
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SIMULATOR_ROLES.map((role) => {
                const active = selectedRoles.includes(role);
                const isPrimary = selectedRoles[0] === role;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => toggleRole(role)}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                      isPrimary
                        ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                        : active
                        ? "border-violet-400/60 bg-violet-500/20 text-violet-200"
                        : "border-white/10 bg-slate-900/60 text-slate-400 hover:text-white"
                    }`}
                  >
                    {isPrimary ? "★ " : active ? "✓ " : "+ "}
                    {role}
                  </button>
                );
              })}
            </div>
            <p className="mt-1 text-[10px] text-slate-500">
              ★ = Primary trajectory · Compare up to 3 roles simultaneously
            </p>
          </div>

          {/* Learning Duration (30, 60, 90 days) */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-slate-300">
                <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                Learning Duration
              </span>
              <span className="font-mono text-violet-300">
                {durationDays} days
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {([30, 60, 90] as const).map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setDurationDays(days)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    durationDays === days
                      ? "border-violet-400 bg-violet-500/20 text-violet-200"
                      : "border-white/10 bg-slate-900/60 text-slate-400 hover:text-white"
                  }`}
                >
                  {days} Days
                </button>
              ))}
            </div>
          </div>

          {/* Daily Hours & Weekly Study Days */}
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-slate-950/40 p-3 sm:grid-cols-2 xl:grid-cols-1">
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="flex items-center gap-1 text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  Daily Learning Hours
                </span>
                <span className="font-mono font-semibold text-emerald-300">
                  {dailyHours} hr/day
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={6}
                step={0.5}
                value={dailyHours}
                onChange={(e) => setDailyHours(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-slate-300">Weekly Study Days</span>
                <span className="font-mono font-semibold text-indigo-300">
                  {weeklyDays} days/wk ({totalWeeklyHours}h/wk)
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={7}
                step={1}
                value={weeklyDays}
                onChange={(e) => setWeeklyDays(Number(e.target.value))}
                className="w-full accent-indigo-400"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="flex items-center gap-1 text-slate-300">
                  <FolderGit2 className="h-3.5 w-3.5 text-slate-400" />
                  Projects Planned
                </span>
                <span className="font-mono font-semibold text-violet-300">
                  {projectsPlanned} project(s)
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={5}
                step={1}
                value={projectsPlanned}
                onChange={(e) => setProjectsPlanned(Number(e.target.value))}
                className="w-full accent-violet-400"
              />
            </div>
          </div>

          {/* Skills Intended to Verify */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-300">
                Skills Intended to Verify
              </span>
              <span className="text-[11px] text-emerald-300">
                {skillsToVerify.length} planned
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {verifyCandidates.map((sk) => {
                const chosen = skillsToVerify.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => toggleSkillToVerify(sk)}
                    className={`rounded-lg border px-2 py-1 text-[11px] transition ${
                      chosen
                        ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                        : "border-white/10 bg-slate-900/50 text-slate-400 hover:text-white"
                    }`}
                  >
                    {chosen ? "✓ " : "+ "}
                    {sk}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Scenario Label */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Scenario Name (optional, for saving)
            </label>
            <input
              value={scenarioName}
              onChange={(e) => setScenarioName(e.target.value)}
              placeholder={`e.g. ${durationDays}d ${selectedRoles[0]} Sprint`}
              className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-violet-400"
            />
          </div>

          {/* Growth Levers */}
          <div>
            <div className="mb-1.5 text-xs font-medium text-slate-300">
              Focus Levers
            </div>
            <div className="space-y-1.5">
              {AVAILABLE_SIMULATION_LEVERS.slice(0, 4).map((lever) => {
                const active = selectedLevers.includes(lever);
                return (
                  <button
                    key={lever}
                    type="button"
                    onClick={() => toggleLever(lever)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-1.5 text-left text-[11px] transition ${
                      active
                        ? "border-indigo-400/40 bg-indigo-500/10 text-indigo-200"
                        : "border-white/10 bg-slate-900/50 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <span>{lever}</span>
                    {active && <Check className="h-3 w-3 text-indigo-300" />}
                  </button>
                );
              })}
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}

          <button
            type="button"
            onClick={runSimulation}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:from-violet-400 hover:to-indigo-400 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Simulating {durationDays}-Day Paths...
              </>
            ) : (
              <>
                <Compass className="h-4 w-4" />
                Run {durationDays}-Day Simulation
              </>
            )}
          </button>
        </div>

        {/* Results & Comparison Panel */}
        <div className="space-y-6 xl:col-span-8">
          {simulation &&
            skills.some(
              (s) =>
                s.lastVerifiedAt &&
                new Date(s.lastVerifiedAt).getTime() >
                  new Date(simulation.generatedAt).getTime()
            ) && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/25 px-4 py-2.5 text-xs text-emerald-200">
                <span>
                  New skill credentials verified since this projection was run.
                  Refresh to update your trajectory baseline.
                </span>
                <button
                  type="button"
                  onClick={runSimulation}
                  className="rounded-lg bg-emerald-500 px-3 py-1 text-[11px] font-semibold text-slate-950 hover:bg-emerald-400"
                >
                  Refresh Projection
                </button>
              </div>
            )}

          {simulation ? (
            <>
              {/* Projection Disclaimer Banner (Req #7) */}
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/25 bg-amber-950/15 px-4 py-3 text-xs sm:flex-row sm:items-center">
                <div className="flex items-start gap-2 text-amber-100">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <span>
                    {simulation.projectionDisclaimer ||
                      "Modeled Projection Only: Estimated readiness assumes consistent study hours, verified assessments, and completed projects—not guaranteed hiring outcomes."}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onBookmarkScenario(simulation)}
                  className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-indigo-400/35 bg-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-indigo-100 hover:bg-indigo-500/35 sm:self-center"
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  Save Scenario
                </button>
              </div>

              {/* Trajectory Chart */}
              <div className="rounded-2xl border border-white/10 bg-[#0d1424] p-5">
                <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold text-white">
                        {simulation.scenarioName ||
                          `${simulation.durationDays || 90}-Day Readiness Trajectory`}
                      </h3>
                      <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-200">
                        {simulation.poweredBy === "gemini"
                          ? "Gemini Projection"
                          : "Modeled Estimate"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300">
                      {simulation.keyInsight}
                    </p>
                  </div>
                </div>
                <TrajectoryChart
                  points={simulation.trajectory}
                  primaryLabel={simulation.primaryRole}
                />
              </div>

              {/* Side-by-Side Career Comparison Cards */}
              {simulation.pathComparisons &&
                simulation.pathComparisons.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                      <Layers className="h-4 w-4 text-indigo-400" />
                      Side-by-Side Career Path Comparison
                    </h3>
                    <div
                      className={`grid grid-cols-1 gap-4 ${
                        simulation.pathComparisons.length >= 3
                          ? "md:grid-cols-3"
                          : "md:grid-cols-2"
                      }`}
                    >
                      {simulation.pathComparisons.map((path, idx) => (
                        <div
                          key={path.role}
                          className={`flex flex-col justify-between space-y-4 rounded-2xl border p-4 ${
                            idx === 0
                              ? "border-emerald-500/35 bg-emerald-950/15"
                              : "border-white/10 bg-[#0d1424]"
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                                  {idx === 0
                                    ? "Primary Path"
                                    : `Comparison #${idx + 1}`}
                                </div>
                                <h4 className="text-base font-bold text-white">
                                  {path.role}
                                </h4>
                              </div>
                              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-300">
                                +{path.readinessGain} pts
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-slate-900/60 p-2.5 text-xs">
                              <div>
                                <div className="text-[10px] text-slate-400">
                                  Current
                                </div>
                                <div className="font-mono font-bold text-slate-200">
                                  {path.currentReadiness}%
                                </div>
                              </div>
                              <div>
                                <div className="text-[10px] text-slate-400">
                                  Projected ({simulation.durationDays || 90}d)
                                </div>
                                <div className="font-mono font-bold text-emerald-300">
                                  {path.projectedReadiness}%
                                </div>
                              </div>
                            </div>

                            <div className="text-[11px] text-slate-400">
                              <div>
                                <strong className="text-slate-200">
                                  Est. 80% Bar:
                                </strong>{" "}
                                {path.estimatedTimeToBar}
                              </div>
                              <div className="mt-0.5">
                                <strong className="text-slate-200">
                                  Market Band:
                                </strong>{" "}
                                {path.salaryBand}
                              </div>
                            </div>

                            <div>
                              <div className="text-[11px] font-semibold text-amber-300">
                                Current Gaps
                              </div>
                              <ul className="mt-1 space-y-1 text-[11px] text-slate-300">
                                {path.currentGaps.map((g) => (
                                  <li key={g}>• {g}</li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <div className="text-[11px] font-semibold text-indigo-300">
                                Recommended Projects
                              </div>
                              <ul className="mt-1 space-y-1 text-[11px] text-slate-300">
                                {path.recommendedProjects.map((p) => (
                                  <li key={p}>• {p}</li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <div className="text-[11px] font-semibold text-emerald-300">
                                Learning Priorities
                              </div>
                              <ol className="mt-1 space-y-1 text-[11px] text-slate-300">
                                {path.learningPriorities.map((pr, pIdx) => (
                                  <li key={pr}>
                                    {pIdx + 1}. {pr}
                                  </li>
                                ))}
                              </ol>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Milestones + Critical Gaps & Actions */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <div className="rounded-2xl border border-white/10 bg-[#0d1424] p-5 md:col-span-7">
                  <h3 className="mb-3 text-sm font-semibold text-white">
                    Expected {simulation.durationDays || 90}-Day Milestones
                  </h3>
                  <div className="space-y-3">
                    {simulation.milestones.map((m) => (
                      <div
                        key={m.month + m.title}
                        className="rounded-xl border border-white/10 bg-slate-900/60 p-3"
                      >
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-violet-300">
                          {m.month}
                        </div>
                        <div className="mt-0.5 text-sm font-semibold text-white">
                          {m.title}
                        </div>
                        <p className="mt-1 text-xs text-slate-300">
                          {m.outcome}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0d1424] p-5 md:col-span-5">
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                      <Target className="h-4 w-4 text-amber-400" />
                      Critical Gaps & Actions
                    </h3>
                    <ul className="space-y-2 text-xs text-slate-200">
                      {simulation.criticalGapsToClose.map((gap) => (
                        <li
                          key={gap}
                          className="rounded-xl border border-amber-500/20 bg-amber-950/15 px-3 py-2"
                        >
                          {gap}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 space-y-2">
                    <button
                      type="button"
                      onClick={onJumpToVerify}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verify Planned Skills Now
                    </button>
                    <button
                      type="button"
                      onClick={onJumpToMissions}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
                    >
                      Open Adaptive Missions
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#0d1424]/60 p-8 text-center">
              <Compass className="h-10 w-10 text-violet-400" />
              <h3 className="mt-3 text-base font-semibold text-white">
                Configure Your Future Simulation
              </h3>
              <p className="mt-1 max-w-md text-xs text-slate-400">
                Select 2–3 career paths, set daily learning hours, study days,
                30/60/90-day duration, planned projects, and skills to verify.
              </p>
            </div>
          )}

          {/* Saved Scenarios & Side-by-Side Scenario Comparison (Req #8) */}
          <div className="space-y-4 rounded-2xl border border-white/10 bg-[#0d1424] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                  <Sparkles className="h-4 w-4 text-indigo-300" />
                  Saved Simulation Scenarios ({savedSimulations.length})
                </h3>
                <p className="text-xs text-slate-400">
                  Save multiple study schedules or target paths, load any
                  scenario, or select 2 scenarios to compare side-by-side.
                </p>
              </div>
            </div>

            {savedSimulations.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 bg-slate-950/40 p-4 text-center text-xs text-slate-400">
                No saved scenarios yet. Run a simulation and click{" "}
                <strong className="text-slate-200">Save Scenario</strong> above.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {savedSimulations.map((sc) => {
                    const checked = compareScenarioIds.includes(sc.id);
                    return (
                      <div
                        key={sc.id}
                        className={`rounded-xl border p-3.5 transition ${
                          checked
                            ? "border-indigo-400 bg-indigo-950/30"
                            : "border-white/10 bg-slate-900/60"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-bold text-white">
                              {sc.scenarioName || sc.primaryRole}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-400">
                              {sc.durationDays || 90}d · {sc.weeklyHours}h/wk ·{" "}
                              {sc.projectsPlanned ?? 1} projects
                            </div>
                          </div>
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-xs font-bold text-emerald-300">
                            {sc.projectedReadiness}%
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-[11px]">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => toggleCompareScenario(sc.id)}
                              className={`rounded-lg px-2 py-1 font-semibold transition ${
                                checked
                                  ? "bg-indigo-500 text-white"
                                  : "bg-white/10 text-slate-300 hover:text-white"
                              }`}
                            >
                              {checked ? "Selected" : "Compare"}
                            </button>
                            <button
                              type="button"
                              onClick={() => onSaveSimulation(sc)}
                              className="rounded-lg bg-white/5 px-2 py-1 text-slate-300 hover:bg-white/15 hover:text-white"
                            >
                              Load
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteScenario(sc.id)}
                            className="rounded p-1 text-slate-500 hover:text-rose-300"
                            aria-label="Delete saved scenario"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {comparedScenarios.length === 2 && (
                  <div className="rounded-xl border border-indigo-500/30 bg-slate-950/60 p-4">
                    <div className="mb-2 text-xs font-bold text-indigo-300">
                      Scenario Comparison: A vs B
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {comparedScenarios.map((sc) => (
                        <div
                          key={sc.id}
                          className="rounded-xl border border-white/10 bg-slate-900/70 p-3 text-xs"
                        >
                          <div className="font-bold text-white">
                            {sc.scenarioName || sc.primaryRole}
                          </div>
                          <div className="mt-1 space-y-1 text-slate-300">
                            <div>
                              Primary Path: <strong>{sc.primaryRole}</strong>
                            </div>
                            <div>
                              Duration & Effort:{" "}
                              <strong>
                                {sc.durationDays || 90} days · {sc.weeklyHours}
                                hrs/wk
                              </strong>
                            </div>
                            <div>
                              Projected Readiness:{" "}
                              <strong className="text-emerald-300">
                                {sc.projectedReadiness}% (+{sc.readinessGain}
                                pts)
                              </strong>
                            </div>
                            <div>
                              Projects / Verifications:{" "}
                              <strong>
                                {sc.projectsPlanned ?? 1} projects ·{" "}
                                {sc.skillsToVerify?.length ?? 0} skills
                              </strong>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
