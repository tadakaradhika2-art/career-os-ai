"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Award,
  Briefcase,
  CheckCircle2,
  Copy,
  FileWarning,
  Info,
  Loader2,
  MapPin,
  Plus,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SEEDED_INTERNSHIPS } from "@/data/demo-data";
import { computeInternshipMatch } from "@/lib/storage";
import {
  InternshipListing,
  InternshipPrepPlan,
  SkillItem,
  StudentProfile,
} from "@/types/career";
import { ReadinessRing } from "./Charts";

interface InternshipReadinessModuleProps {
  profile: StudentProfile;
  skills: SkillItem[];
  customInternships: InternshipListing[];
  prepPlans: Record<string, InternshipPrepPlan>;
  onAddCustomInternship: (listing: InternshipListing) => void;
  onSavePrepPlan: (plan: InternshipPrepPlan) => void;
  onAddPrepPlanToMissions: (plan: InternshipPrepPlan) => void;
  onJumpToVerify: () => void;
}

export function InternshipReadinessModule({
  profile,
  skills,
  customInternships,
  prepPlans,
  onAddCustomInternship,
  onSavePrepPlan,
  onAddPrepPlanToMissions,
  onJumpToVerify,
}: InternshipReadinessModuleProps) {
  const allInternships = useMemo(
    () => [...customInternships, ...SEEDED_INTERNSHIPS],
    [customInternships]
  );

  const ranked = useMemo(
    () =>
      allInternships
        .map((internship) => ({
          internship,
          ...computeInternshipMatch(internship, skills, profile),
        }))
        .sort((a, b) => b.matchScore - a.matchScore),
    [allInternships, skills, profile]
  );

  const [trackFilter, setTrackFilter] = useState<string>("All");
  const filteredRanked = useMemo(
    () =>
      trackFilter === "All"
        ? ranked
        : ranked.filter((r) => r.internship.track === trackFilter),
    [ranked, trackFilter]
  );

  const [selectedId, setSelectedId] = useState<string>(
    ranked[0]?.internship.id || SEEDED_INTERNSHIPS[0].id
  );
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [addedMissionForId, setAddedMissionForId] = useState<string | null>(
    null
  );
  const detailRef = useRef<HTMLDivElement | null>(null);

  // Custom JD form state
  const [customCompany, setCustomCompany] = useState("");
  const [customRole, setCustomRole] = useState("");
  const [customReqSkills, setCustomReqSkills] = useState("");
  const [customExp, setCustomExp] = useState("");
  const [customDesc, setCustomDesc] = useState("");

  const activeEntry =
    filteredRanked.find((r) => r.internship.id === selectedId) ||
    filteredRanked[0] ||
    ranked[0];
  const activePlan = activeEntry
    ? prepPlans[activeEntry.internship.id]
    : undefined;

  const tracks = useMemo(
    () => [
      "All",
      ...Array.from(new Set(allInternships.map((i) => i.track))),
    ],
    [allInternships]
  );

  const handleSelectInternship = (id: string) => {
    setSelectedId(id);
    setErrorMsg(null);
    setTimeout(() => {
      detailRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }, 50);
  };

  const handleGeneratePlan = async () => {
    if (!activeEntry) return;
    setLoadingPlan(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/internships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          skills,
          internship: activeEntry.internship,
        }),
      });
      if (!res.ok) throw new Error("Failed to generate plan");
      const plan = (await res.json()) as InternshipPrepPlan;
      onSavePrepPlan(plan);
    } catch {
      setErrorMsg("Could not generate preparation plan. Please retry.");
    } finally {
      setLoadingPlan(false);
    }
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customCompany.trim() || !customRole.trim()) return;
    const reqList = customReqSkills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const newListing: InternshipListing = {
      id: `custom-${Date.now()}`,
      company: customCompany.trim(),
      role: customRole.trim(),
      location: "Custom Listing",
      stipend: "Competitive",
      deadline: "Custom",
      track: profile.targetRoles[0] || "Full Stack Developer",
      requiredSkills:
        reqList.length > 0 ? reqList : ["Python", "TypeScript", "REST APIs"],
      preferredSkills: ["System Design", "SQL & Data Modeling"],
      requiredExperience:
        customExp.trim() ||
        "1+ applied project demonstrating required stack",
      description:
        customDesc.trim() ||
        "Custom target internship added for verified-weighted matching and 4-week preparation planning.",
    };
    onAddCustomInternship(newListing);
    setTrackFilter("All");
    setSelectedId(newListing.id);
    setCustomCompany("");
    setCustomRole("");
    setCustomReqSkills("");
    setCustomExp("");
    setCustomDesc("");
    setShowCustomForm(false);
  };

  const handleCopyPitch = async (text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedPitch(true);
      setTimeout(() => setCopiedPitch(false), 2000);
    } catch {
      setCopiedPitch(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Internship Intelligence & Readiness
          </h1>
          <p className="text-sm text-slate-400">
            Matches internship requirements against your profile, prioritizing
            Verified Passport skills over self-reported skills and exposing
            experience & eligibility gaps.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCustomForm((v) => !v)}
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
        >
          <Plus className="h-3.5 w-3.5 text-indigo-300" />
          Add Custom Internship
        </button>
      </div>

      {/* Track Filters */}
      <div className="flex flex-wrap gap-1.5">
        {tracks.map((tr) => (
          <button
            key={tr}
            type="button"
            onClick={() => setTrackFilter(tr)}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
              trackFilter === tr
                ? "bg-indigo-500 text-white"
                : "border border-white/10 bg-[#0d1424] text-slate-400 hover:text-white"
            }`}
          >
            {tr}
          </button>
        ))}
      </div>

      {showCustomForm && (
        <form
          onSubmit={handleAddCustom}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-indigo-500/30 bg-[#0d1424] p-5 md:grid-cols-2"
        >
          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold text-white">
              Analyze Any Real Internship Posting
            </h2>
          </div>
          <input
            value={customCompany}
            onChange={(e) => setCustomCompany(e.target.value)}
            placeholder="Company (e.g. Stripe)"
            required
            className="rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-indigo-400"
          />
          <input
            value={customRole}
            onChange={(e) => setCustomRole(e.target.value)}
            placeholder="Role Title (e.g. Backend Developer Intern)"
            required
            className="rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-indigo-400"
          />
          <input
            value={customReqSkills}
            onChange={(e) => setCustomReqSkills(e.target.value)}
            placeholder="Required Skills (comma-separated: Python, SQL, REST APIs)"
            className="rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-indigo-400"
          />
          <input
            value={customExp}
            onChange={(e) => setCustomExp(e.target.value)}
            placeholder="Required Experience (e.g. 1+ REST API project)"
            className="rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-indigo-400"
          />
          <textarea
            rows={2}
            value={customDesc}
            onChange={(e) => setCustomDesc(e.target.value)}
            placeholder="Paste job description summary..."
            className="rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-indigo-400 md:col-span-2"
          />
          <div className="flex justify-end gap-2 md:col-span-2">
            <button
              type="button"
              onClick={() => setShowCustomForm(false)}
              className="rounded-xl px-3 py-1.5 text-xs text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-500 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-400"
            >
              Match & Add Role
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left List */}
        <div className="space-y-3 xl:col-span-5">
          {filteredRanked.map(
            ({
              internship,
              matchScore,
              verifiedMatchedSkills,
              selfReportedMatchedSkills,
              missingSkills,
            }) => {
              const selected = activeEntry?.internship.id === internship.id;
              const badgeColor =
                matchScore >= 78
                  ? "text-emerald-300 bg-emerald-500/15 border-emerald-400/30"
                  : matchScore >= 58
                  ? "text-indigo-300 bg-indigo-500/15 border-indigo-400/30"
                  : "text-amber-300 bg-amber-500/15 border-amber-400/30";

              return (
                <button
                  key={internship.id}
                  type="button"
                  onClick={() => handleSelectInternship(internship.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    selected
                      ? "border-indigo-400 bg-indigo-950/30"
                      : "border-white/10 bg-[#0d1424] hover:border-white/25"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-indigo-300">
                        {internship.company} · {internship.track}
                      </div>
                      <h3 className="mt-0.5 text-sm font-bold text-white">
                        {internship.role}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {internship.location}
                        </span>
                        <span>{internship.stipend}</span>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-xs font-bold ${badgeColor}`}
                    >
                      {matchScore}%
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex flex-wrap gap-2">
                      <span className="text-emerald-300">
                        {verifiedMatchedSkills.length} verified
                      </span>
                      <span className="text-slate-400">
                        {selfReportedMatchedSkills.length} self-reported
                      </span>
                      <span className="text-amber-300">
                        {missingSkills.length} missing
                      </span>
                    </div>
                    <span className="text-slate-500">
                      {internship.deadline}
                    </span>
                  </div>
                </button>
              );
            }
          )}
        </div>

        {/* Right Detail & 4-Week Prep Plan */}
        {activeEntry && (
          <div
            ref={detailRef}
            className="space-y-5 rounded-2xl border border-white/10 bg-[#0d1424] p-5 xl:col-span-7"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
                  <Briefcase className="h-3.5 w-3.5" />
                  {activeEntry.internship.company} ·{" "}
                  {activeEntry.internship.track}
                </div>
                <h2 className="text-xl font-bold text-white">
                  {activeEntry.internship.role}
                </h2>
                <p className="text-xs leading-relaxed text-slate-300">
                  {activeEntry.internship.description}
                </p>
              </div>
              <div className="shrink-0">
                <ReadinessRing
                  value={activeEntry.matchScore}
                  size={96}
                  strokeWidth={8}
                  label="Match"
                  accent={activeEntry.matchScore >= 75 ? "emerald" : "indigo"}
                />
              </div>
            </div>

            {/* Why It Matches / Does Not Match (Req #5) */}
            <div className="rounded-xl border border-indigo-500/25 bg-indigo-950/20 p-3.5 text-xs text-slate-200">
              <div className="mb-1 flex items-center gap-1.5 font-semibold text-indigo-300">
                <Info className="h-3.5 w-3.5" />
                Why This Role Matches (or Has Gaps)
              </div>
              <p className="leading-relaxed">{activeEntry.matchExplanation}</p>
            </div>

            {/* 3-Column Skill Breakdown: Verified vs Self-Reported vs Missing */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/15 p-3.5">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                  Verified Matches ({activeEntry.verifiedMatchedSkills.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeEntry.verifiedMatchedSkills.length > 0 ? (
                    activeEntry.verifiedMatchedSkills.map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200"
                      >
                        ✓ {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-[11px] text-slate-400">
                      None verified yet — verified skills weigh highest.
                    </span>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-indigo-500/25 bg-indigo-950/15 p-3.5">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
                  <ShieldAlert className="h-4 w-4" />
                  Self-Reported ({activeEntry.selfReportedMatchedSkills.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeEntry.selfReportedMatchedSkills.length > 0 ? (
                    activeEntry.selfReportedMatchedSkills.map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[11px] text-indigo-200"
                      >
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-[11px] text-slate-400">
                      No unverified matching skills.
                    </span>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-amber-500/25 bg-amber-950/15 p-3.5">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                  Missing Skills ({activeEntry.missingSkills.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeEntry.missingSkills.length > 0 ? (
                    activeEntry.missingSkills.map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] text-amber-200"
                      >
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-[11px] text-emerald-300">
                      Zero missing skills!
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Required Experience & Eligibility Gaps */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3.5 text-xs">
                <div className="mb-1 flex items-center gap-1.5 font-semibold text-white">
                  <Award className="h-3.5 w-3.5 text-violet-300" />
                  Required Experience
                </div>
                <p className="text-slate-300">
                  {activeEntry.requiredExperience}
                </p>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  <strong>Your background:</strong>{" "}
                  {profile.experienceSummary ||
                    profile.projectsSummary ||
                    "No projects listed yet."}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3.5 text-xs">
                <div className="mb-1 flex items-center gap-1.5 font-semibold text-white">
                  <FileWarning className="h-3.5 w-3.5 text-amber-300" />
                  Eligibility & Readiness Gaps
                </div>
                {activeEntry.eligibilityGaps.length > 0 ? (
                  <ul className="space-y-1 text-slate-300">
                    {activeEntry.eligibilityGaps.map((gap) => (
                      <li key={gap}>• {gap}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-emerald-300">
                    No standing or experience eligibility blockers spotted.
                  </p>
                )}
              </div>
            </div>

            {activeEntry.selfReportedMatchedSkills.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-950/20 px-3.5 py-2.5 text-xs">
                <span className="text-emerald-200">
                  Verify{" "}
                  <strong>
                    {activeEntry.selfReportedMatchedSkills.slice(0, 2).join(", ")}
                  </strong>{" "}
                  to boost this match score with proven Passport credentials.
                </span>
                <button
                  type="button"
                  onClick={onJumpToVerify}
                  className="inline-flex items-center gap-1 font-semibold text-emerald-300 hover:text-emerald-200"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verify Now →
                </button>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
                {errorMsg}
              </div>
            )}

            {/* Generate 4-Week AI Prep Plan CTA */}
            <button
              type="button"
              onClick={handleGeneratePlan}
              disabled={loadingPlan}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:from-indigo-400 hover:to-violet-400 disabled:opacity-60"
            >
              {loadingPlan ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Building Personalized 4-Week Prep Plan...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {activePlan
                    ? "Refresh Personalized 4-Week Prep Plan"
                    : "Generate Personalized 4-Week Prep Plan"}
                </>
              )}
            </button>

            {/* Generated 4-Week Prep Plan */}
            {activePlan && (
              <div className="space-y-4 pt-1">
                <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/15 p-3.5 text-xs text-emerald-100">
                  <strong>Readiness Verdict:</strong>{" "}
                  {activePlan.readinessVerdict}
                </div>

                <div>
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Personalized 4-Week Execution Plan
                    </h3>
                    <button
                      type="button"
                      disabled={addedMissionForId === activePlan.internshipId}
                      onClick={() => {
                        onAddPrepPlanToMissions(activePlan);
                        setAddedMissionForId(activePlan.internshipId);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-500 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-400 disabled:bg-emerald-600"
                    >
                      {addedMissionForId === activePlan.internshipId ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          Added to Missions
                        </>
                      ) : (
                        <>
                          <Plus className="h-3 w-3" />
                          Send 4-Week Plan to Missions
                        </>
                      )}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {activePlan.weeklyPlan.map((wk) => (
                      <div
                        key={wk.week}
                        className="rounded-xl border border-white/10 bg-slate-900/60 p-3"
                      >
                        <div className="text-[11px] font-bold text-indigo-300">
                          {wk.week} · {wk.focus}
                        </div>
                        <p className="mt-1 text-xs text-slate-300">
                          {wk.deliverable}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div>
                    <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Resume & Project Tweaks
                    </h3>
                    <ul className="space-y-1.5 text-xs text-slate-200">
                      {activePlan.resumeTweaks.map((tweak) => (
                        <li
                          key={tweak}
                          className="flex items-start gap-2 rounded-lg bg-slate-900/50 px-3 py-2"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                          <span>{tweak}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {activePlan.interviewFocus &&
                    activePlan.interviewFocus.length > 0 && (
                      <div>
                        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Interview Focus Topics
                        </h3>
                        <ul className="space-y-1.5 text-xs text-slate-200">
                          {activePlan.interviewFocus.map((topic) => (
                            <li
                              key={topic}
                              className="flex items-start gap-2 rounded-lg bg-slate-900/50 px-3 py-2"
                            >
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                              <span>{topic}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>

                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-3.5">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                      <Send className="h-3.5 w-3.5 text-emerald-400" />
                      Recruiter / Engineer Outreach Pitch
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyPitch(activePlan.outreachPitch)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-white/10"
                    >
                      <Copy className="h-3 w-3" />
                      {copiedPitch ? "Copied!" : "Copy"}
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">
                    {activePlan.outreachPitch}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
