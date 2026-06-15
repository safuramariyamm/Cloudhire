'use client';

import Link from 'next/link';
import { Users, Building2, Briefcase, FileText, TrendingUp, UserPlus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../../lib/api';
import { StatCard } from '../../../components/ui/StatCard';
import { StatCardSkeleton } from '../../../components/ui/Skeleton';
import { formatDate } from '../../../lib/utils';
import { Badge } from '../../../components/ui/Badge';

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminApi.getDashboard().then((r) => r.data.data),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Platform Overview</h1>
        <p className="text-sm text-muted-foreground mt-1">CloudHire admin dashboard</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard title="Total Users" value={data?.stats.totalUsers ?? 0} icon={Users} color="blue"
              trend={{ value: data?.stats.newUsers ?? 0, label: 'new this month' }} />
            <StatCard title="Active Jobs" value={data?.stats.activeJobs ?? 0} icon={Briefcase} color="green" />
            <StatCard title="Total Jobs" value={data?.stats.totalJobs ?? 0} icon={Briefcase} color="purple" />
            <StatCard title="Total Employers" value={data?.stats.totalEmployers ?? 0} icon={Building2} color="orange" />
            <StatCard title="Applications" value={data?.stats.totalApplications ?? 0} icon={FileText} color="blue" />
            <StatCard title="New Users (30d)" value={data?.stats.newUsers ?? 0} icon={UserPlus} color="green" />
          </>
        )}
      </div>

      {/* Users by role */}
      {!isLoading && data?.usersByRole?.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold mb-4">Users by Role</h2>
          <div className="flex gap-4">
            {data.usersByRole.map((r: { _id: string; count: number }) => (
              <div key={r._id} className="flex items-center gap-2 rounded-lg border border-border px-4 py-2">
                <span className="text-lg font-bold">{r.count}</span>
                <span className="text-sm text-muted-foreground capitalize">{r._id}s</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent users */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold">Recent Users</h2>
          <Link href="/dashboard/admin/users" className="text-xs text-primary hover:underline">View all →</Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        ) : (
          <div className="divide-y divide-border">
            {data?.recentUsers?.map((u: {
              _id: string; firstName: string; lastName: string; email: string;
              role: string; isActive: boolean; isSuspended: boolean; createdAt: string;
            }) => (
              <div key={u._id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold">
                  {u.firstName[0]}{u.lastName[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{u.firstName} {u.lastName}</p>
                  <p className="text-xs text-muted-foreground">{u.email}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge variant={u.role === 'admin' ? 'destructive' : 'secondary'}>{u.role}</Badge>
                  {u.isSuspended && <Badge variant="destructive">Suspended</Badge>}
                  <span className="text-xs text-muted-foreground">{formatDate(u.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
