import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Resume } from '@/types';
import { ResumeUploader } from '@/features/resumes/ResumeUploader';
import { ParsedResumeView } from '@/features/resumes/ParsedResumeView';
import { Skeleton } from '@/components/ui/Skeleton';
import { FileText, RefreshCw, Trash2, Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const ResumeManagerPage: React.FC = () => {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResume, setSelectedResume] = useState<Resume | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchResumes = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/resumes/me');
      if (res.data.success && res.data.data) {
        setResumes(res.data.data);
        if (res.data.data.length > 0) {
          // If previous selection exists and is still present, keep it; else select first
          setSelectedResume((prev) => {
            if (prev) {
              const match = res.data.data.find((r: Resume) => r.id === prev.id);
              if (match) return match;
            }
            return res.data.data[0];
          });
        } else {
          setSelectedResume(null);
        }
      }
    } catch {
      // Handled
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleUploadSuccess = (newResume: Resume) => {
    setResumes([newResume, ...resumes]);
    setSelectedResume(newResume);
  };

  const handleDeleteResume = async (resumeId: number) => {
    if (
      !window.confirm(
        'Are you sure you want to remove this resume? This will also remove associated parsed data.'
      )
    ) {
      return;
    }

    setIsDeleting(true);
    try {
      const res = await api.delete(`/resumes/${resumeId}`);
      if (res.data.success) {
        const remaining = resumes.filter((r) => r.id !== resumeId);
        setResumes(remaining);
        if (selectedResume?.id === resumeId) {
          setSelectedResume(remaining.length > 0 ? remaining[0] : null);
        }
      }
    } catch {
      alert('Failed to delete resume');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Resume Ingestion & Skill Analytics
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Upload your PDF resume to extract structured competencies and calibrate the matching
            engine.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={fetchResumes}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Refresh
        </Button>
      </div>

      {/* Upload Zone */}
      <ResumeUploader onUploadSuccess={handleUploadSuccess} />

      {/* Resumes List & Preview */}
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : resumes.length > 0 ? (
        <div className="space-y-6">
          {/* Resume Selector Pills if multiple */}
          {resumes.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-2 shrink-0">
                Uploaded Resumes:
              </span>
              {resumes.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setSelectedResume(r)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
                    selectedResume?.id === r.id
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{r.filename}</span>
                </button>
              ))}
            </div>
          )}

          {selectedResume && (
            <ParsedResumeView
              resume={selectedResume}
              onDelete={handleDeleteResume}
              isDeleting={isDeleting}
            />
          )}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200/80 p-8 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-800">No Resume Uploaded Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Upload your first resume above to unlock explainable job matching and tailored
            recommendations.
          </p>
        </div>
      )}
    </div>
  );
};
