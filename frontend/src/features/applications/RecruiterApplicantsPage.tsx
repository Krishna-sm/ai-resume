import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Application, Job } from '@/types';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { MatchScoreBadge } from '@/features/matching/MatchScoreBadge';
import { ArrowLeft, User, FileText, Download } from 'lucide-react';

export const RecruiterApplicantsPage: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Status update modal
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [statusToUpdate, setStatusToUpdate] = useState<string>('shortlisted');
  const [recruiterNotes, setRecruiterNotes] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  // Candidate detail modal
  const [viewingCandidateApp, setViewingCandidateApp] = useState<Application | null>(null);

  const fetchJobAndApplicants = async () => {
    setIsLoading(true);
    try {
      const [jobRes, appsRes] = await Promise.all([
        api.get(`/jobs/${jobId}`),
        api.get(`/applications/job/${jobId}`),
      ]);

      if (jobRes.data.success) setJob(jobRes.data.data);
      if (appsRes.data.success) setApplications(appsRes.data.data);
    } catch {
      // Handled
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (jobId) fetchJobAndApplicants();
  }, [jobId]);

  const handleUpdateStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;

    setIsUpdating(true);
    try {
      const res = await api.patch(`/applications/${selectedApp.id}/status`, {
        status: statusToUpdate,
        recruiter_notes: recruiterNotes,
      });

      if (res.data.success) {
        setApplications(
          applications.map((a) =>
            a.id === selectedApp.id
              ? { ...a, status: statusToUpdate as any, recruiter_notes: recruiterNotes }
              : a
          )
        );
        setSelectedApp(null);
      }
    } catch {
      alert('Failed to update applicant status');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button & Header */}
      <div className="space-y-3">
        <Link
          to="/recruiter/manage-jobs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Job Management
        </Link>

        {job && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
            <div>
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                Applicant Pool Review
              </span>
              <h1 className="text-xl font-bold text-slate-900 mt-0.5">{job.title}</h1>
              <p className="text-xs text-slate-500 mt-1">
                {applications.length} Candidates applied • Ranked by explainable AI match score
              </p>
            </div>
            <div className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
              {job.employment_type} • {job.location}
            </div>
          </div>
        )}
      </div>

      {/* Applicants List */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : applications.length > 0 ? (
        <div className="space-y-4">
          {applications.map((app, index) => (
            <Card
              key={app.id}
              className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                    #{index + 1}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {app.candidate?.full_name || 'Candidate'}
                    </h3>
                    <p className="text-xs text-slate-500">{app.candidate?.email}</p>
                  </div>
                  <Badge
                    variant={
                      app.status === 'shortlisted' || app.status === 'hired'
                        ? 'success'
                        : app.status === 'rejected'
                          ? 'danger'
                          : 'neutral'
                    }
                    size="sm"
                  >
                    {app.status.replace('_', ' ')}
                  </Badge>
                </div>

                {/* Match snapshot */}
                {app.match_result && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <MatchScoreBadge score={app.match_result.overall_match_score} size="md" />
                    <span className="text-xs text-slate-500">
                      Skills: {Math.round(app.match_result.skill_score)}% • Exp:{' '}
                      {Math.round(app.match_result.experience_score)}%
                    </span>
                  </div>
                )}

                {/* Cover note preview */}
                {app.cover_note && (
                  <p className="text-xs text-slate-600 italic bg-slate-50 p-2.5 rounded-lg border border-slate-100 max-w-2xl">
                    "{app.cover_note}"
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setViewingCandidateApp(app)}
                  leftIcon={<FileText className="w-4 h-4" />}
                >
                  View Profile & Skills
                </Button>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setSelectedApp(app);
                    setStatusToUpdate(app.status);
                    setRecruiterNotes(app.recruiter_notes || '');
                  }}
                >
                  Update Stage
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-16 p-8 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <User className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-800">No Applicants Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Candidates who apply to this job will be ranked here automatically by the AI matching
            engine.
          </p>
        </Card>
      )}

      {/* Candidate Detail Modal */}
      {viewingCandidateApp && (
        <Modal
          isOpen={!!viewingCandidateApp}
          onClose={() => setViewingCandidateApp(null)}
          title={`Candidate Profile: ${viewingCandidateApp.candidate?.full_name}`}
          maxWidth="lg"
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900 text-white">
              <div>
                <h4 className="text-base font-bold text-white">
                  {viewingCandidateApp.candidate?.full_name}
                </h4>
                <p className="text-xs text-slate-300">{viewingCandidateApp.candidate?.email}</p>
              </div>
              {viewingCandidateApp.match_result && (
                <MatchScoreBadge
                  score={viewingCandidateApp.match_result.overall_match_score}
                  size="lg"
                />
              )}
            </div>

            {/* Matched vs Missing Skills */}
            {viewingCandidateApp.match_result && (
              <div className="space-y-3">
                <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  AI Match Diagnostics
                </h5>
                <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-950">
                  {viewingCandidateApp.match_result.explanation}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                    <span className="text-xs font-bold text-emerald-800 block mb-1.5">
                      Matched Skills
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {viewingCandidateApp.match_result.matched_skills.map((s: any, i: number) => (
                        <span
                          key={i}
                          className="text-xs px-2 py-0.5 rounded-md bg-emerald-100/70 text-emerald-800 font-medium"
                        >
                          {s.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
                    <span className="text-xs font-bold text-rose-800 block mb-1.5">
                      Missing Skills
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {viewingCandidateApp.match_result.missing_skills.length > 0 ? (
                        viewingCandidateApp.match_result.missing_skills.map((s: any, i: number) => (
                          <span
                            key={i}
                            className="text-xs px-2 py-0.5 rounded-md bg-rose-100/70 text-rose-800 font-medium"
                          >
                            {s.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-emerald-700">None! Full overlap.</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Resume metadata if available */}
            {viewingCandidateApp.resume && (
              <div className="p-4 rounded-xl border border-slate-200 text-xs flex items-center justify-between gap-4 bg-slate-50/50">
                <div>
                  <span className="font-semibold text-slate-700 block">Resume Attachment</span>
                  <p className="text-slate-500">
                    {viewingCandidateApp.resume.filename} (
                    {(viewingCandidateApp.resume.file_size / 1024).toFixed(1)} KB)
                  </p>
                </div>
                <a
                  href={`/api/resumes/${viewingCandidateApp.resume.id}/download`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-indigo-600" />
                  Download PDF
                </a>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <Button variant="outline" size="sm" onClick={() => setViewingCandidateApp(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Update Stage Modal */}
      {selectedApp && (
        <Modal
          isOpen={!!selectedApp}
          onClose={() => setSelectedApp(null)}
          title="Update Application Stage"
          maxWidth="md"
        >
          <form onSubmit={handleUpdateStatusSubmit} className="space-y-4">
            <Select
              label="Lifecycle Stage"
              value={statusToUpdate}
              onChange={setStatusToUpdate}
              options={[
                { value: 'applied', label: 'Applied (Initial)' },
                { value: 'under_review', label: 'Under Review' },
                { value: 'shortlisted', label: 'Shortlisted for Interview' },
                { value: 'hired', label: 'Hired / Offer Extended' },
                { value: 'rejected', label: 'Rejected / Not Selected' },
              ]}
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Recruiter Notes / Candidate Feedback
              </label>
              <textarea
                rows={3}
                value={recruiterNotes}
                onChange={(e) => setRecruiterNotes(e.target.value)}
                placeholder="Interview date, strengths, compensation notes..."
                className="w-full text-sm p-3 rounded-xl border border-slate-200 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 bg-white text-slate-900 transition-all"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedApp(null)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={isUpdating}>
                Save Status
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
