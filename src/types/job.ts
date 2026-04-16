import { Timestamp } from 'firebase/firestore';

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary?: string;
  description: string;
  requirements?: string[];
  employerId: string;
  employerEmail: string;

  // ✅ Main status
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;

  // ✅ Employer edit request
  editRequested?: boolean;
  editRequestData?: {
    role?: string;
    title?: string;
    employerName?: string;
    company?: string;
    description?: string;
    location?: string;
    salary?: string;
    jobType?: string;
    experienceLevel?: string;
    salaryValue?: string;
    salaryPeriod?: string;
    currency?: string;
    country?: string;
    state?: string;
    district?: string;
    area?: string;
    skills?: string[];
    closingDate?: string;
    isUrgent?: boolean;
  };

  // ✅ Employer delete request
  deleteRequested?: boolean;

  createdAt: Timestamp;
  updatedAt: Timestamp;
}