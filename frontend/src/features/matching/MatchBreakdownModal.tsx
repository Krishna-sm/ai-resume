import React from 'react';
import { MatchBreakdown } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Badge } from '@/components/ui/Badge';
import { CheckCircle2, XCircle, Clock, Sparkles, HelpCircle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface MatchBreakdownModalProps {
  isOpen: boolean;
  onClose: () => void;
  breakdown: MatchBreakdown | null;
  onApply?: () => void;
  hasApplied?: boolean;
}

export const MatchBreakdownModal: React.FC<MatchBreakdownModalProps> = ({
  isOpen,
  onClose,
  breakdown,
  onApply,
  hasApplied = false,
}) => {
  if (!breakdown) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="AI Match & Explainability Breakdown"
      maxWidth="lg"
    >
      <div className="space-y-6">
        {/* Top Summary Banner */}
        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900 text-white shadow-md">
          <div>
            <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">
              {breakdown.company}
            </span>
            <h4 className="text-base font-bold text-white">{breakdown.job_title}</h4>
          </div>
          <div className="text-right">
            <div className="text-2xl font-black text-emerald-400">
              {Math.round(breakdown.overall_match_score)}%
            </div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
              Fit Score
            </div>
          </div>
        </div>

        {/* Explainability Natural Language Diagnostic */}
        <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200/80 text-xs text-indigo-950 flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
          <div>
            <span className="font-semibold block text-indigo-900 mb-0.5">
              Algorithm Explanation:
            </span>
            <span>{breakdown.explanation}</span>
          </div>
        </div>

        {/* Score Sub-Components Breakdown */}
        <div className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
          <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Multi-Criteria Score Weights
          </h5>

          {/* Skill Overlap */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span>Technical Skills Overlap (60% weight)</span>
              <span className="font-semibold">
                {Math.round(breakdown.score_breakdown.skill_score)}%
              </span>
            </div>
            <ProgressBar
              value={breakdown.score_breakdown.skill_score}
              size="sm"
              colorScheme="indigo"
            />
          </div>

          {/* Experience Compatibility */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span>Experience Compatibility (25% weight)</span>
              <span className="font-semibold">
                {Math.round(breakdown.score_breakdown.experience_score)}%
              </span>
            </div>
            <ProgressBar
              value={breakdown.score_breakdown.experience_score}
              size="sm"
              colorScheme="emerald"
            />
          </div>

          {/* Semantic Context */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span>Semantic TF-IDF Cosine Match (15% weight)</span>
              <span className="font-semibold">
                {Math.round(breakdown.score_breakdown.semantic_cosine_score)}%
              </span>
            </div>
            <ProgressBar
              value={breakdown.score_breakdown.semantic_cosine_score}
              size="sm"
              colorScheme="amber"
            />
          </div>
        </div>

        {/* Matched vs Missing Skills Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Matched Skills */}
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Matched Competencies ({breakdown.matched_skills.length})</span>
            </div>
            {breakdown.matched_skills.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {breakdown.matched_skills.map((s, i) => (
                  <Badge key={i} variant="success" size="sm">
                    {s.name} {s.is_required && '• Req'}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">No matching skills identified.</p>
            )}
          </div>

          {/* Missing Skills */}
          <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/40 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800 uppercase tracking-wider">
              <XCircle className="w-4 h-4 text-rose-600" />
              <span>Skill Gaps ({breakdown.missing_skills.length})</span>
            </div>
            {breakdown.missing_skills.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {breakdown.missing_skills.map((s, i) => (
                  <Badge key={i} variant={s.is_required ? 'danger' : 'warning'} size="sm">
                    {s.name} {s.is_required ? '• Required' : '• Preferred'}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-emerald-700 font-medium">All criteria satisfied!</p>
            )}
          </div>
        </div>

        {/* Experience Evaluation */}
        <div className="p-3.5 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" />
            <span className="text-slate-700 font-medium">
              Required: {breakdown.experience_compatibility.required_years} yrs / Detected:{' '}
              {breakdown.experience_compatibility.detected_years} yrs
            </span>
          </div>
          <Badge
            variant={breakdown.experience_compatibility.is_compatible ? 'success' : 'warning'}
            size="sm"
          >
            {breakdown.experience_compatibility.status}
          </Badge>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          {onApply && (
            <Button
              variant="primary"
              size="sm"
              onClick={onApply}
              disabled={hasApplied}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              {hasApplied ? 'Already Applied' : 'Apply for this Job'}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};
