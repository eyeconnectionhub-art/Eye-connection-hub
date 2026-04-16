// src/store/useAdminStore.ts

import { create } from 'zustand';
import { Job } from '../types/job';
import {
  collection, getDocs, updateDoc, deleteDoc,
  doc, query, where, serverTimestamp, getDoc
} from 'firebase/firestore';
import { db } from '../services/firebase/firebaseConfig';

interface AdminStore {
  pendingJobs: Job[];
  editRequestJobs: Job[];
  deleteRequestJobs: Job[];
  approvedJobs: Job[];
  isLoading: boolean;
  error: string | null;
  fetchPendingJobs: () => Promise<void>;
  fetchEditRequests: () => Promise<void>;
  fetchDeleteRequests: () => Promise<void>;
  fetchApprovedJobs: () => Promise<void>;
  approveJob: (jobId: string) => Promise<void>;
  rejectJob: (jobId: string, reason: string) => Promise<void>;
  approveEditRequest: (jobId: string) => Promise<void>;
  rejectEditRequest: (jobId: string) => Promise<void>;
  approveDeleteRequest: (jobId: string) => Promise<void>;
  rejectDeleteRequest: (jobId: string) => Promise<void>;
  adminEditJob: (jobId: string, data: Partial<Job>) => Promise<void>;
  adminDeleteJob: (jobId: string) => Promise<void>;
}

export const useAdminStore = create<AdminStore>((set, get) => ({
  pendingJobs: [],
  editRequestJobs: [],
  deleteRequestJobs: [],
  approvedJobs: [],
  isLoading: false,
  error: null,

  fetchPendingJobs: async () => {
    set({ isLoading: true, error: null });
    try {
      const q = query(collection(db, 'jobs'), where('status', '==', 'pending'));
      const snapshot = await getDocs(q);
      const jobs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Job));
      set({ pendingJobs: jobs });
    } catch (e: any) {
      set({ error: e.message });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchEditRequests: async () => {
    try {
      const q = query(collection(db, 'jobs'), where('editRequested', '==', true));
      const snapshot = await getDocs(q);
      const jobs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Job));
      set({ editRequestJobs: jobs });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  fetchDeleteRequests: async () => {
    try {
      const q = query(collection(db, 'jobs'), where('deleteRequested', '==', true));
      const snapshot = await getDocs(q);
      const jobs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Job));
      set({ deleteRequestJobs: jobs });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  fetchApprovedJobs: async () => {
    try {
      const q = query(collection(db, 'jobs'), where('status', '==', 'approved'));
      const snapshot = await getDocs(q);
      const jobs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Job));
      set({ approvedJobs: jobs });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  // ✅ FIX — approve pannina job pendingJobs la remove + approvedJobs la add
  approveJob: async (jobId) => {
    try {
      const jobRef = doc(db, 'jobs', jobId);
      await updateDoc(jobRef, {
        status: 'approved',
        updatedAt: serverTimestamp(),
      });

      // Find the job from pendingJobs state
      const approvedJob = get().pendingJobs.find(j => j.id === jobId);

      set(state => ({
        // Remove from pending
        pendingJobs: state.pendingJobs.filter(j => j.id !== jobId),
        // Add to approved with updated status
        approvedJobs: approvedJob
          ? [{ ...approvedJob, status: 'approved' as const }, ...state.approvedJobs]
          : state.approvedJobs,
      }));
    } catch (e: any) {
      throw e;
    }
  },

  rejectJob: async (jobId, reason) => {
    const jobRef = doc(db, 'jobs', jobId);
    await updateDoc(jobRef, {
      status: 'rejected',
      rejectionReason: reason,
      updatedAt: serverTimestamp(),
    });
    set(state => ({
      pendingJobs: state.pendingJobs.filter(j => j.id !== jobId),
    }));
  },

  approveEditRequest: async (jobId) => {
    const job = get().editRequestJobs.find(j => j.id === jobId);
    if (!(job as any)?.editRequestData) return;
    const jobRef = doc(db, 'jobs', jobId);
    await updateDoc(jobRef, {
      ...(job as any).editRequestData,
      editRequested: false,
      editRequestData: null,
      updatedAt: serverTimestamp(),
    });
    set(state => ({
      editRequestJobs: state.editRequestJobs.filter(j => j.id !== jobId),
    }));
    // Refresh approved list to reflect edit
    get().fetchApprovedJobs();
  },

  rejectEditRequest: async (jobId) => {
    const jobRef = doc(db, 'jobs', jobId);
    await updateDoc(jobRef, {
      editRequested: false,
      editRequestData: null,
      updatedAt: serverTimestamp(),
    });
    set(state => ({
      editRequestJobs: state.editRequestJobs.filter(j => j.id !== jobId),
    }));
  },

  approveDeleteRequest: async (jobId) => {
    const jobRef = doc(db, 'jobs', jobId);
    await deleteDoc(jobRef);
    set(state => ({
      deleteRequestJobs: state.deleteRequestJobs.filter(j => j.id !== jobId),
      approvedJobs: state.approvedJobs.filter(j => j.id !== jobId),
    }));
  },

  rejectDeleteRequest: async (jobId) => {
    const jobRef = doc(db, 'jobs', jobId);
    await updateDoc(jobRef, {
      deleteRequested: false,
      updatedAt: serverTimestamp(),
    });
    set(state => ({
      deleteRequestJobs: state.deleteRequestJobs.filter(j => j.id !== jobId),
    }));
  },

  adminEditJob: async (jobId, data) => {
    const jobRef = doc(db, 'jobs', jobId);
    await updateDoc(jobRef, { ...data, updatedAt: serverTimestamp() });
    set(state => ({
      approvedJobs: state.approvedJobs.map(j =>
        j.id === jobId ? { ...j, ...data } : j
      ),
    }));
  },

  adminDeleteJob: async (jobId) => {
    const jobRef = doc(db, 'jobs', jobId);
    await deleteDoc(jobRef);
    set(state => ({
      approvedJobs: state.approvedJobs.filter(j => j.id !== jobId),
    }));
  },
}));