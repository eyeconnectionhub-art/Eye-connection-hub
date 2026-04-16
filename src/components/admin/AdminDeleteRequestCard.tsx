import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';

interface Props {
  job: any;
  onApprove: (jobId: string) => void;
  onReject: (jobId: string) => void;
}

export const AdminDeleteRequestCard: React.FC<Props> = ({ job, onApprove, onReject }) => {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>🗑️ DELETE REQUEST</Text>
        </View>
      </View>

      <Text style={styles.title}>{job.role ?? job.title}</Text>
      <Text style={styles.company}>🏢 {job.employerName ?? job.company}</Text>
      <Text style={styles.description} numberOfLines={2}>{job.description}</Text>
      <Text style={styles.warning}>⚠️ Approving will permanently delete this job.</Text>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.approveBtn}
          onPress={() => Alert.alert('Approve Delete?', 'This job will be permanently removed.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete ✅', style: 'destructive', onPress: () => onApprove(job.id) },
          ])}
        >
          <Text style={styles.approveBtnText}>✅ Approve Delete</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.rejectBtn}
          onPress={() => Alert.alert('Reject Delete?', 'Job will remain live.', [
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
  card: { backgroundColor: '#1E1E2E', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#7F1D1D' },
  header: { marginBottom: 10 },
  badge: { backgroundColor: '#7F1D1D', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: 'flex-start' },
  badgeText: { color: '#fff', fontWeight: '700', fontSize: 11 },
  title: { color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 4 },
  company: { color: '#A78BFA', fontSize: 13, marginBottom: 8 },
  description: { color: '#ddd', fontSize: 13, marginBottom: 8 },
  warning: { color: '#F87171', fontSize: 12, marginBottom: 12 },
  actions: { flexDirection: 'row', gap: 12 },
  approveBtn: { flex: 1, backgroundColor: '#166534', paddingVertical: 12, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#4ADE80' },
  approveBtnText: { color: '#4ADE80', fontWeight: '700' },
  rejectBtn: { flex: 1, backgroundColor: '#2E2E4E', paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  rejectBtnText: { color: '#ccc', fontWeight: '700' },
});