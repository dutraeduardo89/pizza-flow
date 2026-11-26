import { Platform } from 'react-native';
export const colors = { red: '#A61C24', green: '#2F7D32', bg: '#F8F5EC', paper: '#FFFEF9',
  ink: '#302E27', muted: '#686458', line: '#DAD5C6', tint: '#F4DFDB' };
export const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });
export const spacing = { sm: 8, md: 16, lg: 24, xl: 32 };
