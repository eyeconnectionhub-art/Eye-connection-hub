import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { IJobService } from '../interfaces/IJobService';
import { Job } from '../../types/job';

export class FirebaseJobService implements IJobService {

  // ✅ Job Seekers ku - Only approved jobs
  async getApprovedJobs(): Promise<Job[]> {
    const q = query(
      collection(db, 'jobs'),
      where('status', '==', 'approved')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Job));
  }

  // ✅ Employer job post - Default "pending"
  async postJob(jobData: Omit<Job, 'id' | 'status' | 'createdAt' | 'updatedAt'>): Promise<void> {
    await addDoc(collection(db, 'jobs'), {
      ...jobData,
      status: 'pending',       // 🔑 Key - pending ga save aagum
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  // ✅ Admin - Pending jobs fetch
  async getPendingJobs(): Promise<Job[]> {
    const q = query(
      collection(db, 'jobs'),
      where('status', '==', 'pending')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Job));
  }

  // ✅ Admin - Approve
  async approveJob(jobId: string): Promise<void> {
    const jobRef = doc(db, 'jobs', jobId);
    await updateDoc(jobRef, {
      status: 'approved',
      updatedAt: serverTimestamp(),
    });
  }

  // ✅ Admin - Reject with reason
  async rejectJob(jobId: string, reason: string): Promise<void> {
    const jobRef = doc(db, 'jobs', jobId);
    await updateDoc(jobRef, {
      status: 'rejected',
      rejectionReason: reason,
      updatedAt: serverTimestamp(),
    });
  }
}