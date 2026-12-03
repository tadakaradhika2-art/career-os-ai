"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Dna,
  Info,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import {
  CareerDna,
  CareerTrackFit,
  SkillItem,
  StudentProfile,
} from "@/types/career";
import { CareerDnaWizard } from "./CareerDnaWizard";
import { DnaRadarChart } from "./Charts";

interface CareerDnaModuleProps {
  profile: StudentProfile;
  dna: CareerDna;
  skills: SkillItem[];
  onApplyDnaResult: (
    updatedProfile: StudentProfile,
    newDna: CareerDna,
    mergedSkills: SkillItem[],
    poweredBy: "gemini" | "fallback"
  ) => void;
  onSimulateRole: (role: string) => void;
  onJumpToVerify: () => void;
  onAddNextStepsAsMissions: (role: string, steps: string[]) => void;
}

export function CareerDnaModule({
  profile,
  dna,
  skills,
  onApplyDnaResult,
  onSimulateRole,
  onJumpToVerify,
  onAddNextStepsAsMissions,
}: CareerDnaModuleProps) {
  const [mode, setMode] = useState<"report" | "wizard">("report");
  const [freshMode, setFreshMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>(
    dna.recommendedTracks[0]?.role || ""
  );
  const [addedStepsForRole, setAddedStepsForRole] = useState<string | null>(
    null
  );

  useEffect(() => {
    setSelectedRole(dna.recommendedTracks[0]?.role || "");
    setAddedStepsForRole(null);
  }, [dna]);

  const activeTrack: CareerTrackFit | undefined =
    dna.recommendedTracks.find((t) => t.role === selectedRole) ||
    dna.recommendedTracks[0];

  const handleWizardSubmit = async (
    updatedProfile: StudentProfile,
    submittedSkills: SkillItem[],
    isFresh: boolean
  ) => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/dna", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: updatedProfile,
          existingSkills: submittedSkills,
        }),
      });
      if (!res.ok) throw new Error("Failed to analyze Career DNA");
      const data = await res.json();
      onApplyDnaResult(
        updatedProfile,
        data.dna,
        data.skills,
        data.poweredBy || "fallback"
      );
      setFreshMode(isFresh ? false : false);
      setMode("report");
    } catch {
      setErrorMsg("Unable to generate Career DNA report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const verifiedSkills = skills.filter((s) => s.verified);
  const selfReportedSkills = skills.filter((s) => !s.verified);

  const interestProfile =
    dna.interestProfile && dna.interestProfile.length > 0
      ? dna.interestProfile
      : profile.interests.slice(0, 4).map((area, idx) => ({
          area,
          affinity: Math.max(65, 90 - idx * 8),
          signal: "Profile interest signal",
        }));

  const modeBadgeLabel =
    dna.poweredBy === "gemini"
      ? "Gemini AI Analysis"
      : dna.poweredBy === "demo"
      ? "Demo Student Baseline"
      : "Assessment Computed (Fallback Model)";

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Career DNA & Student Discovery
          </h1>
          <p className="text-sm text-slate-400">
            Multi-step student onboarding, interactive career assessment, and
            personalized Career DNA intelligence report.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setFreshMode(false);
              setErrorMsg(null);
              setMode(mode === "wizard" ? "report" : "wizard");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/35 bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/25"
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            {mode === "wizard"
              ? "View DNA Report"
              : "Edit Onboarding & Assessment"}
          </button>

          <button
            type="button"
            onClick={() => {
              setFreshMode(true);
              setErrorMsg(null);
              setMode("wizard");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-emerald-500 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:from-indigo-400 hover:to-emerald-400"
          >
            <UserPlus className="h-3.5 w-3.5" />
            New Student Onboarding
          </button>
        </div>
      </div>

      {mode === "wizard" ? (
        <CareerDnaWizard
          key={`${profile.id}-${freshMode ? "fresh" : "edit"}`}
          initialProfile={profile}
          initialSkills={skills}
          freshMode={freshMode}
          submitting={submitting}
          errorMsg={errorMsg}
          onCancel={() => setMode("report")}
          onSubmit={handleWizardSubmit}
        />
      ) : (
        <div className="space-y-6">
          {/* Transparency & Score Basis Banner (Req #10) */}
          <div className="flex flex-col justify-between gap-2 rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-xs sm:flex-row sm:items-center">
            <div className="flex items-start gap-2 text-slate-300">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300" />
              <span>
                {dna.scoreBasisNote ||
                  "Career DNA fit scores estimate alignment from your onboarding profile & assessment answers; only Verified skills represent graded assessments."}
              </span>
            </div>
            <span className="shrink-0 self-start rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-200 sm:self-center">
              {modeBadgeLabel}
            </span>
          </div>

          {/* Archetype Overview + 6-Axis Radar */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="flex flex-col justify-between space-y-5 rounded-2xl border border-white/10 bg-[#0d1424] p-5 xl:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                    <Dna className="h-3.5 w-3.5" />
                    Archetype: {dna.archetype}
                  </span>
                  {profile.academicYear && (
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300">
                      {profile.academicYear} · {profile.major}
                    </span>
                  )}
                  {profile.preferredWorkStyle && (
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-indigo-200">
                      {profile.preferredWorkStyle}
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-xl font-bold text-white">
                  {dna.headline}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {dna.summary}
                </p>

                {profile.careerGoals && (
                  <div className="mt-3 rounded-xl border border-white/10 bg-slate-900/60 px-3.5 py-2.5 text-xs text-slate-300">
                    <strong className="text-white">Stated Goal:</strong>{" "}
                    {profile.careerGoals}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {dna.dimensions.map((d) => (
                  <div
                    key={d.label}
                    className="rounded-xl border border-white/5 bg-slate-900/50 p-2.5"
                  >
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-200">
                        {d.label}
                      </span>
                      <span className="font-mono font-semibold text-indigo-300">
                        {d.score}/100
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-500"
                        style={{ width: `${d.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#0d1424] p-5 xl:col-span-5">
              <div className="mb-2 w-full">
                <h3 className="text-sm font-semibold text-white">
                  6-Axis Capability Radar
                </h3>
                <p className="text-xs text-slate-400">
                  Hover nodes to inspect dimension insights
                </p>
              </div>
              <DnaRadarChart dimensions={dna.dimensions} />
            </div>
          </div>

          {/* Top Strengths + Interest Profile + Current Skill Profile */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Top Strengths & Growth Areas */}
            <div className="space-y-4 lg:col-span-4">
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-950/15 p-4">
                <h3 className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Top Strengths
                </h3>
                <ul className="space-y-2 text-xs text-slate-200">
                  {dna.strengths.map((s) => (
                    <li key={s} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-amber-500/20 bg-amber-950/15 p-4">
                <h3 className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-amber-300">
                  <AlertCircle className="h-4 w-4" />
                  Growth Focus Areas
                </h3>
                <ul className="space-y-2 text-xs text-slate-200">
                  {dna.growthAreas.map((g) => (
                    <li key={g} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Interest Profile Chart */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1424] p-5 lg:col-span-4">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                    <BarChart3 className="h-4 w-4 text-violet-400" />
                    Interest Profile
                  </h3>
                  <p className="text-xs text-slate-400">
                    Domain affinity from onboarding & assessment
                  </p>
                </div>
              </div>

              <div className="space-y-3.5">
                {interestProfile.map((item) => (
                  <div key={item.area} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-white">
                        {item.area}
                      </span>
                      <span className="font-mono text-violet-300">
                        {item.affinity}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-400 transition-all duration-500"
                        style={{ width: `${item.affinity}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-400">{item.signal}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Current Skill Profile (Verified vs Self-Reported) */}
            <div className="rounded-2xl border border-white/10 bg-[#0d1424] p-5 lg:col-span-4">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    Current Skill Profile
                  </h3>
                  <p className="text-xs text-slate-400">
                    {verifiedSkills.length} verified ·{" "}
                    {selfReportedSkills.length} self-reported
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onJumpToVerify}
                  className="text-xs font-semibold text-emerald-300 hover:text-emerald-200"
                >
                  Verify →
                </button>
              </div>

              <div className="max-h-[260px] space-y-2.5 overflow-y-auto pr-1">
                {skills.map((sk) => (
                  <div
                    key={sk.id}
                    className="rounded-xl border border-white/5 bg-slate-900/60 p-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-white">{sk.name}</span>
                      <div className="flex items-center gap-1.5">
                        {sk.verified ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                            <ShieldCheck className="h-3 w-3" /> Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                            <ShieldAlert className="h-2.5 w-2.5" /> Self-reported
                          </span>
                        )}
                        <span className="font-mono text-slate-200">
                          {sk.proficiency}%
                        </span>
                      </div>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full ${
                          sk.verified ? "bg-emerald-400" : "bg-indigo-400/80"
                        }`}
                        style={{ width: `${sk.proficiency}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Three Career Recommendations + Interactive Gaps & Next Steps */}
          <div className="space-y-4 rounded-2xl border border-white/10 bg-[#0d1424] p-5">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h3 className="flex items-center gap-2 text-base font-semibold text-white">
                  <TrendingUp className="h-4 w-4 text-indigo-400" />
                  Top 3 Career Recommendations
                </h3>
                <p className="text-xs text-slate-400">
                  Select a career recommendation to inspect its specific skill
                  gaps and personalized next steps.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {dna.recommendedTracks.slice(0, 3).map((track, idx) => {
                const isSelected = activeTrack?.role === track.role;
                return (
                  <div
                    key={track.role}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedRole(track.role)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedRole(track.role);
                      }
                    }}
                    className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? "border-indigo-400 bg-indigo-950/35 shadow-lg shadow-indigo-500/10"
                        : "border-white/10 bg-slate-900/60 hover:border-white/25"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                          #{idx + 1} Match
                        </span>
                        <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 font-mono text-xs font-bold text-indigo-200">
                          {track.fitScore}% fit
                        </span>
                      </div>
                      <h4 className="mt-1.5 text-base font-bold text-white">
                        {track.role}
                      </h4>
                      <div className="mt-0.5 text-[11px] font-medium text-emerald-400">
                        {track.growthOutlook}
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                        {track.reason}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                      <span
                        className={
                          isSelected
                            ? "font-semibold text-indigo-300"
                            : "text-slate-400"
                        }
                      >
                        {isSelected ? "Inspecting gaps below" : "Click to inspect"}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSimulateRole(track.role);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-500"
                      >
                        <Compass className="h-3 w-3" />
                        Simulate
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Career: Skill Gaps + Personalized Next Steps */}
            {activeTrack && (
              <div className="grid grid-cols-1 gap-5 rounded-2xl border border-indigo-500/25 bg-slate-950/50 p-5 lg:grid-cols-12">
                {/* Skill Gaps */}
                <div className="space-y-3 lg:col-span-6">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-white">
                      Skill Gaps for {activeTrack.role}
                    </h4>
                    <button
                      type="button"
                      onClick={onJumpToVerify}
                      className="text-xs font-semibold text-emerald-300 hover:text-emerald-200"
                    >
                      Verify Skills →
                    </button>
                  </div>

                  {activeTrack.skillGaps && activeTrack.skillGaps.length > 0 ? (
                    <div className="space-y-2.5">
                      {activeTrack.skillGaps.map((gap) => {
                        const statusStyle =
                          gap.status === "missing"
                            ? "border-rose-400/30 bg-rose-500/15 text-rose-300"
                            : gap.status === "unverified"
                            ? "border-indigo-400/30 bg-indigo-500/15 text-indigo-200"
                            : "border-amber-400/30 bg-amber-500/15 text-amber-300";
                        const statusText =
                          gap.status === "missing"
                            ? "Missing Skill"
                            : gap.status === "unverified"
                            ? "Needs Verification"
                            : "Boost Proficiency";

                        return (
                          <div
                            key={gap.skill}
                            className="rounded-xl border border-white/10 bg-slate-900/70 p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-white">
                                {gap.skill}
                              </span>
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusStyle}`}
                              >
                                {statusText}
                              </span>
                            </div>
                            <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-400">
                              <span>Current: {gap.currentLevel}%</span>
                              <span>·</span>
                              <span>Target: {gap.targetLevel}%</span>
                            </div>
                            <p className="mt-1 text-xs text-slate-300">
                              {gap.actionHint}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-3 text-xs text-emerald-200">
                      Your tracked skills cover the core baseline for{" "}
                      {activeTrack.role}. Run Skill Verification to prove them!
                    </div>
                  )}
                </div>

                {/* Personalized Next Steps */}
                <div className="flex flex-col justify-between space-y-4 lg:col-span-6">
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-white">
                      Personalized Next Steps
                    </h4>
                    <ul className="space-y-2">
                      {(
                        activeTrack.nextSteps &&
                        activeTrack.nextSteps.length > 0
                          ? activeTrack.nextSteps
                          : dna.personalizedNextSteps ?? dna.growthAreas
                      ).map((step, i) => (
                        <li
                          key={step}
                          className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-slate-900/70 p-3 text-xs text-slate-200"
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 font-mono text-[11px] font-bold text-indigo-300">
                            {i + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={addedStepsForRole === activeTrack.role}
                      onClick={() => {
                        const steps =
                          activeTrack.nextSteps &&
                          activeTrack.nextSteps.length > 0
                            ? activeTrack.nextSteps
                            : dna.personalizedNextSteps ?? dna.growthAreas;
                        onAddNextStepsAsMissions(activeTrack.role, steps);
                        setAddedStepsForRole(activeTrack.role);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-400 disabled:bg-emerald-600"
                    >
                      {addedStepsForRole === activeTrack.role ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Added to Adaptive Missions
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          Add Next Steps to Missions
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onSimulateRole(activeTrack.role)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                      Simulate {activeTrack.role}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
