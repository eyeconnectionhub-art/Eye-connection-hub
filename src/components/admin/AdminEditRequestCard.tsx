import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';

interface Props {
  job: any;
  onApprove: (jobId: string) => void;
  onReject: (jobId: string) => void;
}

export const AdminEditRequestCard: React.FC<Props> = ({ job, onApprove, onReject }) => {
  const req = job.editRequestData;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>✏️ EDIT REQUEST</Text>
        </View>
      </View>

      <Text style={styles.title}>{job.role ?? job.title}</Text>
      <Text style={styles.company}>🏢 {job.employerName ?? job.company}</Text>

      {req && (
        <View style={styles.requestBox}>
          <Text style={styles.requestLabel}>Requested Changes:</Text>
          {req.role && <Text style={styles.requestItem}>• Role: {req.role}</Text>}
          {req.description && <Text style={styles.requestItem} numberOfLines={2}>• Description: {req.description}</Text>}
          {req.location && <Text style={styles.requestItem}>• Location: {req.location}</Text>}
          {req.salary && <Text style={styles.requestItem}>• Salary: {req.salary}</Text>}
          {req.jobType && <Text style={styles.requestItem}>• Job Type: {req.jobType}</Text>}
        </View>
      )}

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.approveBtn}
          onPress={() => Alert.alert('Approve Edit?', 'Changes will go live immediately.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Approve ✅', onPress: () => onApprove(job.id) },
          ])}
        >
          <Text style={styles.approveBtnText}>✅ Approve Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.rejectBtn}
          onPress={() => Alert.alert('Reject Edit?', 'Edit request will be discarded.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Reject ❌', onPress: () => onReject(job.id) },
          ])}
        >
          <Text style={styles.rejectBtnText}>❌ Reject</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: '#1E1E2E', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#2E2E4E' },
  header: { marginBottom: 10 },
  badge: { backgroundColor: '#1D4ED8', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: 'flex-start' },
  badgeText: { color: '#fff', fontWeight: '700', fontSize: 11 },
  title: { color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 4 },
  company: { color: '#A78BFA', fontSize: 13, marginBottom: 12 },
  requestBox: { backgroundColor: '#2E2E4E', borderRadius: 10, padding: 12, marginBottom: 12 },
  requestLabel: { color: '#888', fontSize: 12, marginBottom: 6 },
  requestItem: { color: '#ddd', fontSize: 13, marginBottom: 4 },
  actions: { flexDirection: 'row', gap: 12 },
  approveBtn: { flex: 1, backgroundColor: '#166534', paddingVertical: 12, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#4ADE80' },
  approveBtnText: { color: '#4ADE80', fontWeight: '700' },
  rejectBtn: { flex: 1, backgroundColor: '#7F1D1D', paddingVertical: 12, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#F87171' },
  rejectBtnText: { color: '#F87171', fontWeight: '700' },
});