// src/constants/theme.ts

export const COLORS = {
  // Main Brand Colors
  primary: '#006A60',       // Dark Green (Buttons, Active Chips)
  background: '#F5F7F9',    // Light Background
  white: '#FFFFFF',         // Cards & Navigation
  
  // Text Colors
  textPrimary: '#111827',   // Headings
  textSecondary: '#6B7280', // Location, Time ago
  
  // Status Colors
  accentOrange: '#F59E0B',  // Featured Star
  accentRed: '#EF4444',     // Urgent Tag
  lightGreen: '#E0F2F1',    // Full-time Tag Background
  
  // Borders
  border: '#E5E7EB',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,     // Standard Padding
  lg: 24,
  xl: 32,
};

export const SIZES = {
  h1: 24,
  h2: 20,
  h3: 16,
  body: 14,
  small: 12,
};

export const SHADOWS = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
};