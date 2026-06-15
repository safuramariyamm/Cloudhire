'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { FileText, ChevronDown } from 'lucide-react';
import { useEmployerApplications, useUpdateApplicationStatus } from '../../../../hooks/useApi';
import { EmptyState, PageLoader } from '../../../../components/ui/Skeleton';
import { formatRelativeDate, STATUS_COLORS, formatStatusLabel } from '../../../../lib/utils';
import { cn } from '../../../../lib/utils';

const APPLICATION_STATUSES = [
  'pending', 'reviewed', 'shortlisted', 'interview_scheduled',
  'interview_completed', 'selected', 'offer_made', 'rejected',
];

export default function ApplicantsClient() {
  const searchParams = useSearchParams();
  const jobId = searchParams.get('jobId') || undefined;
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [expandedApp, setExpandedApp] = useState<string | null>(null);

  const { data, isLoading } = useEmployerApplications({ jobId, status: statusFilter, page, limit: 20 });
  const updateStatus = useUpdateApplicationStatus();

  const applications = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Applicants</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {meta?.total ?? 0} total applications
        </p>
      </div>

      {/* Status filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setStatusFilter(undefined)}
          className={cn('rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
            !statusFilter ? 'bg-primary text-primary-foreground' : 'border border-border text-muted-foreground hover:border-primary'
          )}
        >All</button>
        {APPLICATION_STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={cn('rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors',
              statusFilter === s ? 'bg-primary text-primary-foreground' : 'border border-border text-muted-foreground hover:border-primary'
            )}
          >
            {formatStatusLabel(s)}
          </button>
        ))}
      </div>

      {isLoading ? (
        <PageLoader />
      ) : applications.length ? (
        <>
          <div className="space-y-3">
            {(applications as {
              _id: string;
              candidateId: { userId: { firstName: string; lastName: string; email: string; avatar?: string }; skills: string[]; totalExperience?: number; resume?: { url: string } };
              jobId: { title: string };
              status: string;
              appliedAt: string;
              coverLetter?: string;
            }[]).map((app, i) => (
              <motion.div
                key={app._id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="rounded-xl border border-border bg-card overflow-hidden"
              >
                <div
                  className="flex items-center gap-4 p-4 cursor-pointer hover:bg-muted/30 transition-colors"
                  onClick={() => setExpandedApp(expandedApp === app._id ? null : app._id)}
                >
                  {/* Avatar */}
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
                    {app.candidateId?.userId?.firstName?.[0]}{app.candidateId?.userId?.lastName?.[0]}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium">
                        {app.candidateId?.userId?.firstName} {app.candidateId?.userId?.lastName}
                      </p>
                      <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', STATUS_COLORS[app.status] || '')}>
                        {formatStatusLabel(app.status)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{app.jobId?.title} · {formatRelativeDate(app.appliedAt)}</p>
                    {app.candidateId?.skills?.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {app.candidateId.skills.slice(0, 4).map((skill) => (
                          <span key={skill} className="rounded bg-secondary px-1.5 py-0.5 text-xs">{skill}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {app.candidateId?.resume?.url && (
                      <a
                        href={app.candidateId.resume.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs hover:bg-accent transition-colors"
                      >
                        <FileText className="h-3 w-3" /> Resume
                      </a>
                    )}
                    <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', expandedApp === app._id && 'rotate-180')} />
                  </div>
                </div>

                {/* Expanded section */}
                {expandedApp === app._id && (
                  <div className="border-t border-border p-4 space-y-4">
                    {app.coverLetter && (
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">Cover Letter</p>
                        <p className="text-sm text-foreground whitespace-pre-line">{app.coverLetter}</p>
                      </div>
                    )}

                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-2">Update Status</p>
                      <div className="flex flex-wrap gap-2">
                        {APPLICATION_STATUSES.map((s) => (
                          <button
                            key={s}
                            disabled={app.status === s || updateStatus.isPending}
                            onClick={() => updateStatus.mutate({ id: app._id, status: s })}
                            className={cn(
                              'rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors',
                              app.status === s
                                ? 'bg-primary text-primary-foreground cursor-default'
                                : 'border border-border text-muted-foreground hover:border-primary hover:text-foreground disabled:opacity-50'
                            )}
                          >
                            {formatStatusLabel(s)}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50">Previous</button>
              <span className="text-sm text-muted-foreground">Page {page} of {meta.totalPages}</span>
              <button disabled={page === meta.totalPages} onClick={() => setPage(p => p + 1)} className="rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50">Next</button>
            </div>
          )}
        </>
      ) : (
        <EmptyState title="No applications yet" description="Applications will appear here once candidates apply." />
      )}
    </div>
  );
}