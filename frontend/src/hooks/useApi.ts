import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobApi, applicationApi, candidateApi, employerApi } from '../lib/api';
import { JobFilters } from '../types';
import toast from 'react-hot-toast';

// ─── Job Hooks ────────────────────────────────────────────────────────────────

export const useJobs = (filters: JobFilters) => {
  return useQuery({
    queryKey: ['jobs', filters],
    queryFn: () => jobApi.getJobs(filters).then((r) => r.data),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};

export const useJob = (id: string) => {
  return useQuery({
    queryKey: ['job', id],
    queryFn: () => jobApi.getJobById(id).then((r) => r.data.data),
    enabled: !!id,
  });
};

export const useFeaturedJobs = () => {
  return useQuery({
    queryKey: ['jobs', 'featured'],
    queryFn: () => jobApi.getFeaturedJobs().then((r) => r.data.data),
    staleTime: 1000 * 60 * 5,
  });
};

export const useTrendingJobs = () => {
  return useQuery({
    queryKey: ['jobs', 'trending'],
    queryFn: () => jobApi.getTrendingJobs().then((r) => r.data.data),
    staleTime: 1000 * 60 * 5,
  });
};

export const useMyJobs = (status?: string) => {
  return useQuery({
    queryKey: ['my-jobs', status],
    queryFn: () => jobApi.getMyJobs({ status }).then((r) => r.data.data),
  });
};

export const useCreateJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: unknown) => jobApi.createJob(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-jobs'] });
      toast.success('Job posted successfully!');
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to create job';
      toast.error(msg);
    },
  });
};

export const useUpdateJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) => jobApi.updateJob(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['job', id] });
      qc.invalidateQueries({ queryKey: ['my-jobs'] });
      toast.success('Job updated!');
    },
    onError: () => toast.error('Failed to update job'),
  });
};

export const useDeleteJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => jobApi.deleteJob(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-jobs'] });
      toast.success('Job deleted');
    },
    onError: () => toast.error('Failed to delete job'),
  });
};

export const useCloseJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => jobApi.closeJob(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-jobs'] });
      toast.success('Job closed');
    },
    onError: () => toast.error('Failed to close job'),
  });
};

// ─── Application Hooks ────────────────────────────────────────────────────────

export const useApplyToJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, data }: { jobId: string; data: unknown }) =>
      applicationApi.apply(jobId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-applications'] });
      toast.success('Application submitted!');
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to apply';
      toast.error(msg);
    },
  });
};

export const useMyApplications = (status?: string) => {
  return useQuery({
    queryKey: ['my-applications', status],
    queryFn: () => applicationApi.getMyApplications({ status }).then((r) => r.data.data),
  });
};

export const useEmployerApplications = (params?: unknown) => {
  return useQuery({
    queryKey: ['employer-applications', params],
    queryFn: () => applicationApi.getEmployerApplications(params).then((r) => r.data),
  });
};

export const useUpdateApplicationStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, note }: { id: string; status: string; note?: string }) =>
      applicationApi.updateStatus(id, { status, note }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employer-applications'] });
      toast.success('Application status updated');
    },
    onError: () => toast.error('Failed to update status'),
  });
};

// ─── Candidate Hooks ──────────────────────────────────────────────────────────

export const useCandidateProfile = () => {
  return useQuery({
    queryKey: ['candidate-profile'],
    queryFn: () => candidateApi.getProfile().then((r) => r.data.data),
  });
};

export const useCandidateDashboard = () => {
  return useQuery({
    queryKey: ['candidate-dashboard'],
    queryFn: () => candidateApi.getDashboard().then((r) => r.data.data),
  });
};

export const useSavedJobs = () => {
  return useQuery({
    queryKey: ['saved-jobs'],
    queryFn: () => candidateApi.getSavedJobs().then((r) => r.data.data),
  });
};

export const useSaveJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (jobId: string) => candidateApi.saveJob(jobId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['saved-jobs'] });
      toast.success('Job saved!');
    },
  });
};

export const useUnsaveJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (jobId: string) => candidateApi.unsaveJob(jobId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['saved-jobs'] });
      toast.success('Job removed from saved');
    },
  });
};

export const useUploadResume = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => candidateApi.uploadResume(file),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['candidate-profile'] });
      toast.success('Resume uploaded!');
    },
    onError: () => toast.error('Failed to upload resume'),
  });
};

// ─── Employer Hooks ───────────────────────────────────────────────────────────

export const useEmployerDashboard = () => {
  return useQuery({
    queryKey: ['employer-dashboard'],
    queryFn: () => employerApi.getDashboard().then((r) => r.data.data),
  });
};

export const useEmployerAnalytics = () => {
  return useQuery({
    queryKey: ['employer-analytics'],
    queryFn: () => employerApi.getAnalytics().then((r) => r.data.data),
  });
};
