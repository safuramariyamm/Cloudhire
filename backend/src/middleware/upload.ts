import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import { config } from '../config';
import { AppError } from '../utils/AppError';

// Ensure upload directory exists
const uploadDir = config.upload.uploadPath;
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// ─── Local Storage (Development) ─────────────────────────────────────────────
// NOTE: In production, replace with AWS S3 storage using multer-s3

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

// Resume file filter
const resumeFileFilter = (
  _req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
): void => {
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  const allowedExtensions = ['.pdf', '.doc', '.docx'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedTypes.includes(file.mimetype) && allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new AppError('Only PDF, DOC, DOCX files are allowed for resumes', 400) as unknown as null, false);
  }
};

// Image file filter
const imageFileFilter = (
  _req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
): void => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedTypes.includes(file.mimetype) && allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new AppError('Only JPEG, PNG, WebP images are allowed', 400) as unknown as null, false);
  }
};

export const uploadResume = multer({
  storage,
  fileFilter: resumeFileFilter,
  limits: { fileSize: config.upload.maxFileSize },
}).single('resume');

export const uploadLogo = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB for images
}).single('logo');

export const uploadAvatar = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 2 * 1024 * 1024 },
}).single('avatar');

// ─── Future AWS S3 Integration ────────────────────────────────────────────────
// When ready, install multer-s3 and replace storage:
//
// import multerS3 from 'multer-s3';
// import { S3Client } from '@aws-sdk/client-s3';
//
// const s3 = new S3Client({ region: config.aws.region });
// const s3Storage = multerS3({
//   s3,
//   bucket: config.aws.s3Bucket,
//   key: (_req, file, cb) => cb(null, `resumes/${uuidv4()}${path.extname(file.originalname)}`),
// });
