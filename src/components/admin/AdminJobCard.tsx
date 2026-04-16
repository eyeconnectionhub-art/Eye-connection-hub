// src/components/admin/AdminJobCard.tsx

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Modal, TextInput, Alert, ScrollView
} from 'react-native';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../services/firebase/firebaseConfig';

interface Job {
  id: string;
  title?: string;
  role?: string;
  company?: string;
  employerName?: string;
  location?: string;
  salary?: string;
  description?: string;
  requirements?: string[];
  employerId?: string;
  employerEmail?: string;
  contactEmail?: string;
  contactPhone?: string;
  additionalPhones?: string[];
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  createdAt?: any;
  jobType?: string;
  experienceLevel?: string;
  country?: string;
  state?: string;
  district?: string;
  area?: string;
  salaryValue?: string;
  salaryPeriod?: string;
  currency?: string;
  skills?: string[];
  closingDate?: string;
  isUrgent?: boolean;
  selectedPlan?: string;
}

interface Props {
  job: Job;
  onApprove: (jobId: string) => void;
  onReject: (jobId: string, reason: string) => void;
}

const PLAN_META: Record<string, { icon: string; color: string; label: string }> = {
  basic:       { icon: '📋', color: '#0F766E', label: 'Basic Plan' },
  premium:     { icon: '⭐', color: '#7C3AED', label: 'Premium Plan' },
  collaborate: { icon: '🤝', color: '#B45309', label: 'Collaborate Plan' },
};

export const AdminJobCard: React.FC<Props> = ({ job, onApprove, onReject }) => {
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible]     = useState(false);
  const [rejectReason, setRejectReason]             = useState('');
  const [isSaving, setIsSaving]                     = useState(false);

  // Edit fields
  const [editRole, setEditRole]               = useState(job.role ?? job.title ?? '');
  const [editCompany, setEditCompany]         = useState(job.employerName ?? job.company ?? '');
  const [editDescription, setEditDescription] = useState(job.description ?? '');
  const [editLocation, setEditLocation]       = useState(
    job.location ?? [job.area, job.district, job.state, job.country].filter(Boolean).join(', ') ?? ''
  );
  const [editSalary, setEditSalary] = useState(
    job.salary ?? (job.salaryValue ? `${job.currency} ${job.salaryValue} / ${job.salaryPeriod}` : '')
  );

  const plan = PLAN_META[job.selectedPlan ?? 'basic'] ?? PLAN_META['basic'];

  const handleApprove = () => {
    Alert.alert(
      'Approve Job?',
      `"${job.role ?? job.title}" approve pannaringa?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Approve ✅', onPress: () => onApprove(job.id) },
      ]
    );
  };

  const handleRejectSubmit = () => {
    if (!rejectReason.trim()) {
      Alert.alert('Reason required', 'Please enter a rejection reason.');
      return;
    }
    onReject(job.id, rejectReason);
    setRejectModalVisible(false);
    setRejectReason('');
  };

  const handleEditSave = async () => {
    setIsSaving(true);
    try {
      const jobRef = doc(db, 'jobs', job.id);
      await updateDoc(jobRef, {
        role: editRole,
        title: editRole,
        employerName: editCompany,
        company: editCompany,
        description: editDescription,
        location: editLocation,
        salary: editSalary,
        updatedAt: serverTimestamp(),
      });
      Alert.alert('✅ Saved!', 'Job details updated successfully.');
      setEditModalVisible(false);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = () => {
    if (!job.createdAt) return 'N/A';
    if (typeof (job.createdAt as any).toDate === 'function') {
      return (job.createdAt as any).toDate().toLocaleDateString();
    }
    return new Date(job.createdAt as any).toLocaleDateString();
  };

  return (
    <View style={styles.card}>

      {/* Header row — pending badge + date */}
      <View style={styles.header}>
        <View style={styles.pendingBadge}>
          <Text style={styles.pendingText}>⏳ PENDING</Text>
        </View>
        <Text style={styles.date}>{formatDate()}</Text>
      </View>

      {/* ── PLAN BADGE — Admin only visible ── */}
      <View style={[styles.planBadge, { backgroundColor: plan.color + '22', borderColor: plan.color }]}>
        <Text style={styles.planBadgeIcon}>{plan.icon}</Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.planBadgeName, { color: plan.color }]}>{plan.label}</Text>
          <Text style={styles.planBadgeSub}>Selected by employer · Admin view only</Text>
        </View>
        <View style={[styles.planDot, { backgroundColor: plan.color }]} />
      </View>

      {/* Job Info */}
      <Text style={styles.title}>{job.role ?? job.title}</Text>
      <Text style={styles.company}>🏢 {job.employerName ?? job.company}</Text>
      {job.location && <Text style={styles.location}>📍 {job.location}</Text>}
      {(job.salary || job.salaryValue) && (
        <Text style={styles.salary}>
          💰 {job.salary ?? `${job.currency} ${job.salaryValue} / ${job.salaryPeriod}`}
        </Text>
      )}
      {job.jobType && (
        <Text style={styles.meta}>💼 {job.jobType} • 🎓 {job.experienceLevel}</Text>
      )}
      {job.isUrgent && (
        <View style={styles.urgentBadge}>
          <Text style={styles.urgentText}>🚨 Urgent Hiring</Text>
        </View>
      )}

      {/* Description */}
      <Text style={styles.sectionLabel}>Description:</Text>
      <Text style={styles.description} numberOfLines={3}>{job.description}</Text>

      {/* Skills */}
      {job.skills && job.skills.length > 0 && (
        <>
          <Text style={styles.sectionLabel}>Required Skills:</Text>
          <View style={styles.skillsRow}>
            {job.skills.map((s) => (
              <View key={s} style={styles.skillChip}>
                <Text style={styles.skillChipText}>{s}</Text>
              </View>
            ))}
          </View>
        </>
      )}

      {/* Closing Date */}
      {job.closingDate && (
        <Text style={styles.closingDate}>⏳ Closes: {job.closingDate}</Text>
      )}

      {/* ── Employer Contact — Admin only visible ── */}
      <View style={styles.contactSection}>
        <Text style={styles.contactSectionTitle}>📋 Employer Contact (Admin Only)</Text>
        {job.employerEmail && (
          <Text style={styles.contactItem}>🔑 Account: {job.employerEmail}</Text>
        )}
        {job.contactEmail && (
          <Text style={styles.contactItem}>📧 Email: {job.contactEmail}</Text>
        )}
        {job.contactPhone && (
          <Text style={styles.contactItem}>📞 Phone: {job.contactPhone}</Text>
        )}
        {job.additionalPhones && job.additionalPhones.length > 0 && (
          <>
            <Text style={styles.contactItem}>📞 Additional:</Text>
            {job.additionalPhones.map((ph, i) => (
              <Text key={i} style={styles.contactSubItem}>  • {ph}</Text>
            ))}
          </>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.editBtn} onPress={() => setEditModalVisible(true)}>
          <Text style={styles.editBtnText}>✏️ Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.approveBtn} onPress={handleApprove}>
          <Text style={styles.approveBtnText}>✅ Approve</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.rejectBtn} onPress={() => setRejectModalVisible(true)}>
          <Text style={styles.rejectBtnText}>❌ Reject</Text>
        </TouchableOpacity>
      </View>

      {/* Edit Modal */}
      <Modal visible={editModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>✏️ Edit Job Details</Text>
            <Text style={styles.modalSubtitle}>Edit and save — then approve</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.fieldLabel}>Job Role</Text>
              <TextInput
                style={styles.editInput}
                value={editRole}
                onChangeText={setEditRole}
                placeholder="Job role..."
                placeholderTextColor="#999"
              />
              <Text style={styles.fieldLabel}>Company / Hospital</Text>
              <TextInput
                style={styles.editInput}
                value={editCompany}
                onChangeText={setEditCompany}
                placeholder="Company name..."
                placeholderTextColor="#999"
              />
              <Text style={styles.fieldLabel}>Location</Text>
              <TextInput
                style={styles.editInput}
                value={editLocation}
                onChangeText={setEditLocation}
                placeholder="Location..."
                placeholderTextColor="#999"
              />
              <Text style={styles.fieldLabel}>Salary</Text>
              <TextInput
                style={styles.editInput}
                value={editSalary}
                onChangeText={setEditSalary}
                placeholder="Salary..."
                placeholderTextColor="#999"
              />
              <Text style={styles.fieldLabel}>Description</Text>
              <TextInput
                style={[styles.editInput, { height: 100, textAlignVertical: 'top' }]}
                value={editDescription}
                onChangeText={setEditDescription}
                placeholder="Job description..."
                placeholderTextColor="#999"
                multiline
              />
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleEditSave} disabled={isSaving}>
                <Text style={styles.saveBtnText}>{isSaving ? 'Saving...' : '💾 Save'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Reject Modal */}
      <Modal visible={rejectModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Rejection Reason</Text>
            <Text style={styles.modalSubtitle}>This will be sent to the employer</Text>
            <TextInput
              style={styles.reasonInput}
              placeholder="e.g. Incomplete job description, duplicate posting..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
              value={rejectReason}
              onChangeText={setRejectReason}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setRejectModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmRejectBtn} onPress={handleRejectSubmit}>
                <Text style={styles.confirmRejectText}>Reject Job</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1E1E2E', borderRadius: 16, padding: 16,
    marginBottom: 16, borderWidth: 1, borderColor: '#2E2E4E',
  },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 10,
  },
  pendingBadge: {
    backgroundColor: '#FFA500', paddingHorizontal: 10,
    paddingVertical: 4, borderRadius: 20,
  },
  pendingText: { color: '#fff', fontWeight: '700', fontSize: 11 },
  date: { color: '#888', fontSize: 12 },

  // Plan badge — admin only
  planBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderWidth: 1.5, borderRadius: 12, padding: 10,
    marginBottom: 12,
  },
  planBadgeIcon: { fontSize: 22 },
  planBadgeName: { fontSize: 13, fontWeight: '800' },
  planBadgeSub: { fontSize: 10, color: '#888', marginTop: 1 },
  planDot: { width: 8, height: 8, borderRadius: 4 },

  title: { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 4 },
  company: { color: '#A78BFA', fontSize: 14, marginBottom: 2 },
  location: { color: '#ccc', fontSize: 13, marginBottom: 2 },
  salary: { color: '#4ADE80', fontSize: 13, marginBottom: 4 },
  meta: { color: '#888', fontSize: 12, marginBottom: 4 },

  urgentBadge: {
    alignSelf: 'flex-start', backgroundColor: '#7F1D1D',
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 8, marginBottom: 6,
    borderWidth: 1, borderColor: '#F87171',
  },
  urgentText: { color: '#F87171', fontSize: 11, fontWeight: '700' },

  sectionLabel: { color: '#888', fontSize: 12, marginTop: 8, marginBottom: 4 },
  description: { color: '#ddd', fontSize: 13, lineHeight: 20, marginBottom: 8 },

  skillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  skillChip: {
    backgroundColor: '#0F766E22', borderWidth: 1, borderColor: '#0F766E',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12,
  },
  skillChipText: { color: '#4ADE80', fontSize: 11, fontWeight: '600' },

  closingDate: { color: '#F59E0B', fontSize: 12, marginBottom: 8, fontWeight: '600' },

  // Contact section — admin only
  contactSection: {
    backgroundColor: '#12122A', borderRadius: 10, padding: 12,
    marginBottom: 12, borderWidth: 1, borderColor: '#2E2E4E',
  },
  contactSectionTitle: { color: '#A78BFA', fontSize: 12, fontWeight: '700', marginBottom: 8 },
  contactItem: { color: '#ccc', fontSize: 12, marginBottom: 4 },
  contactSubItem: { color: '#888', fontSize: 12, marginBottom: 2 },

  actions: { flexDirection: 'row', gap: 8 },
  editBtn: {
    flex: 1, backgroundColor: '#1D4ED8', paddingVertical: 12,
    borderRadius: 10, alignItems: 'center',
    borderWidth: 1, borderColor: '#60A5FA',
  },
  editBtnText: { color: '#60A5FA', fontWeight: '700', fontSize: 13 },
  approveBtn: {
    flex: 1, backgroundColor: '#166534', paddingVertical: 12,
    borderRadius: 10, alignItems: 'center',
    borderWidth: 1, borderColor: '#4ADE80',
  },
  approveBtnText: { color: '#4ADE80', fontWeight: '700', fontSize: 13 },
  rejectBtn: {
    flex: 1, backgroundColor: '#7F1D1D', paddingVertical: 12,
    borderRadius: 10, alignItems: 'center',
    borderWidth: 1, borderColor: '#F87171',
  },
  rejectBtnText: { color: '#F87171', fontWeight: '700', fontSize: 13 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalBox: {
    backgroundColor: '#1E1E2E', borderTopLeftRadius: 24,
    borderTopRightRadius: 24, padding: 24, maxHeight: '85%',
  },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 4 },
  modalSubtitle: { color: '#888', fontSize: 13, marginBottom: 16 },
  fieldLabel: { color: '#888', fontSize: 12, marginBottom: 4, marginTop: 12 },
  editInput: {
    backgroundColor: '#2E2E4E', color: '#fff', borderRadius: 10,
    padding: 12, fontSize: 14, marginBottom: 4,
  },
  reasonInput: {
    backgroundColor: '#2E2E4E', color: '#fff', borderRadius: 12,
    padding: 12, fontSize: 14, textAlignVertical: 'top',
    minHeight: 100, marginBottom: 16,
  },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 16 },
  cancelBtn: {
    flex: 1, backgroundColor: '#2E2E4E', paddingVertical: 12,
    borderRadius: 10, alignItems: 'center',
  },
  cancelBtnText: { color: '#ccc', fontWeight: '600' },
  saveBtn: {
    flex: 1, backgroundColor: '#1D4ED8', paddingVertical: 12,
    borderRadius: 10, alignItems: 'center',
    borderWidth: 1, borderColor: '#60A5FA',
  },
  saveBtnText: { color: '#60A5FA', fontWeight: '700' },
  confirmRejectBtn: {
    flex: 1, backgroundColor: '#7F1D1D', paddingVertical: 12,
    borderRadius: 10, alignItems: 'center',
    borderWidth: 1, borderColor: '#F87171',
  },
  confirmRejectText: { color: '#F87171', fontWeight: '700' },
}); 