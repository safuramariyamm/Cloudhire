'use client';

import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { JobCard } from '../../components/jobs/JobCard';
import { JobFiltersPanel } from '../../components/jobs/JobFilters';
import { JobCardSkeleton, EmptyState } from '../../components/ui/Skeleton';
import { useJobs, useSaveJob, useUnsaveJob, useSavedJobs } from '../../hooks/useApi';
import { useAuthStore } from '../../store/authStore';
import { JobFilters } from '../../types';

export default function JobsPageClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState<JobFilters>({
    search: searchParams.get('search') || '',
    jobType: searchParams.get('jobType') || undefined,
    workMode: searchParams.get('workMode') || undefined,
    experienceLevel: searchParams.get('experienceLevel') || undefined,
    industry: searchParams.get('industry') || undefined,
    city: searchParams.get('city') || undefined,
    page: 1,
    limit: 20,
    sortBy: 'postedAt',
    sortOrder: 'desc',
  });

  const { data, isLoading } = useJobs(filters);
  const { data: savedJobs = [] } = useSavedJobs();
  const saveJob = useSaveJob();
  const unsaveJob = useUnsaveJob();

  const savedJobIds = new Set((savedJobs as { _id: string }[]).map((j) => j._id));

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setFilters((f) => ({ ...f, search: fd.get('search') as string, page: 1 }));
  };

  const handleSave = (jobId: string) => {
    if (!user) { router.push('/login'); return; }
    if (savedJobIds.has(jobId)) unsaveJob.mutate(jobId);
    else saveJob.mutate(jobId);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-muted/20">
        {/* Search bar */}
        <div className="border-b border-border bg-background py-4">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <form onSubmit={handleSearch} className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  name="search"
                  defaultValue={filters.search}
                  placeholder="Search jobs, skills, companies..."
                  className="w-full rounded-lg border border-input bg-background pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <button type="submit" className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
                Search
              </button>
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm hover:bg-accent transition-colors md:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" /> Filters
              </button>
            </form>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex gap-6">
            {/* Filters sidebar - desktop */}
            <div className="hidden md:block w-60 flex-shrink-0">
              <div className="sticky top-24 rounded-xl border border-border bg-card p-5">
                <JobFiltersPanel filters={filters} onChange={setFilters} />
              </div>
            </div>

            {/* Job list */}
            <div className="flex-1 min-w-0">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {isLoading ? 'Searching...' : `${data?.meta?.total || 0} jobs found`}
                </p>
                <select
                  value={`${filters.sortBy}-${filters.sortOrder}`}
                  onChange={(e) => {
                    const [sortBy, sortOrder] = e.target.value.split('-');
                    setFilters((f) => ({ ...f, sortBy, sortOrder: sortOrder as 'asc' | 'desc' }));
                  }}
                  className="rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none"
                >
                  <option value="postedAt-desc">Newest First</option>
                  <option value="postedAt-asc">Oldest First</option>
                  <option value="totalApplications-desc">Most Applied</option>
                  <option value="views-desc">Most Viewed</option>
                </select>
              </div>

              {isLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 6 }).map((_, i) => <JobCardSkeleton key={i} />)}
                </div>
              ) : data?.data?.length ? (
                <>
                  <div className="space-y-3">
                    {data.data.map((job) => (
                      <JobCard
                        key={job._id}
                        job={job}
                        onSave={user?.role === 'candidate' ? handleSave : undefined}
                        isSaved={savedJobIds.has(job._id)}
                      />
                    ))}
                  </div>

                  {/* Pagination */}
                  {data.meta && data.meta.totalPages > 1 && (
                    <div className="mt-6 flex items-center justify-center gap-2">
                      <button
                        disabled={filters.page === 1}
                        onClick={() => setFilters((f) => ({ ...f, page: (f.page || 1) - 1 }))}
                        className="rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50 hover:bg-accent transition-colors"
                      >
                        Previous
                      </button>
                      <span className="text-sm text-muted-foreground">
                        Page {filters.page} of {data.meta.totalPages}
                      </span>
                      <button
                        disabled={filters.page === data.meta.totalPages}
                        onClick={() => setFilters((f) => ({ ...f, page: (f.page || 1) + 1 }))}
                        className="rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50 hover:bg-accent transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <EmptyState
                  title="No jobs found"
                  description="Try adjusting your search or filters to find more opportunities."
                  action={
                    <button
                      onClick={() => setFilters({ page: 1, limit: 20 })}
                      className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
                    >
                      Clear Filters
                    </button>
                  }
                />
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}