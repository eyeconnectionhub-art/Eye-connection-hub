// src/components/job/JobFilterChips.tsx

import React, { useState } from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, SIZES } from '../../constants/theme';

const JOB_CATEGORIES = [
  "All",
  "Optometrist",
  "Ophthalmologist",
  "Clinic Staff"
];

// In a real app, you would pass a prop like `onCategorySelect` 
// to send the selected category back to the parent screen.
export const JobFilterChips = () => {
  const [activeCategory, setActiveCategory] = useState("All");

  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {JOB_CATEGORIES.map((category) => {
        const isActive = activeCategory === category;
        return (
          <TouchableOpacity 
            key={category} 
            style={[styles.chip, isActive && styles.activeChip]}
            onPress={() => setActiveCategory(category)}
          >
            <Text style={[styles.text, isActive && styles.activeText]}>
              {category}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm, // Adds space between chips (React Native 0.71+)
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeChip: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  text: {
    fontSize: SIZES.body,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  activeText: {
    color: COLORS.white,
    fontWeight: '600',
  },
});