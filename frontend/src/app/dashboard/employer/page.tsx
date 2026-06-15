'use client';

import Link from 'next/link';
import { Briefcase, Users, Clock, TrendingUp, PlusCircle } from 'lucide-react';
import { useEmployerDashboard } from '../../../hooks/useApi';
import { StatCard } from '../../../components/ui/StatCard';
import { StatCardSkeleton, EmptyState } from '../../../components/ui/Skeleton';
import { formatRelativeDate, STATUS_COLORS, formatStatusLabel } from '../../../lib/utils';
import { cn } from '../../../lib/utils';
import { useAuthStore } from '../../../store/authStore';

export default function EmployerDashboardPage() {
  const { user } = useAuthStore();
  const { data, isLoading } = useEmployerDashboard();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Welcome, {user?.firstName}!</h1>
          <p className="text-sm text-muted-foreground mt-1">Here's your hiring activity at a glance.</p>
        </div>
        <Link
          href="/dashboard/employer/post-job"
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <PlusCircle className="h-4 w-4" /> Post a Job
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard title="Active Jobs" value={data?.activeJobs ?? 0} icon={Briefcase} color="blue" />
            <StatCard title="Total Applications" value={data?.totalApplications ?? 0} icon={Users} color="purple" />
            <StatCard title="Pending Review" value={data?.pendingApplications ?? 0} icon={Clock} color="orange" />
            <StatCard
              title="Shortlist Rate"
              value={`${data?.totalApplications
                ? Math.round(((data.statusBreakdown?.find((s: { _id: string }) => s._id === 'shortlisted')?.count ?? 0) / data.totalApplications) * 100)
                : 0}%`}
              icon={TrendingUp}
              color="green"
            />
          </>
        )}
      </div>

      {/* Status breakdown */}
      {!isLoading && data?.statusBreakdown?.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold mb-4">Applications by Status</h2>
          <div className="flex flex-wrap gap-2">
            {data.statusBreakdown.map((item: { _id: string; count: number }) => (
              <div key={item._id} className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5">
                <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', STATUS_COLORS[item._id] || 'bg-secondary')}>
                  {formatStatusLabel(item._id)}
                </span>
                <span className="text-sm font-bold">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent applications */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold">Recent Applications</h2>
          <Link href="/dashboard/employer/applicants" className="text-xs text-primary hover:underline">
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
          <div className="divide-y divide-border">
            {data.recentApplications.map((app: {
              _id: string;
              candidateId: { userId: { firstName: string; lastName: string; avatar?: string }; skills: string[] };
              jobId: { title: string };
              status: string;
              appliedAt: string;
            }) => (
              <div key={app._id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-semibold flex-shrink-0">
                  {app.candidateId?.userId?.firstName?.[0]}{app.candidateId?.userId?.lastName?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">
                    {app.candidateId?.userId?.firstName} {app.candidateId?.userId?.lastName}
                  </p>
                  <p className="text-xs text-muted-foreground">{app.jobId?.title}</p>
                </div>
                <div className="text-right">
                  <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', STATUS_COLORS[app.status] || '')}>
                    {formatStatusLabel(app.status)}
                  </span>
                  <p className="text-xs text-muted-foreground mt-0.5">{formatRelativeDate(app.appliedAt)}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No applications yet"
            description="Post a job to start receiving applications."
            action={
              <Link href="/dashboard/employer/post-job" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
                Post a Job
              </Link>
            }
          />
        )}
      </div>
    </div>
  );
}
