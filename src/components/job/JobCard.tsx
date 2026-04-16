// src/components/job/JobCard.tsx

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { COLORS, SPACING, SIZES, SHADOWS } from '../../constants/theme';
import { Job } from '../../types/job';

// Ippo namma types file innum create pannala, adhanala interface ingaye ezhudhuroam.
// Future-la idha types folder-ku mathidalam.
interface JobCardProps {
  job: {
    id: string;
    title: string;
    clinicName: string;
    location: string;
    experience: string;
    applicants: number;
    jobType: string; // e.g., 'Full-time'
    salary: string;
    timeAgo: string;
    isUrgent?: boolean;
    // image placeholder
  };
  onApply: (jobId: string) => void;
}

export const JobCard: React.FC<JobCardProps> = ({ job, onApply }) => {
  return (
    <View style={styles.cardContainer}>
      {/* Top Section: Icon/Image & Title */}
      <View style={styles.header}>
        <View style={styles.imagePlaceholder} />
        <View style={styles.titleContainer}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>{job.title}</Text>
            {job.isUrgent && (
              <View style={styles.urgentTag}>
                <Text style={styles.urgentText}>Urgent</Text>
              </View>
            )}
          </View>
          <Text style={styles.clinicName}>{job.clinicName}</Text>
        </View>
      </View>

      {/* Middle Section: Location, Experience, Applicants */}
      <View style={styles.detailsRow}>
        <Text style={styles.detailText}>📍 {job.location}</Text>
        <Text style={styles.detailText}>💼 {job.experience}</Text>
        <Text style={styles.detailText}>👥 {job.applicants} applied</Text>
      </View>

      {/* Bottom Section: Tags, Salary & Action Button */}
      <View style={styles.footer}>
        <View style={styles.tagsContainer}>
          <View style={styles.typeTag}>
            <Text style={styles.typeText}>{job.jobType}</Text>
          </View>
          <Text style={styles.salaryText}>{job.salary}</Text>
          <Text style={styles.timeText}>{job.timeAgo}</Text>
        </View>
        
        <TouchableOpacity 
          style={styles.applyButton}
          onPress={() => onApply(job.id)}
        >
          <Text style={styles.applyButtonText}>⚡ Easy Apply</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  header: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  imagePlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#E5E7EB', // Gray placeholder
    marginRight: SPACING.sm,
  },
  titleContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  title: {
    fontSize: SIZES.h3,
    fontWeight: '700',
    color: COLORS.textPrimary,
    flexShrink: 1,
  },
  urgentTag: {
    backgroundColor: '#FEE2E2', // Light red bg
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  urgentText: {
    color: COLORS.accentRed,
    fontSize: SIZES.small,
    fontWeight: '600',
  },
  clinicName: {
    fontSize: SIZES.body,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  detailText: {
    fontSize: SIZES.small,
    color: COLORS.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tagsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  typeTag: {
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeText: {
    color: COLORS.primary,
    fontSize: SIZES.small,
    fontWeight: '600',
  },
  salaryText: {
    fontSize: SIZES.small,
    color: COLORS.primary,
    fontWeight: '600',
  },
  timeText: {
    fontSize: SIZES.small,
    color: COLORS.textSecondary,
  },
  applyButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: 8,
  },
  applyButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: SIZES.body,
  },
});