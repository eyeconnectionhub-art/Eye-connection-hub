import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, SIZES, SHADOWS } from '../../constants/theme';

const TUTORIALS = [
  { id: '1', title: 'Advanced Glaucoma Management', author: 'OpthoHub Academy', duration: '45 mins', cmeCredits: '4 CME', thumbnailColor: '#0F766E' },
  { id: '2', title: 'Pediatric Vision Screening Certification', author: 'West Africa Optometry Board', duration: '1h 20m', cmeCredits: '6 CME', thumbnailColor: '#4338CA' },
  { id: '3', title: 'Mastering OCT Interpretation', author: 'Dr. Sarah Jenkins', duration: '30 mins', cmeCredits: '2 CME', thumbnailColor: '#B45309' }
];

export const LearnScreen = () => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Learning Center</Text>
        <Text style={styles.headerSubtitle}>Upgrade your clinical skills</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContainer}>
        <View style={styles.featuredCard}>
          <Text style={styles.featuredTag}>NEW COURSE</Text>
          <Text style={styles.featuredTitle}>Contact Lens Fitting Masterclass</Text>
          <TouchableOpacity style={styles.playButton}><Text style={styles.playButtonText}>▶ Start Watching</Text></TouchableOpacity>
        </View>
        <Text style={styles.sectionTitle}>Recommended for you</Text>
        {TUTORIALS.map((tutorial) => (
          <TouchableOpacity key={tutorial.id} style={styles.videoCard}>
            <View style={[styles.thumbnail, { backgroundColor: tutorial.thumbnailColor }]}><Text style={{color: '#fff'}}>▶</Text></View>
            <View style={styles.videoInfo}>
              <Text style={styles.videoTitle}>{tutorial.title}</Text>
              <Text style={styles.videoAuthor}>{tutorial.author} • {tutorial.duration}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: SPACING.md, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  headerTitle: { fontSize: SIZES.h1, fontWeight: '700' },
  headerSubtitle: { color: COLORS.textSecondary },
  listContainer: { padding: SPACING.md },
  featuredCard: { backgroundColor: COLORS.primary, padding: SPACING.lg, borderRadius: 16, marginBottom: SPACING.lg },
  featuredTag: { color: COLORS.accentOrange, fontWeight: '700', fontSize: 10 },
  featuredTitle: { color: COLORS.white, fontSize: SIZES.h2, fontWeight: '700', marginVertical: 8 },
  playButton: { backgroundColor: COLORS.white, padding: 10, borderRadius: 8, alignSelf: 'flex-start' },
  playButtonText: { color: COLORS.primary, fontWeight: '700' },
  sectionTitle: { fontSize: SIZES.h2, fontWeight: '700', marginBottom: SPACING.md },
  videoCard: { flexDirection: 'row', backgroundColor: COLORS.white, padding: 10, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  thumbnail: { width: 80, height: 60, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  videoInfo: { marginLeft: 12, flex: 1, justifyContent: 'center' },
  videoTitle: { fontWeight: '600', fontSize: 14 },
  videoAuthor: { fontSize: 12, color: COLORS.textSecondary }
});