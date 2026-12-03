"use client";

import React, { useState } from "react";
import {
  Award,
  Calendar,
  CheckCircle2,
  FileCheck2,
  Info,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";
import {
  AssessmentHistoryItem,
  SkillCredential,
  SkillItem,
} from "@/types/career";

interface SkillPassportViewProps {
  studentName: string;
  skills: SkillItem[];
  credentials: SkillCredential[];
  history: AssessmentHistoryItem[];
  onAssessSkill: (skill: SkillItem) => void;
}

export function SkillPassportView({
  studentName,
  skills,
  credentials,
  history,
  onAssessSkill,
}: SkillPassportViewProps) {
  const [selectedCredential, setSelectedCredential] =
    useState<SkillCredential | null>(null);

  const verifiedSkills = skills.filter((s) => s.verified);
  const assessedUnverified = skills.filter(
    (s) => !s.verified && (s.assessmentAttempts ?? 0) > 0
  );
  const selfReportedOnly = skills.filter(
    (s) => !s.verified && (s.assessmentAttempts ?? 0) === 0
  );

  const getCredentialForSkill = (skillName: string) =>
    credentials.find(
      (c) => c.skillName.toLowerCase() === skillName.toLowerCase()
    );

  return (
    <div className="space-y-6">
      {/* Passport Header & Integrity Notice */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-indigo-500/25 bg-gradient-to-r from-indigo-950/50 via-[#0d1424] to-emerald-950/25 p-5 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
            <Award className="h-4 w-4" />
            CareerOS Verified Skill Passport · {studentName}
          </div>
          <h2 className="mt-1 text-lg font-bold text-white">
            {verifiedSkills.length} Verified · {assessedUnverified.length}{" "}
            Assessed · {selfReportedOnly.length} Self-Reported
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
            <Info className="h-3.5 w-3.5 shrink-0 text-indigo-300" />
            Verified status is awarded strictly after passing a CareerOS rubric
            assessment (70%+). Credentials represent internal platform
            verification, not third-party certifications.
          </p>
        </div>
      </div>

      {/* Section 1: Verified Skills & Credentials */}
      <div className="space-y-3">
        <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-300">
          <ShieldCheck className="h-4 w-4" />
          Verified Credentials ({verifiedSkills.length})
        </h3>

        {verifiedSkills.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-emerald-500/25 bg-emerald-950/10 p-6 text-center text-xs text-slate-300">
            No verified credentials earned yet. Pass any Skill Verification
            assessment with <strong>70%+</strong> and 3+ strong answers to
            mint your first Passport credential.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {verifiedSkills.map((sk) => {
              const cred = getCredentialForSkill(sk.name);
              return (
                <div
                  key={sk.id}
                  className="flex flex-col justify-between rounded-2xl border border-emerald-500/35 bg-gradient-to-br from-emerald-950/25 to-[#0d1424] p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                          {sk.verificationLevel || "Intermediate"} Level
                        </span>
                        <h4 className="mt-0.5 text-base font-bold text-white">
                          {sk.name}
                        </h4>
                      </div>
                      <span className="rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-200">
                        {sk.verificationScore ?? sk.proficiency}/100
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-400">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>
                        Verified{" "}
                        {sk.lastVerifiedAt
                          ? new Date(sk.lastVerifiedAt).toLocaleDateString()
                          : "Recently"}
                      </span>
                    </div>

                    {cred && (
                      <p className="mt-2 line-clamp-2 text-xs text-slate-300">
                        {cred.evidenceSummary}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex gap-2">
                    {cred && (
                      <button
                        type="button"
                        onClick={() => setSelectedCredential(cred)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/30"
                      >
                        <FileCheck2 className="h-3.5 w-3.5" />
                        View Credential
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onAssessSkill(sk)}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                    >
                      Level Up
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Assessed (Not Yet Verified) */}
      <div className="space-y-3">
        <h3 className="flex items-center gap-2 text-sm font-bold text-amber-300">
          <TrendingUp className="h-4 w-4" />
          Assessed — In Progress ({assessedUnverified.length})
        </h3>

        {assessedUnverified.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#0d1424] px-4 py-3 text-xs text-slate-400">
            No skills currently awaiting a passing retake.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {assessedUnverified.map((sk) => (
              <div
                key={sk.id}
                className="flex flex-col justify-between rounded-2xl border border-amber-500/30 bg-amber-950/15 p-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-white">{sk.name}</h4>
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 font-mono text-xs font-semibold text-amber-200">
                      Last: {sk.verificationScore ?? sk.proficiency}%
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Attempts: {sk.assessmentAttempts} · Pass criteria: 70%+
                  </p>
                  {sk.aiFeedback && (
                    <p className="mt-2 line-clamp-2 text-xs text-slate-300">
                      {sk.aiFeedback}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onAssessSkill(sk)}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500/20 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/30"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Retake Verification
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 3: Self-Reported (Unassessed) */}
      <div className="space-y-3">
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-300">
          <ShieldAlert className="h-4 w-4 text-slate-400" />
          Self-Reported Skills — Unverified ({selfReportedOnly.length})
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {selfReportedOnly.map((sk) => (
            <div
              key={sk.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0d1424] px-4 py-3"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-white">
                  {sk.name}
                </div>
                <div className="text-[11px] text-slate-400">
                  Self-reported familiarity: {sk.proficiency}%
                </div>
              </div>
              <button
                type="button"
                onClick={() => onAssessSkill(sk)}
                className="shrink-0 rounded-lg border border-indigo-400/30 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
              >
                Verify
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Credential Inspection Modal */}
      {selectedCredential && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-emerald-400/40 bg-[#0d1424] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  CareerOS Skill Credential
                </div>
                <h3 className="mt-1 text-xl font-bold text-white">
                  {selectedCredential.skillName} ({selectedCredential.level})
                </h3>
                <p className="text-xs text-slate-400">
                  Awarded to {studentName} · ID: {selectedCredential.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCredential(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Close credential dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-3">
                  <div className="text-slate-400">Verified Score</div>
                  <div className="mt-0.5 font-mono text-lg font-bold text-emerald-300">
                    {selectedCredential.score}/100
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-3">
                  <div className="text-slate-400">Assessment Date</div>
                  <div className="mt-0.5 text-sm font-semibold text-white">
                    {new Date(selectedCredential.verifiedAt).toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-900/70 p-3">
                <div className="font-semibold text-white">
                  Assessment Evidence
                </div>
                <p className="mt-1 leading-relaxed text-slate-300">
                  {selectedCredential.evidenceSummary}
                </p>
                <p className="mt-1.5 font-mono text-[11px] text-indigo-300">
                  {selectedCredential.rubricSnapshot}
                </p>
              </div>

              <div className="rounded-xl border border-amber-500/20 bg-amber-950/15 px-3 py-2 text-[11px] text-amber-200">
                {selectedCredential.disclaimer}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Assessment History Summary Footer if empty */}
      {history.length > 0 && (
        <div className="rounded-xl border border-white/10 bg-slate-900/50 px-4 py-3 text-xs text-slate-300">
          Total recorded assessment attempts:{" "}
          <strong className="text-white">{history.length}</strong> · Pass rate:{" "}
          <strong className="text-emerald-300">
            {Math.round(
              (history.filter((h) => h.passed).length / history.length) * 100
            )}
            %
          </strong>
        </div>
      )}
    </div>
  );
}
