'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  MapPin, Clock, Briefcase, Users, Building2, Globe, BadgeCheck,
  ArrowLeft, Bookmark, Share2, DollarSign, Star, Zap,
} from 'lucide-react';
import { Navbar } from '../../../components/layout/Navbar';
import { Footer } from '../../../components/layout/Footer';
import { useJob, useApplyToJob, useSaveJob, useUnsaveJob, useSavedJobs } from '../../../hooks/useApi';
import { useAuthStore } from '../../../store/authStore';
import { PageLoader } from '../../../components/ui/Skeleton';
import { Badge } from '../../../components/ui/Badge';
import {
  formatRelativeDate, formatSalary, formatDate,
  JOB_TYPE_COLORS, WORK_MODE_ICONS, STATUS_COLORS,
} from '../../../lib/utils';
import { cn } from '../../../lib/utils';
import Link from 'next/link';

export default function JobDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');

  const { data, isLoading, error } = useJob(id as string);
  const applyMutation = useApplyToJob();
  const saveJob = useSaveJob();
  const unsaveJob = useUnsaveJob();
  const { data: savedJobs = [] } = useSavedJobs();

  const savedJobIds = new Set((savedJobs as { _id: string }[]).map((j) => j._id));
  const isSaved = savedJobIds.has(id as string);

  if (isLoading) return <><Navbar /><PageLoader /><Footer /></>;
  if (error || !data) return <><Navbar /><div className="min-h-screen flex items-center justify-center"><p>Job not found</p></div><Footer /></>;

  const { job, hasApplied } = data as { job: import('../../../types').Job; hasApplied: boolean };
  const employer = job.employerId;

  const handleApply = async () => {
    if (!user) { router.push('/login'); return; }
    if (user.role !== 'candidate') return;
    await applyMutation.mutateAsync({ jobId: job._id, data: { coverLetter } });
    setShowApplyModal(false);
  };

  const handleSave = () => {
    if (!user) { router.push('/login'); return; }
    if (isSaved) unsaveJob.mutate(job._id);
    else saveJob.mutate(job._id);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-muted/20 py-6">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {/* Back */}
          <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back to jobs
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-5">
              {/* Header card */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-border bg-card p-6"
              >
                <div className="flex gap-4">
                  {employer?.logo ? (
                    <img src={employer.logo} alt={employer.companyName} className="h-16 w-16 rounded-xl object-cover border border-border" />
                  ) : (
                    <div className="h-16 w-16 flex items-center justify-center rounded-xl bg-primary/10 text-primary font-bold text-2xl">
                      {employer?.companyName?.[0]}
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h1 className="text-xl font-bold text-foreground">{job.title}</h1>
                        <div className="flex items-center gap-1 mt-1">
                          <Link href={`/companies/${employer?.companySlug}`} className="text-sm font-medium text-primary hover:underline">
                            {employer?.companyName}
                          </Link>
                          {employer?.isVerified && <BadgeCheck className="h-4 w-4 text-primary" />}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={handleSave} className={cn('p-2 rounded-lg border transition-colors', isSaved ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:bg-accent')}>
                          <Bookmark className={cn('h-4 w-4', isSaved && 'fill-primary')} />
                        </button>
                        <button className="p-2 rounded-lg border border-border hover:bg-accent transition-colors">
                          <Share2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2 text-sm text-muted-foreground">
                      {job.location?.city && (
                        <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location.city}</span>
                      )}
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{formatRelativeDate(job.postedAt)}</span>
                      <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{job.totalApplications} applied</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className={cn('rounded-full px-3 py-1 text-xs font-medium', JOB_TYPE_COLORS[job.jobType])}>
                    {job.jobType}
                  </span>
                  <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">
                    {WORK_MODE_ICONS[job.workMode]} {job.workMode}
                  </span>
                  <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium capitalize">
                    {job.experienceLevel}
                  </span>
                  {job.isUrgent && (
                    <span className="flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-700">
                      <Zap className="h-3 w-3" /> Urgent
                    </span>
                  )}
                </div>

                {job.salary.isDisclosed && (
                  <p className="mt-3 text-base font-semibold text-foreground">
                    💰 {formatSalary(job.salary.min, job.salary.max, job.salary.currency, job.salary.period)}
                  </p>
                )}
              </motion.div>

              {/* Description */}
              {job.description && (
                <section className="rounded-xl border border-border bg-card p-6">
                  <h2 className="font-semibold text-foreground mb-3">About the Role</h2>
                  <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground whitespace-pre-line">
                    {job.description}
                  </div>
                </section>
              )}

              {/* Responsibilities */}
              {job.responsibilities?.length > 0 && (
                <section className="rounded-xl border border-border bg-card p-6">
                  <h2 className="font-semibold text-foreground mb-3">Responsibilities</h2>
                  <ul className="space-y-2">
                    {job.responsibilities.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Requirements */}
              {job.requirements?.length > 0 && (
                <section className="rounded-xl border border-border bg-card p-6">
                  <h2 className="font-semibold text-foreground mb-3">Requirements</h2>
                  <ul className="space-y-2">
                    {job.requirements.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Skills */}
              {job.skills.length > 0 && (
                <section className="rounded-xl border border-border bg-card p-6">
                  <h2 className="font-semibold text-foreground mb-3">Required Skills</h2>
                  <div className="flex flex-wrap gap-2">
                    {job.skills.map((skill) => (
                      <Badge key={skill} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* Apply card */}
              <div className="sticky top-24 rounded-xl border border-border bg-card p-5">
                {hasApplied ? (
                  <div className="text-center">
                    <div className="text-2xl mb-2">✅</div>
                    <p className="font-medium text-foreground">Applied!</p>
                    <p className="text-xs text-muted-foreground mt-1">Track in your dashboard</p>
                    <Link href="/dashboard/candidate/applications" className="mt-3 block text-center text-sm text-primary hover:underline">
                      View Application
                    </Link>
                  </div>
                ) : (
                  <>
                    <button
                      onClick={() => user?.role === 'candidate' ? setShowApplyModal(true) : router.push('/login')}
                      className="w-full rounded-lg bg-primary py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                    >
                      {!user ? 'Login to Apply' : user.role !== 'candidate' ? 'Candidates only' : 'Apply Now'}
                    </button>
                    {job.applicationDeadline && (
                      <p className="mt-2 text-center text-xs text-muted-foreground">
                        Deadline: {formatDate(job.applicationDeadline)}
                      </p>
                    )}
                  </>
                )}
              </div>

              {/* Company info */}
              <div className="rounded-xl border border-border bg-card p-5">
                <h3 className="font-semibold text-foreground mb-3">About Company</h3>
                <div className="space-y-2 text-sm text-muted-foreground">
                  {employer?.location?.city && (
                    <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" />{employer.location.city}</div>
                  )}
                  {employer?.companySize && (
                    <div className="flex items-center gap-2"><Users className="h-3.5 w-3.5" />{employer.companySize} employees</div>
                  )}
                  {employer?.industry && (
                    <div className="flex items-center gap-2"><Building2 className="h-3.5 w-3.5" />{employer.industry}</div>
                  )}
                  {employer?.website && (
                    <a href={employer.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary hover:underline">
                      <Globe className="h-3.5 w-3.5" /> Website
                    </a>
                  )}
                </div>
                <Link href={`/companies/${employer?.companySlug}`} className="mt-3 block text-center text-sm text-primary hover:underline">
                  View Company Profile →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Apply modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg rounded-xl border border-border bg-card p-6 shadow-xl"
          >
            <h2 className="text-lg font-semibold">Apply for {job.title}</h2>
            <p className="text-sm text-muted-foreground mt-1">{employer?.companyName}</p>
            <div className="mt-4">
              <label className="block text-sm font-medium mb-2">Cover Letter (optional)</label>
              <textarea
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                rows={5}
                placeholder="Why are you a great fit for this role?"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              />
            </div>
            <div className="mt-4 flex gap-3">
              <button onClick={() => setShowApplyModal(false)} className="flex-1 rounded-lg border border-border py-2.5 text-sm hover:bg-accent transition-colors">
                Cancel
              </button>
              <button
                onClick={handleApply}
                disabled={applyMutation.isPending}
                className="flex-1 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-70 transition-colors"
              >
                {applyMutation.isPending ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <Footer />
    </div>
  );
}
