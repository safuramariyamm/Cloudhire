'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { FileText, Bookmark, CheckCircle, Clock, XCircle, TrendingUp } from 'lucide-react';
import { useCandidateDashboard } from '../../../hooks/useApi';
import { StatCard } from '../../../components/ui/StatCard';
import { StatCardSkeleton, EmptyState } from '../../../components/ui/Skeleton';
import { Badge } from '../../../components/ui/Badge';
import { formatRelativeDate, STATUS_COLORS, formatStatusLabel } from '../../../lib/utils';
import { useAuthStore } from '../../../store/authStore';

export default function CandidateDashboardPage() {
  const { user } = useAuthStore();
  const { data, isLoading } = useCandidateDashboard();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Welcome back, {user?.firstName}! 👋
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Here's an overview of your job search activity.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard
              title="Total Applications"
              value={data?.totalApplications ?? 0}
              icon={FileText}
              color="blue"
            />
            <StatCard
              title="Saved Jobs"
              value={data?.savedJobsCount ?? 0}
              icon={Bookmark}
              color="purple"
            />
            <StatCard
              title="Shortlisted"
              value={data?.statusBreakdown?.find((s: { _id: string }) => s._id === 'shortlisted')?.count ?? 0}
              icon={CheckCircle}
              color="green"
            />
            <StatCard
              title="Profile Complete"
              value={`${data?.profileCompleteness ?? 0}%`}
              icon={TrendingUp}
              color="orange"
            />
          </>
        )}
      </div>

      {/* Profile completeness */}
      {!isLoading && (data?.profileCompleteness ?? 0) < 100 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-xl border border-primary/20 bg-primary/5 p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground">Complete your profile to get noticed</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Profiles with complete information get 3x more views
              </p>
              <div className="mt-3 h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${data?.profileCompleteness ?? 0}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{data?.profileCompleteness ?? 0}% complete</p>
            </div>
            <Link
              href="/dashboard/candidate/profile"
              className="rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground whitespace-nowrap"
            >
              Complete Profile
            </Link>
          </div>
        </motion.div>
      )}

      {/* Application status breakdown */}
      {!isLoading && data?.statusBreakdown?.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold mb-4">Application Status Breakdown</h2>
          <div className="flex flex-wrap gap-2">
            {data.statusBreakdown.map((item: { _id: string; count: number }) => (
              <div key={item._id} className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[item._id] || 'bg-secondary text-secondary-foreground'}`}>
                  {formatStatusLabel(item._id)}
                </span>
                <span className="text-sm font-semibold">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent applications */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold">Recent Applications</h2>
          <Link href="/dashboard/candidate/applications" className="text-xs text-primary hover:underline">
            View all →
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        ) : data?.recentApplications?.length ? (
          <div className="space-y-3">
            {data.recentApplications.map((app: {
              _id: string;
              jobId: { title: string; employerId: { companyName: string; logo?: string } };
              status: string;
              appliedAt: string;
            }) => (
              <div key={app._id} className="flex items-center gap-3 rounded-lg border border-border p-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary font-semibold text-sm flex-shrink-0">
                  {app.jobId?.employerId?.companyName?.[0] || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{app.jobId?.title}</p>
                  <p className="text-xs text-muted-foreground">{app.jobId?.employerId?.companyName}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[app.status] || ''}`}>
                    {formatStatusLabel(app.status)}
                  </span>
                  <span className="text-xs text-muted-foreground">{formatRelativeDate(app.appliedAt)}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No applications yet"
            description="Start applying to jobs to see your activity here."
            action={
              <Link href="/jobs" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
                Browse Jobs
              </Link>
            }
          />
        )}
      </div>
    </div>
  );
}
