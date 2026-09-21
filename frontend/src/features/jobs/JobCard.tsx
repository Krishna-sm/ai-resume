import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Job } from '@/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { MatchScoreBadge } from '@/features/matching/MatchScoreBadge';
import { MapPin, Briefcase, DollarSign, Clock, ArrowRight, Sparkles } from 'lucide-react';

interface JobCardProps {
  job: Job;
  hasApplied?: boolean;
  matchScore?: number;
}

export const JobCard: React.FC<JobCardProps> = ({ job, hasApplied = false, matchScore }) => {
  const navigate = useNavigate();
  const displayScore = matchScore !== undefined ? matchScore : job.match_score;

  return (
    <Card
      hoverable
      className="flex flex-col justify-between space-y-4 p-5 rounded-2xl border-slate-200/90"
    >
      <div className="space-y-3">
        {/* Top Company & Title */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider block">
              {job.company}
            </span>
            <Link
              to={`/jobs/${job.id}`}
              className="text-base font-bold text-slate-900 hover:text-indigo-600 transition-colors line-clamp-1 block mt-0.5"
            >
              {job.title}
            </Link>
          </div>

          {displayScore !== undefined && (
            <Link
              to={`/jobs/${job.id}`}
              className="shrink-0 hover:scale-105 transition-transform"
              title="View Explainability Breakdown"
            >
              <MatchScoreBadge score={displayScore} size="md" />
            </Link>
          )}
        </div>

        {/* Location & Compensation */}
        <div className="flex flex-wrap gap-y-1 gap-x-3 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            {job.location}
          </span>
          <span className="flex items-center gap-1">
            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
            {job.employment_type}
          </span>
          {job.salary_range && (
            <span className="flex items-center gap-1 font-semibold text-slate-700">
              <DollarSign className="w-3.5 h-3.5 text-slate-400" />
              {job.salary_range}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {job.min_experience_years}+ yrs
          </span>
        </div>

        {/* Description snippet */}
        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{job.description}</p>

        {/* Skills Tag List */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {job.skills.slice(0, 4).map((s, i) => (
            <span
              key={i}
              className={
                s.is_required
                  ? 'text-xs px-2 py-0.5 rounded-md bg-indigo-50/70 text-indigo-700 font-medium border border-indigo-100/80'
                  : 'text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-600'
              }
            >
              {s.skill_name}
            </span>
          ))}
          {job.skills.length > 4 && (
            <span className="text-[11px] text-slate-400 self-center">
              +{job.skills.length - 4} more
            </span>
          )}
        </div>
      </div>

      {/* Action Footer linking to dedicated /jobs/:id */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
        <Link
          to={`/jobs/${job.id}`}
          className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1"
        >
          View Position & Match <ArrowRight className="w-3.5 h-3.5" />
        </Link>

        {hasApplied && (
          <Badge variant="success" size="sm">
            Applied
          </Badge>
        )}
      </div>
    </Card>
  );
};
