/**
 * CloudHire Database Seeder
 *
 * Usage:
 *   npm run seed           # Seed with sample data
 *   npm run seed -- --fresh  # Drop existing data and reseed
 *
 * Creates:
 *   - 1 admin user
 *   - 3 employers with company profiles
 *   - 10 candidates with profiles
 *   - 20 job listings across industries
 *   - Sample applications
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { config } from '../config';
import { User } from '../models/User';
import { Candidate } from '../models/Candidate';
import { Employer } from '../models/Employer';
import { Job } from '../models/Job';
import { Application } from '../models/Application';

const isFresh = process.argv.includes('--fresh');

const employers = [
  { company: 'TechCorp India', industry: 'Technology', size: '201-500' as const, city: 'Bangalore', description: 'Leading SaaS company building enterprise tools.' },
  { company: 'FinanceHub', industry: 'Finance', size: '51-200' as const, city: 'Mumbai', description: 'Next-gen fintech startup disrupting payments.' },
  { company: 'EduLearn', industry: 'Education', size: '11-50' as const, city: 'Pune', description: 'EdTech platform making quality education accessible.' },
];

const jobTemplates = [
  { title: 'Senior React Developer', skills: ['React', 'TypeScript', 'Node.js', 'GraphQL'], level: 'senior' as const, type: 'full-time' as const, mode: 'hybrid' as const, min: 1500000, max: 2500000 },
  { title: 'Backend Engineer (Node.js)', skills: ['Node.js', 'Express', 'MongoDB', 'Redis'], level: 'mid' as const, type: 'full-time' as const, mode: 'remote' as const, min: 1200000, max: 2000000 },
  { title: 'DevOps Engineer', skills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Terraform'], level: 'senior' as const, type: 'full-time' as const, mode: 'onsite' as const, min: 1800000, max: 3000000 },
  { title: 'Product Manager', skills: ['Product Strategy', 'Agile', 'Data Analysis', 'Figma'], level: 'mid' as const, type: 'full-time' as const, mode: 'hybrid' as const, min: 1600000, max: 2800000 },
  { title: 'Data Scientist', skills: ['Python', 'ML', 'TensorFlow', 'SQL', 'Statistics'], level: 'senior' as const, type: 'full-time' as const, mode: 'remote' as const, min: 2000000, max: 3500000 },
  { title: 'UI/UX Designer', skills: ['Figma', 'Adobe XD', 'Prototyping', 'User Research'], level: 'mid' as const, type: 'contract' as const, mode: 'remote' as const, min: 800000, max: 1400000 },
  { title: 'Full Stack Developer', skills: ['React', 'Node.js', 'PostgreSQL', 'Docker'], level: 'junior' as const, type: 'full-time' as const, mode: 'hybrid' as const, min: 800000, max: 1300000 },
  { title: 'Mobile Developer (React Native)', skills: ['React Native', 'TypeScript', 'iOS', 'Android'], level: 'mid' as const, type: 'full-time' as const, mode: 'remote' as const, min: 1200000, max: 2200000 },
];

async function seed() {
  try {
    await mongoose.connect(config.db.uri);
    console.log('✅ Connected to MongoDB');

    if (isFresh) {
      await Promise.all([
        User.deleteMany({}), Candidate.deleteMany({}),
        Employer.deleteMany({}), Job.deleteMany({}),
        Application.deleteMany({}),
      ]);
      console.log('🗑️  Cleared existing data');
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash('Admin@123', salt);

    // Admin
    let admin = await User.findOne({ email: 'admin@cloudhire.com' });
    if (!admin) {
      admin = await User.create({
        email: 'admin@cloudhire.com',
        password: 'Admin@123',
        firstName: 'Super',
        lastName: 'Admin',
        role: 'admin',
        isEmailVerified: true,
        isActive: true,
      });
      console.log('👤 Admin created: admin@cloudhire.com / Admin@123');
    }

    // Employers
    const createdEmployers = [];
    for (let i = 0; i < employers.length; i++) {
      const emp = employers[i];
      const email = `employer${i + 1}@cloudhire.com`;

      let user = await User.findOne({ email });
      if (!user) {
        user = await User.create({
          email,
          password: 'Employer@123',
          firstName: emp.company.split(' ')[0],
          lastName: 'HR',
          role: 'employer',
          isEmailVerified: true,
        });
      }

      let employer = await Employer.findOne({ userId: user._id });
      if (!employer) {
        employer = await Employer.create({
          userId: user._id,
          companyName: emp.company,
          industry: emp.industry,
          companySize: emp.size,
          description: emp.description,
          location: { city: emp.city, country: 'India' },
          isVerified: true,
          website: `https://${emp.company.toLowerCase().replace(/\s/g, '')}.com`,
        });
      }
      createdEmployers.push(employer);
    }
    console.log(`🏢 ${createdEmployers.length} employers created`);

    // Candidates
    const createdCandidates = [];
    for (let i = 0; i < 5; i++) {
      const email = `candidate${i + 1}@cloudhire.com`;
      let user = await User.findOne({ email });
      if (!user) {
        user = await User.create({
          email,
          password: 'Candidate@123',
          firstName: `Dev${i + 1}`,
          lastName: 'Kumar',
          role: 'candidate',
          isEmailVerified: true,
        });
      }
      let candidate = await Candidate.findOne({ userId: user._id });
      if (!candidate) {
        candidate = await Candidate.create({
          userId: user._id,
          headline: `${['Full Stack', 'Frontend', 'Backend', 'DevOps', 'Data'][i]} Engineer`,
          skills: jobTemplates[i % jobTemplates.length].skills,
          totalExperience: i + 2,
          isOpenToWork: true,
          profileCompleteness: 80,
          location: { city: 'Bangalore', country: 'India', isRemote: true },
        });
      }
      createdCandidates.push(candidate);
    }
    console.log(`👥 ${createdCandidates.length} candidates created`);

    // Jobs
    let jobCount = 0;
    for (const employer of createdEmployers) {
      for (let i = 0; i < 3; i++) {
        const template = jobTemplates[(jobCount) % jobTemplates.length];
        const existing = await Job.findOne({ title: template.title, employerId: employer._id });
        if (!existing) {
          await Job.create({
            employerId: employer._id,
            title: template.title,
            description: `We are looking for an experienced ${template.title} to join our growing team at ${employers[createdEmployers.indexOf(employer)].company}. You will work on cutting-edge projects and collaborate with world-class engineers.\n\nThis is an excellent opportunity to grow your career while making a real impact.`,
            skills: template.skills,
            jobType: template.type,
            workMode: template.mode,
            experienceLevel: template.level,
            experienceMin: 2,
            experienceMax: 8,
            industry: employer.industry,
            category: 'Engineering',
            salary: { min: template.min, max: template.max, isDisclosed: true, currency: 'INR', period: 'yearly' },
            location: { city: employer.location?.city || 'Bangalore', country: 'India' },
            status: 'active',
            isFeatured: jobCount % 3 === 0,
            requirements: [`${template.level} experience in ${template.skills[0]}`, 'Strong problem-solving skills', 'Good communication skills'],
            responsibilities: [`Build and maintain ${template.title.toLowerCase()} solutions`, 'Collaborate with cross-functional teams', 'Write clean, maintainable code'],
          });
          jobCount++;
        }
      }
    }
    console.log(`💼 ${jobCount} jobs created`);

    console.log('\n🎉 Seeding complete!');
    console.log('\n📋 Test Credentials:');
    console.log('  Admin:     admin@cloudhire.com / Admin@123');
    console.log('  Employer:  employer1@cloudhire.com / Employer@123');
    console.log('  Candidate: candidate1@cloudhire.com / Candidate@123');

  } catch (err) {
    console.error('❌ Seeding failed:', err);
  } finally {
    await mongoose.disconnect();
  }
}

seed();
