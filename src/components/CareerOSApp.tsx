"use client";

import React, { useEffect, useState } from "react";
import {
  Briefcase,
  Compass,
  Dna,
  LayoutDashboard,
  Menu,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  UserCheck,
  X,
} from "lucide-react";
import { DEMO_PERSONAS } from "@/data/demo-data";
import {
  calculateOverallReadiness,
  getFreshPersonaState,
  loadCareerOSState,
  saveCareerOSState,
  syncDnaWithVerifiedSkills,
} from "@/lib/storage";
import {
  AdaptiveMission,
  AssessmentDifficulty,
  AssessmentHistoryItem,
  CareerDna,
  CareerOSState,
  CareerSimulationResult,
  InternshipListing,
  InternshipPrepPlan,
  ModuleId,
  SkillCredential,
  SkillItem,
  StudentProfile,
  VerificationEvaluation,
} from "@/types/career";
import { AdaptiveMissionsModule } from "./AdaptiveMissionsModule";
import { CareerDnaModule } from "./CareerDnaModule";
import { FutureSimulatorModule } from "./FutureSimulatorModule";
import { InternshipReadinessModule } from "./InternshipReadinessModule";
import { OverviewModule } from "./OverviewModule";
import { SkillVerificationModule } from "./SkillVerificationModule";

const NAV_ITEMS: {
  id: ModuleId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "overview",
    label: "Command Center",
    subtitle: "Unified progress",
    icon: LayoutDashboard,
  },
  {
    id: "dna",
    label: "Career DNA",
    subtitle: "Strengths & tracks",
    icon: Dna,
  },
  {
    id: "simulator",
    label: "Future Simulator",
    subtitle: "Path projection",
    icon: Compass,
  },
  {
    id: "verify",
    label: "Skill Verification",
    subtitle: "AI assessments",
    icon: ShieldCheck,
  },
  {
    id: "missions",
    label: "Adaptive Missions",
    subtitle: "Gap-closing quests",
    icon: Target,
  },
  {
    id: "internships",
    label: "Internship Readiness",
    subtitle: "Match & prep plan",
    icon: Briefcase,
  },
];

export function CareerOSApp() {
  const [state, setState] = useState<CareerOSState>(() =>
    structuredClone(DEMO_PERSONAS.aarav)
  );
  const [hydrated, setHydrated] = useState(false);
  const [activeModule, setActiveModule] = useState<ModuleId>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(
    null
  );
  const [geminiModel, setGeminiModel] = useState<string>("gemini-2.5-flash");
  const [simPreselectRole, setSimPreselectRole] = useState<string | null>(null);
  const [resetNonce, setResetNonce] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadCareerOSState();
    setState(loaded);
    setHydrated(true);

    fetch("/api/health")
      .then((r) => r.json())
      .then((data) => {
        setGeminiConfigured(Boolean(data?.geminiConfigured));
        if (typeof data?.geminiModel === "string") {
          setGeminiModel(data.geminiModel);
        }
      })
      .catch(() => setGeminiConfigured(false));
  }, []);

  const updateState = (updater: (prev: CareerOSState) => CareerOSState) => {
    setState((prev) => {
      const next = updater(prev);
      saveCareerOSState(next);
      return next;
    });
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const handleSwitchPersona = (personaId: string) => {
    const fresh = getFreshPersonaState(personaId);
    setSimPreselectRole(null);
    setState(fresh);
    setResetNonce((n) => n + 1);
    setMobileMenuOpen(false);
    showToast(`Switched demo student to ${fresh.profile.name}`);
  };

  const handleResetDemo = () => {
    const fresh = getFreshPersonaState(state.activePersonaId || "aarav");
    setSimPreselectRole(null);
    setState(fresh);
    setResetNonce((n) => n + 1);
    showToast("Reset demo workspace to initial state");
  };

  const handleApplyDna = (
    updatedProfile: StudentProfile,
    newDna: CareerDna,
    mergedSkills: SkillItem[],
    poweredBy: "gemini" | "fallback"
  ) => {
    updateState((prev) => ({
      ...prev,
      profile: updatedProfile,
      dna: newDna,
      skills: mergedSkills,
    }));
    showToast(
      poweredBy === "gemini"
        ? "Career DNA analyzed by Gemini AI"
        : "Career DNA report generated (Fallback Model)"
    );
  };

  const handleAddNextStepsAsMissions = (role: string, steps: string[]) => {
    const matchedTrack = state.dna.recommendedTracks.find(
      (t) => t.role === role
    );
    const primaryGapSkill =
      matchedTrack?.skillGaps?.[0]?.skill || state.skills[0]?.name || role;
    const newMission: AdaptiveMission = {
      id: `mis-dna-${Date.now()}`,
      title: `Advance ${role} Readiness`,
      description: `Personalized Career DNA next steps targeting your ${role} career path.`,
      targetSkill: primaryGapSkill,
      priority: "High",
      estimatedHours: 3,
      xpReward: 200,
      status: "todo",
      source: "Career DNA",
      steps: steps.slice(0, 4).map((label, idx) => ({
        id: `st-dna-${Date.now()}-${idx}`,
        label,
        done: false,
      })),
    };
    updateState((prev) => ({
      ...prev,
      missions: [newMission, ...prev.missions],
    }));
    showToast(`Added ${role} next steps to Adaptive Missions!`);
  };

  const handleSaveSimulation = (result: CareerSimulationResult) => {
    updateState((prev) => ({
      ...prev,
      lastSimulation: result,
    }));
    showToast(
      `Simulated ${result.primaryRole}: ${result.projectedReadiness}% readiness`
    );
  };

  const handleBookmarkScenario = (result: CareerSimulationResult) => {
    const alreadySaved = state.savedSimulations.some((s) => s.id === result.id);
    if (alreadySaved) {
      showToast("This scenario is already saved.");
      return;
    }
    updateState((prev) => ({
      ...prev,
      savedSimulations: [result, ...prev.savedSimulations],
    }));
    showToast(
      `Saved scenario: ${result.scenarioName || result.primaryRole}`
    );
  };

  const handleDeleteScenario = (id: string) => {
    updateState((prev) => ({
      ...prev,
      savedSimulations: prev.savedSimulations.filter((s) => s.id !== id),
    }));
  };

  const handleAddPrepPlanToMissions = (plan: InternshipPrepPlan) => {
    const targetGap =
      plan.missingSkills[0]?.replace(/\s*\(.*?\)$/, "") ||
      plan.selfReportedMatchedSkills?.[0] ||
      state.skills[0]?.name ||
      "System Design";

    const newMission: AdaptiveMission = {
      id: `mis-int-${Date.now()}`,
      title: `Prep: ${plan.company} ${plan.roleTitle}`,
      description: plan.readinessVerdict,
      targetSkill: targetGap,
      level: "Intermediate",
      learningObjective: `Execute your 4-week preparation roadmap for ${plan.company} (${plan.roleTitle}).`,
      whyItMatters: `Directly addresses missing requirements and unverified skills for ${plan.company}.`,
      completionCriteria:
        "Complete all 4 weekly milestones and send tailored outreach application.",
      priority: "High",
      estimatedHours: 6,
      xpReward: 260,
      status: "todo",
      source: "Internship Prep",
      steps: plan.weeklyPlan.map((wk, idx) => ({
        id: `st-int-${Date.now()}-${idx}`,
        label: `${wk.week} (${wk.focus}): ${wk.deliverable}`,
        done: false,
      })),
    };
    updateState((prev) => ({
      ...prev,
      missions: [newMission, ...prev.missions],
    }));
    showToast(`Sent ${plan.company} 4-week plan to Adaptive Missions!`);
  };

  const handleAddSkill = (
    name: string,
    category: SkillItem["category"]
  ): SkillItem => {
    const existing = state.skills.find(
      (s) => s.name.toLowerCase() === name.toLowerCase()
    );
    if (existing) {
      return existing;
    }
    const newSkill: SkillItem = {
      id: `sk-${Date.now()}`,
      name,
      category,
      proficiency: 55,
      verified: false,
      assessmentAttempts: 0,
    };
    updateState((prev) => ({
      ...prev,
      skills: [newSkill, ...prev.skills],
    }));
    showToast(`Added ${name} — ready for verification!`);
    return newSkill;
  };

  const handleAssessmentEvaluated = (
    skillName: string,
    difficulty: AssessmentDifficulty,
    evaluation: VerificationEvaluation
  ) => {
    const now = new Date().toISOString();
    const xpGain = evaluation.passed ? 150 : 40;

    updateState((prev) => {
      const target = prev.skills.find(
        (s) => s.name.toLowerCase() === skillName.toLowerCase()
      );
      const prevProf = target?.proficiency ?? 55;
      const newProf = evaluation.passed
        ? Math.max(prevProf, evaluation.score)
        : Math.max(40, Math.round((prevProf + evaluation.score) / 2));

      const updatedSkills: SkillItem[] = target
        ? prev.skills.map((s) =>
            s.name.toLowerCase() === skillName.toLowerCase()
              ? {
                  ...s,
                  verified: evaluation.passed ? true : s.verified,
                  verificationScore: evaluation.score,
                  verificationLevel: evaluation.passed
                    ? difficulty
                    : s.verificationLevel,
                  assessmentAttempts: (s.assessmentAttempts ?? 0) + 1,
                  proficiency: newProf,
                  lastVerifiedAt: evaluation.passed ? now : s.lastVerifiedAt,
                  aiFeedback: evaluation.summaryFeedback,
                }
              : s
          )
        : [
            {
              id: `sk-${Date.now()}`,
              name: skillName,
              category: "Technical",
              proficiency: newProf,
              verified: evaluation.passed,
              verificationScore: evaluation.score,
              verificationLevel: evaluation.passed ? difficulty : undefined,
              assessmentAttempts: 1,
              lastVerifiedAt: evaluation.passed ? now : undefined,
              aiFeedback: evaluation.summaryFeedback,
            },
            ...prev.skills,
          ];

      const historyEntry: AssessmentHistoryItem = {
        id: `hist-${Date.now()}`,
        skillName,
        difficulty,
        score: evaluation.score,
        passed: evaluation.passed,
        previousProficiency: prevProf,
        newProficiency: newProf,
        strongQuestionsCount: evaluation.strongQuestionsCount,
        questionCount: evaluation.questionFeedback.length,
        summaryFeedback: evaluation.summaryFeedback,
        poweredBy: evaluation.poweredBy,
        attemptedAt: now,
      };

      let updatedCredentials = prev.credentials;
      if (evaluation.passed) {
        const newCredential: SkillCredential = {
          id: `cred-${Date.now().toString(36)}`,
          skillName,
          level: difficulty,
          score: evaluation.score,
          verifiedAt: now,
          evidenceSummary: `Passed ${evaluation.strongQuestionsCount}/${evaluation.questionFeedback.length} rubric checks (${evaluation.score}/100) across MCQ, output prediction, debugging, scenario, and concept explanation.`,
          rubricSnapshot: `Difficulty: ${difficulty} · Pass Criteria: >=70/100 & >=3 strong answers`,
          disclaimer:
            "CareerOS Internal Assessment Credential — Verified via CareerOS rubric engine. Not an external third-party certification.",
        };
        updatedCredentials = [
          newCredential,
          ...prev.credentials.filter(
            (c) => c.skillName.toLowerCase() !== skillName.toLowerCase()
          ),
        ];
      }

      const syncedDna = syncDnaWithVerifiedSkills(prev.dna, updatedSkills);

      return {
        ...prev,
        profile: {
          ...prev.profile,
          xp: prev.profile.xp + xpGain,
        },
        skills: updatedSkills,
        dna: syncedDna,
        assessmentHistory: [historyEntry, ...prev.assessmentHistory],
        credentials: updatedCredentials,
      };
    });

    showToast(
      evaluation.passed
        ? `${skillName} (${difficulty}) Verified at ${evaluation.score}%! Credential added & +${xpGain} XP`
        : `${skillName} scored ${evaluation.score}%. +${xpGain} XP — review feedback & retry!`
    );
  };

  const handleCreateMissionFromEval = (
    skillName: string,
    title: string,
    description: string,
    level: AssessmentDifficulty = "Intermediate"
  ) => {
    const newMission: AdaptiveMission = {
      id: `mis-${Date.now()}`,
      title,
      description,
      targetSkill: skillName,
      level,
      learningObjective: `Close identified rubric gaps and solidify ${level}-level ${skillName} judgment.`,
      whyItMatters: `Directly addresses assessment feedback and strengthens your ${state.dna.recommendedTracks[0]?.role || "target career"} readiness.`,
      completionCriteria: `Complete both action steps and verify ${skillName} at 70%+.`,
      priority: "High",
      estimatedHours: 2,
      xpReward: 180,
      status: "todo",
      source: "Assessment",
      steps: [
        {
          id: `st-${Date.now()}-1`,
          label: `Review assessment explanations & suggestions for ${skillName}`,
          done: false,
        },
        {
          id: `st-${Date.now()}-2`,
          label: `Build a small proof artifact & re-verify ${skillName}`,
          done: false,
        },
      ],
    };
    updateState((prev) => ({
      ...prev,
      missions: [newMission, ...prev.missions],
    }));
    showToast("Added mission to Adaptive Missions");
  };

  const handleStartMission = (missionId: string) => {
    updateState((prev) => ({
      ...prev,
      missions: prev.missions.map((m) =>
        m.id === missionId && m.status === "todo"
          ? { ...m, status: "in_progress" }
          : m
      ),
    }));
    showToast("Mission started — complete steps to earn XP!");
  };

  const handleToggleMissionStep = (missionId: string, stepId: string) => {
    const targetMission = state.missions.find((m) => m.id === missionId);
    if (targetMission) {
      const wasCompleted = targetMission.status === "completed";
      const nextSteps = targetMission.steps.map((st) =>
        st.id === stepId ? { ...st, done: !st.done } : st
      );
      const nextDoneCount = nextSteps.filter((s) => s.done).length;
      if (
        !wasCompleted &&
        nextDoneCount === nextSteps.length &&
        nextSteps.length > 0
      ) {
        showToast(
          `Mission completed! +${targetMission.xpReward} XP & boosted ${targetMission.targetSkill}`
        );
      }
    }

    updateState((prev) => {
      let xpDelta = 0;
      let boostedSkill: string | null = null;

      const updatedMissions = prev.missions.map((m) => {
        if (m.id !== missionId) return m;
        const wasCompleted = m.status === "completed";
        const steps = m.steps.map((st) =>
          st.id === stepId ? { ...st, done: !st.done } : st
        );
        const doneCount = steps.filter((s) => s.done).length;
        const nextStatus: AdaptiveMission["status"] =
          doneCount === steps.length && steps.length > 0
            ? "completed"
            : doneCount > 0
            ? "in_progress"
            : "todo";

        if (!wasCompleted && nextStatus === "completed") {
          xpDelta += m.xpReward;
          boostedSkill = m.targetSkill;
        } else if (wasCompleted && nextStatus !== "completed") {
          xpDelta -= m.xpReward;
        }

        return {
          ...m,
          steps,
          status: nextStatus,
          completedAt:
            nextStatus === "completed" ? new Date().toISOString() : undefined,
        };
      });

      const updatedSkills = boostedSkill
        ? prev.skills.map((sk) =>
            sk.name.toLowerCase() === boostedSkill!.toLowerCase()
              ? { ...sk, proficiency: Math.min(98, sk.proficiency + 7) }
              : sk
          )
        : prev.skills;

      const syncedDna = boostedSkill
        ? syncDnaWithVerifiedSkills(prev.dna, updatedSkills)
        : prev.dna;

      return {
        ...prev,
        profile: {
          ...prev.profile,
          xp: Math.max(0, prev.profile.xp + xpDelta),
        },
        skills: updatedSkills,
        dna: syncedDna,
        missions: updatedMissions,
      };
    });
  };

  const handleAddMissions = (newMissions: AdaptiveMission[]) => {
    updateState((prev) => ({
      ...prev,
      missions: [...newMissions, ...prev.missions],
    }));
    showToast(`Generated ${newMissions.length} new adaptive missions!`);
  };

  const handleDeleteMission = (missionId: string) => {
    updateState((prev) => ({
      ...prev,
      missions: prev.missions.filter((m) => m.id !== missionId),
    }));
  };

  const handleAddCustomInternship = (listing: InternshipListing) => {
    updateState((prev) => ({
      ...prev,
      customInternships: [listing, ...prev.customInternships],
    }));
    showToast(`Added ${listing.company} — ${listing.role}`);
  };

  const handleSavePrepPlan = (plan: InternshipPrepPlan) => {
    updateState((prev) => ({
      ...prev,
      prepPlans: {
        ...prev.prepPlans,
        [plan.internshipId]: plan,
      },
    }));
    showToast(`4-Week Prep Plan ready for ${plan.company}`);
  };

  const readiness = calculateOverallReadiness(state);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-400 text-slate-950 shadow-lg shadow-indigo-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-white">
                CareerOS
              </div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-indigo-300">
                Career Intelligence
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveModule(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                  active
                    ? "border border-indigo-400/30 bg-indigo-500/15 text-white shadow-sm"
                    : "border border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-200"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-indigo-300" : "text-slate-400"
                  }`}
                />
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold">
                    {item.label}
                  </div>
                  <div className="truncate text-[10px] text-slate-500">
                    {item.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Demo Persona Switcher */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-3">
          <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <span className="inline-flex items-center gap-1">
              <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
              Demo Students
            </span>
            <button
              type="button"
              onClick={handleResetDemo}
              title="Reset current demo state"
              className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
          <div className="space-y-1.5">
            {Object.values(DEMO_PERSONAS).map((persona) => {
              const selected = state.activePersonaId === persona.profile.id;
              return (
                <button
                  key={persona.profile.id}
                  type="button"
                  onClick={() => handleSwitchPersona(persona.profile.id)}
                  className={`w-full rounded-xl border px-2.5 py-2 text-left text-xs transition ${
                    selected
                      ? "border-emerald-400/35 bg-emerald-500/10 text-white"
                      : "border-white/5 bg-slate-950/40 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <div className="font-semibold">{persona.profile.name}</div>
                  <div className="truncate text-[10px] text-slate-400">
                    {persona.dna.archetype} · {persona.profile.targetRoles[0]}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Readiness & AI Status */}
      <div className="space-y-2.5 border-t border-white/10 pt-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">Overall Readiness</span>
          <span className="font-mono font-bold text-emerald-300">
            {readiness}%
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-emerald-400 transition-all duration-500"
            style={{ width: `${readiness}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/60 px-2.5 py-2 text-[11px]">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                geminiConfigured === true
                  ? "bg-emerald-400"
                  : geminiConfigured === false
                  ? "bg-amber-400"
                  : "bg-slate-500"
              }`}
            />
            <span className="truncate text-slate-200">
              {geminiConfigured === true
                ? `Live Gemini (${geminiModel})`
                : geminiConfigured === false
                ? "Fallback Demo Mode"
                : "Checking AI Mode..."}
            </span>
          </div>
          <span className="shrink-0 rounded bg-white/5 px-1.5 py-0.5 font-mono text-[9px] uppercase text-slate-400">
            {geminiConfigured === true ? "LIVE" : "DEMO"}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#060913] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 overflow-y-auto border-r border-white/10 bg-[#090e1a] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 overflow-y-auto border-r border-white/10 bg-[#090e1a]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#060913]/85 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <div className="text-xs font-medium text-slate-400">
                {state.profile.university} · {state.profile.major}
              </div>
              <div className="text-sm font-semibold text-white">
                {NAV_ITEMS.find((n) => n.id === activeModule)?.label}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div
              title={
                geminiConfigured
                  ? `Server-side Gemini API (${geminiModel})`
                  : "Deterministic Fallback / Demo Mode (set GEMINI_API_KEY on server for live AI)"
              }
              className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold md:inline-flex ${
                geminiConfigured === true
                  ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
                  : "border-amber-400/30 bg-amber-500/10 text-amber-200"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  geminiConfigured === true ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
              {geminiConfigured === true ? "Live Gemini AI" : "Demo Mode"}
            </div>
            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-slate-900/70 px-3 py-1 text-xs sm:inline-flex">
              <span className="text-slate-400">Student:</span>
              <span className="font-semibold text-white">
                {state.profile.name}
              </span>
            </div>
            <div className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 font-mono text-xs font-semibold text-emerald-300">
              {readiness}% Ready
            </div>
          </div>
        </header>

        {/* Active Module Viewport */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {!hydrated ? (
            <div className="h-64 animate-pulse rounded-2xl border border-white/10 bg-[#0d1424]" />
          ) : (
            <div key={`${state.profile.id}-${resetNonce}`}>
              {activeModule === "overview" && (
                <OverviewModule
                  state={state}
                  onNavigate={setActiveModule}
                  onToggleMissionStep={handleToggleMissionStep}
                />
              )}
              {activeModule === "dna" && (
                <CareerDnaModule
                  profile={state.profile}
                  dna={state.dna}
                  skills={state.skills}
                  onApplyDnaResult={handleApplyDna}
                  onSimulateRole={(role) => {
                    setSimPreselectRole(role);
                    setActiveModule("simulator");
                  }}
                  onJumpToVerify={() => setActiveModule("verify")}
                  onAddNextStepsAsMissions={handleAddNextStepsAsMissions}
                />
              )}
              {activeModule === "simulator" && (
                <FutureSimulatorModule
                  profile={state.profile}
                  dna={state.dna}
                  skills={state.skills}
                  assessmentHistory={state.assessmentHistory}
                  missions={state.missions}
                  simulation={state.lastSimulation}
                  savedSimulations={state.savedSimulations}
                  preselectedRole={simPreselectRole}
                  onSaveSimulation={handleSaveSimulation}
                  onBookmarkScenario={handleBookmarkScenario}
                  onDeleteScenario={handleDeleteScenario}
                  onJumpToMissions={() => setActiveModule("missions")}
                  onJumpToVerify={() => setActiveModule("verify")}
                />
              )}
              {activeModule === "verify" && (
                <SkillVerificationModule
                  profile={state.profile}
                  dna={state.dna}
                  skills={state.skills}
                  assessmentHistory={state.assessmentHistory}
                  credentials={state.credentials}
                  onAddSkill={handleAddSkill}
                  onAssessmentEvaluated={handleAssessmentEvaluated}
                  onCreateMissionFromEval={handleCreateMissionFromEval}
                />
              )}
              {activeModule === "missions" && (
                <AdaptiveMissionsModule
                  state={state}
                  onToggleStep={handleToggleMissionStep}
                  onStartMission={handleStartMission}
                  onAddMissions={handleAddMissions}
                  onDeleteMission={handleDeleteMission}
                  onJumpToVerify={() => setActiveModule("verify")}
                />
              )}
              {activeModule === "internships" && (
                <InternshipReadinessModule
                  profile={state.profile}
                  skills={state.skills}
                  customInternships={state.customInternships}
                  prepPlans={state.prepPlans}
                  onAddCustomInternship={handleAddCustomInternship}
                  onSavePrepPlan={handleSavePrepPlan}
                  onAddPrepPlanToMissions={handleAddPrepPlanToMissions}
                  onJumpToVerify={() => setActiveModule("verify")}
                />
              )}
            </div>
          )}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed right-4 bottom-4 z-50 rounded-xl border border-indigo-400/30 bg-slate-900/95 px-4 py-2.5 text-xs font-medium text-white shadow-2xl backdrop-blur">
          {toast}
        </div>
      )}
    </div>
  );
}
