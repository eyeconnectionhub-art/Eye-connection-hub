import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Modal, TextInput, Alert, ScrollView
} from 'react-native';

interface Props {
  job: any;
  onEdit: (jobId: string, data: any) => void;
  onDelete: (jobId: string) => void;
}

export const AdminApprovedJobCard: React.FC<Props> = ({ job, onEdit, onDelete }) => {
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [editRole, setEditRole]               = useState(job.role ?? job.title ?? '');
  const [editCompany, setEditCompany]         = useState(job.employerName ?? job.company ?? '');
  const [editDescription, setEditDescription] = useState(job.description ?? '');
  const [editLocation, setEditLocation]       = useState(
    job.location ?? [job.area, job.district, job.state, job.country].filter(Boolean).join(', ') ?? ''
  );
  const [editSalary, setEditSalary] = useState(
    job.salary ?? (job.salaryValue ? `${job.currency} ${job.salaryValue} / ${job.salaryPeriod}` : '')
  );

  const handleEditSave = async () => {
    setIsSaving(true);
    try {
      await onEdit(job.id, {
        role: editRole,
        title: editRole,
        employerName: editCompany,
        company: editCompany,
        description: editDescription,
        location: editLocation,
        salary: editSalary,
      });
      Alert.alert('✅ Updated!', 'Job updated successfully - Job page la immediately reflect aagudum.');
      setEditModalVisible(false);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      '🗑️ Delete Job?',
      `"${job.role ?? job.title}" permanently delete pannuva? Job page la immediately remove aagudum.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete(job.id),
        },
      ]
    );
  };

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.approvedBadge}>
          <Text style={styles.approvedText}>✅ APPROVED</Text>
        </View>
      </View>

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
      <Text style={styles.description} numberOfLines={2}>{job.description}</Text>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => setEditModalVisible(true)}
        >
          <Text style={styles.editBtnText}>✏️ Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={handleDelete}
        >
          <Text style={styles.deleteBtnText}>🗑️ Delete</Text>
        </TouchableOpacity>
      </View>

      {/* Edit Modal */}
      <Modal visible={editModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>✏️ Edit Job</Text>
            <Text style={styles.modalSubtitle}>Changes will go live immediately</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.fieldLabel}>Job Role</Text>
              <TextInput
                style={styles.editInput}
                value={editRole}
                onChangeText={setEditRole}
                placeholderTextColor="#999"
              />

              <Text style={styles.fieldLabel}>Company / Hospital</Text>
              <TextInput
                style={styles.editInput}
                value={editCompany}
                onChangeText={setEditCompany}
                placeholderTextColor="#999"
              />

              <Text style={styles.fieldLabel}>Location</Text>
              <TextInput
                style={styles.editInput}
                value={editLocation}
                onChangeText={setEditLocation}
                placeholderTextColor="#999"
              />

              <Text style={styles.fieldLabel}>Salary</Text>
              <TextInput
                style={styles.editInput}
                value={editSalary}
                onChangeText={setEditSalary}
                placeholderTextColor="#999"
              />

              <Text style={styles.fieldLabel}>Description</Text>
              <TextInput
                style={[styles.editInput, { height: 100, textAlignVertical: 'top' }]}
                value={editDescription}
                onChangeText={setEditDescription}
                placeholderTextColor="#999"
                multiline
              />
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleEditSave}
                disabled={isSaving}
              >
                <Text style={styles.saveBtnText}>
                  {isSaving ? 'Saving...' : '💾 Save'}
                </Text>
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
    marginBottom: 16, borderWidth: 1, borderColor: '#166534',
  },
  header: { marginBottom: 10 },
  approvedBadge: {
    backgroundColor: '#166534', paddingHorizontal: 10,
    paddingVertical: 4, borderRadius: 20, alignSelf: 'flex-start',
  },
  approvedText: { color: '#4ADE80', fontWeight: '700', fontSize: 11 },
  title: { color: '#fff', fontSize: 17, fontWeight: '700', marginBottom: 4 },
  company: { color: '#A78BFA', fontSize: 14, marginBottom: 2 },
  location: { color: '#ccc', fontSize: 13, marginBottom: 2 },
  salary: { color: '#4ADE80', fontSize: 13, marginBottom: 4 },
  meta: { color: '#888', fontSize: 12, marginBottom: 4 },
  description: { color: '#ddd', fontSize: 13, lineHeight: 20, marginBottom: 12 },
  actions: { flexDirection: 'row', gap: 12 },
  editBtn: {
    flex: 1, backgroundColor: '#1D4ED8', paddingVertical: 12,
    borderRadius: 10, alignItems: 'center',
    borderWidth: 1, borderColor: '#60A5FA',
  },
  editBtnText: { color: '#60A5FA', fontWeight: '700', fontSize: 14 },
  deleteBtn: {
    flex: 1, backgroundColor: '#7F1D1D', paddingVertical: 12,
    borderRadius: 10, alignItems: 'center',
    borderWidth: 1, borderColor: '#F87171',
  },
  deleteBtnText: { color: '#F87171', fontWeight: '700', fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalBox: {
    backgroundColor: '#1E1E2E', borderTopLeftRadius: 24,
    borderTopRightRadius: 24, padding: 24, maxHeight: '85%',
  },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 4 },
  modalSubtitle: { color: '#4ADE80', fontSize: 12, marginBottom: 16 },
  fieldLabel: { color: '#888', fontSize: 12, marginBottom: 4, marginTop: 12 },
  editInput: {
    backgroundColor: '#2E2E4E', color: '#fff',
    borderRadius: 10, padding: 12, fontSize: 14,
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
});