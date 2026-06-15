'use client';

import { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { JOB_CATEGORIES, INDUSTRIES, cn } from '../../lib/utils';
import { JobFilters as JobFiltersType } from '../../types';

interface JobFiltersProps {
  filters: JobFiltersType;
  onChange: (filters: JobFiltersType) => void;
  className?: string;
}

const JOB_TYPES = ['full-time', 'part-time', 'contract', 'freelance', 'internship'];
const WORK_MODES = ['remote', 'onsite', 'hybrid'];
const EXP_LEVELS = ['fresher', 'junior', 'mid', 'senior', 'lead', 'manager', 'executive'];

export function JobFiltersPanel({ filters, onChange, className }: { filters: JobFiltersType; onChange: (f: JobFiltersType) => void; className?: string }) {
  const update = (key: keyof JobFiltersType, value: unknown) => {
    onChange({ ...filters, [key]: value, page: 1 });
  };

  const hasActiveFilters = filters.jobType || filters.workMode || filters.experienceLevel || filters.industry;

  return (
    <aside className={cn('space-y-6', className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <SlidersHorizontal className="h-4 w-4" /> Filters
        </div>
        {hasActiveFilters && (
          <button
            onClick={() => onChange({ ...filters, jobType: undefined, workMode: undefined, experienceLevel: undefined, industry: undefined, page: 1 })}
            className="text-xs text-primary hover:underline flex items-center gap-1"
          >
            <X className="h-3 w-3" /> Clear all
          </button>
        )}
      </div>

      {/* Job Type */}
      <FilterGroup
        title="Job Type"
        options={JOB_TYPES}
        selected={filters.jobType}
        onSelect={(v) => update('jobType', filters.jobType === v ? undefined : v)}
      />

      {/* Work Mode */}
      <FilterGroup
        title="Work Mode"
        options={WORK_MODES}
        selected={filters.workMode}
        onSelect={(v) => update('workMode', filters.workMode === v ? undefined : v)}
      />

      {/* Experience Level */}
      <FilterGroup
        title="Experience Level"
        options={EXP_LEVELS}
        selected={filters.experienceLevel}
        onSelect={(v) => update('experienceLevel', filters.experienceLevel === v ? undefined : v)}
      />

      {/* Industry */}
      <div>
        <h3 className="text-sm font-medium mb-3">Industry</h3>
        <select
          value={filters.industry || ''}
          onChange={(e) => update('industry', e.target.value || undefined)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All Industries</option>
          {INDUSTRIES.map((ind) => (
            <option key={ind} value={ind}>{ind}</option>
          ))}
        </select>
      </div>

      {/* Salary range */}
      <div>
        <h3 className="text-sm font-medium mb-3">Min Salary (₹L/yr)</h3>
        <input
          type="number"
          placeholder="e.g. 500000"
          value={filters.salaryMin || ''}
          onChange={(e) => update('salaryMin', e.target.value ? Number(e.target.value) : undefined)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>
    </aside>
  );
}

function FilterGroup({ title, options, selected, onSelect }: {
  title: string;
  options: string[];
  selected?: string;
  onSelect: (v: string) => void;
}) {
  return (
    <div>
      <h3 className="text-sm font-medium mb-3">{title}</h3>
      <div className="space-y-2">
        {options.map((opt) => (
          <label key={opt} className="flex items-center gap-2 cursor-pointer group">
            <input
              type="checkbox"
              checked={selected === opt}
              onChange={() => onSelect(opt)}
              className="h-3.5 w-3.5 rounded border-border text-primary focus:ring-primary"
            />
            <span className={cn(
              'text-sm capitalize transition-colors',
              selected === opt ? 'text-foreground font-medium' : 'text-muted-foreground group-hover:text-foreground'
            )}>
              {opt.replace('-', ' ')}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}