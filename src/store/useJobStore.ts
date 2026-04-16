// src/store/useJobStore.ts

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type JobPost = {
  id: string;
  firestoreId?: string;
  employerId?: string;
  employerName: string;
  employerType: 'Hospital' | 'Clinic' | 'Private Practice' | 'NGO';
  role: string;
  description: string;
  skills: string[];
  experienceLevel: 'Fresher' | 'Mid-level' | 'Senior';
  jobType: 'Full-time' | 'Part-time' | 'Contract' | 'Locum';
  isUrgent: boolean;
  country: string;
  state: string;
  district: string;
  area: string;
  salaryValue: string;
  salaryPeriod: 'Per Month' | 'Per Annum';
  currency: 'INR ₹' | 'USD $' | 'GHS ₵' | 'NGN ₦' | 'KES KSh';
  closingDate: string;
  postedAt: string;
  postedBy: string;
  applicants: string[];
  isActive: boolean;
  status?: 'pending' | 'approved' | 'rejected';
};

export type JobNotification = {
  id: string;
  message: string;
  jobId: string;
  jobTitle?: string;
  jobCompany?: string;
  createdAt: string;
};

type JobStore = {
  jobs: JobPost[];
  // ✅ Persisted across pages
  appliedJobIds: string[];
  notifications: JobNotification[];
  unreadCount: number;
  
  addJob:      (job: JobPost) => void;
  editJob:     (id: string, updated: Partial<JobPost>) => void;
  deleteJob:   (id: string) => void;
  applyJob:    (jobId: string, jobTitle: string, jobCompany: string) => void;
  markAllRead: () => void;
  clearUnread: () => void;
};

export const useJobStore = create<JobStore>()(
  persist(
    (set, get) => ({
      jobs:          [],
      appliedJobIds: [],
      notifications: [],
      unreadCount:   0,

      addJob: (job) =>
        set((state) => ({ jobs: [job, ...state.jobs] })),

      editJob: (id, updated) =>
        set((state) => ({
          jobs: state.jobs.map((j) => (j.id === id ? { ...j, ...updated } : j)),
        })),

      deleteJob: (id) =>
        set((state) => ({ jobs: state.jobs.filter((j) => j.id !== id) })),

      // ✅ applyJob - jobId, title, company vaangum (Firestore jobs la jobs array illa)
      applyJob: (jobId, jobTitle, jobCompany) =>
        set((state) => {
          if (state.appliedJobIds.includes(jobId)) return state;
          const notif: JobNotification = {
            id:         Date.now().toString(),
            message:    `✅ Applied: ${jobTitle} at ${jobCompany}`,
            jobId,
            jobTitle,
            jobCompany,
            createdAt: new Date().toLocaleDateString('en-IN', {
              day: 'numeric', month: 'short', year: 'numeric',
            }),
          };
          return {
            appliedJobIds: [...state.appliedJobIds, jobId],
            notifications: [notif, ...state.notifications],
            unreadCount: state.unreadCount + 1,
          };
        }),

      markAllRead: () => set(() => ({ unreadCount: 0 })),
      clearUnread: () => set(() => ({ unreadCount: 0 })),
    }),
    {
      name: 'job-store-storage', // ✅ Idhu dhaan permanent storage name
      storage: createJSONStorage(() => AsyncStorage), // ✅ Async storage connection
      // 'jobs' array-a namma storage-la save panna thevaiyilla, yenna adhu Firestore-la irundhu varudhu. 
      // Partialize use panni, thevayana data mattum save panna vaikalam (Optimization).
      partialize: (state) => ({ 
        appliedJobIds: state.appliedJobIds, 
        notifications: state.notifications, 
        unreadCount: state.unreadCount 
      }),
    }
  )
);