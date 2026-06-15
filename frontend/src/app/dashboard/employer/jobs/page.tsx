'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Edit, X, Users, Eye, PlusCircle, Pause } from 'lucide-react';
import { useMyJobs, useCloseJob, useDeleteJob } from '../../../../hooks/useApi';
import { EmptyState, PageLoader } from '../../../../components/ui/Skeleton';
import { formatDate, STATUS_COLORS, JOB_TYPE_COLORS, WORK_MODE_ICONS } from '../../../../lib/utils';
import { cn } from '../../../../lib/utils';
import { Job } from '../../../../types';

export default function ManageJobsPage() {
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const { data: jobs, isLoading } = useMyJobs(statusFilter);
  const closeJob = useCloseJob();
  const deleteJob = useDeleteJob();

  const statuses = ['all', 'active', 'paused', 'closed', 'draft'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Manage Jobs</h1>
          <p className="text-sm text-muted-foreground mt-1">{(jobs as Job[])?.length ?? 0} jobs total</p>
        </div>
        <Link
          href="/dashboard/employer/post-job"
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <PlusCircle className="h-4 w-4" /> Post New Job
        </Link>
      </div>

      {/* Status filter */}
      <div className="flex gap-2">
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s === 'all' ? undefined : s)}
            className={cn(
              'rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors',
              (statusFilter === s || (!statusFilter && s === 'all'))
                ? 'bg-primary text-primary-foreground'
                : 'border border-border text-muted-foreground hover:border-primary hover:text-foreground'
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {isLoading ? (
        <PageLoader />
      ) : (jobs as Job[])?.length ? (
        <div className="space-y-3">
          {(jobs as Job[]).map((job, i) => (
            <motion.div
              key={job._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link href={`/jobs/${job._id}`} className="font-semibold text-foreground hover:text-primary transition-colors">
                      {job.title}
                    </Link>
                    <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', STATUS_COLORS[job.status] || '')}>
                      {job.status}
                    </span>
                    {job.isFeatured && <span className="text-xs text-primary">⭐ Featured</span>}
                    {job.isUrgent && <span className="text-xs text-orange-500">⚡ Urgent</span>}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span className={cn('rounded-full px-2 py-0.5', JOB_TYPE_COLORS[job.jobType])}>{job.jobType}</span>
                    <span>{WORK_MODE_ICONS[job.workMode]} {job.workMode}</span>
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" />{job.totalApplications} applied</span>
                    <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{job.views} views</span>
                    <span>Posted {formatDate(job.postedAt)}</span>
                    {job.applicationDeadline && <span>Deadline: {formatDate(job.applicationDeadline)}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link
                    href={`/dashboard/employer/applicants?jobId=${job._id}`}
                    className="rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-accent transition-colors"
                  >
                    Applicants
                  </Link>
                  {job.status === 'active' && (
                    <button
                      onClick={() => { if (confirm('Close this job?')) closeJob.mutate(job._id); }}
                      className="rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-accent transition-colors"
                    >
                      Close
                    </button>
                  )}
                  <button
                    onClick={() => { if (confirm('Delete this job?')) deleteJob.mutate(job._id); }}
                    className="rounded-lg border border-destructive/30 px-3 py-1.5 text-xs text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No jobs posted"
          description="Create your first job listing to start hiring."
          action={
            <Link href="/dashboard/employer/post-job" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
              Post a Job
            </Link>
          }
        />
      )}
    </div>
  );
}