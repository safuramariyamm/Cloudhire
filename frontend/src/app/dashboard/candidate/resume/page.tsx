'use client';

import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, CheckCircle, Trash2 } from 'lucide-react';
import { useCandidateProfile, useUploadResume } from '../../../../hooks/useApi';
import { PageLoader } from '../../../../components/ui/Skeleton';
import { formatDate } from '../../../../lib/utils';

export default function ResumePage() {
  const { data: profile, isLoading } = useCandidateProfile();
  const uploadResume = useUploadResume();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = (file: File) => {
    const allowed = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(file.type)) {
      alert('Only PDF, DOC, DOCX files are allowed');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }
    uploadResume.mutate(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  if (isLoading) return <PageLoader />;

  const resume = profile?.resume;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Resume</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Upload your resume to apply for jobs. PDF, DOC, DOCX up to 5MB.
        </p>
      </div>

      {/* Current resume */}
      {resume?.url && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-green-200 bg-green-50 dark:border-green-800/50 dark:bg-green-900/10 p-5"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
              <FileText className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{resume.filename}</p>
              <p className="text-xs text-muted-foreground">
                Uploaded {formatDate(resume.uploadedAt)} · <span className="text-green-600 dark:text-green-400 flex items-center gap-1 inline-flex"><CheckCircle className="h-3 w-3" /> Active</span>
              </p>
            </div>
            <div className="flex gap-2">
              <a
                href={resume.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-accent transition-colors"
              >
                View
              </a>
            </div>
          </div>
        </motion.div>
      )}

      {/* Upload area */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 cursor-pointer transition-all ${
          dragOver ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-muted/30'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
          className="hidden"
        />

        {uploadResume.isPending ? (
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-sm text-muted-foreground">Uploading...</p>
          </div>
        ) : (
          <>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 mb-4">
              <Upload className="h-6 w-6 text-primary" />
            </div>
            <p className="text-sm font-semibold text-foreground">
              {resume?.url ? 'Replace resume' : 'Upload your resume'}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Drag & drop or click to browse</p>
            <p className="text-xs text-muted-foreground mt-0.5">PDF, DOC, DOCX · Max 5MB</p>
          </>
        )}
      </div>

      {/* Tips */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-semibold mb-3">💡 Resume Tips</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          {[
            'Use a clean, ATS-friendly format',
            'Quantify achievements (e.g., "Increased sales by 30%")',
            'Keep it to 1-2 pages',
            'Tailor it to each job application',
            'Use keywords from the job description',
          ].map((tip) => (
            <li key={tip} className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
              {tip}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}