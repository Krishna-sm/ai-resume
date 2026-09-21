import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import {
  Sparkles,
  FileText,
  Briefcase,
  CheckCircle2,
  XCircle,
  Cpu,
  ShieldCheck,
  ArrowRight,
  TrendingUp,
  Layers,
  Search,
  Sliders,
  Check,
  UserCheck,
  Clock,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Interactive Live Matching Simulator on Landing Page
  const [activeProfileIdx, setActiveProfileIdx] = useState(0);

  const demoProfiles = [
    {
      name: 'Full Stack React & Python Developer',
      years: '3.5 yrs exp',
      skills: ['React', 'TypeScript', 'Python', 'FastAPI', 'PostgreSQL', 'Docker'],
      targetJob: 'Senior Full Stack React / Python Developer (Nexis Cloud)',
      requiredSkills: ['React', 'TypeScript', 'Python', 'FastAPI'],
      preferredSkills: ['PostgreSQL', 'Docker'],
      minYears: 2.5,
      calculatedScore: 92.5,
      skillScore: 100,
      expScore: 100,
      cosineScore: 81,
      matched: ['React', 'TypeScript', 'Python', 'FastAPI', 'PostgreSQL', 'Docker'],
      missing: [],
      explanation:
        'Optimal fit: Matches 4/4 required skills and 2/2 preferred bonus skills. Experience threshold (3.5 yrs vs 2.5 yrs) satisfied.',
    },
    {
      name: 'Frontend Junior Developer',
      years: '1.2 yrs exp',
      skills: ['React', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS'],
      targetJob: 'Lead Frontend Engineer (Starlight Digital)',
      requiredSkills: ['React', 'TypeScript', 'Tailwind CSS'],
      preferredSkills: ['Next.js', 'Redux'],
      minYears: 3.0,
      calculatedScore: 56.4,
      skillScore: 66.7,
      expScore: 40.0,
      cosineScore: 62.0,
      matched: ['React', 'Tailwind CSS'],
      missing: ['TypeScript (Req)', 'Next.js (Pref)', 'Redux (Pref)'],
      explanation:
        'Partial fit: Matches React & Tailwind. Missing TypeScript and experience is below the 3.0-year threshold.',
    },
    {
      name: 'AI/ML & NLP Specialist',
      years: '4.0 yrs exp',
      skills: [
        'Python',
        'Machine Learning',
        'Natural Language Processing',
        'Scikit-Learn',
        'PyTorch',
        'FastAPI',
      ],
      targetJob: 'Machine Learning & NLP Engineer (Acuity Intelligence)',
      requiredSkills: ['Python', 'Machine Learning', 'Natural Language Processing'],
      preferredSkills: ['Scikit-Learn', 'PyTorch'],
      minYears: 3.0,
      calculatedScore: 95.0,
      skillScore: 100,
      expScore: 100,
      cosineScore: 88,
      matched: ['Python', 'Machine Learning', 'NLP', 'Scikit-Learn', 'PyTorch'],
      missing: [],
      explanation:
        'Exceptional fit: Comprehensive overlap in core NLP competencies and ML frameworks with verified experience.',
    },
  ];

  const currentSim = demoProfiles[activeProfileIdx];

  return (
    <div className="space-y-20 py-8 md:py-16 overflow-hidden">
      {/* 1. Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50/80 border border-indigo-200/90 text-xs font-bold text-indigo-700 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
          <span>Explainable AI-Assisted Career Intelligence Platform</span>
        </div>

        <div className="space-y-4 max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-slate-900 leading-[1.15]">
            Transparent Resume Analytics &{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 bg-clip-text text-transparent">
              Explainable Job Matching
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Eliminate traditional black-box ATS rejection. Parse multi-page PDF resumes, normalize
            competencies against a canonical taxonomy, and receive mathematical, auditable match
            scores with explicit skill gap diagnostics.
          </p>
        </div>

        {/* Action CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to={user ? (user.role === 'recruiter' ? '/recruiter/dashboard' : '/jobs') : '/register'}
          >
            <Button
              variant="primary"
              size="lg"
              className="w-full sm:w-auto shadow-lg shadow-indigo-600/25 px-8 font-bold"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              {user ? 'Open Dashboard' : 'Get Started for Free'}
            </Button>
          </Link>
          <Link to="/jobs">
            <Button variant="outline" size="lg" className="w-full sm:w-auto px-8 font-semibold">
              Browse Active Openings
            </Button>
          </Link>
        </div>

        {/* Trust Badges */}
        <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 font-semibold">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 100% Deterministic Scoring
          </span>
          <span className="flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-indigo-600" /> Zero LLM Hallucinations
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-slate-800" /> 100% Free & Open-Source
          </span>
        </div>
      </section>

      {/* 2. Interactive Live Matching Engine Simulator */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-6 md:p-10 rounded-3xl bg-slate-900 text-white shadow-2xl border border-slate-800 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-1">
                <Sliders className="w-4 h-4" /> Interactive Algorithm Demonstration
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-white">
                Live Multi-Factor Match Simulator
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Select a sample candidate profile to see the transparent 3-part matching formula
                execute in real-time.
              </p>
            </div>

            {/* Profile Selector Tabs */}
            <div className="flex flex-wrap gap-2">
              {demoProfiles.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveProfileIdx(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    activeProfileIdx === idx
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Profile {idx + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Simulator Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Selected Profile Specs */}
            <div className="lg:col-span-6 space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-2">
                <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider block">
                  Candidate Profile Under Evaluation
                </span>
                <div className="text-sm font-bold text-white flex items-center justify-between">
                  <span>{currentSim.name}</span>
                  <span className="text-xs text-slate-300 font-normal">{currentSim.years}</span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {currentSim.skills.map((s, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-md bg-slate-900 text-slate-300 text-[11px] border border-slate-700"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Target Opportunity
                </span>
                <div className="text-sm font-bold text-white">{currentSim.targetJob}</div>
                <div className="text-[11px] text-slate-400">
                  Required: {currentSim.requiredSkills.join(', ')} • Min: {currentSim.minYears} Yrs
                  Exp
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-950/70 border border-indigo-800/60 text-indigo-200">
                <span className="font-bold text-white block mb-0.5">
                  Algorithm Output Rationale:
                </span>
                <p className="text-xs leading-relaxed">{currentSim.explanation}</p>
              </div>
            </div>

            {/* Right: Real-time Mathematical Breakdown */}
            <div className="lg:col-span-6 space-y-4 p-6 rounded-2xl bg-slate-950/80 border border-slate-800">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Composite Match Result
                </span>
                <span className="text-3xl font-black text-emerald-400">
                  {currentSim.calculatedScore}%
                </span>
              </div>

              {/* Progress Gauges */}
              <div className="space-y-3 pt-2">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-300">
                    <span>Skill Intersect (60% Weight)</span>
                    <span className="font-bold text-white">{currentSim.skillScore}%</span>
                  </div>
                  <ProgressBar value={currentSim.skillScore} size="sm" colorScheme="indigo" />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-300">
                    <span>Experience Compatibility (25% Weight)</span>
                    <span className="font-bold text-white">{currentSim.expScore}%</span>
                  </div>
                  <ProgressBar value={currentSim.expScore} size="sm" colorScheme="emerald" />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-300">
                    <span>TF-IDF Semantic Cosine (15% Weight)</span>
                    <span className="font-bold text-white">{currentSim.cosineScore}%</span>
                  </div>
                  <ProgressBar value={currentSim.cosineScore} size="sm" colorScheme="amber" />
                </div>
              </div>

              {/* Matched & Missing Chips */}
              <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/60">
                  <span className="font-bold text-emerald-400 block mb-1 text-[11px]">
                    Matched Skills
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {currentSim.matched.map((s, i) => (
                      <span
                        key={i}
                        className="px-1.5 py-0.5 rounded bg-emerald-900/60 text-emerald-300 text-[10px]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/60">
                  <span className="font-bold text-rose-400 block mb-1 text-[11px]">
                    Identified Gaps
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {currentSim.missing.length > 0 ? (
                      currentSim.missing.map((s, i) => (
                        <span
                          key={i}
                          className="px-1.5 py-0.5 rounded bg-rose-900/60 text-rose-300 text-[10px]"
                        >
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10px] text-emerald-400">Zero Skill Deficit!</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Traditional ATS vs CareerMatch AI Comparison */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Traditional ATS vs. Explainable AI
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
            Why legacy recruitment portals fail candidates and overwhelm recruiters.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Legacy ATS Card */}
          <div className="p-6 md:p-8 rounded-3xl bg-white border border-rose-200/80 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-rose-600 font-bold text-sm">
              <XCircle className="w-5 h-5" /> Traditional Applicant Tracking Systems
            </div>
            <ul className="space-y-3 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <span className="text-rose-500 font-bold">•</span>
                <span>
                  <strong>Brittle exact keyword filter</strong>: Misses candidates using synonyms
                  (e.g. `Postgres` vs `PostgreSQL`).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-500 font-bold">•</span>
                <span>
                  <strong>Zero candidate feedback</strong>: Rejects qualified talent without
                  explaining missing criteria.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-500 font-bold">•</span>
                <span>
                  <strong>Opaque ranking</strong>: Single arbitrary numbers without explainable
                  weights.
                </span>
              </li>
            </ul>
          </div>

          {/* CareerMatch AI Card */}
          <div className="p-6 md:p-8 rounded-3xl bg-white border border-emerald-200/80 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" /> CareerMatch AI Explainable Platform
            </div>
            <ul className="space-y-3 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">•</span>
                <span>
                  <strong>Canonical Taxonomy Normalization</strong>: Recognizes aliases across 40+
                  technologies instantly.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">•</span>
                <span>
                  <strong>Explicit Skill Gap Diagnostics</strong>: Visualizes exact matched skills
                  vs missing prerequisites.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">•</span>
                <span>
                  <strong>Multi-Factor Auditable Math</strong>: 60% Skill + 25% Experience + 15%
                  Semantic Cosine.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4. Dual User Persona Workflows */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Candidate Workflow */}
          <div className="p-8 rounded-3xl bg-slate-900 text-white shadow-xl flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <Badge
                variant="indigo"
                size="sm"
                className="bg-indigo-500/20 text-indigo-300 border-indigo-400/30"
              >
                For Job Candidates
              </Badge>
              <h3 className="text-2xl font-bold text-white">
                Discover Fit & Understand Skill Deficits
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Upload your resume PDF to extract structured skills, explore ranked positions, and
                view transparent match percentages before you submit.
              </p>
            </div>

            <Link to="/register">
              <Button
                variant="primary"
                size="md"
                className="w-full font-bold"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Create Candidate Profile
              </Button>
            </Link>
          </div>

          {/* Recruiter Workflow */}
          <div className="p-8 rounded-3xl bg-white border border-slate-200/90 shadow-xl flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <Badge variant="neutral" size="sm">
                For Hiring Leads & Recruiters
              </Badge>
              <h3 className="text-2xl font-bold text-slate-900">
                Automate Screening & Rank Qualified Talent
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Post job requirements with required and preferred skill weights, and let the
                deterministic matching engine rank incoming applicants with transparent rationales.
              </p>
            </div>

            <Link to="/login">
              <Button
                variant="secondary"
                size="md"
                className="w-full font-bold"
                rightIcon={<Briefcase className="w-4 h-4" />}
              >
                Recruiter Portal Access
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
