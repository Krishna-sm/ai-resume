import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  ArrowLeft,
  Plus,
  X,
  Sparkles,
  Building2,
  MapPin,
  DollarSign,
  GraduationCap,
  Briefcase,
} from 'lucide-react';

export const PostJobPage: React.FC = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('Remote');
  const [employmentType, setEmploymentType] = useState('Full-time');
  const [salaryRange, setSalaryRange] = useState('$110,000 - $140,000');
  const [minExp, setMinExp] = useState('2.0');
  const [education, setEducation] = useState("Bachelor's or Master's in Computer Science");

  // Skill tag input states
  const [reqSkillInput, setReqSkillInput] = useState('');
  const [requiredSkills, setRequiredSkills] = useState<string[]>([
    'React',
    'TypeScript',
    'FastAPI',
  ]);

  const [prefSkillInput, setPrefSkillInput] = useState('');
  const [preferredSkills, setPreferredSkills] = useState<string[]>(['Docker', 'PostgreSQL']);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddReqSkill = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return;
    e.preventDefault();
    if (reqSkillInput.trim() && !requiredSkills.includes(reqSkillInput.trim())) {
      setRequiredSkills([...requiredSkills, reqSkillInput.trim()]);
      setReqSkillInput('');
    }
  };

  const handleAddPrefSkill = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return;
    e.preventDefault();
    if (prefSkillInput.trim() && !preferredSkills.includes(prefSkillInput.trim())) {
      setPreferredSkills([...preferredSkills, prefSkillInput.trim()]);
      setPrefSkillInput('');
    }
  };

  const handleRemoveReqSkill = (skill: string) => {
    setRequiredSkills(requiredSkills.filter((s) => s !== skill));
  };

  const handleRemovePrefSkill = (skill: string) => {
    setPreferredSkills(preferredSkills.filter((s) => s !== skill));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (requiredSkills.length === 0) {
      setError('Please provide at least one required skill for the AI matching algorithm.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.post('/jobs', {
        title,
        company,
        description,
        location,
        employment_type: employmentType,
        salary_range: salaryRange,
        min_experience_years: parseFloat(minExp) || 0,
        education_required: education,
        required_skills: requiredSkills,
        preferred_skills: preferredSkills,
        status: 'active',
      });

      if (res.data.success && res.data.data) {
        navigate('/recruiter/manage-jobs');
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create job posting');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Breadcrumb / Back */}
      <Link
        to="/recruiter/manage-jobs"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Job Management
      </Link>

      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Post a New Position</h1>
        <p className="text-sm text-slate-500">
          Specify exact required competencies, responsibilities, and experience for instant AI
          candidate scoring.
        </p>
      </div>

      <Card className="p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Section 1: Role Overview */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-1.5">
              <Briefcase className="w-4 h-4" /> Role Overview
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Job Title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Senior Full Stack Engineer"
              />
              <Input
                label="Company Name"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Acuity Systems"
                leftIcon={<Building2 className="w-4 h-4" />}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Remote / San Francisco, CA"
                leftIcon={<MapPin className="w-4 h-4" />}
              />

              <Select
                label="Employment Type"
                value={employmentType}
                onChange={setEmploymentType}
                options={[
                  { value: 'Full-time', label: 'Full-time' },
                  { value: 'Part-time', label: 'Part-time' },
                  { value: 'Remote', label: 'Remote' },
                  { value: 'Internship', label: 'Internship' },
                ]}
              />

              <Input
                label="Salary Range"
                value={salaryRange}
                onChange={(e) => setSalaryRange(e.target.value)}
                placeholder="e.g. $120,000 - $150,000"
                leftIcon={<DollarSign className="w-4 h-4" />}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Minimum Experience (Years)"
                type="number"
                step="0.5"
                min="0"
                value={minExp}
                onChange={(e) => setMinExp(e.target.value)}
              />
              <Input
                label="Education Requirement"
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                placeholder="e.g. Bachelor's in CS or equivalent"
                leftIcon={<GraduationCap className="w-4 h-4" />}
              />
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 2: AI Matching Skills */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> AI Skill Weights
            </h2>

            {/* Mandatory Required Skills */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Mandatory Required Skills (High AI Match Weight)
              </label>
              <div className="flex gap-2">
                <Input
                  value={reqSkillInput}
                  onChange={(e) => setReqSkillInput(e.target.value)}
                  onKeyDown={handleAddReqSkill}
                  placeholder="Type skill & press Enter (e.g. React, TypeScript, FastAPI)"
                />
                <Button type="button" variant="outline" size="md" onClick={handleAddReqSkill}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {requiredSkills.map((s, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200"
                  >
                    {s}
                    <X
                      className="w-3.5 h-3.5 cursor-pointer hover:text-rose-600"
                      onClick={() => handleRemoveReqSkill(s)}
                    />
                  </span>
                ))}
              </div>
            </div>

            {/* Preferred Skills */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Preferred / Nice-to-have Skills (Bonus AI Match Weight)
              </label>
              <div className="flex gap-2">
                <Input
                  value={prefSkillInput}
                  onChange={(e) => setPrefSkillInput(e.target.value)}
                  onKeyDown={handleAddPrefSkill}
                  placeholder="Type bonus skill & press Enter (e.g. Docker, AWS, Redis)"
                />
                <Button type="button" variant="outline" size="md" onClick={handleAddPrefSkill}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {preferredSkills.map((s, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200"
                  >
                    {s}
                    <X
                      className="w-3.5 h-3.5 cursor-pointer hover:text-rose-600"
                      onClick={() => handleRemovePrefSkill(s)}
                    />
                  </span>
                ))}
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 3: Job Description */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Job Description & Responsibilities
            </label>
            <textarea
              required
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail the daily responsibilities, architecture stack, team goals, and benefits..."
              className="w-full text-sm p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 bg-white text-slate-900 transition-all placeholder:text-slate-400"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => navigate('/recruiter/manage-jobs')}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" isLoading={isLoading}>
              Publish Job Opening
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
