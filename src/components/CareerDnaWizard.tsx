"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  Compass,
  Loader2,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  ACADEMIC_YEARS,
  COMMON_SKILL_SUGGESTIONS,
  DEFAULT_ASSESSMENT_ANSWERS,
  DNA_ASSESSMENT_QUESTIONS,
  INTEREST_OPTIONS,
  WORK_STYLE_OPTIONS,
} from "@/data/career-dna-questions";
import {
  CareerDnaAssessmentAnswers,
  SkillItem,
  StudentProfile,
} from "@/types/career";

interface CareerDnaWizardProps {
  initialProfile: StudentProfile;
  initialSkills: SkillItem[];
  freshMode: boolean;
  submitting: boolean;
  errorMsg: string | null;
  onCancel: () => void;
  onSubmit: (
    profile: StudentProfile,
    skills: SkillItem[],
    freshMode: boolean
  ) => Promise<void>;
}

const STEPS = [
  { id: 1, title: "Education & Background", icon: BookOpen },
  { id: 2, title: "Interests, Skills & Goals", icon: Briefcase },
  { id: 3, title: "Career DNA Assessment", icon: Compass },
];

export function CareerDnaWizard({
  initialProfile,
  initialSkills,
  freshMode,
  submitting,
  errorMsg,
  onCancel,
  onSubmit,
}: CareerDnaWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Academic & Background
  const [name, setName] = useState(freshMode ? "" : initialProfile.name);
  const [university, setUniversity] = useState(
    freshMode ? "" : initialProfile.university
  );
  const [degreeLevel, setDegreeLevel] = useState(
    initialProfile.degreeLevel || "B.S."
  );
  const [major, setMajor] = useState(freshMode ? "" : initialProfile.major);
  const [academicYear, setAcademicYear] = useState(
    initialProfile.academicYear || "Junior (3rd Year)"
  );
  const [graduationYear, setGraduationYear] = useState(
    freshMode ? "2028" : initialProfile.graduationYear
  );
  const [bio, setBio] = useState(freshMode ? "" : initialProfile.bio);

  // Step 2: Interests, Skills, Experience, Work Style & Career Goals
  const [interests, setInterests] = useState<string[]>(
    freshMode ? ["Generative AI & Agents", "Full-Stack Web Apps"] : initialProfile.interests
  );
  const [customInterest, setCustomInterest] = useState("");
  const [skills, setSkills] = useState<SkillItem[]>(
    freshMode
      ? [
          {
            id: "sk-python",
            name: "Python",
            category: "Technical",
            proficiency: 65,
            verified: false,
          },
          {
            id: "sk-ts",
            name: "TypeScript",
            category: "Technical",
            proficiency: 60,
            verified: false,
          },
        ]
      : initialSkills
  );
  const [customSkillName, setCustomSkillName] = useState("");
  const [customSkillCategory, setCustomSkillCategory] =
    useState<SkillItem["category"]>("Technical");

  const [projectsSummary, setProjectsSummary] = useState(
    freshMode ? "" : initialProfile.projectsSummary
  );
  const [experienceSummary, setExperienceSummary] = useState(
    freshMode ? "" : initialProfile.experienceSummary || ""
  );
  const [preferredWorkStyle, setPreferredWorkStyle] = useState(
    initialProfile.preferredWorkStyle || WORK_STYLE_OPTIONS[0]
  );
  const [careerGoals, setCareerGoals] = useState(
    freshMode ? "" : initialProfile.careerGoals || ""
  );
  const [targetRolesText, setTargetRolesText] = useState(
    freshMode ? "AI / ML Engineer, Full-Stack Engineer" : initialProfile.targetRoles.join(", ")
  );

  // Step 3: Interactive Assessment
  const [answers, setAnswers] = useState<CareerDnaAssessmentAnswers>(
    freshMode
      ? structuredClone(DEFAULT_ASSESSMENT_ANSWERS)
      : initialProfile.assessmentAnswers
      ? structuredClone(initialProfile.assessmentAnswers)
      : structuredClone(DEFAULT_ASSESSMENT_ANSWERS)
  );

  const [validationError, setValidationError] = useState<string | null>(null);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleAddCustomInterest = () => {
    const trimmed = customInterest.trim();
    if (!trimmed) return;
    if (!interests.includes(trimmed)) {
      setInterests((prev) => [...prev, trimmed]);
    }
    setCustomInterest("");
  };

  const toggleSuggestedSkill = (
    skillName: string,
    category: SkillItem["category"]
  ) => {
    const exists = skills.find(
      (s) => s.name.toLowerCase() === skillName.toLowerCase()
    );
    if (exists) {
      // Keep verified skills protected from accidental removal unless user clicks trash
      if (!exists.verified) {
        setSkills((prev) =>
          prev.filter((s) => s.name.toLowerCase() !== skillName.toLowerCase())
        );
      }
      return;
    }
    setSkills((prev) => [
      ...prev,
      {
        id: `sk-${skillName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
        name: skillName,
        category,
        proficiency: 65,
        verified: false,
      },
    ]);
  };

  const handleAddCustomSkill = () => {
    const trimmed = customSkillName.trim();
    if (!trimmed) return;
    const exists = skills.some(
      (s) => s.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (!exists) {
      setSkills((prev) => [
        ...prev,
        {
          id: `sk-${Date.now()}`,
          name: trimmed,
          category: customSkillCategory,
          proficiency: 60,
          verified: false,
        },
      ]);
    }
    setCustomSkillName("");
  };

  const handleUpdateSkillProficiency = (id: string, value: number) => {
    setSkills((prev) =>
      prev.map((s) => (s.id === id ? { ...s, proficiency: value } : s))
    );
  };

  const handleRemoveSkill = (id: string) => {
    setSkills((prev) => prev.filter((s) => s.id !== id));
  };

  const goNext = () => {
    setValidationError(null);
    if (step === 1) {
      if (!name.trim() || !major.trim()) {
        setValidationError("Please enter your name and major to continue.");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (interests.length === 0) {
        setValidationError("Select at least one interest area.");
        return;
      }
      if (skills.length === 0) {
        setValidationError("Add at least one current skill.");
        return;
      }
      setStep(3);
    }
  };

  const handleSubmitWizard = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const updatedProfile: StudentProfile = {
      ...initialProfile,
      id: freshMode ? `custom-${Date.now()}` : initialProfile.id,
      xp: freshMode ? 0 : initialProfile.xp,
      streakDays: freshMode ? 1 : initialProfile.streakDays,
      name: name.trim() || "Student Explorer",
      university: university.trim() || "University",
      degreeLevel: degreeLevel.trim() || "B.S.",
      major: major.trim() || "Computer Science",
      academicYear,
      graduationYear: graduationYear.trim() || "2028",
      bio: bio.trim() || `${academicYear} studying ${major.trim() || "CS"}.`,
      interests,
      targetRoles: targetRolesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      projectsSummary:
        projectsSummary.trim() || "Academic coursework and personal builds.",
      experienceSummary: experienceSummary.trim(),
      preferredWorkStyle,
      careerGoals:
        careerGoals.trim() ||
        "Discover best-fit internships and close technical skill gaps.",
      assessmentAnswers: answers,
    };

    await onSubmit(updatedProfile, skills, freshMode);
  };

  return (
    <form
      onSubmit={handleSubmitWizard}
      className="space-y-6 rounded-2xl border border-indigo-500/25 bg-[#0d1424] p-5 sm:p-6"
    >
      {/* Stepper Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300">
            <Sparkles className="h-3 w-3" />
            {freshMode ? "New Student Onboarding" : "Career DNA Onboarding & Assessment"}
          </span>
          <h2 className="mt-1.5 text-xl font-bold text-white">
            Step {step} of 3: {STEPS[step - 1].title}
          </h2>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="self-start rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white"
        >
          Back to Report
        </button>
      </div>

      {/* Stepper Bar */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {STEPS.map((s) => {
          const Icon = s.icon;
          const isCurrent = step === s.id;
          const isDone = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                if (s.id < step) setStep(s.id as 1 | 2 | 3);
              }}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                isCurrent
                  ? "border-indigo-400 bg-indigo-500/15 text-white"
                  : isDone
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                  : "border-white/10 bg-slate-900/50 text-slate-500"
              }`}
            >
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                  isDone
                    ? "bg-emerald-400 text-slate-950"
                    : isCurrent
                    ? "bg-indigo-500 text-white"
                    : "bg-slate-800 text-slate-400"
                }`}
              >
                {isDone ? <Check className="h-3.5 w-3.5" /> : s.id}
              </div>
              <span className="flex items-center gap-1.5 font-semibold">
                <Icon className="h-3.5 w-3.5" />
                {s.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Step 1: Education & Background */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Full Name *
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Jordan Patel"
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                College / University
              </label>
              <input
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                placeholder="e.g. State Institute of Technology"
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Degree
              </label>
              <input
                value={degreeLevel}
                onChange={(e) => setDegreeLevel(e.target.value)}
                placeholder="B.S. / B.Tech"
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Major / Field of Study *
              </label>
              <input
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                placeholder="e.g. Computer Science & AI"
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Grad Year
              </label>
              <input
                value={graduationYear}
                onChange={(e) => setGraduationYear(e.target.value)}
                placeholder="2028"
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Academic Year
            </label>
            <div className="flex flex-wrap gap-2">
              {ACADEMIC_YEARS.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setAcademicYear(yr)}
                  className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                    academicYear === yr
                      ? "border-indigo-400 bg-indigo-500/20 text-white"
                      : "border-white/10 bg-slate-900/60 text-slate-400 hover:text-white"
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Short Bio & What Drives You
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Briefly describe your academic curiosity, strengths, or what excites you about technology/product..."
              className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
            />
          </div>
        </div>
      )}

      {/* Step 2: Interests, Skills, Experience, Work Style & Goals */}
      {step === 2 && (
        <div className="space-y-6">
          {/* Interests */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              1. Domains & Interests (Select 1+)
            </label>
            <div className="flex flex-wrap gap-2">
              {Array.from(new Set([...INTEREST_OPTIONS, ...interests])).map(
                (item) => {
                  const selected = interests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleInterest(item)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                        selected
                          ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                          : "border-white/10 bg-slate-900/60 text-slate-400 hover:text-white"
                      }`}
                    >
                      {selected ? "✓ " : "+ "}
                      {item}
                    </button>
                  );
                }
              )}
            </div>
            <div className="flex max-w-md gap-2 pt-1">
              <input
                value={customInterest}
                onChange={(e) => setCustomInterest(e.target.value)}
                placeholder="Add custom interest..."
                className="flex-1 rounded-xl border border-white/10 bg-slate-900/80 px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-400"
              />
              <button
                type="button"
                onClick={handleAddCustomInterest}
                className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                Add
              </button>
            </div>
          </div>

          {/* Skills (explicitly labeled Self-Reported unless Verified) */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-slate-950/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  2. Current Skills (Self-Reported Familiarity)
                </div>
                <p className="text-[11px] text-slate-400">
                  Self-reported skills help tailor recommendations; only
                  assessments in Skill Verification earn Verified badges.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {COMMON_SKILL_SUGGESTIONS.map((sug) => {
                const active = skills.some(
                  (s) => s.name.toLowerCase() === sug.name.toLowerCase()
                );
                return (
                  <button
                    key={sug.name}
                    type="button"
                    onClick={() =>
                      toggleSuggestedSkill(sug.name, sug.category)
                    }
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                      active
                        ? "border-indigo-400/50 bg-indigo-500/20 text-indigo-200"
                        : "border-white/10 bg-slate-900/70 text-slate-400 hover:text-white"
                    }`}
                  >
                    {active ? "✓ " : "+ "}
                    {sug.name}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {skills.map((sk) => (
                <div
                  key={sk.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-xs font-semibold text-white">
                        {sk.name}
                      </span>
                      {sk.verified ? (
                        <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300">
                          <ShieldCheck className="h-3 w-3" /> Verified
                        </span>
                      ) : (
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                          Self-reported
                        </span>
                      )}
                    </div>
                    <input
                      type="range"
                      min={25}
                      max={95}
                      value={sk.proficiency}
                      disabled={sk.verified}
                      onChange={(e) =>
                        handleUpdateSkillProficiency(
                          sk.id,
                          Number(e.target.value)
                        )
                      }
                      className="mt-1.5 w-full accent-indigo-400 disabled:opacity-60"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-indigo-300">
                      {sk.proficiency}%
                    </span>
                    {!sk.verified && (
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(sk.id)}
                        className="rounded p-1 text-slate-500 hover:bg-white/10 hover:text-rose-300"
                        aria-label={`Remove ${sk.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                value={customSkillName}
                onChange={(e) => setCustomSkillName(e.target.value)}
                placeholder="Add another skill (e.g. Go, Figma, PyTorch)"
                className="min-w-[200px] flex-1 rounded-xl border border-white/10 bg-slate-900/80 px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-400"
              />
              <select
                value={customSkillCategory}
                onChange={(e) =>
                  setCustomSkillCategory(
                    e.target.value as SkillItem["category"]
                  )
                }
                className="rounded-xl border border-white/10 bg-slate-900/80 px-2.5 py-1.5 text-xs text-slate-200 outline-none"
              >
                <option value="Technical">Technical</option>
                <option value="AI & Data">AI & Data</option>
                <option value="Product">Product</option>
                <option value="Core">Core</option>
              </select>
              <button
                type="button"
                onClick={handleAddCustomSkill}
                className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <Plus className="h-3.5 w-3.5" /> Add Skill
              </button>
            </div>
          </div>

          {/* Experience & Projects */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Projects & Hackathons
              </label>
              <textarea
                rows={3}
                value={projectsSummary}
                onChange={(e) => setProjectsSummary(e.target.value)}
                placeholder="Describe 1-2 projects, tools used, and any measurable outcomes..."
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-indigo-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Internships, Research & Campus Experience
              </label>
              <textarea
                rows={3}
                value={experienceSummary}
                onChange={(e) => setExperienceSummary(e.target.value)}
                placeholder="Lab assistantships, club leadership, TA roles, or previous internships..."
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          {/* Preferred Work Style */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              3. Preferred Work Style
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {WORK_STYLE_OPTIONS.map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => setPreferredWorkStyle(style)}
                  className={`rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition ${
                    preferredWorkStyle === style
                      ? "border-indigo-400 bg-indigo-500/20 text-white"
                      : "border-white/10 bg-slate-900/60 text-slate-400 hover:text-white"
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          {/* Career Goals */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Internship & Career Goals
              </label>
              <textarea
                rows={2}
                value={careerGoals}
                onChange={(e) => setCareerGoals(e.target.value)}
                placeholder="e.g. Land a Summer 2027 Applied AI internship and grow into product engineering..."
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-indigo-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Target Roles (comma separated)
              </label>
              <input
                value={targetRolesText}
                onChange={(e) => setTargetRolesText(e.target.value)}
                placeholder="AI / ML Engineer, Full-Stack Engineer"
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-indigo-400"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Interactive Career DNA Assessment */}
      {step === 3 && (
        <div className="space-y-5">
          <div className="rounded-xl border border-indigo-400/25 bg-indigo-950/25 px-4 py-3 text-xs text-indigo-200">
            Answer these scenario questions honestly—there are no “right”
            answers. Your choices directly calibrate your Career DNA archetype,
            interest affinities, and career fit explanations.
          </div>

          <div className="space-y-4">
            {DNA_ASSESSMENT_QUESTIONS.map((q, qIdx) => (
              <div
                key={q.key}
                className="space-y-3 rounded-2xl border border-white/10 bg-slate-950/50 p-4"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold uppercase tracking-wider text-indigo-300">
                    Q{qIdx + 1} · {q.category}
                  </span>
                </div>
                <p className="text-sm font-semibold text-white">{q.prompt}</p>
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {q.options.map((opt) => {
                    const selected = answers[q.key] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [q.key]: opt.value,
                          }))
                        }
                        className={`rounded-xl border p-3 text-left transition ${
                          selected
                            ? "border-emerald-400/60 bg-emerald-500/15 text-white"
                            : "border-white/10 bg-slate-900/60 text-slate-300 hover:border-white/25"
                        }`}
                      >
                        <div className="text-xs font-semibold">{opt.label}</div>
                        <div className="mt-1 text-[11px] text-slate-400">
                          {opt.detail}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Trade-Off Sliders */}
          <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/50 p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
              Work & Problem-Solving Calibration
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <div className="mb-1 flex justify-between text-[11px] text-slate-300">
                  <span>Theory & Research</span>
                  <span>Build & Ship</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={answers.tradeoffSliders.buildVsResearch}
                  onChange={(e) =>
                    setAnswers((prev) => ({
                      ...prev,
                      tradeoffSliders: {
                        ...prev.tradeoffSliders,
                        buildVsResearch: Number(e.target.value),
                      },
                    }))
                  }
                  className="w-full accent-emerald-400"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11px] text-slate-300">
                  <span>Solo Deep Work</span>
                  <span>Cross-Functional</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={answers.tradeoffSliders.independentVsTeam}
                  onChange={(e) =>
                    setAnswers((prev) => ({
                      ...prev,
                      tradeoffSliders: {
                        ...prev.tradeoffSliders,
                        independentVsTeam: Number(e.target.value),
                      },
                    }))
                  }
                  className="w-full accent-indigo-400"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11px] text-slate-300">
                  <span>Deep Specialist</span>
                  <span>T-Shaped Generalist</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={answers.tradeoffSliders.breadthVsDepth}
                  onChange={(e) =>
                    setAnswers((prev) => ({
                      ...prev,
                      tradeoffSliders: {
                        ...prev.tradeoffSliders,
                        breadthVsDepth: Number(e.target.value),
                      },
                    }))
                  }
                  className="w-full accent-violet-400"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Optional Reflection: What problem would you love to spend a
                summer internship solving?
              </label>
              <textarea
                rows={2}
                value={answers.reflectionNote}
                onChange={(e) =>
                  setAnswers((prev) => ({
                    ...prev,
                    reflectionNote: e.target.value,
                  }))
                }
                placeholder="e.g. Making AI study copilots faster and more reliable for college students..."
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white outline-none focus:border-indigo-400"
              />
            </div>
          </div>
        </div>
      )}

      {(validationError || errorMsg) && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-2.5 text-xs text-rose-200">
          {validationError || errorMsg}
        </div>
      )}

      {/* Footer Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
        <div>
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Previous
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {step < 3 ? (
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-400"
            >
              Next Step
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-emerald-500 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:from-indigo-400 hover:to-emerald-400 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating Career DNA Report...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Career DNA Report
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
