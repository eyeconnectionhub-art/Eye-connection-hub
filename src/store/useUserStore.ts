// src/store/useUserStore.ts

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type EducationEntry  = { id: string; degree: string; institution: string; year: string };
export type ExperienceEntry = { id: string; title: string; clinic: string; duration: string };
export type ResumeEntry     = { id: string; name: string; uri: string; size: string; uploadedAt: string };
export type CertEntry       = { id: string; name: string; uri: string; description: string; uploadedAt: string };
export type PostEntry       = { id: string; text: string; timestamp: string };

type UserProfile = {
  name: string;
  role: string;
  city: string;
  hospital: string;
  summary: string;
  contactEmail: string;
  contactPhone: string;
  skills: string[];
  educationList: EducationEntry[];
  experienceList: ExperienceEntry[];
  resumeUri: string;
  resumeName: string;
  profileImageUri: string;
  posts: PostEntry[];
  certList: CertEntry[];
  resumeList: ResumeEntry[];

  // ✅ NEW - Missing fields
  yearsOfExperience: string;
  availability: 'Immediate' | 'Within 1 Month' | 'Within 3 Months' | 'Not Looking' | '';
  expectedSalary: string;
  expectedSalaryCurrency: string;
  expectedSalaryPeriod: string;
  languages: string[];
  linkedinUrl: string;
  portfolioUrl: string;
};

type UserStore = {
  profile: UserProfile;
  updateProfile: (data: Partial<UserProfile>) => void;
  setProfileImage: (uri: string) => void;

  addPost: (post: PostEntry) => void;
  editPost: (id: string, text: string) => void;
  deletePost: (id: string) => void;

  addCert: (cert: CertEntry) => void;
  deleteCert: (id: string) => void;

  addResumeFile: (resume: ResumeEntry) => void;
  deleteResumeFile: (id: string) => void;

  // ✅ NEW
  addLanguage: (lang: string) => void;
  removeLanguage: (lang: string) => void;
};

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      profile: {
        name: '', role: '', city: '', hospital: '', summary: '',
        contactEmail: '', contactPhone: '',
        skills: [], educationList: [], experienceList: [],
        resumeUri: '', resumeName: '', profileImageUri: '',
        posts: [], certList: [], resumeList: [],

        // ✅ NEW defaults
        yearsOfExperience: '',
        availability: '',
        expectedSalary: '',
        expectedSalaryCurrency: 'INR ₹',
        expectedSalaryPeriod: 'Per Month',
        languages: [],
        linkedinUrl: '',
        portfolioUrl: '',
      },

      updateProfile: (data) =>
        set((state) => ({ profile: { ...state.profile, ...data } })),

      setProfileImage: (uri) =>
        set((state) => ({ profile: { ...state.profile, profileImageUri: uri } })),

      addPost: (post) =>
        set((state) => ({ profile: { ...state.profile, posts: [post, ...(state.profile.posts || [])] } })),

      editPost: (id, text) =>
        set((state) => ({
          profile: {
            ...state.profile,
            posts: (state.profile.posts || []).map(p =>
              p.id === id ? { ...p, text, timestamp: 'Edited just now' } : p
            )
          }
        })),

      deletePost: (id) =>
        set((state) => ({
          profile: { ...state.profile, posts: (state.profile.posts || []).filter(p => p.id !== id) }
        })),

      addCert: (cert) =>
        set((state) => ({ profile: { ...state.profile, certList: [cert, ...(state.profile.certList || [])] } })),

      deleteCert: (id) =>
        set((state) => ({
          profile: { ...state.profile, certList: (state.profile.certList || []).filter(c => c.id !== id) }
        })),

      addResumeFile: (resume) =>
        set((state) => ({ profile: { ...state.profile, resumeList: [resume, ...(state.profile.resumeList || [])] } })),

      deleteResumeFile: (id) =>
        set((state) => ({
          profile: { ...state.profile, resumeList: (state.profile.resumeList || []).filter(r => r.id !== id) }
        })),

      // ✅ NEW
      addLanguage: (lang) =>
        set((state) => ({
          profile: {
            ...state.profile,
            languages: [...(state.profile.languages || []), lang]
          }
        })),

      removeLanguage: (lang) =>
        set((state) => ({
          profile: {
            ...state.profile,
            languages: (state.profile.languages || []).filter(l => l !== lang)
          }
        })),
    }),
    {
      name: 'user-profile-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);