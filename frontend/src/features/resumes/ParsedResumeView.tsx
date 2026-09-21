import React from 'react';
import { Resume } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  FileText,
  Mail,
  Phone,
  Globe,
  Link2,
  GraduationCap,
  Briefcase,
  Sparkles,
  Download,
  Trash2,
} from 'lucide-react';

interface ParsedResumeViewProps {
  resume: Resume;
  onDelete?: (resumeId: number) => void;
  isDeleting?: boolean;
}

export const ParsedResumeView: React.FC<ParsedResumeViewProps> = ({
  resume,
  onDelete,
  isDeleting = false,
}) => {
  const parsed = resume.parsed_data;

  return (
    <div className="space-y-6">
      {/* File Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 text-white shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-400/30 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-white">{resume.filename}</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {(resume.file_size / 1024).toFixed(1)} KB • Status:{' '}
              <span className="text-emerald-400 font-semibold uppercase tracking-wider text-[10px]">
                {resume.status}
              </span>
            </p>
          </div>
        </div>

        {/* Action buttons: Download & Remove */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <a
            href={`/api/resumes/${resume.id}/download`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-xs transition-colors border border-white/10"
          >
            <Download className="w-3.5 h-3.5 text-indigo-300" />
            Download PDF
          </a>

          {onDelete && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => onDelete(resume.id)}
              isLoading={isDeleting}
              className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-xs px-3.5 py-2"
              leftIcon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Remove
            </Button>
          )}
        </div>
      </div>

      {!parsed ? (
        <Card className="text-center py-8 text-slate-500">
          <p className="text-sm">No structured analysis available for this resume.</p>
        </Card>
      ) : (
        <>
          {/* Extracted Contact Info */}
          <Card className="p-5">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Detected Candidate Contact Coordinates
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="flex items-center gap-2 text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <Mail className="w-4 h-4 text-indigo-600 shrink-0" />
                <span className="truncate">{parsed.contact_info.email || 'Email not found'}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <Phone className="w-4 h-4 text-indigo-600 shrink-0" />
                <span className="truncate">{parsed.contact_info.phone || 'Phone not found'}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <Globe className="w-4 h-4 text-indigo-600 shrink-0" />
                <span className="truncate">
                  {parsed.contact_info.linkedin || 'LinkedIn not found'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <Link2 className="w-4 h-4 text-indigo-600 shrink-0" />
                <span className="truncate">{parsed.contact_info.github || 'GitHub not found'}</span>
              </div>
            </div>
          </Card>

          {/* Extracted Skills */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <h4 className="text-sm font-semibold text-slate-900">
                  Extracted Technical Competencies ({parsed.extracted_skills.length})
                </h4>
              </div>
              <span className="text-xs text-slate-400">Canonical taxonomy normalized</span>
            </div>

            {parsed.extracted_skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {parsed.extracted_skills.map((skill, i) => (
                  <span
                    key={i}
                    className="text-xs font-medium px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                No canonical technical skills identified in document text.
              </p>
            )}
          </Card>

          {/* Education & Experience Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Education */}
            <Card className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <GraduationCap className="w-4 h-4 text-indigo-600" />
                <h4 className="text-sm font-semibold text-slate-900">Education Background</h4>
              </div>
              {parsed.extracted_education && parsed.extracted_education.length > 0 ? (
                <div className="space-y-3">
                  {parsed.extracted_education.map((edu, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                    >
                      <div className="font-semibold text-slate-800">{edu.degree}</div>
                      <div className="text-slate-500 mt-0.5">
                        {edu.institution} {edu.year && `• ${edu.year}`}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No explicit degree entities parsed.</p>
              )}
            </Card>

            {/* Experience */}
            <Card className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <Briefcase className="w-4 h-4 text-indigo-600" />
                <h4 className="text-sm font-semibold text-slate-900">
                  Work History & Experience (~{parsed.estimated_experience_years || 0} yrs detected)
                </h4>
              </div>
              {parsed.extracted_experience && parsed.extracted_experience.length > 0 ? (
                <div className="space-y-3">
                  {parsed.extracted_experience.map((exp, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                    >
                      <div className="font-semibold text-slate-800">{exp.role}</div>
                      <div className="text-slate-500 mt-0.5">
                        {exp.company} • {exp.duration}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No explicit work experience parsed.</p>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
};
