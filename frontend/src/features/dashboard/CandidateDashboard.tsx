import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthContext';
import { CandidateAnalytics, Job } from '@/types';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Skeleton } from '@/components/ui/Skeleton';
import { JobCard } from '@/features/jobs/JobCard';
import {
  Sparkles,
  FileText,
  Briefcase,
  Send,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';

export const CandidateDashboard: React.FC = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<CandidateAnalytics | null>(null);
  const [recommendations, setRecommendations] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const [analyticsRes, recRes] = await Promise.all([
        api.get('/analytics/candidate'),
        api.get('/recommendations/jobs?limit=3'),
      ]);

      if (analyticsRes.data.success) setAnalytics(analyticsRes.data.data);
      if (recRes.data.success) setRecommendations(recRes.data.data);
    } catch {
      // Handled
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <Badge
            variant="indigo"
            size="sm"
            className="bg-indigo-500/20 text-indigo-300 border-indigo-400/30"
          >
            Candidate Analytics Portal
          </Badge>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
            Welcome back, {user?.full_name}!
          </h1>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
            Your profile and resume are active. We've matched your competencies with high-affinity
            job openings.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate('/jobs')}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Explore Matching Jobs
          </Button>
          <Button
            variant="outline"
            size="md"
            onClick={() => navigate('/resumes')}
            className="bg-white/10 text-white border-white/20 hover:bg-white/20"
          >
            Manage Resume
          </Button>
        </div>
      </div>

      {/* Metrics Row */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        analytics && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5 space-y-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Profile Completeness
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold text-slate-900">
                  {analytics.profile_completeness}%
                </span>
                <Badge
                  variant={analytics.profile_completeness >= 80 ? 'success' : 'warning'}
                  size="sm"
                >
                  {analytics.profile_completeness >= 80 ? 'Optimal' : 'Needs info'}
                </Badge>
              </div>
              <ProgressBar value={analytics.profile_completeness} size="sm" colorScheme="indigo" />
            </Card>

            <Card className="p-5 space-y-1">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Applications Submitted
              </span>
              <div className="text-2xl font-bold text-slate-900">
                {analytics.total_applications}
              </div>
              <p className="text-[11px] text-slate-500">Live recruitment pipeline</p>
            </Card>

            <Card className="p-5 space-y-1">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Shortlisted / In Review
              </span>
              <div className="text-2xl font-bold text-emerald-600">
                {analytics.shortlisted_count + analytics.under_review_count}
              </div>
              <p className="text-[11px] text-slate-500">
                {analytics.shortlisted_count} shortlisted for interviews
              </p>
            </Card>

            <Card className="p-5 space-y-1">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Average Match Score
              </span>
              <div className="text-2xl font-bold text-indigo-600">
                {Math.round(analytics.average_match_score)}%
              </div>
              <p className="text-[11px] text-slate-500">Across submitted positions</p>
            </Card>
          </div>
        )
      )}

      {/* Recommended Jobs Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" /> Top AI Job Matches for You
            </h2>
            <p className="text-xs text-slate-500">
              Personalized recommendations based on extracted skill overlap and experience fit.
            </p>
          </div>

          <Link
            to="/jobs"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            View all jobs <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recommendations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {recommendations.map((job) => (
              <JobCard key={job.id} job={job} matchScore={job.match_score} />
            ))}
          </div>
        ) : (
          <Card className="text-center py-10 p-6 space-y-2">
            <p className="text-xs text-slate-500">
              Upload your resume in the Resume tab to generate personalized recommendations!
            </p>
            <Button variant="outline" size="sm" onClick={() => navigate('/resumes')}>
              Upload Resume PDF
            </Button>
          </Card>
        )}
      </div>

      {/* Detected Skills Chips */}
      {analytics && analytics.top_detected_skills.length > 0 && (
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Your Primary Verified Skill Profile
            </h3>
            <Link to="/resumes" className="text-xs text-indigo-600 hover:underline">
              Manage Resume &rarr;
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {analytics.top_detected_skills.map((skill, i) => (
              <span
                key={i}
                className="text-xs font-medium px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100/80"
              >
                {skill}
              </span>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};
