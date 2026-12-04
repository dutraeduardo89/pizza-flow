import { Platform } from 'react-native';

export const colors = {
  red: '#A61C24',
  redDark: '#84151B',
  green: '#2F7D32',
  greenDark: '#236126',
  bg: '#F8F5EC',
  paper: '#FFFEF9',
  ink: '#302E27',
  muted: '#686458',
  line: '#DAD5C6',
  tint: '#F4DFDB',
  greenTint: '#E4EFE4',
};

export const serif = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, serif',
});

export const spacing = { sm: 8, md: 16, lg: 24, xl: 32 };

export const tints = ['#EAEBCF', '#F4D9C3', '#F5E7BC', '#E2E9CF', '#F2D6C9', '#ECE3D6'];
