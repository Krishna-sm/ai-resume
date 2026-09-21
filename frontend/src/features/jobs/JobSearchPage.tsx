import React, { useState, useEffect } from 'react';
import { Job } from '@/types';
import { api } from '@/lib/api';
import { useAuth } from '@/features/auth/AuthContext';
import { JobCard } from '@/features/jobs/JobCard';
import { JobFilterBar } from '@/features/jobs/JobFilterBar';
import { Skeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { Briefcase, Sparkles } from 'lucide-react';

export const JobSearchPage: React.FC = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [appliedJobIds, setAppliedJobIds] = useState<number[]>([]);
  const [matchScores, setMatchScores] = useState<{ [jobId: number]: number }>({});

  // Filters
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchJobs = async () => {
    setIsLoading(true);
    try {
      const params: any = { status: 'active', limit: 30 };
      if (search) params.search = search;
      if (location) params.location = location;
      if (employmentType) params.employment_type = employmentType;

      const res = await api.get('/jobs', { params });
      if (res.data.success && res.data.data) {
        const jobItems: Job[] = res.data.data.items;
        setJobs(jobItems);

        if (user && user.role === 'candidate') {
          fetchMatchScoresForJobs(jobItems);
        }
      }
    } catch {
      // Handled
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCandidateApplications = async () => {
    if (!user || user.role !== 'candidate') return;
    try {
      const res = await api.get('/applications/me');
      if (res.data.success && res.data.data) {
        const ids = res.data.data.map((a: any) => a.job_id);
        setAppliedJobIds(ids);
      }
    } catch {
      // Ignore
    }
  };

  const fetchMatchScoresForJobs = async (jobList: Job[]) => {
    const scoresMap: { [jobId: number]: number } = {};
    for (const j of jobList) {
      try {
        const matchRes = await api.get(`/jobs/${j.id}/match`);
        if (matchRes.data.success && matchRes.data.data) {
          scoresMap[j.id] = matchRes.data.data.overall_match_score;
        }
      } catch {
        // Candidate may not have uploaded resume yet
      }
    }
    setMatchScores(scoresMap);
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchJobs();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search, location, employmentType]);

  useEffect(() => {
    fetchCandidateApplications();
  }, [user]);

  const handleClearFilters = () => {
    setSearch('');
    setLocation('');
    setEmploymentType('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Explore Career Opportunities
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Discover active job postings ranked by real-time explainable AI match scores. Click any
            card to inspect full details and submit your application.
          </p>
        </div>

        {user && user.role === 'candidate' && (
          <div className="flex items-center gap-2 text-xs text-indigo-700 bg-indigo-50 border border-indigo-200 px-3.5 py-1.5 rounded-full font-semibold self-start sm:self-auto">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            AI Match Active
          </div>
        )}
      </div>

      {/* Filter Bar */}
      <JobFilterBar
        search={search}
        setSearch={setSearch}
        location={location}
        setLocation={setLocation}
        employmentType={employmentType}
        setEmploymentType={setEmploymentType}
        onClear={handleClearFilters}
      />

      {/* Job Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : jobs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              matchScore={matchScores[job.id]}
              hasApplied={appliedJobIds.includes(job.id)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Briefcase className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-800">No Jobs Match Your Filter</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search query, clearing filters, or exploring all positions.
          </p>
          <Button variant="outline" size="sm" onClick={handleClearFilters}>
            Reset Filters
          </Button>
        </div>
      )}
    </div>
  );
};
