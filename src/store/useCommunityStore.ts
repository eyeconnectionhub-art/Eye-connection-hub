// src/store/useCommunityStore.ts

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type EventType = 'Webinar' | 'On-site';
export type TicketType = 'Free' | 'Paid';

export type ChatMessage = {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  timestamp: string;
};

export type AssociationGroup = {
  id: string;
  name: string;
  type: 'Optometrist' | 'Ophthalmologist' | 'Clinic Staff' | 'Researcher';
  description: string;
  members: string[];
  messages: ChatMessage[];
};

export type CommunityEvent = {
  id: string;
  title: string;
  eventType: EventType;
  date: string;
  time: string;
  platform: string;
  description: string;
  ticketType: TicketType;
  ticketPrice?: string;
  currency?: string;
  maxAttendees?: string;
  bannerColor: string;
  postedBy: string;
  postedAt: string; // ✨ FIXED: Indha line dhaan munaadi miss aagiduchu!
  status: 'Pending Review' | 'Approved';
  registeredUsers: string[];
};

export type Ticket = {
  id: string;
  eventId: string;
  eventTitle: string;
  userId: string;
  userName: string;
  date: string;
  time: string;
  platform: string;
  ticketType: TicketType;
  amountPaid: string;
  bookedAt: string;
  qrCode: string;
};

// ── STORE DEFINITION ──
type CommunityStore = {
  events: CommunityEvent[];
  groups: AssociationGroup[];
  myTickets: Ticket[];

  addEvent: (event: CommunityEvent) => void;
  editEvent: (id: string, updated: Partial<CommunityEvent>) => void;
  deleteEvent: (id: string) => void;
  purgeExpired: () => void;
  
  registerEvent: (eventId: string, userId: string) => void;
  addTicket: (ticket: Ticket) => void;

  joinGroup: (groupId: string, userId: string) => void;
  addMessage: (groupId: string, message: ChatMessage) => void;
};

// ── INITIAL DATA ──
const INITIAL_GROUPS: AssociationGroup[] = [
  { id: 'g1', name: 'Optometry Innovators', type: 'Optometrist', description: 'Discuss clinical cases, lens tech, and daily practice challenges.', members: [], messages: [] },
  { id: 'g2', name: 'Ophthalmology Surgeons', type: 'Ophthalmologist', description: 'Advanced surgical techniques, post-op care, and equipment reviews.', members: [], messages: [] },
  { id: 'g3', name: 'Clinic Staff Network', type: 'Clinic Staff', description: 'Hospital management, billing, and patient care workflows.', members: [], messages: [] }
];

export const useCommunityStore = create<CommunityStore>()(
  persist(
    (set) => ({
      events: [],
      groups: INITIAL_GROUPS,
      myTickets: [],

      // ── EVENT FUNCTIONS ──
      addEvent: (event) => set((state) => ({ events: [event, ...(state.events || [])] })),
      
      editEvent: (id, updated) => set((state) => ({
        events: (state.events || []).map(e => e.id === id ? { ...e, ...updated } : e)
      })),
      
      deleteEvent: (id) => set((state) => ({
        events: (state.events || []).filter(e => e.id !== id)
      })),
      
      purgeExpired: () => set((state) => {
        return { events: state.events || [] }; 
      }),

      // ── TICKET FUNCTIONS ──
      registerEvent: (eventId, userId) => set((state) => ({
        events: (state.events || []).map(e => 
          e.id === eventId && !e.registeredUsers.includes(userId)
            ? { ...e, registeredUsers: [...e.registeredUsers, userId] }
            : e
        )
      })),
      
      addTicket: (ticket) => set((state) => ({
        myTickets: [ticket, ...(state.myTickets || [])]
      })),

      // ── GROUP FUNCTIONS ──
      joinGroup: (groupId, userId) => set((state) => ({
        groups: (state.groups || []).map(g => 
          g.id === groupId && !g.members.includes(userId)
            ? { ...g, members: [...g.members, userId] }
            : g
        )
      })),
      
      addMessage: (groupId, message) => set((state) => ({
        groups: (state.groups || []).map(g => 
          g.id === groupId
            ? { ...g, messages: [...g.messages, message] }
            : g
        )
      })),
    }),
    {
      name: 'community-store-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);