'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useCreateJob } from '../../../../hooks/useApi';
import { INDUSTRIES, JOB_CATEGORIES } from '../../../../lib/utils';

const schema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(50),
  jobType: z.enum(['full-time', 'part-time', 'contract', 'freelance', 'internship']),
  workMode: z.enum(['remote', 'onsite', 'hybrid']),
  experienceLevel: z.enum(['fresher', 'junior', 'mid', 'senior', 'lead', 'manager', 'executive']),
  experienceMin: z.coerce.number().min(0),
  experienceMax: z.coerce.number().min(0),
  industry: z.string().min(1),
  category: z.string().min(1),
  city: z.string().optional(),
  country: z.string().default('India'),
  salaryMin: z.coerce.number().optional(),
  salaryMax: z.coerce.number().optional(),
  salaryDisclosed: z.boolean().default(true),
  isUrgent: z.boolean().default(false),
  applicationDeadline: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function PostJobPage() {
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [requirements, setRequirements] = useState<string[]>(['']);
  const [responsibilities, setResponsibilities] = useState<string[]>(['']);
  const createJob = useCreateJob();

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { country: 'India', salaryDisclosed: true },
  });

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) { setSkills([...skills, s]); setSkillInput(''); }
  };

  const onSubmit = async (data: FormData) => {
    if (skills.length === 0) { alert('Add at least one skill'); return; }
    await createJob.mutateAsync({
      ...data,
      skills,
      requirements: requirements.filter(Boolean),
      responsibilities: responsibilities.filter(Boolean),
      location: { city: data.city, country: data.country },
      salary: { min: data.salaryMin, max: data.salaryMax, isDisclosed: data.salaryDisclosed, currency: 'INR', period: 'yearly' },
    });
  };

  const Field = ({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) => (
    <div>
      <label className="block text-sm font-medium mb-1.5">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );

  const inputClass = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring";
  const selectClass = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Post a New Job</h1>
        <p className="text-sm text-muted-foreground mt-1">Fill in the details to attract the best candidates.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic info */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-border bg-card p-6 space-y-4">
          <h2 className="font-semibold">Basic Information</h2>

          <Field label="Job Title *" error={errors.title?.message}>
            <input {...register('title')} placeholder="e.g. Senior React Developer" className={inputClass} />
          </Field>

          <Field label="Job Description *" error={errors.description?.message}>
            <textarea {...register('description')} rows={6} placeholder="Describe the role, team, and impact..." className={`${inputClass} resize-none`} />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Job Type *">
              <select {...register('jobType')} className={selectClass}>
                {['full-time', 'part-time', 'contract', 'freelance', 'internship'].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Work Mode *">
              <select {...register('workMode')} className={selectClass}>
                {['remote', 'onsite', 'hybrid'].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </Field>
            <Field label="Experience Level *">
              <select {...register('experienceLevel')} className={selectClass}>
                {['fresher', 'junior', 'mid', 'senior', 'lead', 'manager', 'executive'].map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Min Experience (yrs)">
              <input {...register('experienceMin')} type="number" min="0" defaultValue={0} className={inputClass} />
            </Field>
            <Field label="Max Experience (yrs)">
              <input {...register('experienceMax')} type="number" min="0" defaultValue={5} className={inputClass} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Industry *">
              <select {...register('industry')} className={selectClass}>
                <option value="">Select industry</option>
                {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </Field>
            <Field label="Category *">
              <select {...register('category')} className={selectClass}>
                <option value="">Select category</option>
                {JOB_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
          </div>
        </motion.div>

        {/* Location & Salary */}
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
          <h2 className="font-semibold">Location & Salary</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="City">
              <input {...register('city')} placeholder="Mumbai" className={inputClass} />
            </Field>
            <Field label="Country">
              <input {...register('country')} placeholder="India" className={inputClass} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Min Salary (₹/yr)">
              <input {...register('salaryMin')} type="number" placeholder="500000" className={inputClass} />
            </Field>
            <Field label="Max Salary (₹/yr)">
              <input {...register('salaryMax')} type="number" placeholder="1200000" className={inputClass} />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input {...register('salaryDisclosed')} type="checkbox" defaultChecked className="h-4 w-4 rounded border-input text-primary" />
            Show salary to candidates
          </label>
        </div>

        {/* Skills */}
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
          <h2 className="font-semibold">Required Skills *</h2>
          <div className="flex gap-2">
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
              placeholder="Add a skill and press Enter"
              className={`${inputClass} flex-1`}
            />
            <button type="button" onClick={addSkill} className="rounded-lg border border-border px-3 hover:bg-accent transition-colors">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          {skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span key={skill} className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  {skill}
                  <button type="button" onClick={() => setSkills(skills.filter((s) => s !== skill))}>
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Responsibilities & Requirements */}
        {(['responsibilities', 'requirements'] as const).map((field) => (
          <div key={field} className="rounded-xl border border-border bg-card p-6 space-y-3">
            <h2 className="font-semibold capitalize">{field}</h2>
            {(field === 'responsibilities' ? responsibilities : requirements).map((item, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={item}
                  onChange={(e) => {
                    const arr = field === 'responsibilities' ? [...responsibilities] : [...requirements];
                    arr[i] = e.target.value;
                    field === 'responsibilities' ? setResponsibilities(arr) : setRequirements(arr);
                  }}
                  placeholder={`Add ${field.slice(0, -1)} ${i + 1}`}
                  className={`${inputClass} flex-1`}
                />
                <button
                  type="button"
                  onClick={() => {
                    const arr = field === 'responsibilities' ? responsibilities.filter((_, j) => j !== i) : requirements.filter((_, j) => j !== i);
                    field === 'responsibilities' ? setResponsibilities(arr.length ? arr : ['']) : setRequirements(arr.length ? arr : ['']);
                  }}
                  className="text-muted-foreground hover:text-destructive p-2"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => field === 'responsibilities' ? setResponsibilities([...responsibilities, '']) : setRequirements([...requirements, ''])}
              className="flex items-center gap-1 text-sm text-primary hover:underline"
            >
              <Plus className="h-3 w-3" /> Add another
            </button>
          </div>
        ))}

        {/* Options */}
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
          <h2 className="font-semibold">Options</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Application Deadline">
              <input {...register('applicationDeadline')} type="date" className={inputClass} />
            </Field>
            <div className="flex items-center gap-2 mt-6">
              <input {...register('isUrgent')} type="checkbox" id="urgent" className="h-4 w-4 rounded" />
              <label htmlFor="urgent" className="text-sm cursor-pointer">Mark as Urgent</label>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={createJob.isPending}
            className="flex-1 sm:flex-none rounded-lg bg-primary px-8 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-70 transition-colors"
          >
            {createJob.isPending ? 'Publishing...' : 'Publish Job'}
          </button>
        </div>
      </form>
    </div>
  );
}