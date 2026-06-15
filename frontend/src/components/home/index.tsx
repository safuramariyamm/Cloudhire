'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Building2, Users, Briefcase, TrendingUp, Search, UserCheck, Rocket } from 'lucide-react';
import { useFeaturedJobs } from '../../hooks/useApi';
import { JobCard } from '../jobs/JobCard';
import { JobCardSkeleton } from '../ui/Skeleton';

// ─── Stats ────────────────────────────────────────────────────────────────────

const stats = [
  { value: '50K+', label: 'Active Jobs', icon: Briefcase },
  { value: '5K+', label: 'Companies', icon: Building2 },
  { value: '200K+', label: 'Candidates', icon: Users },
  { value: '98%', label: 'Satisfaction', icon: TrendingUp },
];

export function StatsSection() {
  return (
    <section className="border-y border-border bg-muted/30 py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map(({ value, label, icon: Icon }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="flex justify-center mb-2">
                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">{value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Featured Jobs ────────────────────────────────────────────────────────────

export function FeaturedJobs() {
  const { data: jobs, isLoading } = useFeaturedJobs();

  return (
    <section className="py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Featured Jobs</h2>
            <p className="text-sm text-muted-foreground mt-1">Handpicked opportunities from top companies</p>
          </div>
          <Link href="/jobs?isFeatured=true" className="text-sm font-medium text-primary hover:underline">
            View all →
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <JobCardSkeleton key={i} />)}
          </div>
        ) : jobs?.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobs.slice(0, 6).map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-12">No featured jobs at the moment.</p>
        )}

        <div className="mt-8 text-center">
          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-6 py-3 text-sm font-medium hover:bg-accent transition-colors"
          >
            Browse All Jobs <Briefcase className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

// ─── How It Works ─────────────────────────────────────────────────────────────

const steps = [
  { icon: Search, title: 'Search Jobs', description: 'Browse thousands of jobs filtered by your skills, location, and preferences.', color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' },
  { icon: UserCheck, title: 'Build Profile', description: 'Create your professional profile, upload resume, and showcase your skills.', color: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' },
  { icon: Rocket, title: 'Apply & Track', description: 'Apply with one click and track your application status in real time.', color: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' },
];

export function HowItWorks() {
  return (
    <section className="py-16 bg-muted/30">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-2xl font-bold text-foreground">How CloudHire Works</h2>
        <p className="mt-2 text-muted-foreground">Land your dream job in 3 simple steps</p>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map(({ icon: Icon, title, description, color }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
              className="relative"
            >
              <div className="flex flex-col items-center">
                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${color} mb-4`}>
                  <Icon className="h-6 w-6" />
                </div>
                <span className="absolute -top-2 -left-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <h3 className="font-semibold text-foreground">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{description}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/register?role=candidate" className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
            Find Jobs
          </Link>
          <Link href="/register?role=employer" className="rounded-lg border border-border bg-card px-6 py-3 text-sm font-semibold hover:bg-accent transition-colors">
            Post a Job
          </Link>
        </div>
      </div>
    </section>
  );
}
