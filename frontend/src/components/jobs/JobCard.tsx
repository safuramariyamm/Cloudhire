'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { MapPin, Clock, Briefcase, Users, Bookmark, BadgeCheck, Zap } from 'lucide-react';
import { Job } from '../../types';
import { cn, formatRelativeDate, formatSalary, JOB_TYPE_COLORS, WORK_MODE_ICONS } from '../../lib/utils';

interface JobCardProps {
  job: Job;
  onSave?: (jobId: string) => void;
  isSaved?: boolean;
  className?: string;
}

export function JobCard({ job, onSave, isSaved, className }: JobCardProps) {
  const employer = job.employerId;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'group relative rounded-xl border border-border bg-card p-5 shadow-sm hover:shadow-md transition-all duration-200',
        job.isFeatured && 'ring-2 ring-primary/20',
        className
      )}
    >
      {/* Featured / Urgent badges */}
      {(job.isFeatured || job.isUrgent) && (
        <div className="absolute top-3 right-3 flex gap-1">
          {job.isFeatured && (
            <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
              ⭐ Featured
            </span>
          )}
          {job.isUrgent && (
            <span className="flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
              <Zap className="h-3 w-3" /> Urgent
            </span>
          )}
        </div>
      )}

      <div className="flex gap-4">
        {/* Company logo */}
        <div className="flex-shrink-0">
          {employer?.logo ? (
            <img
              src={employer.logo}
              alt={employer.companyName}
              className="h-12 w-12 rounded-lg object-cover border border-border"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold text-lg">
              {employer?.companyName?.[0] || '?'}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Link
                href={`/jobs/${job._id}`}
                className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-1"
              >
                {job.title}
              </Link>
              <div className="flex items-center gap-1 mt-0.5">
                <Link
                  href={`/companies/${employer?.companySlug}`}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {employer?.companyName}
                </Link>
                {employer?.isVerified && (
                  <BadgeCheck className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                )}
              </div>
            </div>

            {onSave && (
              <button
                onClick={(e) => { e.preventDefault(); onSave(job._id); }}
                className={cn(
                  'p-1.5 rounded-md transition-colors flex-shrink-0',
                  isSaved
                    ? 'text-primary bg-primary/10'
                    : 'text-muted-foreground hover:text-primary hover:bg-accent'
                )}
              >
                <Bookmark className={cn('h-4 w-4', isSaved && 'fill-primary')} />
              </button>
            )}
          </div>

          {/* Meta row */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {job.location?.city && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {job.location.city}
              </span>
            )}
            <span className="flex items-center gap-1">
              {WORK_MODE_ICONS[job.workMode]} {job.workMode}
            </span>
            <span className={cn('rounded-full px-2 py-0.5 font-medium', JOB_TYPE_COLORS[job.jobType])}>
              {job.jobType}
            </span>
            {job.salary.isDisclosed && (
              <span className="font-medium text-foreground">
                {formatSalary(job.salary.min, job.salary.max, job.salary.currency, job.salary.period)}
              </span>
            )}
          </div>

          {/* Skills */}
          {job.skills.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {job.skills.slice(0, 4).map((skill) => (
                <span
                  key={skill}
                  className="rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
                >
                  {skill}
                </span>
              ))}
              {job.skills.length > 4 && (
                <span className="text-xs text-muted-foreground">+{job.skills.length - 4} more</span>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatRelativeDate(job.postedAt)}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {job.totalApplications} applied
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
