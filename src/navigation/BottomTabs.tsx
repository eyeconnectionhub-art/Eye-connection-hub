// src/navigation/BottomTabs.tsx

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SPACING } from '../constants/theme';

const TABS = [
  { id: 'Home', icon: '🏠' },
  { id: 'Jobs', icon: '💼' },
  { id: 'Learn', icon: '🎓' },
  { id: 'Community', icon: '👥' },
  { id: 'Profile', icon: '👤' },
];

// Inga state-a eduthutu "props" vazhiya App.tsx kitta irundhu data vaangrom
export const BottomTabs = ({ activeTab, onTabChange }: any) => {
  return (
    <View style={styles.container}>
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id;
        
        return (
          <TouchableOpacity 
            key={tab.id} 
            style={styles.tab}
            // Inga onTabChange function-a call panna thaan screen maarum
            onPress={() => onTabChange(tab.id)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, isActive && styles.activeIconContainer]}>
              <Text style={styles.icon}>{tab.icon}</Text>
            </View>
            
            <Text style={[styles.label, isActive && styles.activeLabel]}>
              {tab.id}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingTop: SPACING.sm,
    paddingBottom: 24, 
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 60,
  },
  iconContainer: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 4,
  },
  activeIconContainer: {
    backgroundColor: COLORS.lightGreen,
  },
  icon: {
    fontSize: 22,
  },
  label: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  activeLabel: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});