// src/screens/Admin/AdminDashboardScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  ActivityIndicator, RefreshControl, SafeAreaView,
  TouchableOpacity
} from 'react-native';
import { useAdminStore } from '../../store/useAdminStore';
import { AdminJobCard } from '../../components/admin/AdminJobCard';
import { AdminEditRequestCard } from '../../components/admin/AdminEditRequestCard';
import { AdminDeleteRequestCard } from '../../components/admin/AdminDeleteRequestCard';
import { AdminApprovedJobCard } from '../../components/admin/AdminApprovedJobCard';

import { PrivateChatScreen } from '../Chat/PrivateChatScreen';

type Tab = 'pending' | 'edit' | 'delete' | 'approved';

export default function AdminDashboardScreen() {
  const {
    pendingJobs, editRequestJobs, deleteRequestJobs, approvedJobs,
    isLoading, fetchPendingJobs, fetchEditRequests, fetchDeleteRequests, fetchApprovedJobs,
    approveJob, rejectJob,
    approveEditRequest, rejectEditRequest,
    approveDeleteRequest, rejectDeleteRequest,
    adminEditJob, adminDeleteJob,
  } = useAdminStore();

  const [activeTab, setActiveTab] = useState<Tab>('pending');
  const [activeChatJob, setActiveChatJob] = useState<any | null>(null);

  const fetchAll = () => {
    fetchPendingJobs();
    fetchEditRequests();
    fetchDeleteRequests();
    fetchApprovedJobs();
  };

  useEffect(() => { fetchAll(); }, []);

  if (activeChatJob) {
    return (
      <PrivateChatScreen 
        jobId={activeChatJob.id} 
        onBack={() => setActiveChatJob(null)} 
        chatTitle={activeChatJob.employerName || 'Employer Clinic'} 
        chatSubTitle="HR Discussion"
      />
    );
  }

  const tabs = [
    { key: 'pending',  label: '⏳ Pending',    count: pendingJobs.length },
    { key: 'edit',     label: '✏️ Edit Req',   count: editRequestJobs.length },
    { key: 'delete',   label: '🗑️ Delete Req', count: deleteRequestJobs.length },
    { key: 'approved', label: '✅ Approved',   count: approvedJobs.length },
  ];

  const currentData =
    activeTab === 'pending'  ? pendingJobs :
    activeTab === 'edit'     ? editRequestJobs :
    activeTab === 'delete'   ? deleteRequestJobs :
    approvedJobs;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🛡️ Admin Panel</Text>
      </View>

      <View style={styles.tabsWrapper}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key as Tab)}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
            {tab.count > 0 && (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>{tab.count}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {isLoading && currentData.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#A78BFA" />
        </View>
      ) : currentData.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyIcon}>
            {activeTab === 'approved' ? '📋' : '🎉'}
          </Text>
          <Text style={styles.emptyTitle}>
            {activeTab === 'approved' ? 'No Approved Jobs' : 'All Clear!'}
          </Text>
          <Text style={styles.emptySubtitle}>
            {activeTab === 'approved' ? 'Approve jobs from Pending tab' : 'No requests pending.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={currentData}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            if (activeTab === 'pending') {
              return (
                <View style={styles.pendingWrapper}>
                  <AdminJobCard
                    job={item as any}
                    onApprove={approveJob}
                    onReject={rejectJob}
                  />
                  <TouchableOpacity 
                    style={styles.chatBtn}
                    onPress={() => setActiveChatJob(item)} 
                  >
                    <Text style={styles.chatBtnText}>💬 Discuss with HR</Text>
                  </TouchableOpacity>
                </View>
              );
            }
            if (activeTab === 'edit') {
              return (
                <AdminEditRequestCard
                  job={item as any}
                  onApprove={approveEditRequest}
                  onReject={rejectEditRequest}
                />
              );
            }
            if (activeTab === 'delete') {
              return (
                <AdminDeleteRequestCard
                  job={item as any}
                  onApprove={approveDeleteRequest}
                  onReject={rejectDeleteRequest}
                />
              );
            }
            // ✨ FIXED: Approved tab-layum Chat button vachachu! ✨
            return (
              <View style={styles.pendingWrapper}>
                <AdminApprovedJobCard
                  job={item as any}
                  onEdit={adminEditJob}
                  onDelete={adminDeleteJob}
                />
                <TouchableOpacity 
                  style={styles.chatBtn}
                  onPress={() => setActiveChatJob(item)} 
                >
                  <Text style={styles.chatBtnText}>💬 Discuss with HR</Text>
                </TouchableOpacity>
              </View>
            );
          }}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={fetchAll} tintColor="#A78BFA" />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F1A' },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12 },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '800' },
  tabsWrapper: {
    flexDirection: 'row', paddingHorizontal: 12,
    gap: 8, marginBottom: 12, flexWrap: 'wrap',
  },
  tab: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 8, paddingHorizontal: 12,
    borderRadius: 12, backgroundColor: '#1E1E2E',
    borderWidth: 1, borderColor: '#2E2E4E', gap: 6,
  },
  tabActive: { backgroundColor: '#A78BFA', borderColor: '#A78BFA' },
  tabText: { color: '#888', fontSize: 11, fontWeight: '600' },
  tabTextActive: { color: '#fff' },
  tabBadge: {
    backgroundColor: '#FFA500', borderRadius: 8,
    minWidth: 16, height: 16, justifyContent: 'center',
    alignItems: 'center', paddingHorizontal: 4,
  },
  tabBadgeText: { color: '#fff', fontSize: 9, fontWeight: '700' },
  list: { paddingHorizontal: 16, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  emptySubtitle: { color: '#888', fontSize: 14, textAlign: 'center' },
  pendingWrapper: { marginBottom: 16 },
  chatBtn: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderWidth: 1, borderColor: '#3B82F6', borderRadius: 12,
    paddingVertical: 12, marginTop: 8, alignItems: 'center',
    flexDirection: 'row', justifyContent: 'center', gap: 8,
  },
  chatBtnText: { color: '#3B82F6', fontSize: 14, fontWeight: '700' }
});