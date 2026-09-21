import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthContext';
import { RecruiterAnalytics } from '@/types';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { Briefcase, Users, UserCheck, TrendingUp, Plus, ArrowRight, Sparkles } from 'lucide-react';

export const RecruiterDashboard: React.FC = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<RecruiterAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const fetchRecruiterData = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/analytics/recruiter');
      if (res.data.success && res.data.data) {
        setAnalytics(res.data.data);
      }
    } catch {
      // Handled
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecruiterData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <Badge
            variant="indigo"
            size="sm"
            className="bg-indigo-500/20 text-indigo-300 border-indigo-400/30"
          >
            Recruiter Command Center
          </Badge>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
            Welcome, {user?.full_name}
          </h1>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
            Monitor applicant pipelines, evaluate ranked talent with explainable AI scores, and post
            new openings.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate('/recruiter/manage-jobs')}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Manage Job Openings
          </Button>
        </div>
      </div>

      {/* Analytics KPI Row */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        analytics && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5 space-y-1">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Active Job Openings
              </span>
              <div className="text-2xl font-bold text-slate-900">{analytics.active_jobs}</div>
              <p className="text-[11px] text-slate-500">{analytics.total_jobs} total postings</p>
            </Card>

            <Card className="p-5 space-y-1">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Applicants
              </span>
              <div className="text-2xl font-bold text-indigo-600">
                {analytics.total_applications}
              </div>
              <p className="text-[11px] text-slate-500">Submitted resumes</p>
            </Card>

            <Card className="p-5 space-y-1">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Shortlisted Candidates
              </span>
              <div className="text-2xl font-bold text-emerald-600">
                {analytics.shortlisted_count}
              </div>
              <p className="text-[11px] text-slate-500">{analytics.hired_count} hired so far</p>
            </Card>

            <Card className="p-5 space-y-1">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Average Match Score
              </span>
              <div className="text-2xl font-bold text-slate-900">
                {Math.round(analytics.average_match_score)}%
              </div>
              <p className="text-[11px] text-slate-500">Across applicant pools</p>
            </Card>
          </div>
        )
      )}

      {/* Pipeline Status Breakdown & Top In-Demand Skills Grid */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Applications by Status */}
          <Card className="p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600" /> Application Pipeline Distribution
            </h3>

            {analytics.applications_by_status.length > 0 ? (
              <div className="space-y-3">
                {analytics.applications_by_status.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-slate-50 border border-slate-100"
                  >
                    <span className="font-semibold text-slate-700 capitalize">
                      {item.status.replace('_', ' ')}
                    </span>
                    <Badge variant="indigo" size="sm">
                      {item.count} Candidates
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No applications received yet.</p>
            )}
          </Card>

          {/* Top In-Demand Skills Across Postings */}
          <Card className="p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" /> In-Demand Skills Across Openings
            </h3>

            {analytics.top_demanded_skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {analytics.top_demanded_skills.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  >
                    <span className="font-semibold text-slate-800">{item.skill}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 font-bold">
                      {item.count} jobs
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Post jobs with required skills to view competency insights.
              </p>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};
