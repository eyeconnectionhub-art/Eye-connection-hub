import { Job } from '../../types/job';

export interface IJobService {
  // Job Seeker
  getApprovedJobs(): Promise<Job[]>;

  // Employer
  postJob(jobData: Omit<Job, 'id' | 'status' | 'createdAt' | 'updatedAt'>): Promise<void>;

  // Admin
  getPendingJobs(): Promise<Job[]>;
  approveJob(jobId: string): Promise<void>;
  rejectJob(jobId: string, reason: string): Promise<void>;
}