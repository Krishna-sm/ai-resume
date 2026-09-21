import React, { useState, useEffect } from 'react';
import { Application } from '@/types';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { MatchScoreBadge } from '@/features/matching/MatchScoreBadge';
import {
  Briefcase,
  Building2,
  MapPin,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export const MyApplicationsPage: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchApplications = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/applications/me');
      if (res.data.success && res.data.data) {
        setApplications(res.data.data);
      }
    } catch {
      // Handled
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const getStatusBadge = (status: string) => {
    const map: {
      [key: string]: {
        label: string;
        variant: 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
      };
    } = {
      applied: { label: 'Applied', variant: 'primary' },
      under_review: { label: 'Under Review', variant: 'warning' },
      shortlisted: { label: 'Shortlisted for Interview', variant: 'success' },
      rejected: { label: 'Not Selected', variant: 'danger' },
      hired: { label: 'Offer / Hired', variant: 'success' },
      withdrawn: { label: 'Withdrawn', variant: 'neutral' },
    };
    const current = map[status] || { label: status, variant: 'neutral' };
    return (
      <Badge variant={current.variant} size="md">
        {current.label}
      </Badge>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          My Submitted Applications
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Track the live evaluation pipeline and recruiter feedback for your job applications.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-xl" />
          ))}
        </div>
      ) : applications.length > 0 ? (
        <div className="space-y-4">
          {applications.map((app) => (
            <Card key={app.id} className="p-6 space-y-4 border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                      {app.job?.company || 'Company'}
                    </span>
                    {getStatusBadge(app.status)}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                    {app.job?.title || 'Job Position'}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" /> {app.job?.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" /> Applied on{' '}
                      {new Date(app.applied_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {app.match_result && (
                  <div className="flex flex-col items-start sm:items-end">
                    <MatchScoreBadge score={app.match_result.overall_match_score} size="md" />
                    <span className="text-[10px] text-slate-400 mt-1">
                      Skill overlap: {Math.round(app.match_result.skill_score)}%
                    </span>
                  </div>
                )}
              </div>

              {/* Status Stepper Tracker */}
              <div className="py-2">
                <div className="flex items-center justify-between relative max-w-xl">
                  {['applied', 'under_review', 'shortlisted', 'hired'].map((stage, idx, arr) => {
                    const stageOrder = ['applied', 'under_review', 'shortlisted', 'hired'];
                    const currentIdx = stageOrder.indexOf(app.status);
                    const thisIdx = stageOrder.indexOf(stage);
                    const isPassed = currentIdx >= thisIdx && app.status !== 'rejected';
                    const isCurrent = app.status === stage;

                    const labels: { [key: string]: string } = {
                      applied: 'Submitted',
                      under_review: 'In Review',
                      shortlisted: 'Shortlisted',
                      hired: 'Hired',
                    };

                    return (
                      <div key={stage} className="flex flex-col items-center relative z-10">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                            isPassed
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : isCurrent
                                ? 'bg-indigo-600 text-white ring-4 ring-indigo-100'
                                : 'bg-slate-200 text-slate-500'
                          }`}
                        >
                          {isPassed ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                        </div>
                        <span className="text-[11px] font-medium text-slate-600 mt-1.5">
                          {labels[stage]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recruiter Notes or Explanation */}
              {app.recruiter_notes && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                  <span className="font-semibold text-slate-800 block mb-0.5">
                    Recruiter Message:
                  </span>
                  <p className="text-slate-600">{app.recruiter_notes}</p>
                </div>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-16 p-8 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Briefcase className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-800">No Job Applications Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Explore active job listings and submit your first application with explainable AI match
            scores.
          </p>
        </Card>
      )}
    </div>
  );
};
