import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Job, MatchBreakdown } from '@/types';
import { api } from '@/lib/api';
import { useAuth } from '@/features/auth/AuthContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Skeleton } from '@/components/ui/Skeleton';
import { MatchScoreBadge } from '@/features/matching/MatchScoreBadge';
import {
  Building2,
  MapPin,
  Briefcase,
  DollarSign,
  Clock,
  GraduationCap,
  Calendar,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowLeft,
  Send,
  Share2,
  Check,
  AlertCircle,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

export const JobDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState<Job | null>(null);
  const [matchData, setMatchData] = useState<MatchBreakdown | null>(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isApplying, setIsApplying] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [showCoverInput, setShowCoverInput] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchJobDetails = async () => {
      setIsLoading(true);
      try {
        const res = await api.get(`/jobs/${id}`);
        if (res.data.success && res.data.data) {
          setJob(res.data.data);
        }

        // If candidate logged in, calculate live explainable match and check application status
        if (user && user.role === 'candidate') {
          try {
            const matchRes = await api.get(`/jobs/${id}/match`);
            if (matchRes.data.success && matchRes.data.data) {
              setMatchData(matchRes.data.data);
            }
          } catch {
            // User might not have uploaded resume yet
          }

          try {
            const appRes = await api.get('/applications/me');
            if (appRes.data.success && appRes.data.data) {
              const applied = appRes.data.data.some((a: any) => a.job_id === Number(id));
              setHasApplied(applied);
            }
          } catch {
            // Ignore
          }
        }
      } catch {
        // Job not found or error
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchJobDetails();
    }
  }, [id, user]);

  const handleApply = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!job) return;

    setIsApplying(true);
    try {
      const res = await api.post('/applications', {
        job_id: job.id,
        cover_note: coverNote,
      });

      if (res.data.success) {
        setHasApplied(true);
        setShowCoverInput(false);
        setToastMessage(`Application successfully submitted to ${job.company}!`);
        setTimeout(() => setToastMessage(null), 4000);
      }
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Application failed. Please try again.');
    } finally {
      setIsApplying(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-44 w-full rounded-2xl" />
            <Skeleton className="h-96 w-full rounded-2xl" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 w-full rounded-2xl" />
            <Skeleton className="h-48 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
          <Briefcase className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Job Position Not Found</h2>
        <p className="text-sm text-slate-500">
          This opening may have been closed or removed by the employer.
        </p>
        <Link to="/jobs">
          <Button variant="primary" size="md">
            Browse All Active Openings
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-slate-900 text-white shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-5 duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Breadcrumb Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/jobs"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Job Search
        </Link>

        <button
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
        >
          {copiedLink ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-emerald-700">Link Copied!</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5" />
              <span>Share Position</span>
            </>
          )}
        </button>
      </div>

      {/* Main Grid: Left Details (2 cols), Right AI Match & Apply Sidebar (1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Job Description & Specifications */}
        <div className="lg:col-span-8 space-y-6">
          {/* Main Job Header Card */}
          <div className="p-6 md:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md border border-indigo-100">
                    {job.company}
                  </span>
                  <Badge variant={job.status === 'active' ? 'success' : 'neutral'} size="sm">
                    {job.status === 'active' ? 'Actively Hiring' : 'Closed'}
                  </Badge>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                  {job.title}
                </h1>
              </div>

              {matchData && (
                <div className="shrink-0 flex sm:flex-col items-center sm:items-end gap-1">
                  <MatchScoreBadge score={matchData.overall_match_score} size="lg" />
                  <span className="text-[11px] text-slate-400 font-medium">Explainable Fit</span>
                </div>
              )}
            </div>

            {/* Meta Tags Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                    Location
                  </span>
                  <span className="font-semibold text-slate-800">{job.location}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-slate-700">
                <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                    Type
                  </span>
                  <span className="font-semibold text-slate-800">{job.employment_type}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-slate-700">
                <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                    Compensation
                  </span>
                  <span className="font-semibold text-slate-800">
                    {job.salary_range || 'Competitive'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-slate-700">
                <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                    Experience
                  </span>
                  <span className="font-semibold text-slate-800">
                    {job.min_experience_years}+ Years
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Technical Stack Specifications */}
          <div className="p-6 md:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-xs space-y-6">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Required Competencies ({job.skills.filter((s) => s.is_required).length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {job.skills
                  .filter((s) => s.is_required)
                  .map((s, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50/80 text-indigo-800 border border-indigo-200/70"
                    >
                      {s.skill_name}
                    </span>
                  ))}
              </div>
            </div>

            {job.skills.some((s) => !s.is_required) && (
              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-2">
                  Preferred / Nice-to-Have Skills
                </h3>
                <div className="flex flex-wrap gap-2">
                  {job.skills
                    .filter((s) => !s.is_required)
                    .map((s, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200"
                      >
                        {s.skill_name}
                      </span>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Full Job Description & Scope */}
          <div className="p-6 md:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              About the Role & Responsibilities
            </h3>
            <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line space-y-4">
              {job.description}
            </div>

            {job.education_required && (
              <div className="mt-6 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs flex items-center gap-3">
                <GraduationCap className="w-5 h-5 text-indigo-600 shrink-0" />
                <div>
                  <span className="font-semibold text-slate-800 block">
                    Educational Qualifications
                  </span>
                  <span className="text-slate-600">{job.education_required}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Sticky Explainable AI Match & Quick Application Card */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          {/* Explainable Match Diagnostic Card */}
          {user?.role === 'candidate' ? (
            matchData ? (
              <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">AI Match Breakdown</h4>
                      <p className="text-[11px] text-slate-400">Explainable compatibility</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-slate-900">
                      {Math.round(matchData.overall_match_score)}%
                    </span>
                  </div>
                </div>

                {/* Natural Language Diagnostic */}
                <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-950 leading-relaxed">
                  <span className="font-semibold text-indigo-900 block mb-0.5">
                    Diagnostic Rationale:
                  </span>
                  {matchData.explanation}
                </div>

                {/* Sub-score Progress Metrics */}
                <div className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-700 font-medium">
                      <span>Skill Intersect (60%)</span>
                      <span className="font-bold">
                        {Math.round(matchData.score_breakdown.skill_score)}%
                      </span>
                    </div>
                    <ProgressBar
                      value={matchData.score_breakdown.skill_score}
                      size="sm"
                      colorScheme="indigo"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-700 font-medium">
                      <span>Experience Alignment (25%)</span>
                      <span className="font-bold">
                        {Math.round(matchData.score_breakdown.experience_score)}%
                      </span>
                    </div>
                    <ProgressBar
                      value={matchData.score_breakdown.experience_score}
                      size="sm"
                      colorScheme="emerald"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-700 font-medium">
                      <span>Semantic Context (15%)</span>
                      <span className="font-bold">
                        {Math.round(matchData.score_breakdown.semantic_cosine_score)}%
                      </span>
                    </div>
                    <ProgressBar
                      value={matchData.score_breakdown.semantic_cosine_score}
                      size="sm"
                      colorScheme="amber"
                    />
                  </div>
                </div>

                {/* Matched vs Missing Skills Chips */}
                <div className="space-y-3 pt-2">
                  <div>
                    <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block mb-1.5">
                      ✓ Matched Competencies ({matchData.matched_skills.length})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {matchData.matched_skills.map((s, i) => (
                        <span
                          key={i}
                          className="text-xs px-2 py-0.5 rounded-md bg-emerald-100/80 text-emerald-800 font-medium"
                        >
                          {s.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  {matchData.missing_skills.length > 0 && (
                    <div>
                      <span className="text-[11px] font-bold text-rose-800 uppercase tracking-wider block mb-1.5">
                        ✕ Identified Gaps ({matchData.missing_skills.length})
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {matchData.missing_skills.map((s, i) => (
                          <span
                            key={i}
                            className={
                              s.is_required
                                ? 'text-xs px-2 py-0.5 rounded-md bg-rose-100/80 text-rose-800 font-medium'
                                : 'text-xs px-2 py-0.5 rounded-md bg-amber-100/80 text-amber-800 font-normal'
                            }
                          >
                            {s.name} {s.is_required ? '(Req)' : '(Pref)'}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <Card className="p-5 text-center space-y-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">Want live match scores?</h4>
                <p className="text-xs text-slate-500">
                  Upload your resume in the Resume tab to calculate exact skill overlap percentages.
                </p>
                <Link to="/resumes">
                  <Button variant="outline" size="sm" className="w-full">
                    Upload Resume PDF
                  </Button>
                </Link>
              </Card>
            )
          ) : null}

          {/* Quick Apply Card */}
          <div className="p-6 rounded-3xl bg-slate-900 text-white shadow-xl space-y-4">
            <h4 className="text-base font-bold text-white flex items-center gap-2">
              <Send className="w-4 h-4 text-indigo-400" /> Apply for this Position
            </h4>

            {hasApplied ? (
              <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-800/80 text-xs text-emerald-300 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Application Submitted
                </div>
                <p className="text-emerald-400/90 text-[11px]">
                  You have already applied. Check the status in your Candidate Dashboard.
                </p>
                <Link
                  to="/applications"
                  className="block pt-2 font-semibold text-white hover:underline"
                >
                  Track Application Status &rarr;
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-slate-300 leading-relaxed">
                  Submit your active profile and parsed resume directly to {job.company}'s
                  recruiting team.
                </p>

                {showCoverInput ? (
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-300 block">
                      Cover Note to Hiring Lead (Optional):
                    </label>
                    <textarea
                      rows={3}
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      placeholder="Highlight specific relevant projects, key achievements, or availability..."
                      className="w-full text-xs p-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowCoverInput(true)}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-medium underline"
                  >
                    + Add a personalized note to the recruiter
                  </button>
                )}

                <Button
                  variant="primary"
                  size="lg"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold"
                  onClick={handleApply}
                  isLoading={isApplying}
                  disabled={job.status !== 'active'}
                >
                  {job.status === 'active' ? 'Submit Application Now' : 'Position Closed'}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
