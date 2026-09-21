import React, { useState } from 'react';
import { Job } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { MatchScoreBadge } from '@/features/matching/MatchScoreBadge';
import {
  MapPin,
  Briefcase,
  DollarSign,
  Clock,
  GraduationCap,
  Sparkles,
  Calendar,
  Send,
} from 'lucide-react';

interface JobDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: Job | null;
  onApply: (job: Job, coverNote?: string) => void;
  onViewMatch?: (job: Job) => void;
  hasApplied?: boolean;
  isApplying?: boolean;
  matchScore?: number;
}

export const JobDetailsModal: React.FC<JobDetailsModalProps> = ({
  isOpen,
  onClose,
  job,
  onApply,
  onViewMatch,
  hasApplied = false,
  isApplying = false,
  matchScore,
}) => {
  const [coverNote, setCoverNote] = useState('');
  const [showCoverInput, setShowCoverInput] = useState(false);

  if (!job) return null;

  const displayScore = matchScore !== undefined ? matchScore : job.match_score;

  const handleApplyClick = () => {
    onApply(job, coverNote);
    setShowCoverInput(false);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Position Overview" maxWidth="xl">
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              {job.company}
            </span>
            <h2 className="text-xl font-bold text-slate-900 mt-0.5">{job.title}</h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-2">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {job.location}
              </span>
              <span className="flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                {job.employment_type}
              </span>
              {job.salary_range && (
                <span className="flex items-center gap-1 font-semibold text-slate-800">
                  <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                  {job.salary_range}
                </span>
              )}
            </div>
          </div>

          {displayScore !== undefined && (
            <div className="flex flex-col items-start sm:items-end gap-1.5 shrink-0">
              <MatchScoreBadge score={displayScore} size="lg" />
              {onViewMatch && (
                <button
                  type="button"
                  onClick={() => onViewMatch(job)}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" /> Inspect match logic
                </button>
              )}
            </div>
          )}
        </div>

        {/* Requirements Summary Matrix */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
          <div>
            <span className="text-slate-400 block font-medium">Experience</span>
            <span className="font-semibold text-slate-800">
              {job.min_experience_years}+ Years
            </span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Education</span>
            <span className="font-semibold text-slate-800">
              {job.education_required || 'Degree in CS / Related'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Posted</span>
            <span className="font-semibold text-slate-800">
              {new Date(job.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Technical Skills Required vs Preferred */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Required Technical Stack
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {job.skills
              .filter((s) => s.is_required)
              .map((s, i) => (
                <Badge key={i} variant="indigo" size="md">
                  {s.skill_name}
                </Badge>
              ))}
          </div>

          {job.skills.some((s) => !s.is_required) && (
            <>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider pt-2">
                Preferred Competencies
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {job.skills
                  .filter((s) => !s.is_required)
                  .map((s, i) => (
                    <Badge key={i} variant="warning" size="md">
                      {s.skill_name}
                    </Badge>
                  ))}
              </div>
            </>
          )}
        </div>

        {/* Description */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Job Description & Responsibilities
          </h4>
          <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-line bg-white p-4 rounded-xl border border-slate-100">
            {job.description}
          </div>
        </div>

        {/* Cover Note Section (Optional) */}
        {showCoverInput && !hasApplied && (
          <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-200 animate-in fade-in duration-150">
            <label className="block text-xs font-semibold text-slate-700">
              Personalized Note to Recruiter (Optional):
            </label>
            <textarea
              rows={3}
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder="Highlight relevant projects or explain matching experience..."
              className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
            />
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>

          <div className="flex items-center gap-2">
            {!hasApplied && !showCoverInput && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowCoverInput(true)}
                className="text-xs text-slate-600"
              >
                Add Cover Note
              </Button>
            )}

            <Button
              variant={hasApplied ? 'outline' : 'primary'}
              size="md"
              onClick={handleApplyClick}
              disabled={hasApplied || isApplying}
              isLoading={isApplying}
              rightIcon={!hasApplied ? <Send className="w-4 h-4" /> : undefined}
            >
              {hasApplied ? 'Application Submitted' : 'Submit Application'}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
