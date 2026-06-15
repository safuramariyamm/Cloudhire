'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { MapPin, Clock, ExternalLink } from 'lucide-react';
import { useMyApplications } from '../../../../hooks/useApi';
import { EmptyState, PageLoader } from '../../../../components/ui/Skeleton';
import { formatRelativeDate, STATUS_COLORS, formatStatusLabel, JOB_TYPE_COLORS } from '../../../../lib/utils';
import { cn } from '../../../../lib/utils';

const STATUS_FILTERS = ['all', 'pending', 'reviewed', 'shortlisted', 'interview_scheduled', 'selected', 'rejected', 'withdrawn'];

export default function CandidateApplicationsPage() {
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const { data: applications, isLoading } = useMyApplications(statusFilter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">My Applications</h1>
        <p className="text-sm text-muted-foreground mt-1">Track all your job applications</p>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {STATUS_FILTERS.map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status === 'all' ? undefined : status)}
            className={cn(
              'flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors',
              (statusFilter === status || (!statusFilter && status === 'all'))
                ? 'bg-primary text-primary-foreground'
                : 'border border-border text-muted-foreground hover:border-primary hover:text-foreground'
            )}
          >
            {status === 'all' ? 'All' : formatStatusLabel(status)}
          </button>
        ))}
      </div>

      {isLoading ? (
        <PageLoader />
      ) : (applications as unknown[])?.length ? (
        <div className="space-y-3">
          {(applications as {
            _id: string;
            jobId: { _id: string; title: string; location?: { city?: string }; jobType: string; status: string; employerId: { companyName: string; logo?: string } };
            status: string;
            appliedAt: string;
            statusHistory: { status: string; changedAt: string; note?: string }[];
          }[]).map((app, i) => (
            <motion.div
              key={app._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex gap-4">
                {/* Company logo */}
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold text-lg">
                  {app.jobId?.employerId?.companyName?.[0] || '?'}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/jobs/${app.jobId?._id}`}
                        className="font-semibold text-foreground hover:text-primary transition-colors"
                      >
                        {app.jobId?.title}
                      </Link>
                      <p className="text-sm text-muted-foreground">{app.jobId?.employerId?.companyName}</p>
                    </div>
                    <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium flex-shrink-0', STATUS_COLORS[app.status] || 'bg-secondary')}>
                      {formatStatusLabel(app.status)}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                    {app.jobId?.location?.city && (
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{app.jobId.location.city}</span>
                    )}
                    {app.jobId?.jobType && (
                      <span className={cn('rounded-full px-2 py-0.5', JOB_TYPE_COLORS[app.jobId.jobType])}>
                        {app.jobId.jobType}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> Applied {formatRelativeDate(app.appliedAt)}
                    </span>
                    {app.jobId?.status === 'closed' && (
                      <span className="text-orange-500">⚠ Job closed</span>
                    )}
                  </div>

                  {/* Status timeline (condensed) */}
                  {app.statusHistory?.length > 1 && (
                    <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground overflow-x-auto scrollbar-hide">
                      {app.statusHistory.slice(-3).map((h, idx) => (
                        <span key={idx} className="flex items-center gap-1 flex-shrink-0">
                          {idx > 0 && <span className="text-border">→</span>}
                          <span className={cn('rounded-full px-1.5 py-0.5', STATUS_COLORS[h.status] || 'bg-secondary')}>
                            {formatStatusLabel(h.status)}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No applications found"
          description={statusFilter ? `No applications with status "${formatStatusLabel(statusFilter)}"` : 'You haven\'t applied to any jobs yet.'}
          action={
            <Link href="/jobs" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
              Browse Jobs
            </Link>
          }
        />
      )}
    </div>
  );
}