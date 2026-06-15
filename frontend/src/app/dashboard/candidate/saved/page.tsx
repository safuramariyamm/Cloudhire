'use client';

import { useSavedJobs, useUnsaveJob } from '../../../../hooks/useApi';
import { JobCard } from '../../../../components/jobs/JobCard';
import { JobCardSkeleton, EmptyState } from '../../../../components/ui/Skeleton';
import Link from 'next/link';
import { Job } from '../../../../types';

export default function SavedJobsPage() {
  const { data: savedJobs, isLoading } = useSavedJobs();
  const unsaveJob = useUnsaveJob();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Saved Jobs</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Jobs you've bookmarked — {(savedJobs as Job[])?.length ?? 0} saved
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <JobCardSkeleton key={i} />)}
        </div>
      ) : (savedJobs as Job[])?.length ? (
        <div className="space-y-3">
          {(savedJobs as Job[]).map((job) => (
            <JobCard
              key={job._id}
              job={job}
              onSave={(id) => unsaveJob.mutate(id)}
              isSaved
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No saved jobs"
          description="Browse jobs and bookmark ones you're interested in."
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