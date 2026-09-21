import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Job } from '@/types';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { Plus, Users, MapPin, Briefcase, Eye, Trash2 } from 'lucide-react';

export const ManageJobsPage: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const fetchMyJobs = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/jobs/my-posted');
      if (res.data.success && res.data.data) {
        setJobs(res.data.data);
      }
    } catch {
      // Ignore
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const handleToggleStatus = async (job: Job) => {
    const nextStatus = job.status === 'active' ? 'closed' : 'active';
    try {
      const res = await api.patch(`/jobs/${job.id}`, { status: nextStatus });
      if (res.data.success) {
        setJobs(jobs.map((j) => (j.id === job.id ? { ...j, status: nextStatus } : j)));
      }
    } catch {
      alert('Failed to update job status');
    }
  };

  const handleDeleteJob = async (jobId: number) => {
    if (!window.confirm('Are you sure you want to delete this job posting?')) return;
    try {
      const res = await api.delete(`/jobs/${jobId}`);
      if (res.data.success) {
        setJobs(jobs.filter((j) => j.id !== jobId));
      }
    } catch {
      alert('Failed to delete job');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Manage Job Openings</h1>
          <p className="text-sm text-slate-500 mt-1">
            Create, monitor, and review applicant pipelines for your company's positions.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => navigate('/recruiter/post-job')}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Post New Position
        </Button>
      </div>

      {/* Jobs Table / Card List */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : jobs.length > 0 ? (
        <div className="space-y-4">
          {jobs.map((job) => (
            <Card
              key={job.id}
              className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <Link
                    to={`/jobs/${job.id}`}
                    className="text-base font-bold text-slate-900 hover:text-indigo-600 transition-colors"
                  >
                    {job.title}
                  </Link>
                  <Badge variant={job.status === 'active' ? 'success' : 'neutral'} size="sm">
                    {job.status === 'active' ? 'Active' : 'Closed'}
                  </Badge>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" /> {job.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400" /> {job.employment_type}
                  </span>
                  <span>{job.min_experience_years}+ Yrs Exp</span>
                  <span>Posted {new Date(job.created_at).toLocaleDateString()}</span>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {job.skills.map((s, i) => (
                    <span
                      key={i}
                      className={
                        s.is_required
                          ? 'text-xs px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-medium border border-indigo-100'
                          : 'text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-normal'
                      }
                    >
                      {s.skill_name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/jobs/${job.id}`)}
                  leftIcon={<Eye className="w-4 h-4" />}
                >
                  Overview
                </Button>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate(`/recruiter/applicants/${job.id}`)}
                  leftIcon={<Users className="w-4 h-4" />}
                >
                  Applicants
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleToggleStatus(job)}
                  className="text-xs"
                >
                  {job.status === 'active' ? 'Close' : 'Reactivate'}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteJob(job.id)}
                  className="text-rose-600 hover:bg-rose-50 p-2"
                  title="Delete Job"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-16 p-8 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Briefcase className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-800">No Job Postings Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Publish your first job opening to start receiving candidates ranked by AI match score.
          </p>
          <Button variant="primary" size="sm" onClick={() => navigate('/recruiter/post-job')}>
            Post Position Now
          </Button>
        </Card>
      )}
    </div>
  );
};
